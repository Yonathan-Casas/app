import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { construirPagina, type Pagina } from '../common/paginacion.js'
import { DomainError } from '../../domain/common/domain-error.js'
import {
  ESTADOS_TAREA,
  TIPOS_OPERACION_TAREA,
  type EstadoTarea,
  type TipoOperacionTarea,
} from '../../domain/common/estados-oficiales.js'
import { hoyEnElHotel } from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import {
  aEstadoTarea,
  aEstadoTareaPrisma,
  aFechaCalendarioDesdeDate,
  aInstante,
  aTipoOperacion,
  aTipoOperacionPrisma,
} from '../../infrastructure/persistence/prisma/mapeos.js'

function comoFecha(valor: string): Date {
  return new Date(`${valor}T00:00:00Z`)
}

@Injectable()
export class TareasService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async listar(filtros: {
    pagina: number
    porPagina: number
    habitacionId?: number
    responsableId?: number
    estado?: EstadoTarea
    tipoOperacion?: TipoOperacionTarea
    fecha?: string
  }): Promise<Pagina<Record<string, unknown>>> {
    const where: Record<string, unknown> = {}
    if (filtros.habitacionId) where.habitacionId = filtros.habitacionId
    if (filtros.responsableId) where.responsableId = filtros.responsableId
    if (filtros.estado) where.estado = aEstadoTareaPrisma(filtros.estado)
    if (filtros.tipoOperacion) where.tipoOperacion = aTipoOperacionPrisma(filtros.tipoOperacion)
    if (filtros.fecha) where.fecha = comoFecha(filtros.fecha)

    const [filas, total] = await Promise.all([
      this.prisma.tarea.findMany({
        where,
        include: { habitacion: { include: { tipoHabitacion: true } }, responsable: true },
        orderBy: { fecha: 'desc' },
        skip: (filtros.pagina - 1) * filtros.porPagina,
        take: filtros.porPagina,
      }),
      this.prisma.tarea.count({ where }),
    ])
    return construirPagina(
      filas.map((fila) => this.aDto(fila)),
      total,
      filtros.pagina,
      filtros.porPagina,
    )
  }

  async mias(usuarioId: number, estado?: EstadoTarea): Promise<Array<Record<string, unknown>>> {
    const usuario = await this.prisma.usuario.findUnique({ where: { id: usuarioId }, include: { rol: true } })
    const perfil = usuario?.rol.nombre ?? ''
    const tipos: Array<'LIMPIEZA' | 'MANTENIMIENTO'> = []
    if (perfil === 'LIMPIEZA') tipos.push('LIMPIEZA')
    else if (perfil === 'MANTENIMIENTO') tipos.push('MANTENIMIENTO')
    else tipos.push('LIMPIEZA', 'MANTENIMIENTO')

    const filas = await this.prisma.tarea.findMany({
      where: {
        responsableId: usuarioId,
        tipoOperacion: { in: tipos },
        ...(estado ? { estado: aEstadoTareaPrisma(estado) } : {}),
      },
      include: { habitacion: { include: { tipoHabitacion: true } }, responsable: true },
      orderBy: [{ fecha: 'asc' }, { id: 'asc' }],
    })
    return filas.map((fila) => this.aDto(fila))
  }

  async crear(
    datos: {
      habitacionId: number
      tipoOperacion: TipoOperacionTarea
      responsableId?: number | null
      fecha: string
      observaciones?: string | null
    },
    usuarioId: number,
  ): Promise<Record<string, unknown>> {
    const habitacion = await this.prisma.habitacion.findUnique({ where: { id: datos.habitacionId } })
    if (!habitacion) throw DomainError.noEncontrado('HABITACION_NO_ENCONTRADA', 'La habitación no existe.')
    if (datos.responsableId) await this.exigirResponsable(datos.responsableId)

    const fila = await this.prisma.tarea.create({
      data: {
        habitacionId: datos.habitacionId,
        tipoOperacion: aTipoOperacionPrisma(datos.tipoOperacion),
        responsableId: datos.responsableId ?? null,
        fecha: comoFecha(datos.fecha),
        observaciones: datos.observaciones?.trim() || null,
        creadaPorId: usuarioId,
        estado: 'PENDIENTE',
      },
      include: { habitacion: { include: { tipoHabitacion: true } }, responsable: true },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.TAREA_CREADA,
      descripcion: `Se creó una tarea de ${datos.tipoOperacion.toLowerCase()} para la habitación ${fila.habitacion.numero}.`,
      entidad: ENTIDADES_AUDITADAS.TAREA,
      entidadId: fila.id,
    })
    return this.aDto(fila)
  }

  async asignar(id: number, responsableId: number): Promise<Record<string, unknown>> {
    const tarea = await this.obtener(id)
    if (aEstadoTarea(tarea.estado) === ESTADOS_TAREA.COMPLETADA) {
      throw DomainError.operacionNoPermitida('TAREA_COMPLETADA', 'No se puede asignar una tarea completada.')
    }
    await this.exigirResponsable(responsableId)
    const fila = await this.prisma.tarea.update({
      where: { id },
      data: { responsableId },
      include: { habitacion: { include: { tipoHabitacion: true } }, responsable: true },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.TAREA_ASIGNADA,
      descripcion: `Se asignó la tarea ${id} a ${fila.responsable?.nombreCompleto ?? responsableId}.`,
      entidad: ENTIDADES_AUDITADAS.TAREA,
      entidadId: id,
    })
    return this.aDto(fila)
  }

  async cambiarEstado(
    id: number,
    estado: EstadoTarea,
    usuario: { id: number; permisos: readonly string[] },
  ): Promise<Record<string, unknown>> {
    const tarea = await this.obtener(id)
    const puedeTodas = usuario.permisos.includes('tareas.actualizar')
    const puedePropias = usuario.permisos.includes('tareas.actualizarPropias')
    if (!puedeTodas && !(puedePropias && tarea.responsableId === usuario.id)) {
      throw DomainError.sinPermiso()
    }
    const actual = aEstadoTarea(tarea.estado)
    if (actual === ESTADOS_TAREA.COMPLETADA) {
      throw DomainError.operacionNoPermitida('TAREA_COMPLETADA', 'La tarea ya está completada.')
    }

    const fila = await this.prisma.$transaction(async (tx) => {
      const actualizada = await tx.tarea.update({
        where: { id },
        data: {
          estado: aEstadoTareaPrisma(estado),
          completadaEn: estado === ESTADOS_TAREA.COMPLETADA ? new Date() : null,
        },
        include: { habitacion: { include: { tipoHabitacion: true } }, responsable: true },
      })

      if (estado === ESTADOS_TAREA.COMPLETADA) {
        const tipoOperacion = aTipoOperacion(actualizada.tipoOperacion)
        const estadoHabitacionBloqueante = tipoOperacion === TIPOS_OPERACION_TAREA.LIMPIEZA ? 'EN_LIMPIEZA' : 'EN_MANTENIMIENTO'
        if (actualizada.habitacion.estadoOperativo === estadoHabitacionBloqueante) {
          const pendientes = await tx.tarea.count({
            where: {
              habitacionId: actualizada.habitacionId,
              tipoOperacion: actualizada.tipoOperacion,
              estado: { in: ['PENDIENTE', 'EN_PROCESO'] },
            },
          })
          if (pendientes === 0) {
            await tx.habitacion.update({
              where: { id: actualizada.habitacionId },
              data: { estadoOperativo: 'DISPONIBLE' },
            })
          }
        }
      }
      return actualizada
    })

    if (estado === ESTADOS_TAREA.COMPLETADA) {
      await this.auditoria.registrar({
        accion: ACCIONES_AUDITORIA.TAREA_FINALIZADA,
        descripcion: `Se completó la tarea ${id} de la habitación ${fila.habitacion.numero}.`,
        entidad: ENTIDADES_AUDITADAS.TAREA,
        entidadId: id,
      })
    }
    return this.aDto(fila)
  }

  private async exigirResponsable(id: number): Promise<void> {
    const responsable = await this.prisma.usuario.findUnique({ where: { id } })
    if (!responsable || !responsable.activo) {
      throw DomainError.datosInvalidos('RESPONSABLE_INVALIDO', 'El responsable indicado no existe o está inactivo.')
    }
  }

  private async obtener(id: number) {
    const fila = await this.prisma.tarea.findUnique({ where: { id } })
    if (!fila) throw DomainError.noEncontrado('TAREA_NO_ENCONTRADA', 'La tarea no existe.')
    return fila
  }

  private aDto(fila: {
    id: number
    habitacionId: number
    tipoOperacion: Parameters<typeof aTipoOperacion>[0]
    responsableId: number | null
    fecha: Date
    observaciones: string | null
    estado: Parameters<typeof aEstadoTarea>[0]
    creadaPorId: number
    completadaEn: Date | null
    creadoEn: Date
    actualizadoEn: Date
    habitacion?: { numero: string; tipoHabitacion?: { nombre: string } }
    responsable?: { nombreCompleto: string } | null
  }): Record<string, unknown> {
    return {
      id: fila.id,
      habitacionId: fila.habitacionId,
      numeroHabitacion: fila.habitacion?.numero,
      tipoHabitacionNombre: fila.habitacion?.tipoHabitacion?.nombre,
      tipoOperacion: aTipoOperacion(fila.tipoOperacion),
      responsableId: fila.responsableId,
      responsableNombre: fila.responsable?.nombreCompleto ?? null,
      fecha: aFechaCalendarioDesdeDate(fila.fecha),
      observaciones: fila.observaciones,
      estado: aEstadoTarea(fila.estado),
      creadaPorId: fila.creadaPorId,
      completadaEn: fila.completadaEn ? aInstante(fila.completadaEn) : null,
      creadoEn: aInstante(fila.creadoEn),
      actualizadoEn: aInstante(fila.actualizadoEn),
      ...(fila.fecha && aFechaCalendarioDesdeDate(fila.fecha) === hoyEnElHotel() ? { esDeHoy: true } : {}),
    }
  }
}
