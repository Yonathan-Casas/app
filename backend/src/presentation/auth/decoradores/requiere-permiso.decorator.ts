/**
 * Declara los permisos efectivos requeridos por un endpoint.
 *
 * El guard de permisos exige **todas** las claves indicadas y las verifica
 * contra los permisos calculados en el backend en cada solicitud (no confía en
 * el rol ni en datos del frontend). Las claves provienen del catálogo único
 * `src/domain/common/permisos-catalogo.ts`.
 */

import { SetMetadata } from '@nestjs/common';

import type { PermisoClave } from '../../../domain/common/permisos-catalogo.js';

export const CLAVE_PERMISOS_REQUERIDOS = 'auth:permisos-requeridos';

/** Exige una o más claves `modulo.accion` para ejecutar la operación. */
export const RequierePermiso = (
  ...permisos: PermisoClave[]
): MethodDecorator & ClassDecorator =>
  SetMetadata(CLAVE_PERMISOS_REQUERIDOS, permisos);
