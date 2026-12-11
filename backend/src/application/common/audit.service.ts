import { Injectable } from '@nestjs/common'
import type { Prisma } from '../../generated/prisma/client.js'
import type { AuditPort, EventoAuditoria } from './audit.port.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'

/**
 * Adaptador Prisma del puerto de auditoría.
 *
 * Escribe únicamente en `auditoria` (modelo `RegistroAuditoria`). No existe
 * operación de actualización ni de eliminación: el historial es de solo
 * inserción y ningún empleado puede modificarlo desde la API.
 */
@Injectable()
export class AuditService implements AuditPort {
  constructor(private readonly prisma: PrismaService) {}

  async registrar(evento: EventoAuditoria, transaccion?: unknown): Promise<void> {
    const cliente =
      (transaccion as Prisma.TransactionClient | undefined) ?? this.prisma

    await cliente.registroAuditoria.create({
      data: {
        usuarioId: evento.usuarioId ?? null,
        accion: evento.accion,
        descripcion: evento.descripcion,
        entidad: evento.entidad,
        entidadId: evento.entidadId ?? null,
        fechaHora: evento.fechaHora ?? new Date(),
        detalles:
          evento.detalles === undefined || evento.detalles === null
            ? undefined
            : (evento.detalles as Prisma.InputJsonValue),
      },
    })
  }
}
