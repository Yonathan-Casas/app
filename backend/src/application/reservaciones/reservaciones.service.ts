import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { construirPagina, type Pagina } from '../common/paginacion.js'
import { DomainError } from '../../domain/common/domain-error.js'
import {
  ESTADOS_HABITACION,
  ESTADOS_RESERVACION,
  type EstadoReservacion,
} from '../../domain/common/estados-oficiales.js'
import {
  exigirRangoDeEstancia,
  hoyEnElHotel,
  multiplicarImporte,
  normalizarImporte,
  sumarImportes,
} from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import {
  aEstadoHabitacion,
  aEstadoReservacion,
  aEstadoReservacionPrisma,
  aFechaCalendarioDesdeDate,
  aImporte,
  aInstante,
  aMetodoPago,
  aModalidad,
} from '../../infrastructure/persistence/prisma/mapeos.js'

interface LineaServicio {
  servicioId: number
  nombre: string
  modalidad: string
  cantidad: number
  precioUnitario: string
  importe: string
}

export interface Desglose {
  noches: number
  tarifaNocheAcordada: string
  subtotalHabitacion: string
  servicios: LineaServicio[]
  cargosExtraordinarios: Array<Record<string, unknown>>
  total: string
  pagado: string
  pendiente: string
}

function comoFecha(valor: string): Date {
  return new Date(`${valor}T00:00:00Z`)
}

@Injectable()
export class ReservacionesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async listar(filtros: {
    pagina: number
    porPagina: number
    estado?: EstadoReservacion
    desde?: string
    hasta?: string
    huespedId?: number
    habitacionId?: number
    buscar?: string
  }): Promise<Pagina<Record<string, unknown>>> {
    const where: Record<string, unknown> = {}
    if (filtros.estado) where.estado = aEstadoReservacionPrisma(filtros.estado)
    if (filtros.huespedId) where.huespedId = filtros.huespedId
    if (filtros.habitacionId) where.habitacionId = filtros.habitacionId
    if (filtros.desde) where.fechaSalida = { gt: comoFecha(filtros.desde) }
    if (filtros.hasta) where.fechaEntrada = { lt: comoFecha(filtros.hasta) }
    if (filtros.buscar) {
      where.OR = [
        { folio: { contains: filtros.buscar, mode: 'insensitive' } },
        { huesped: { nombreCompleto: { contains: filtros.buscar, mode: 'insensitive' } } },
        { habitacion: { numero: { contains: filtros.buscar, mode: 'insensitive' } } },
      ]
    }

    const [filas, total] = await Promise.all([
      this.prisma.reservacion.findMany({
        where,
        include: { huesped: true, habitacion: { include: { tipoHabitacion: true } } },
        orderBy: { fechaEntrada: 'desc' },
        skip: (filtros.pagina - 1) * filtros.porPagina,
        take: filtros.porPagina,
      }),
      this.prisma.reservacion.count({ where }),
    ])

    return construirPagina(
      filas.map((fila) => this.aReservacionDto(fila)),
      total,
      filtros.pagina,
      filtros.porPagina,
    )
  }

  async obtener(id: number): Promise<Record<string, unknown>> {
    const fila = await this.prisma.reservacion.findUnique({
      where: { id },
      include: {
        huesped: true,
        habitacion: { include: { tipoHabitacion: true } },
        servicios: true,
        pagos: { include: { usuarioResponsable: true }, orderBy: { fechaHora: 'asc' } },
        cargos: { include: { usuario: true }, orderBy: { fechaHora: 'asc' } },
      },
    })
    if (!fila) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')

    return {
      ...this.aReservacionDto(fila),
      desglose: this.calcularDesglose(fila),
      pagos: fila.pagos.map((pago) => ({
        id: pago.id,
        reservacionId: pago.reservacionId,
        importe: aImporte(pago.importe),
        fechaHora: aInstante(pago.fechaHora),
        usuarioResponsableId: pago.usuarioResponsableId,
        usuarioResponsableNombre: pago.usuarioResponsable.nombreCompleto,
        metodoPago: aMetodoPago(pago.metodoPago),
      })),
    }
  }

  async desglose(id: number): Promise<Desglose> {
    const fila = await this.prisma.reservacion.findUnique({
      where: { id },
      include: { servicios: true, pagos: true, cargos: true },
    })
    if (!fila) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')
    return this.calcularDesglose(fila)
  }

  async historial(id: number): Promise<Array<Record<string, unknown>>> {
    await this.obtener(id)
    const filas = await this.prisma.historialReservacion.findMany({
      where: { reservacionId: id },
      include: { usuario: true },
      orderBy: { fechaHora: 'desc' },
    })
    return filas.map((fila) => ({
      id: fila.id,
      reservacionId: fila.reservacionId,
      descripcion: fila.descripcion,
      valoresAnteriores: fila.valoresAnteriores,
      valoresNuevos: fila.valoresNuevos,
      fechaHora: aInstante(fila.fechaHora),
      usuarioId: fila.usuarioId,
      usuario: {
        id: fila.usuario.id,
        nombre: fila.usuario.nombreCompleto,
        nombreUsuario: fila.usuario.nombreUsuario,
        perfil: fila.usuario.rolId,
      },
    }))
  }

  async previsualizar(solicitud: {
    huespedId?: number
    huespedNuevo?: {
      nombreCompleto: string
      telefono: string
      correo?: string | null
      tipoDocumento?: string | null
      numeroDocumento?: string | null
    }
    fechaEntrada: string
    fechaSalida: string
    cantidadHuespedes: number
    habitacionId: number
    servicios: Array<{ servicioId: number; cantidad?: number }>
  }): Promise<{ desglose: Desglose; disponible: boolean; motivos: string[] }> {
    this.validarSolicitud(solicitud)
    const habitacion = await this.obtenerHabitacionDisponible(
      solicitud.habitacionId,
      solicitud.fechaEntrada,
      solicitud.fechaSalida,
      solicitud.cantidadHuespedes,
      undefined,
    )
    const lineas = await this.calcularLineasServicios(solicitud)
    const noches = exigirRangoDeEstancia(solicitud.fechaEntrada, solicitud.fechaSalida)
    const tarifa = aImporte(habitacion.tipoHabitacion.tarifaNoche)
    const subtotal = multiplicarImporte(tarifa, noches)
    const total = sumarImportes(subtotal, ...lineas.map((linea) => linea.importe))

    return {
      desglose: {
        noches,
        tarifaNocheAcordada: tarifa,
        subtotalHabitacion: subtotal,
        servicios: lineas,
        cargosExtraordinarios: [],
        total,
        pagado: '0.00',
        pendiente: total,
      },
      disponible: true,
      motivos: [],
    }
  }

  async crear(
    solicitud: {
      huespedId?: number
      huespedNuevo?: {
        nombreCompleto: string
        telefono: string
        correo?: string | null
        tipoDocumento?: string | null
        numeroDocumento?: string | null
      }
      fechaEntrada: string
      fechaSalida: string
      cantidadHuespedes: number
      habitacionId: number
      servicios: Array<{ servicioId: number; cantidad?: number }>
    },
    usuarioId: number,
  ): Promise<Record<string, unknown>> {
    this.validarSolicitud(solicitud)
    const habitacion = await this.obtenerHabitacionDisponible(
      solicitud.habitacionId,
      solicitud.fechaEntrada,
      solicitud.fechaSalida,
      solicitud.cantidadHuespedes,
      undefined,
    )
    const lineas = await this.calcularLineasServicios(solicitud)
    const noches = exigirRangoDeEstancia(solicitud.fechaEntrada, solicitud.fechaSalida)
    const tarifa = aImporte(habitacion.tipoHabitacion.tarifaNoche)
    const subtotal = multiplicarImporte(tarifa, noches)
    const total = sumarImportes(subtotal, ...lineas.map((linea) => linea.importe))

    const resultado = await this.prisma.$transaction(async (tx) => {
      let huespedId = solicitud.huespedId
      if (!huespedId && solicitud.huespedNuevo) {
        const huesped = await tx.huesped.create({
          data: {
            nombreCompleto: solicitud.huespedNuevo.nombreCompleto.trim(),
            telefono: solicitud.huespedNuevo.telefono.trim(),
            correo: solicitud.huespedNuevo.correo?.trim() || null,
            tipoDocumento: solicitud.huespedNuevo.tipoDocumento?.trim() || null,
            numeroDocumento: solicitud.huespedNuevo.numeroDocumento?.trim() || null,
          },
        })
        huespedId = huesped.id
      }
      if (!huespedId) throw DomainError.datosInvalidos('HUESPED_REQUERIDO', 'Indica un huésped existente o los datos del nuevo huésped.')

      const folio = await this.siguienteFolio(tx)
      const reservacion = await tx.reservacion.create({
        data: {
          folio,
          huespedId,
          habitacionId: solicitud.habitacionId,
          fechaEntrada: comoFecha(solicitud.fechaEntrada),
          fechaSalida: comoFecha(solicitud.fechaSalida),
          cantidadHuespedes: solicitud.cantidadHuespedes,
          tarifaPorNocheAcordada: tarifa,
          totalAcordado: total,
          estado: 'PENDIENTE_DE_LLEGADA',
          creadaPorId: usuarioId,
        },
      })

      for (const linea of lineas) {
        await tx.servicioAplicadoReservacion.create({
          data: {
            reservacionId: reservacion.id,
            servicioId: linea.servicioId,
            nombreServicio: linea.nombre,
            modalidadCobro: (await this.modalidadPrisma(linea.modalidad)) as never,
            cantidad: linea.cantidad,
            precioAcordado: linea.precioUnitario,
            importe: linea.importe,
          },
        })
      }

      await tx.historialReservacion.create({
        data: {
          reservacionId: reservacion.id,
          descripcion: 'Reservación creada.',
          valoresNuevos: {
            folio,
            fechaEntrada: solicitud.fechaEntrada,
            fechaSalida: solicitud.fechaSalida,
            habitacionId: solicitud.habitacionId,
            totalAcordado: total,
          },
          usuarioId,
        },
      })
      return reservacion
    })

    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.RESERVACION_CREADA,
      descripcion: `Se creó la reservación ${resultado.folio}.`,
      entidad: ENTIDADES_AUDITADAS.RESERVACION,
      entidadId: resultado.id,
      detalles: { folio: resultado.folio, total: total },
    })

    return this.obtener(resultado.id)
  }

  async modificar(
    id: number,
    solicitud: {
      fechaEntrada?: string
      fechaSalida?: string
      cantidadHuespedes?: number
      habitacionId?: number
      servicios?: Array<{ servicioId: number; cantidad?: number }>
    },
    usuarioId: number,
  ): Promise<Record<string, unknown>> {
    const actual = await this.prisma.reservacion.findUnique({
      where: { id },
      include: { servicios: true },
    })
    if (!actual) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')
    if (aEstadoReservacion(actual.estado) !== ESTADOS_RESERVACION.PENDIENTE_DE_LLEGADA) {
      throw DomainError.operacionNoPermitida(
        'RESERVACION_NO_MODIFICABLE',
        'Solo se pueden modificar reservaciones pendientes de llegada.',
      )
    }

    const fechaEntrada = solicitud.fechaEntrada ?? aFechaCalendarioDesdeDate(actual.fechaEntrada)
    const fechaSalida = solicitud.fechaSalida ?? aFechaCalendarioDesdeDate(actual.fechaSalida)
    const cantidadHuespedes = solicitud.cantidadHuespedes ?? actual.cantidadHuespedes
    const habitacionId = solicitud.habitacionId ?? actual.habitacionId
    exigirRangoDeEstancia(fechaEntrada, fechaSalida)

    const habitacion = await this.obtenerHabitacionDisponible(
      habitacionId,
      fechaEntrada,
      fechaSalida,
      cantidadHuespedes,
      id,
    )
    const lineas = await this.calcularLineasServicios({
      ...solicitud,
      fechaEntrada,
      fechaSalida,
      cantidadHuespedes,
      habitacionId,
      servicios:
        solicitud.servicios ??
        actual.servicios.map((servicio) => ({
          servicioId: servicio.servicioId,
          cantidad: servicio.cantidad,
        })),
    })
    const noches = exigirRangoDeEstancia(fechaEntrada, fechaSalida)
    const tarifa = aImporte(habitacion.tipoHabitacion.tarifaNoche)
    const subtotal = multiplicarImporte(tarifa, noches)
    const total = sumarImportes(subtotal, ...lineas.map((linea) => linea.importe))

    await this.prisma.$transaction(async (tx) => {
      await tx.reservacion.update({
        where: { id },
        data: {
          fechaEntrada: comoFecha(fechaEntrada),
          fechaSalida: comoFecha(fechaSalida),
          cantidadHuespedes,
          habitacionId,
          tarifaPorNocheAcordada: tarifa,
          totalAcordado: total,
        },
      })
      await tx.servicioAplicadoReservacion.deleteMany({ where: { reservacionId: id } })
      for (const linea of lineas) {
        await tx.servicioAplicadoReservacion.create({
          data: {
            reservacionId: id,
            servicioId: linea.servicioId,
            nombreServicio: linea.nombre,
            modalidadCobro: (await this.modalidadPrisma(linea.modalidad)) as never,
            cantidad: linea.cantidad,
            precioAcordado: linea.precioUnitario,
            importe: linea.importe,
          },
        })
      }
      await tx.historialReservacion.create({
        data: {
          reservacionId: id,
          descripcion: 'Reservación modificada.',
          valoresAnteriores: {
            fechaEntrada: aFechaCalendarioDesdeDate(actual.fechaEntrada),
            fechaSalida: aFechaCalendarioDesdeDate(actual.fechaSalida),
            cantidadHuespedes: actual.cantidadHuespedes,
            habitacionId: actual.habitacionId,
            totalAcordado: aImporte(actual.totalAcordado),
          },
          valoresNuevos: {
            fechaEntrada,
            fechaSalida,
            cantidadHuespedes,
            habitacionId,
            totalAcordado: total,
          },
          usuarioId,
        },
      })
    })

    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.RESERVACION_MODIFICADA,
      descripcion: `Se modificó la reservación ${actual.folio}.`,
      entidad: ENTIDADES_AUDITADAS.RESERVACION,
      entidadId: id,
    })
    return this.obtener(id)
  }

  async cancelar(id: number, motivo: string, usuarioId: number): Promise<Record<string, unknown>> {
    const actual = await this.prisma.reservacion.findUnique({ where: { id } })
    if (!actual) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')
    const estado = aEstadoReservacion(actual.estado)
    if (estado === ESTADOS_RESERVACION.CANCELADA) {
      throw DomainError.operacionNoPermitida('RESERVACION_YA_CANCELADA', 'La reservación ya está cancelada.')
    }
    if (estado === ESTADOS_RESERVACION.FINALIZADA) {
      throw DomainError.operacionNoPermitida(
        'RESERVACION_FINALIZADA',
        'Una reservación finalizada no se puede cancelar.',
      )
    }
    if (!motivo.trim()) {
      throw DomainError.datosInvalidos('MOTIVO_REQUERIDO', 'Indica el motivo de la cancelación.')
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.reservacion.update({
        where: { id },
        data: {
          estado: 'CANCELADA',
          motivoCancelacion: motivo.trim(),
          canceladaEn: new Date(),
        },
      })
      await tx.historialReservacion.create({
        data: {
          reservacionId: id,
          descripcion: `Reservación cancelada: ${motivo.trim()}`,
          valoresAnteriores: { estado },
          valoresNuevos: { estado: ESTADOS_RESERVACION.CANCELADA },
          usuarioId,
        },
      })
    })

    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.RESERVACION_CANCELADA,
      descripcion: `Se canceló la reservación ${actual.folio}.`,
      entidad: ENTIDADES_AUDITADAS.RESERVACION,
      entidadId: id,
      detalles: { motivo: motivo.trim() },
    })
    return this.obtener(id)
  }

  // -------------------------------------------------------------------------
  // Apoyo
  // -------------------------------------------------------------------------

  private validarSolicitud(solicitud: {
    huespedId?: number
    huespedNuevo?: unknown
    cantidadHuespedes: number
  }): void {
    if (!solicitud.huespedId && !solicitud.huespedNuevo) {
      throw DomainError.datosInvalidos('HUESPED_REQUERIDO', 'Indica un huésped existente o registra uno nuevo.')
    }
    if (solicitud.huespedId && solicitud.huespedNuevo) {
      throw DomainError.datosInvalidos(
        'HUESPED_AMBIGUO',
        'Indica un huésped existente o uno nuevo, no ambos.',
      )
    }
    if (!Number.isInteger(solicitud.cantidadHuespedes) || solicitud.cantidadHuespedes < 1) {
      throw DomainError.datosInvalidos('CANTIDAD_INVALIDA', 'La cantidad de huéspedes debe ser al menos 1.')
    }
  }

  private async obtenerHabitacionDisponible(
    habitacionId: number,
    fechaEntrada: string,
    fechaSalida: string,
    cantidadHuespedes: number,
    excluirReservacionId?: number,
  ) {
    const habitacion = await this.prisma.habitacion.findUnique({
      where: { id: habitacionId },
      include: { tipoHabitacion: true },
    })
    if (!habitacion) throw DomainError.noEncontrado('HABITACION_NO_ENCONTRADA', 'La habitación no existe.')
    if (!habitacion.tipoHabitacion.activo) {
      throw DomainError.operacionNoPermitida('TIPO_INACTIVO', 'El tipo de habitación está desactivado.')
    }
    if (habitacion.tipoHabitacion.capacidadMaxima < cantidadHuespedes) {
      throw DomainError.capacidadExcedida()
    }
    const estado = aEstadoHabitacion(habitacion.estadoOperativo)
    if (estado === ESTADOS_HABITACION.EN_MANTENIMIENTO || estado === ESTADOS_HABITACION.EN_LIMPIEZA) {
      throw DomainError.disponibilidadInsuficiente(
        'HABITACION_NO_DISPONIBLE',
        `La habitación está en ${estado.toLowerCase()}.`,
      )
    }

    const solapada = await this.prisma.reservacion.findFirst({
      where: {
        habitacionId,
        ...(excluirReservacionId ? { id: { not: excluirReservacionId } } : {}),
        estado: { in: ['PENDIENTE_DE_LLEGADA', 'EN_ESTANCIA'] },
        fechaEntrada: { lt: comoFecha(fechaSalida) },
        fechaSalida: { gt: comoFecha(fechaEntrada) },
      },
    })
    if (solapada) throw DomainError.conflictoReservacion()
    return habitacion
  }

  private async calcularLineasServicios(solicitud: {
    fechaEntrada: string
    fechaSalida: string
    cantidadHuespedes: number
    habitacionId?: number
    servicios: Array<{ servicioId: number; cantidad?: number }>
  }): Promise<LineaServicio[]> {
    if (solicitud.servicios.length === 0) return []
    const noches = exigirRangoDeEstancia(solicitud.fechaEntrada, solicitud.fechaSalida)
    const ids = [...new Set(solicitud.servicios.map((servicio) => servicio.servicioId))]
    const catalogo = await this.prisma.servicioAdicional.findMany({ where: { id: { in: ids } } })
    const mapa = new Map(catalogo.map((servicio) => [servicio.id, servicio]))

    return solicitud.servicios.map((solicitudServicio) => {
      const servicio = mapa.get(solicitudServicio.servicioId)
      if (!servicio) {
        throw DomainError.noEncontrado('SERVICIO_NO_ENCONTRADO', `El servicio ${solicitudServicio.servicioId} no existe.`)
      }
      if (!servicio.activo) {
        throw DomainError.operacionNoPermitida('SERVICIO_INACTIVO', `El servicio ${servicio.nombre} está desactivado.`)
      }
      const modalidad = aModalidad(servicio.modalidad)
      let unidades = 1
      if (modalidad === 'Por persona') unidades = noches * solicitud.cantidadHuespedes
      else if (modalidad === 'Por noche') unidades = noches
      else if (modalidad === 'Por solicitud') unidades = solicitudServicio.cantidad ?? 1
      if (unidades < 1) {
        throw DomainError.datosInvalidos('CANTIDAD_SERVICIO_INVALIDA', 'La cantidad del servicio debe ser al menos 1.')
      }
      const precio = aImporte(servicio.precio)
      return {
        servicioId: servicio.id,
        nombre: servicio.nombre,
        modalidad,
        cantidad: unidades,
        precioUnitario: precio,
        importe: multiplicarImporte(precio, unidades),
      }
    })
  }

  private calcularDesglose(fila: {
    fechaEntrada: Date
    fechaSalida: Date
    tarifaPorNocheAcordada: { toString(): string }
    servicios: Array<{
      id: number
      servicioId: number
      nombreServicio: string
      modalidadCobro: Parameters<typeof aModalidad>[0]
      cantidad: number
      precioAcordado: { toString(): string }
      importe: { toString(): string }
    }>
    pagos: Array<{ importe: { toString(): string } }>
    cargos: Array<{
      id: number
      reservacionId: number
      descripcion: string
      importe: { toString(): string }
      fechaHora: Date
      usuarioId: number
    }>
  }): Desglose {
    const entrada = aFechaCalendarioDesdeDate(fila.fechaEntrada)
    const salida = aFechaCalendarioDesdeDate(fila.fechaSalida)
    const noches = Math.max(1, exigirRangoDeEstancia(entrada, salida))
    const tarifa = aImporte(fila.tarifaPorNocheAcordada)
    const subtotal = multiplicarImporte(tarifa, noches)
    const servicios = fila.servicios.map((servicio) => ({
      id: servicio.id,
      servicioId: servicio.servicioId,
      nombre: servicio.nombreServicio,
      nombreServicio: servicio.nombreServicio,
      modalidad: aModalidad(servicio.modalidadCobro),
      modalidadCobro: aModalidad(servicio.modalidadCobro),
      cantidad: servicio.cantidad,
      precioUnitario: aImporte(servicio.precioAcordado),
      precioAcordado: aImporte(servicio.precioAcordado),
      importe: aImporte(servicio.importe),
    }))
    const cargos = fila.cargos.map((cargo) => ({
      id: cargo.id,
      reservacionId: cargo.reservacionId,
      descripcion: cargo.descripcion,
      importe: aImporte(cargo.importe),
      fechaHora: aInstante(cargo.fechaHora),
      usuarioId: cargo.usuarioId,
    }))
    const total = sumarImportes(
      subtotal,
      ...servicios.map((servicio) => servicio.importe),
      ...cargos.map((cargo) => cargo.importe),
    )
    const pagado = sumarImportes(...fila.pagos.map((pago) => aImporte(pago.importe)))
    return {
      noches,
      tarifaNocheAcordada: tarifa,
      subtotalHabitacion: subtotal,
      servicios,
      cargosExtraordinarios: cargos,
      total,
      pagado,
      pendiente: sumarImportes(total, multiplicarImporte(pagado, -1)),
    }
  }

  private aReservacionDto(fila: {
    id: number
    folio: string
    huespedId: number
    habitacionId: number
    fechaEntrada: Date
    fechaSalida: Date
    cantidadHuespedes: number
    tarifaPorNocheAcordada: { toString(): string }
    totalAcordado: { toString(): string }
    estado: Parameters<typeof aEstadoReservacion>[0]
    motivoCancelacion: string | null
    canceladaEn: Date | null
    creadaPorId?: number
    creadoEn?: Date
    actualizadoEn?: Date
    huesped?: { id: number; nombreCompleto: string; telefono: string; correo: string | null }
    habitacion?: {
      id: number
      numero: string
      tipoHabitacionId: number
      estadoOperativo: Parameters<typeof aEstadoHabitacion>[0]
      tipoHabitacion?: { nombre: string }
    }
  }): Record<string, unknown> {
    return {
      id: fila.id,
      folio: fila.folio,
      huespedId: fila.huespedId,
      habitacionId: fila.habitacionId,
      fechaEntrada: aFechaCalendarioDesdeDate(fila.fechaEntrada),
      fechaSalida: aFechaCalendarioDesdeDate(fila.fechaSalida),
      cantidadHuespedes: fila.cantidadHuespedes,
      tarifaPorNocheAcordada: aImporte(fila.tarifaPorNocheAcordada),
      totalAcordado: aImporte(fila.totalAcordado),
      estado: aEstadoReservacion(fila.estado),
      motivoCancelacion: fila.motivoCancelacion,
      canceladaEn: fila.canceladaEn ? aInstante(fila.canceladaEn) : null,
      creadaPorId: fila.creadaPorId,
      creadoEn: fila.creadoEn ? aInstante(fila.creadoEn) : undefined,
      actualizadoEn: fila.actualizadoEn ? aInstante(fila.actualizadoEn) : undefined,
      ...(fila.huesped
        ? {
            huesped: {
              id: fila.huesped.id,
              nombreCompleto: fila.huesped.nombreCompleto,
              telefono: fila.huesped.telefono,
              correo: fila.huesped.correo,
            },
          }
        : {}),
      ...(fila.habitacion
        ? {
            habitacion: {
              id: fila.habitacion.id,
              numero: fila.habitacion.numero,
              tipoHabitacionId: fila.habitacion.tipoHabitacionId,
              tipoNombre: fila.habitacion.tipoHabitacion?.nombre,
              estado: aEstadoHabitacion(fila.habitacion.estadoOperativo),
            },
          }
        : {}),
    }
  }

  // El cliente transaccional de Prisma tiene genéricos complejos; se tipa como
  // `any` en este punto aislado para no filtrar Prisma a la capa de aplicación.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async siguienteFolio(tx: any): Promise<string> {
    const anio = Number(hoyEnElHotel().slice(0, 4))
    const prefijo = `R-${anio}-`
    const ultima = await tx.reservacion.findFirst({
      where: { folio: { startsWith: prefijo } },
      orderBy: { folio: 'desc' },
      select: { folio: true },
    })
    const consecutivo = ultima ? Number(ultima.folio.slice(prefijo.length)) + 1 : 1
    return `${prefijo}${String(consecutivo).padStart(4, '0')}`
  }

  private async modalidadPrisma(modalidad: string): Promise<string> {
    const mapa: Record<string, string> = {
      'Por persona': 'POR_PERSONA',
      'Por noche': 'POR_NOCHE',
      'Por habitación': 'POR_HABITACION',
      'Por solicitud': 'POR_SOLICITUD',
    }
    const valor = mapa[modalidad]
    if (!valor) throw DomainError.interno('MODALIDAD_INVALIDA', 'La modalidad del servicio no es válida.')
    return valor
  }
}
