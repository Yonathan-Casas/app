import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { construirPagina, type Pagina } from '../common/paginacion.js'
import { DomainError } from '../../domain/common/domain-error.js'
import {
  ESTADOS_HABITACION,
  ESTADOS_HABITACION_NO_ASIGNABLES,
  type EstadoHabitacion,
} from '../../domain/common/estados-oficiales.js'
import {
  calcularNoches,
  exigirRangoDeEstancia,
  esImportePositivo,
  normalizarImporte,
} from '../../domain/common/fechas-moneda.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import {
  aEstadoHabitacion,
  aEstadoHabitacionPrisma,
  aEstadoReservacion,
  aEstadoTarea,
  aFechaCalendarioDesdeDate,
  aImporte,
  aInstante,
  aTipoOperacion,
} from '../../infrastructure/persistence/prisma/mapeos.js'

export interface TipoHabitacionDto {
  id: number
  nombre: string
  descripcion: string | null
  capacidadMaxima: number
  tarifaNoche: string
  caracteristicas: string[] | null
  activo: boolean
  creadoEn?: string
  actualizadoEn?: string
}

export interface HabitacionDto {
  id: number
  numero: string
  tipoHabitacionId: number
  tipoId: number
  tipoNombre: string
  estado: EstadoHabitacion
  estadoOperativo: EstadoHabitacion
  creadoEn?: string
  actualizadoEn?: string
}

const TARIFA_ESQUEMA = /^\d{1,10}(\.\d{1,2})?$/

function validarTarifa(valor: string): string {
  if (!TARIFA_ESQUEMA.test(valor) || !esImportePositivo(valor) || Number(valor) <= 0) {
    throw DomainError.datosInvalidos('TARIFA_INVALIDA', 'La tarifa debe ser un importe positivo con dos decimales.')
  }
  return normalizarImporte(valor)
}

@Injectable()
export class HabitacionesService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  // -------------------------------------------------------------------------
  // Tipos de habitación
  // -------------------------------------------------------------------------

  async listarTipos(activo?: boolean): Promise<TipoHabitacionDto[]> {
    const filas = await this.prisma.tipoHabitacion.findMany({
      where: activo === undefined ? {} : { activo },
      orderBy: { nombre: 'asc' },
    })
    return filas.map((fila) => this.aTipoDto(fila))
  }

  async obtenerTipo(id: number): Promise<TipoHabitacionDto> {
    const fila = await this.prisma.tipoHabitacion.findUnique({ where: { id } })
    if (!fila) throw DomainError.noEncontrado('TIPO_HABITACION_NO_ENCONTRADO', 'El tipo de habitación no existe.')
    return this.aTipoDto(fila)
  }

  async crearTipo(datos: {
    nombre: string
    descripcion?: string | null
    capacidadMaxima: number
    tarifaNoche: string
    caracteristicas?: string[]
  }): Promise<TipoHabitacionDto> {
    const existente = await this.prisma.tipoHabitacion.findUnique({ where: { nombre: datos.nombre } })
    if (existente) throw DomainError.duplicado('TIPO_HABITACION_DUPLICADO', 'Ya existe un tipo con ese nombre.')

    const fila = await this.prisma.tipoHabitacion.create({
      data: {
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion?.trim() || null,
        capacidadMaxima: datos.capacidadMaxima,
        tarifaNoche: validarTarifa(datos.tarifaNoche),
        caracteristicas: datos.caracteristicas ?? undefined,
      },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.TARIFA_MODIFICADA,
      descripcion: `Se creó el tipo de habitación ${fila.nombre}.`,
      entidad: ENTIDADES_AUDITADAS.TIPO_HABITACION,
      entidadId: fila.id,
    })
    return this.aTipoDto(fila)
  }

  async actualizarTipo(
    id: number,
    datos: {
      nombre?: string
      descripcion?: string | null
      capacidadMaxima?: number
      tarifaNoche?: string
      caracteristicas?: string[]
    },
  ): Promise<TipoHabitacionDto> {
    await this.obtenerTipo(id)
    const fila = await this.prisma.tipoHabitacion.update({
      where: { id },
      data: {
        ...(datos.nombre !== undefined ? { nombre: datos.nombre.trim() } : {}),
        ...(datos.descripcion !== undefined ? { descripcion: datos.descripcion?.trim() || null } : {}),
        ...(datos.capacidadMaxima !== undefined ? { capacidadMaxima: datos.capacidadMaxima } : {}),
        ...(datos.tarifaNoche !== undefined ? { tarifaNoche: validarTarifa(datos.tarifaNoche) } : {}),
        ...(datos.caracteristicas !== undefined ? { caracteristicas: datos.caracteristicas } : {}),
      },
    })
    return this.aTipoDto(fila)
  }

  async cambiarTarifa(id: number, tarifaNoche: string): Promise<TipoHabitacionDto> {
    const anterior = await this.obtenerTipo(id)
    const fila = await this.prisma.tipoHabitacion.update({
      where: { id },
      data: { tarifaNoche: validarTarifa(tarifaNoche) },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.TARIFA_MODIFICADA,
      descripcion: `Se cambió la tarifa de ${anterior.nombre} de ${anterior.tarifaNoche} a ${fila.tarifaNoche}.`,
      entidad: ENTIDADES_AUDITADAS.TIPO_HABITACION,
      entidadId: id,
      detalles: { anterior: anterior.tarifaNoche, nueva: aImporte(fila.tarifaNoche) },
    })
    return this.aTipoDto(fila)
  }

  async cambiarEstadoTipo(id: number, activo: boolean): Promise<TipoHabitacionDto> {
    await this.obtenerTipo(id)
    const fila = await this.prisma.tipoHabitacion.update({ where: { id }, data: { activo } })
    return this.aTipoDto(fila)
  }

  // -------------------------------------------------------------------------
  // Habitaciones físicas
  // -------------------------------------------------------------------------

  async listar(filtros: {
    pagina: number
    porPagina: number
    tipoId?: number
    estado?: EstadoHabitacion
    buscar?: string
  }): Promise<Pagina<HabitacionDto>> {
    const where: Prisma.HabitacionWhereInput = {}
    if (filtros.tipoId) where.tipoHabitacionId = filtros.tipoId
    if (filtros.estado) where.estadoOperativo = aEstadoHabitacionPrisma(filtros.estado)
    if (filtros.buscar) where.numero = { contains: filtros.buscar, mode: 'insensitive' }

    const [filas, total] = await Promise.all([
      this.prisma.habitacion.findMany({
        where,
        include: { tipoHabitacion: true },
        orderBy: { numero: 'asc' },
        skip: (filtros.pagina - 1) * filtros.porPagina,
        take: filtros.porPagina,
      }),
      this.prisma.habitacion.count({ where }),
    ])
    return construirPagina(
      filas.map((fila) => this.aHabitacionDto(fila)),
      total,
      filtros.pagina,
      filtros.porPagina,
    )
  }

  async obtener(id: number): Promise<Record<string, unknown>> {
    const fila = await this.prisma.habitacion.findUnique({
      where: { id },
      include: {
        tipoHabitacion: true,
        reservaciones: {
          orderBy: { fechaEntrada: 'desc' },
          take: 20,
          include: { huesped: { select: { nombreCompleto: true } } },
        },
        tareas: { orderBy: { fecha: 'desc' }, take: 20, include: { responsable: true } },
      },
    })
    if (!fila) throw DomainError.noEncontrado('HABITACION_NO_ENCONTRADA', 'La habitación no existe.')

    return {
      ...this.aHabitacionDto(fila),
      tipo: this.aTipoDto(fila.tipoHabitacion),
      historialOcupacion: fila.reservaciones.map((reservacion) => ({
        reservacionId: reservacion.id,
        huespedNombre: reservacion.huesped.nombreCompleto,
        fechaEntrada: aFechaCalendarioDesdeDate(reservacion.fechaEntrada),
        fechaSalida: aFechaCalendarioDesdeDate(reservacion.fechaSalida),
        estado: aEstadoReservacion(reservacion.estado),
      })),
      historialOperaciones: fila.tareas.map((tarea) => ({
        tareaId: tarea.id,
        tipoOperacion: aTipoOperacion(tarea.tipoOperacion),
        estado: aEstadoTarea(tarea.estado),
        fecha: aFechaCalendarioDesdeDate(tarea.fecha),
        responsableNombre: tarea.responsable?.nombreCompleto ?? null,
        observaciones: tarea.observaciones,
      })),
    }
  }

  async crear(datos: { numero: string; tipoId: number }): Promise<HabitacionDto> {
    await this.obtenerTipo(datos.tipoId)
    const existente = await this.prisma.habitacion.findUnique({ where: { numero: datos.numero.trim() } })
    if (existente) throw DomainError.duplicado('HABITACION_DUPLICADA', 'Ya existe una habitación con ese número.')

    const fila = await this.prisma.habitacion.create({
      data: { numero: datos.numero.trim(), tipoHabitacionId: datos.tipoId },
      include: { tipoHabitacion: true },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.HABITACION_CREADA,
      descripcion: `Se creó la habitación ${fila.numero}.`,
      entidad: ENTIDADES_AUDITADAS.HABITACION,
      entidadId: fila.id,
    })
    return this.aHabitacionDto(fila)
  }

  async actualizar(id: number, datos: { numero?: string; tipoId?: number }): Promise<HabitacionDto> {
    await this.obtener(id)
    if (datos.tipoId !== undefined) await this.obtenerTipo(datos.tipoId)
    if (datos.numero !== undefined) {
      const existente = await this.prisma.habitacion.findUnique({ where: { numero: datos.numero.trim() } })
      if (existente && existente.id !== id) {
        throw DomainError.duplicado('HABITACION_DUPLICADA', 'Ya existe una habitación con ese número.')
      }
    }
    const fila = await this.prisma.habitacion.update({
      where: { id },
      data: {
        ...(datos.numero !== undefined ? { numero: datos.numero.trim() } : {}),
        ...(datos.tipoId !== undefined ? { tipoHabitacionId: datos.tipoId } : {}),
      },
      include: { tipoHabitacion: true },
    })
    return this.aHabitacionDto(fila)
  }

  async cambiarEstado(id: number, estado: EstadoHabitacion): Promise<HabitacionDto> {
    const actual = await this.prisma.habitacion.findUnique({ where: { id } })
    if (!actual) throw DomainError.noEncontrado('HABITACION_NO_ENCONTRADA', 'La habitación no existe.')
    if ((ESTADOS_HABITACION_NO_ASIGNABLES as readonly string[]).includes(estado)) {
      throw DomainError.operacionNoPermitida(
        'ESTADO_NO_ASIGNABLE',
        `El estado «${estado}» solo lo asigna el sistema al registrar una estancia.`,
      )
    }
    const fila = await this.prisma.habitacion.update({
      where: { id },
      data: { estadoOperativo: aEstadoHabitacionPrisma(estado) },
      include: { tipoHabitacion: true },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.HABITACION_ESTADO_CAMBIADO,
      descripcion: `La habitación ${fila.numero} cambió a «${estado}».`,
      entidad: ENTIDADES_AUDITADAS.HABITACION,
      entidadId: id,
      detalles: { anterior: aEstadoHabitacion(actual.estadoOperativo), nuevo: estado },
    })
    return this.aHabitacionDto(fila)
  }

  async habilitar(id: number, observaciones?: string): Promise<HabitacionDto> {
    const actual = await this.prisma.habitacion.findUnique({ where: { id } })
    if (!actual) throw DomainError.noEncontrado('HABITACION_NO_ENCONTRADA', 'La habitación no existe.')

    const estadoActual = aEstadoHabitacion(actual.estadoOperativo)
    if (estadoActual === ESTADOS_HABITACION.DISPONIBLE) {
      return this.obtenerHabitacionDto(id)
    }
    if (estadoActual === ESTADOS_HABITACION.OCUPADA) {
      throw DomainError.operacionNoPermitida(
        'HABITACION_OCUPADA',
        'Una habitación ocupada solo se libera al registrar el check-out.',
      )
    }

    const tipoBloqueante = estadoActual === ESTADOS_HABITACION.EN_LIMPIEZA ? 'LIMPIEZA' : 'MANTENIMIENTO'
    const pendientes = await this.prisma.tarea.count({
      where: {
        habitacionId: id,
        tipoOperacion: tipoBloqueante,
        estado: { in: ['PENDIENTE', 'EN_PROCESO'] },
      },
    })
    if (pendientes > 0) {
      throw DomainError.operacionNoPermitida(
        'TAREAS_PENDIENTES',
        'No se puede habilitar la habitación mientras existan tareas pendientes del mismo tipo.',
      )
    }

    const fila = await this.prisma.habitacion.update({
      where: { id },
      data: { estadoOperativo: 'DISPONIBLE' },
      include: { tipoHabitacion: true },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.HABITACION_HABILITADA,
      descripcion: `Se habilitó la habitación ${fila.numero}.`,
      entidad: ENTIDADES_AUDITADAS.HABITACION,
      entidadId: id,
      detalles: observaciones ? { observaciones } : null,
    })
    return this.aHabitacionDto(fila)
  }

  async disponibilidad(consulta: {
    fechaEntrada: string
    fechaSalida: string
    cantidadHuespedes: number
    tipoId?: number
  }): Promise<Array<Record<string, unknown>>> {
    exigirRangoDeEstancia(consulta.fechaEntrada, consulta.fechaSalida)

    const habitaciones = await this.prisma.habitacion.findMany({
      where: {
        ...(consulta.tipoId ? { tipoHabitacionId: consulta.tipoId } : {}),
        tipoHabitacion: { activo: true },
      },
      include: { tipoHabitacion: true },
      orderBy: { numero: 'asc' },
    })

    const reservaciones = await this.prisma.reservacion.findMany({
      where: {
        habitacionId: { in: habitaciones.map((habitacion) => habitacion.id) },
        estado: { in: ['PENDIENTE_DE_LLEGADA', 'EN_ESTANCIA'] },
        fechaEntrada: { lt: new Date(`${consulta.fechaSalida}T00:00:00Z`) },
        fechaSalida: { gt: new Date(`${consulta.fechaEntrada}T00:00:00Z`) },
      },
      select: { habitacionId: true, fechaEntrada: true, fechaSalida: true },
    })
    const ocupadas = new Set(reservaciones.map((reservacion) => reservacion.habitacionId))

    return habitaciones.map((habitacion) => {
      const estado = aEstadoHabitacion(habitacion.estadoOperativo)
      let motivo: string | undefined
      if (habitacion.tipoHabitacion.capacidadMaxima < consulta.cantidadHuespedes) {
        motivo = `La capacidad máxima es de ${habitacion.tipoHabitacion.capacidadMaxima} huéspedes.`
      } else if (estado === ESTADOS_HABITACION.EN_MANTENIMIENTO) {
        motivo = 'La habitación está en mantenimiento.'
      } else if (estado === ESTADOS_HABITACION.EN_LIMPIEZA) {
        motivo = 'La habitación está en limpieza.'
      } else if (ocupadas.has(habitacion.id)) {
        motivo = 'La habitación ya está reservada en estas fechas.'
      }
      return {
        habitacionId: habitacion.id,
        numero: habitacion.numero,
        tipoId: habitacion.tipoHabitacionId,
        tipoNombre: habitacion.tipoHabitacion.nombre,
        capacidadMaxima: habitacion.tipoHabitacion.capacidadMaxima,
        tarifaNoche: aImporte(habitacion.tipoHabitacion.tarifaNoche),
        disponible: motivo === undefined,
        ...(motivo ? { motivoNoDisponible: motivo } : {}),
      }
    })
  }

  /** Noches de una estancia (utilidad compartida por reservaciones). */
  noches(fechaEntrada: string, fechaSalida: string): number {
    return calcularNoches(fechaEntrada, fechaSalida)
  }

  private async obtenerHabitacionDto(id: number): Promise<HabitacionDto> {
    const fila = await this.prisma.habitacion.findUniqueOrThrow({
      where: { id },
      include: { tipoHabitacion: true },
    })
    return this.aHabitacionDto(fila)
  }

  private aTipoDto(fila: {
    id: number
    nombre: string
    descripcion: string | null
    capacidadMaxima: number
    tarifaNoche: { toString(): string }
    caracteristicas: unknown
    activo: boolean
    creadoEn: Date
    actualizadoEn: Date
  }): TipoHabitacionDto {
    return {
      id: fila.id,
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      capacidadMaxima: fila.capacidadMaxima,
      tarifaNoche: aImporte(fila.tarifaNoche),
      caracteristicas: Array.isArray(fila.caracteristicas)
        ? fila.caracteristicas.filter((valor): valor is string => typeof valor === 'string')
        : null,
      activo: fila.activo,
      creadoEn: aInstante(fila.creadoEn),
      actualizadoEn: aInstante(fila.actualizadoEn),
    }
  }

  private aHabitacionDto(fila: {
    id: number
    numero: string
    tipoHabitacionId: number
    estadoOperativo: Parameters<typeof aEstadoHabitacion>[0]
    creadoEn: Date
    actualizadoEn: Date
    tipoHabitacion: { nombre: string }
  }): HabitacionDto {
    const estado = aEstadoHabitacion(fila.estadoOperativo)
    return {
      id: fila.id,
      numero: fila.numero,
      tipoHabitacionId: fila.tipoHabitacionId,
      tipoId: fila.tipoHabitacionId,
      tipoNombre: fila.tipoHabitacion.nombre,
      estado,
      estadoOperativo: estado,
      creadoEn: aInstante(fila.creadoEn),
      actualizadoEn: aInstante(fila.actualizadoEn),
    }
  }
}
