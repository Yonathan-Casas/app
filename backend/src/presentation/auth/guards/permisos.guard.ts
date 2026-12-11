/**
 * Guard global de permisos por operación.
 *
 * Lee la metadata de `@RequierePermiso(...)` y compara las claves exigidas con
 * los permisos efectivos calculados por el backend en esa misma solicitud
 * (perfil + ajustes personalizados). No confía en el rol ni en datos enviados
 * por el frontend, de modo que una revocación de permisos aplica de inmediato.
 *
 * - Sin `@RequierePermiso`: basta una sesión válida (guard de sesión).
 * - Con permisos faltantes: 403 `SIN_PERMISO`.
 */

import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { DomainError } from '../../../domain/common/domain-error.js';
import { CLAVE_RUTA_PUBLICA } from '../decoradores/ruta-publica.decorator.js';
import { CLAVE_PERMISOS_REQUERIDOS } from '../decoradores/requiere-permiso.decorator.js';
import type { SolicitudAutenticada } from '../solicitud-autenticada.js';

@Injectable()
export class PermisosGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexto: ExecutionContext): boolean {
    const rutaPublica = this.reflector.getAllAndOverride<boolean>(CLAVE_RUTA_PUBLICA, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);

    if (rutaPublica) return true;

    const requeridos =
      this.reflector.getAllAndOverride<readonly string[]>(CLAVE_PERMISOS_REQUERIDOS, [
        contexto.getHandler(),
        contexto.getClass(),
      ]) ?? [];

    if (requeridos.length === 0) return true;

    const solicitud = contexto.switchToHttp().getRequest<SolicitudAutenticada>();
    const autenticacion = solicitud.autenticacion;

    if (!autenticacion) {
      throw DomainError.accesoNoAutorizado(
        'SESION_NO_VALIDA',
        'No hay una sesión activa. Inicie sesión nuevamente.',
      );
    }

    const faltantes = requeridos.filter(
      (permiso) => !autenticacion.permisos.includes(permiso),
    );

    if (faltantes.length > 0) {
      throw DomainError.sinPermiso(
        'SIN_PERMISO',
        'No tiene permiso para realizar esta operación.',
        // Los detalles no exponen datos internos: solo las claves del catálogo.
        faltantes.map((permiso) => ({ mensaje: `Permiso requerido: ${permiso}.` })),
      );
    }

    return true;
  }
}
