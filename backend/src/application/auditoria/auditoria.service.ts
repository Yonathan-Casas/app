import { Injectable } from '@nestjs/common'

import { construirPagina, type Pagina } from '../common/paginacion.js'
import { DomainError } from '../../domain/common/domain-error.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import { aInstante } from '../../infrastructure/persistence/prisma/mapeos.js'

@Injectable()
export class AuditoriaService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(filtros: {
    pagina: number
    porPagina: number
    usuarioId?: number
    desde?: string
    hasta?: string
    accion?: string
  }): Promise<Pagina<Record<string, unknown>>> {
    const where: Record<string, unknown> = {}
    if (filtros.usuarioId) where.usuarioId = filtros.usuarioId
    if (filtros.accion) where.accion = filtros.accion
    if (filtros.desde || filtros.hasta) {
      where.fechaHora = {
        ...(filtros.desde ? { gte: new Date(`${filtros.desde}T00:00:00Z`) } : {}),
        ...(filtros.hasta ? { lt: new Date(`${filtros.hasta}T00:00:00Z`) } : {}),
      }
    }
    const [filas, total] = await Promise.all([
      this.prisma.registroAuditoria.findMany({
        where,
        include: { usuario: { select: { nombreCompleto: true } } },
        orderBy: { fechaHora: 'desc' },
        skip: (filtros.pagina - 1) * filtros.porPagina,
        take: filtros.porPagina,
      }),
      this.prisma.registroAuditoria.count({ where }),
    ])
    return construirPagina(
      filas.map((fila) => this.aDto(fila)),
      total,
      filtros.pagina,
      filtros.porPagina,
    )
  }

  async obtener(id: number): Promise<Record<string, unknown>> {
    const fila = await this.prisma.registroAuditoria.findUnique({
      where: { id },
      include: { usuario: { select: { nombreCompleto: true } } },
    })
    if (!fila) throw DomainError.noEncontrado('AUDITORIA_NO_ENCONTRADA', 'El registro de auditoría no existe.')
    return this.aDto(fila)
  }

  private aDto(fila: {
    id: number
    usuarioId: number | null
    accion: string
    descripcion: string
    entidad: string
    entidadId: number | null
    fechaHora: Date
    detalles: unknown
    usuario?: { nombreCompleto: string } | null
  }): Record<string, unknown> {
    return {
      id: fila.id,
      usuarioId: fila.usuarioId,
      usuarioNombre: fila.usuario?.nombreCompleto ?? null,
      accion: fila.accion,
      descripcion: fila.descripcion,
      entidad: fila.entidad,
      entidadId: fila.entidadId,
      fechaHora: aInstante(fila.fechaHora),
      detalles: fila.detalles ?? null,
    }
  }
}
