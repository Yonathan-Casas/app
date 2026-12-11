/**
 * Permite ejecutar el endpoint aunque la cuenta tenga pendiente el cambio de
 * contraseña (`debeCambiarContrasena = true`).
 *
 * Se aplica solo a `GET /api/auth/session`, `POST /api/auth/logout` y
 * `POST /api/auth/cambiar-contrasena`, tal como exige el contrato aprobado.
 * Cualquier otra operación responde 401 `CAMBIO_CONTRASENA_REQUERIDO`.
 */

import { SetMetadata } from '@nestjs/common';

export const CLAVE_PERMITE_CONTRASENA_TEMPORAL = 'auth:permite-contrasena-temporal';

/** Autoriza la operación durante el primer acceso. */
export const PermiteContrasenaTemporal = (): MethodDecorator & ClassDecorator =>
  SetMetadata(CLAVE_PERMITE_CONTRASENA_TEMPORAL, true);
