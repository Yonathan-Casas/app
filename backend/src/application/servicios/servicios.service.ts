import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { DomainError } from '../../domain/common/domain-error.js'
import { esImportePositivo, normalizarImporte } from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import { aImporte, aInstante, aModalidad, aModalidadPrisma } from '../../infrastructure/persistence/prisma/mapeos.js'

export interface ServicioDto {
  id: number
  nombre: string
  descripcion: string | null
  precio: string
  modalidad: string
  activo: boolean
  creadoEn: string
  actualizadoEn: string
}

@Injectable()
export class ServiciosService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async listar(): Promise<ServicioDto[]> {
    const filas = await this.prisma.servicioAdicional.findMany({ orderBy: { nombre: 'asc' } })
    return filas.map((fila) => this.aDto(fila))
  }

  async crear(datos: {
    nombre: string
    descripcion?: string | null
    precio: string
    modalidad: string
  }): Promise<ServicioDto> {
    if (!esImportePositivo(datos.precio)) {
      throw DomainError.datosInvalidos('PRECIO_INVALIDO', 'El precio debe ser mayor que cero.')
    }
    const fila = await this.prisma.servicioAdicional.create({
      data: {
        nombre: datos.nombre.trim(),
        descripcion: datos.descripcion?.trim() || null,
        precio: normalizarImporte(datos.precio),
        modalidad: aModalidadPrisma(datos.modalidad as never),
      },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.SERVICIO_CREADO,
      descripcion: `Se creó el servicio ${fila.nombre}.`,
      entidad: ENTIDADES_AUDITADAS.SERVICIO,
      entidadId: fila.id,
    })
    return this.aDto(fila)
  }

  async actualizar(
    id: number,
    datos: { nombre?: string; descripcion?: string | null; precio?: string; modalidad?: string },
  ): Promise<ServicioDto> {
    await this.obtener(id)
    if (datos.precio !== undefined && !esImportePositivo(datos.precio)) {
      throw DomainError.datosInvalidos('PRECIO_INVALIDO', 'El precio debe ser mayor que cero.')
    }
    const fila = await this.prisma.servicioAdicional.update({
      where: { id },
      data: {
        ...(datos.nombre !== undefined ? { nombre: datos.nombre.trim() } : {}),
        ...(datos.descripcion !== undefined ? { descripcion: datos.descripcion?.trim() || null } : {}),
        ...(datos.precio !== undefined ? { precio: normalizarImporte(datos.precio) } : {}),
        ...(datos.modalidad !== undefined ? { modalidad: aModalidadPrisma(datos.modalidad as never) } : {}),
      },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.SERVICIO_MODIFICADO,
      descripcion: `Se modificó el servicio ${fila.nombre}.`,
      entidad: ENTIDADES_AUDITADAS.SERVICIO,
      entidadId: id,
    })
    return this.aDto(fila)
  }

  async cambiarEstado(id: number, activo: boolean): Promise<ServicioDto> {
    const anterior = await this.obtener(id)
    const fila = await this.prisma.servicioAdicional.update({ where: { id }, data: { activo } })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.SERVICIO_DESACTIVADO,
      descripcion: `El servicio ${anterior.nombre} quedó ${activo ? 'activo' : 'desactivado'}.`,
      entidad: ENTIDADES_AUDITADAS.SERVICIO,
      entidadId: id,
    })
    return this.aDto(fila)
  }

  private async obtener(id: number): Promise<ServicioDto> {
    const fila = await this.prisma.servicioAdicional.findUnique({ where: { id } })
    if (!fila) throw DomainError.noEncontrado('SERVICIO_NO_ENCONTRADO', 'El servicio no existe.')
    return this.aDto(fila)
  }

  private aDto(fila: {
    id: number
    nombre: string
    descripcion: string | null
    precio: { toString(): string }
    modalidad: Parameters<typeof aModalidad>[0]
    activo: boolean
    creadoEn: Date
    actualizadoEn: Date
  }): ServicioDto {
    return {
      id: fila.id,
      nombre: fila.nombre,
      descripcion: fila.descripcion,
      precio: aImporte(fila.precio),
      modalidad: aModalidad(fila.modalidad),
      activo: fila.activo,
      creadoEn: aInstante(fila.creadoEn),
      actualizadoEn: aInstante(fila.actualizadoEn),
    }
  }
}
