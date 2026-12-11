/**
 * DTO de cambio de contraseña (`POST /api/auth/cambiar-contrasena`).
 *
 * Cubre el cambio voluntario y el primer acceso. La longitud mínima (8) se
 * valida aquí; la regla completa (al menos una letra y un número) vive en el
 * dominio (`domain/auth/contrasena.ts`) para no duplicar la política.
 */

import { z } from 'zod';

import { LONGITUD_MINIMA_CONTRASENA } from '../../../domain/auth/contrasena.js';

export const cambiarContrasenaSchema = z.object({
  contrasenaActual: z
    .string({ error: 'La contraseña actual es obligatoria.' })
    .min(1, 'La contraseña actual es obligatoria.')
    .max(200, 'La contraseña actual no debe superar 200 caracteres.'),
  nuevaContrasena: z
    .string({ error: 'La nueva contraseña es obligatoria.' })
    .min(
      LONGITUD_MINIMA_CONTRASENA,
      `La nueva contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`,
    )
    .max(200, 'La nueva contraseña no debe superar 200 caracteres.'),
});

export type DatosCambiarContrasena = z.infer<typeof cambiarContrasenaSchema>;

export class CambiarContrasenaDto {
  static readonly schema = cambiarContrasenaSchema;

  declare readonly contrasenaActual: string;
  declare readonly nuevaContrasena: string;
}
