/**
 * Reglas de dominio de la sesión autenticada de Hotel Aurea.
 *
 * Decisión aprobada (bitácora 2026-12-10):
 * - La sesión es opaca y revocable; vive en la tabla `sesiones`.
 * - Se cierra automáticamente tras 30 minutos de inactividad
 *   (`SESSION_INACTIVIDAD_MINUTOS`, por defecto 30). No se restaura sola.
 * - `expiraEn` es el instante límite de inactividad y se desplaza con cada
 *   solicitud autenticada válida. No existe una duración absoluta distinta:
 *   no se inventa un TTL de JWT ni una política por dispositivo.
 *
 * Este archivo es dominio puro: no depende de NestJS, Prisma ni Express.
 */

/** Milisegundos de un minuto (ventana de inactividad). */
export const MILISEGUNDOS_POR_MINUTO = 60_000;

/**
 * Ventana mínima de una sesión para evaluar su vigencia.
 * Las fechas son instantes UTC (`Date`).
 */
export interface VentanaSesion {
  readonly ultimaActividad: Date;
  readonly expiraEn: Date;
  readonly revocadaEn?: Date | null;
}

/**
 * Calcula el instante de expiración por inactividad a partir del último
 * instante de actividad válida.
 */
export function calcularExpiracionSesion(
  ultimaActividad: Date,
  inactividadMinutos: number,
): Date {
  return new Date(ultimaActividad.getTime() + inactividadMinutos * MILISEGUNDOS_POR_MINUTO);
}

/**
 * Indica si la sesión ya no autoriza solicitudes por inactividad.
 *
 * - Una sesión revocada está siempre fuera de vigencia.
 * - La comparación usa el límite exacto: cumplidos los minutos de inactividad
 *   la sesión deja de ser válida.
 */
export function sesionExpiradaPorInactividad(
  sesion: VentanaSesion,
  ahora: Date,
  inactividadMinutos: number,
): boolean {
  if (sesion.revocadaEn) return true;
  const limite = calcularExpiracionSesion(sesion.ultimaActividad, inactividadMinutos);
  return ahora.getTime() >= limite.getTime() || ahora.getTime() >= sesion.expiraEn.getTime();
}
