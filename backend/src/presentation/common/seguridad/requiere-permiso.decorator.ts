/**
 * Decorador de permisos por operación.
 *
 * Declara sobre el manejador (o el controlador) las claves `modulo.accion`
 * que exige la operación, tomadas del catálogo aprobado
 * (`domain/common/permisos-catalogo.ts`). El `PermisosGuard` de
 * `presentation/common/seguridad` lee esta metadata y compara con los permisos
 * efectivos de la sesión que publique el módulo de Autenticación en
 * `request.usuario.permisos`.
 */

import { SetMetadata } from '@nestjs/common'

import type { PermisoClave } from '../../../domain/common/permisos-catalogo.js'

/**
 * Clave de metadata usada por el guard de permisos.
 *
 * Se unifica con la clave del módulo de Autenticación para que el `APP_GUARD`
 * global y los guards locales lean la misma metadata y no existan dos
 * catálogos de permisos en paralelo.
 */
export const REQUIERE_PERMISO_KEY = 'auth:permisos-requeridos'

/**
 * Exige todas las claves indicadas para acceder a la operación.
 * Uso: `@RequierePermiso('reservaciones.crear')`.
 */
export const RequierePermiso = (...claves: PermisoClave[]): MethodDecorator & ClassDecorator =>
  SetMetadata(REQUIERE_PERMISO_KEY, claves)
