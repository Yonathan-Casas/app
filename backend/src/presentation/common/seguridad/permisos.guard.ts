/**
 * Guard de permisos de operación.
 *
 * Comprueba las claves declaradas con `@RequierePermiso(...)` contra los
 * permisos efectivos de la sesión (`request.usuario.permisos`). No resuelve la
 * sesión: esa responsabilidad es del módulo de Autenticación; este guard solo
 * autoriza la operación concreta. Si la sesión aún no expone `permisos`, aplica
 * la matriz por defecto del perfil (nunca concede de más).
 *
 * Responde 401 si no hay identidad y 403 `SIN_PERMISO` si falta una clave.
 */

import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'

import { DomainError } from '../../../domain/common/domain-error.js'
import {
  permisosPorDefecto,
  type PermisoClave,
} from '../../../domain/common/permisos-catalogo.js'
import { REQUIERE_PERMISO_KEY } from '../seguridad/requiere-permiso.decorator.js'
import {
  normalizarPerfil,
  type UsuarioSesion,
} from '../seguridad/usuario-actual.decorator.js'

interface SolicitudConUsuario {
  usuario?: UsuarioSesion
  user?: UsuarioSesion
}

@Injectable()
export class PermisosGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexto: ExecutionContext): boolean {
    const requeridas =
      this.reflector.getAllAndOverride<readonly PermisoClave[]>(REQUIERE_PERMISO_KEY, [
        contexto.getHandler(),
        contexto.getClass(),
      ]) ?? []

    if (requeridas.length === 0) return true

    const solicitud = contexto.switchToHttp().getRequest<SolicitudConUsuario>()
    const usuario = solicitud.usuario ?? solicitud.user
    if (!usuario || typeof usuario.id !== 'number') {
      throw DomainError.accesoNoAutorizado(
        'SESION_NO_VALIDA',
        'La sesión no es válida o ha expirado.',
      )
    }

    const permisos: readonly string[] = Array.isArray(usuario.permisos)
      ? usuario.permisos
      : this.permisosDelPerfil(usuario)

    const faltante = requeridas.find((clave) => !permisos.includes(clave))
    if (faltante) {
      throw DomainError.sinPermiso(
        'SIN_PERMISO',
        'No tiene permiso para realizar esta operación.',
      )
    }
    return true
  }

  private permisosDelPerfil(usuario: UsuarioSesion): readonly string[] {
    const perfil = normalizarPerfil(usuario.perfil)
    return perfil ? permisosPorDefecto(perfil) : []
  }
}
