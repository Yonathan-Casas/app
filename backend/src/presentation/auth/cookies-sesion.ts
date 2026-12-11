/**
 * Utilidades de cookies de sesión y CSRF.
 *
 * Decisión aprobada: sesión opaca en cookie `ha_session` (`httpOnly`,
 * `SameSite=Lax`) y token CSRF en cookie `ha_csrf` (`httpOnly`,
 * `SameSite=Lax`); el frontend obtiene el valor CSRF en el cuerpo de
 * `POST /api/auth/login` y `GET /api/auth/session` porque la cookie es
 * httpOnly. `Secure` se activa solo en entornos desplegados (producción).
 *
 * No se fija `maxAge`: la vigencia real la decide el backend con
 * `ultimaActividad` (30 minutos deslizantes). Una cookie de navegador evita
 * sugerir una duración absoluta no aprobada.
 */

import type { CookieOptions, Response } from 'express';

import type { OpcionesAutenticacion } from '../../application/auth/auth.opciones.js';

function opcionesBase(opciones: OpcionesAutenticacion): CookieOptions {
  return {
    httpOnly: true,
    secure: opciones.cookiesSeguras,
    sameSite: 'lax',
    path: '/',
  };
}

/** Emite las cookies de sesión y CSRF tras un inicio de sesión válido. */
export function establecerCookiesSesion(
  respuesta: Response,
  opciones: OpcionesAutenticacion,
  tokenSesion: string,
  csrfToken: string,
): void {
  respuesta.cookie(opciones.nombreCookieSesion, tokenSesion, opcionesBase(opciones));
  respuesta.cookie(opciones.nombreCookieCsrf, csrfToken, opcionesBase(opciones));
}

/** Invalida las cookies del navegador (cierre, sesión vencida o inválida). */
export function limpiarCookiesSesion(
  respuesta: Response,
  opciones: OpcionesAutenticacion,
): void {
  const base = opcionesBase(opciones);
  respuesta.clearCookie(opciones.nombreCookieSesion, base);
  respuesta.clearCookie(opciones.nombreCookieCsrf, base);
}
