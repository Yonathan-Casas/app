/**
 * Eventos de auditoría propios de autenticación.
 *
 * El catálogo compartido `application/common/auditoria-eventos.ts` no incluye
 * todavía eventos de sesión; este archivo los fija sin modificarlo y sin crear
 * un mecanismo paralelo: se registran con el mismo `AuditPort`.
 *
 * Nunca se guardan contraseñas, hashes, tokens ni secretos en `detalles`.
 */

export const ACCIONES_AUTENTICACION = {
  SESION_INICIADA: 'SESION_INICIADA',
  SESION_FALLIDA: 'SESION_FALLIDA',
  SESION_CERRADA: 'SESION_CERRADA',
  CONTRASENA_CAMBIADA: 'CONTRASENA_CAMBIADA',
  PRIMER_ACCESO_COMPLETADO: 'PRIMER_ACCESO_COMPLETADO',
} as const;

export type AccionAutenticacion =
  (typeof ACCIONES_AUTENTICACION)[keyof typeof ACCIONES_AUTENTICACION];

/** Entidad auditada para los eventos de sesión (tabla `sesiones`). */
export const ENTIDAD_SESION = 'Sesion';

/** Entidad auditada para los eventos de cuenta (tabla `usuarios`). */
export const ENTIDAD_USUARIO = 'Usuario';
