/**
 * Adaptador Prisma del puerto de cuentas usadas por autenticación.
 *
 * - Usa el `PrismaService` compartido (`@Global`); no crea otra conexión.
 * - Calcula los permisos efectivos en cada consulta: permisos del perfil menos
 *   revocaciones más concesiones del usuario, ignorando permisos inactivos.
 *   Por eso un cambio de permisos surte efecto en la siguiente solicitud.
 * - No expone el hash fuera del caso de uso; el mapeo lo conserva solo en el
 *   objeto interno `UsuarioAutenticable`.
 */

import { Injectable } from '@nestjs/common';

import type { UsuariosAuthPort } from '../../application/auth/ports/usuarios-auth.port.js';
import type { UsuarioAutenticable } from '../../application/auth/auth.tipos.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../persistence/prisma/prisma.service.js';
import { ETIQUETA_PERFIL } from './mapeo-perfil.js';

const INCLUIR_PERMISOS = {
  rol: { include: { permisos: { include: { permiso: true } } } },
  permisosPersonalizados: { include: { permiso: true } },
} as const satisfies Prisma.UsuarioInclude;

type UsuarioConPermisos = Prisma.UsuarioGetPayload<{
  include: {
    rol: { include: { permisos: { include: { permiso: true } } } };
    permisosPersonalizados: { include: { permiso: true } };
  };
}>;

@Injectable()
export class PrismaUsuariosAuthRepositorio implements UsuariosAuthPort {
  constructor(private readonly prisma: PrismaService) {}

  async buscarPorIdentificador(identificador: string): Promise<UsuarioAutenticable | null> {
    const usuario = await this.prisma.usuario.findFirst({
      where: {
        OR: [
          { nombreUsuario: { equals: identificador, mode: 'insensitive' } },
          { correoElectronico: { equals: identificador, mode: 'insensitive' } },
        ],
      },
      include: INCLUIR_PERMISOS,
    });

    return usuario ? aUsuarioAutenticable(usuario) : null;
  }

  async buscarPorId(id: number): Promise<UsuarioAutenticable | null> {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
      include: INCLUIR_PERMISOS,
    });

    return usuario ? aUsuarioAutenticable(usuario) : null;
  }

  async actualizarContrasena(
    id: number,
    hashContrasena: string,
    debeCambiarContrasena: boolean,
  ): Promise<void> {
    await this.prisma.usuario.update({
      where: { id },
      data: { hashContrasena, debeCambiarContrasena },
    });
  }
}

/** Traduce el registro de Prisma al modelo de autenticación. */
function aUsuarioAutenticable(usuario: UsuarioConPermisos): UsuarioAutenticable {
  const permisos = new Set<string>();

  for (const asignacion of usuario.rol.permisos) {
    if (asignacion.permiso.activo) permisos.add(asignacion.permiso.clave);
  }

  for (const ajuste of usuario.permisosPersonalizados) {
    if (!ajuste.permiso.activo) continue;
    if (ajuste.efecto === 'CONCEDER') {
      permisos.add(ajuste.permiso.clave);
    } else {
      permisos.delete(ajuste.permiso.clave);
    }
  }

  return {
    id: usuario.id,
    nombreCompleto: usuario.nombreCompleto,
    nombreUsuario: usuario.nombreUsuario,
    correoElectronico: usuario.correoElectronico,
    perfil: ETIQUETA_PERFIL[usuario.rol.nombre],
    hashContrasena: usuario.hashContrasena,
    debeCambiarContrasena: usuario.debeCambiarContrasena,
    activo: usuario.activo,
    permisos: [...permisos].sort(),
  };
}
