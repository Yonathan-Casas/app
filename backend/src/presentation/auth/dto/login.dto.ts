/**
 * DTO de inicio de sesión (`POST /api/auth/login`).
 *
 * El identificador (`usuario`) acepta `nombreUsuario` o `correoElectronico`
 * del empleado, según el contrato aprobado. El esquema Zod se declara como
 * `static schema` para que el pipe global lo detecte sin configuración extra.
 */

import { z } from 'zod';

export const loginSchema = z.object({
  usuario: z
    .string({ error: 'El usuario es obligatorio.' })
    .trim()
    .min(1, 'El usuario es obligatorio.')
    .max(150, 'El usuario no debe superar 150 caracteres.'),
  contrasena: z
    .string({ error: 'La contraseña es obligatoria.' })
    .min(1, 'La contraseña es obligatoria.')
    .max(200, 'La contraseña no debe superar 200 caracteres.'),
});

export type DatosLogin = z.infer<typeof loginSchema>;

export class LoginDto {
  static readonly schema = loginSchema;

  declare readonly usuario: string;
  declare readonly contrasena: string;
}
