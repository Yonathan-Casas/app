/**
 * Opciones de autenticación resueltas desde el entorno validado.
 *
 * Se inyectan en los casos de uso y en la capa de presentación mediante el
 * token `AUTH_OPTIONS`, de modo que Application no dependa de `@nestjs/config`
 * ni lea `process.env` directamente.
 */

export interface OpcionesAutenticacion {
  /** Minutos de inactividad admitidos antes de invalidar la sesión (30). */
  readonly inactividadMinutos: number;
  /** Nombre de la cookie de sesión opaca (`ha_session`). */
  readonly nombreCookieSesion: string;
  /** Nombre de la cookie CSRF (`ha_csrf`). */
  readonly nombreCookieCsrf: string;
  /** Nombre de la cabecera CSRF (`X-CSRF-Token`). */
  readonly nombreCabeceraCsrf: string;
  /** `Secure` solo en entornos desplegados sobre HTTPS. */
  readonly cookiesSeguras: boolean;
}

/** Token de inyección de las opciones de autenticación. */
export const AUTH_OPTIONS = Symbol('AUTH_OPTIONS');
