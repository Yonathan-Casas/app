/**
 * Marca un endpoint como público.
 *
 * Solo debe usarse en rutas expresamente aprobadas. En Hotel Aurea la única
 * ruta pública es `POST /api/auth/login`: no existe registro público, registro
 * de huéspedes ni recuperación pública de contraseñas.
 */

import { SetMetadata } from '@nestjs/common';

export const CLAVE_RUTA_PUBLICA = 'auth:ruta-publica';

/** Declara el endpoint (o controlador) como no autenticado. */
export const RutaPublica = (): MethodDecorator & ClassDecorator =>
  SetMetadata(CLAVE_RUTA_PUBLICA, true);
