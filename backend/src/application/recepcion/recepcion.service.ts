import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { DomainError } from '../../domain/common/domain-error.js'
import { ESTADOS_RESERVACION } from '../../domain/common/estados-oficiales.js'
import {
  hoyEnElHotel,
  restarImportes,
  sumarImportes,
} from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import {
  aEstadoHabitacion,
  aEstadoReservacion,
  aEstadoTarea,
  aFechaCalendarioDesdeDate,
  aImporte,
  aInstante,
  aTipoOperacion,
} from '../../infrastructure/persistence/prisma/mapeos.js'

function comoFecha(valor: string): Date {
  return new Date(`${valor}T00:00:00Z`)
}

@Injectable()
export class RecepcionService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async llegadas(fecha?: string): Promise<Array<Record<string, unknown>>> {
    return this.listarLlegadasSalidas('llegadas', fecha ?? hoyEnElHotel())
  }

  async salidas(fecha?: string): Promise<Array<Record<string, unknown>>> {
    return this.listarLlegadasSalidas('salidas', fecha ?? hoyEnElHotel())
  }

  private async listarLlegadasSalidas(
    tipo: 'llegadas' | 'salidas',
    fecha: string,
  ): Promise<Array<Record<string, unknown>>> {
    const dia = comoFecha(fecha)
    const filas = await this.prisma.reservacion.findMany({
      where:
        tipo === 'llegadas'
          ? { fechaEntrada: { lte: dia }, estado: 'PENDIENTE_DE_LLEGADA' }
          : { fechaSalida: { lte: dia }, estado: 'EN_ESTANCIA' },
      include: {
        huesped: true,
        habitacion: { include: { tipoHabitacion: true } },
        pagos: { select: { importe: true } },
        cargos: { select: { importe: true } },
        estancia: true,
      },
      orderBy: { fechaEntrada: 'asc' },
    })

    return filas.map((fila) => {
      const pagado = sumarImportes(...fila.pagos.map((pago) => aImporte(pago.importe)))
      const cargos = sumarImportes(...fila.cargos.map((cargo) => aImporte(cargo.importe)))
      const total = sumarImportes(aImporte(fila.totalAcordado), cargos)
      return {
        reservacionId: fila.id,
        folio: fila.folio,
        fechaEntrada: aFechaCalendarioDesdeDate(fila.fechaEntrada),
        fechaSalida: aFechaCalendarioDesdeDate(fila.fechaSalida),
        cantidadHuespedes: fila.cantidadHuespedes,
        estadoReservacion: aEstadoReservacion(fila.estado),
        huesped: {
          id: fila.huesped.id,
          nombreCompleto: fila.huesped.nombreCompleto,
          telefono: fila.huesped.telefono,
        },
        habitacion: {
          id: fila.habitacion.id,
          numero: fila.habitacion.numero,
          tipoNombre: fila.habitacion.tipoHabitacion.nombre,
          estado: aEstadoHabitacion(fila.habitacion.estadoOperativo),
        },
        pendientePago: restarImportes(total, pagado),
        estancia: fila.estancia
          ? {
              id: fila.estancia.id,
              reservacionId: fila.estancia.reservacionId,
              checkInEn: aInstante(fila.estancia.checkInEn),
              checkOutEn: fila.estancia.checkOutEn ? aInstante(fila.estancia.checkOutEn) : null,
              usuarioCheckInId: fila.estancia.usuarioCheckInId,
              usuarioCheckOutId: fila.estancia.usuarioCheckOutId,
            }
          : null,
      }
    })
  }

  async checkIn(reservacionId: number, usuarioId: number): Promise<Record<string, unknown>> {
    const reservacion = await this.prisma.reservacion.findUnique({ where: { id: reservacionId } })
    if (!reservacion) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')

    const estado = aEstadoReservacion(reservacion.estado)
    if (estado === ESTADOS_RESERVACION.EN_ESTANCIA) {
      throw DomainError.operacionNoPermitida('CHECK_IN_DUPLICADO', 'La reservación ya tiene check-in registrado.')
    }
    if (estado !== ESTADOS_RESERVACION.PENDIENTE_DE_LLEGADA) {
      throw DomainError.transicionInvalida(
        'CHECK_IN_NO_PERMITIDO',
        `No se puede registrar check-in de una reservación «${estado}».`,
      )
    }
    const hoy = hoyEnElHotel()
    if (aFechaCalendarioDesdeDate(reservacion.fechaEntrada) > hoy) {
      throw DomainError.operacionNoPermitida(
        'CHECK_IN_ANTICIPADO',
        'No se puede registrar el check-in antes de la fecha de entrada.',
      )
    }

    const estancia = await this.prisma.$transaction(async (tx) => {
      const creada = await tx.estancia.create({
        data: { reservacionId, checkInEn: new Date(), usuarioCheckInId: usuarioId },
      })
      await tx.reservacion.update({ where: { id: reservacionId }, data: { estado: 'EN_ESTANCIA' } })
      await tx.habitacion.update({
        where: { id: reservacion.habitacionId },
        data: { estadoOperativo: 'OCUPADA' },
      })
      await tx.historialReservacion.create({
        data: {
          reservacionId,
          descripcion: 'Check-in registrado.',
          valoresNuevos: { estado: ESTADOS_RESERVACION.EN_ESTANCIA },
          usuarioId,
        },
      })
      return creada
    })

    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.CHECK_IN_REGISTRADO,
      descripcion: `Check-in de la reservación ${reservacion.folio}.`,
      entidad: ENTIDADES_AUDITADAS.RESERVACION,
      entidadId: reservacionId,
    })

    return {
      id: estancia.id,
      reservacionId: estancia.reservacionId,
      checkInEn: aInstante(estancia.checkInEn),
      checkOutEn: null,
      usuarioCheckInId: estancia.usuarioCheckInId,
      usuarioCheckOutId: null,
    }
  }

  async checkOut(reservacionId: number, usuarioId: number): Promise<Record<string, unknown>> {
    const reservacion = await this.prisma.reservacion.findUnique({
      where: { id: reservacionId },
      include: { estancia: true },
    })
    if (!reservacion) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')
    if (aEstadoReservacion(reservacion.estado) !== ESTADOS_RESERVACION.EN_ESTANCIA || !reservacion.estancia) {
      throw DomainError.transicionInvalida(
        'CHECK_OUT_NO_PERMITIDO',
        'Solo se puede registrar check-out de una reservación en estancia.',
      )
    }
    if (reservacion.estancia.checkOutEn) {
      throw DomainError.operacionNoPermitida('CHECK_OUT_DUPLICADO', 'La reservación ya tiene check-out registrado.')
    }

    const estancia = await this.prisma.$transaction(async (tx) => {
      const actualizada = await tx.estancia.update({
        where: { reservacionId },
        data: { checkOutEn: new Date(), usuarioCheckOutId: usuarioId },
      })
      await tx.reservacion.update({ where: { id: reservacionId }, data: { estado: 'FINALIZADA' } })
      await tx.habitacion.update({
        where: { id: reservacion.habitacionId },
        data: { estadoOperativo: 'EN_LIMPIEZA' },
      })
      await tx.tarea.create({
        data: {
          habitacionId: reservacion.habitacionId,
          tipoOperacion: 'LIMPIEZA',
          fecha: new Date(`${hoyEnElHotel()}T00:00:00Z`),
          estado: 'PENDIENTE',
          creadaPorId: usuarioId,
          observaciones: `Limpieza posterior al check-out de la reservación ${reservacion.folio}.`,
        },
      })
      await tx.historialReservacion.create({
        data: {
          reservacionId,
          descripcion: 'Check-out registrado y tarea de limpieza generada.',
          valoresNuevos: { estado: ESTADOS_RESERVACION.FINALIZADA },
          usuarioId,
        },
      })
      return actualizada
    })

    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.CHECK_OUT_REGISTRADO,
      descripcion: `Check-out de la reservación ${reservacion.folio}.`,
      entidad: ENTIDADES_AUDITADAS.RESERVACION,
      entidadId: reservacionId,
    })

    return {
      id: estancia.id,
      reservacionId: estancia.reservacionId,
      checkInEn: aInstante(estancia.checkInEn),
      checkOutEn: estancia.checkOutEn ? aInstante(estancia.checkOutEn) : null,
      usuarioCheckInId: estancia.usuarioCheckInId,
      usuarioCheckOutId: estancia.usuarioCheckOutId,
    }
  }

  /** Utilidad compartida: tareas de una habitación con el formato público. */
  async tareasDeHabitacion(habitacionId: number): Promise<Array<Record<string, unknown>>> {
    const filas = await this.prisma.tarea.findMany({
      where: { habitacionId },
      include: { responsable: true },
      orderBy: { fecha: 'desc' },
    })
    return filas.map((fila) => ({
      id: fila.id,
      habitacionId: fila.habitacionId,
      tipoOperacion: aTipoOperacion(fila.tipoOperacion),
      responsableId: fila.responsableId,
      responsableNombre: fila.responsable?.nombreCompleto ?? null,
      fecha: aFechaCalendarioDesdeDate(fila.fecha),
      observaciones: fila.observaciones,
      estado: aEstadoTarea(fila.estado),
      creadaPorId: fila.creadaPorId,
    }))
  }
}
