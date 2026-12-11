/**
 * Adaptador Prisma del puerto de sesiones.
 *
 * Solo se persiste el hash SHA-256 del token opaco. Las operaciones de
 * revocación son idempotentes y no borran filas: el historial se conserva.
 */

import { Injectable } from '@nestjs/common';

import type {
  NuevaSesion,
  SesionPersistida,
} from '../../application/auth/auth.tipos.js';
import type { SesionesPort } from '../../application/auth/ports/sesiones.port.js';
import type { SesionModel } from '../../generated/prisma/models.js';
import { PrismaService } from '../persistence/prisma/prisma.service.js';

@Injectable()
export class PrismaSesionesRepositorio implements SesionesPort {
  constructor(private readonly prisma: PrismaService) {}

  async crear(datos: NuevaSesion): Promise<SesionPersistida> {
    const sesion = await this.prisma.sesion.create({ data: { ...datos } });
    return aSesionPersistida(sesion);
  }

  async buscarPorTokenHash(tokenHash: string): Promise<SesionPersistida | null> {
    const sesion = await this.prisma.sesion.findUnique({ where: { tokenHash } });
    return sesion ? aSesionPersistida(sesion) : null;
  }

  async actualizarActividad(
    id: number,
    ultimaActividad: Date,
    expiraEn: Date,
  ): Promise<void> {
    await this.prisma.sesion.update({
      where: { id },
      data: { ultimaActividad, expiraEn },
    });
  }

  async revocar(id: number, revocadaEn: Date): Promise<void> {
    await this.prisma.sesion.updateMany({
      where: { id, revocadaEn: null },
      data: { revocadaEn },
    });
  }
}

function aSesionPersistida(sesion: SesionModel): SesionPersistida {
  return {
    id: sesion.id,
    usuarioId: sesion.usuarioId,
    creadaEn: sesion.creadaEn,
    ultimaActividad: sesion.ultimaActividad,
    expiraEn: sesion.expiraEn,
    revocadaEn: sesion.revocadaEn,
  };
}
