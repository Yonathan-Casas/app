/**
 * Contratos de autenticación y sesión.
 *
 * Fuente: `backend-contratos-api.md`, sección 2 (aprobado conjuntamente).
 * Sesión mediante cookie `httpOnly` (`ha_session`, `SameSite=Lax`) y protección
 * CSRF mediante cookie `ha_csrf` / token `csrfToken` en respuesta y cabecera
 * `X-CSRF-Token` en mutaciones.
 */

import type { RolUsuario } from '../roles'
import type { IdentificadorApi, InstanteApi } from './comunes'

/**
 * Usuario resumido que devuelven login, sesión y referencias de autoría.
 */
export interface UsuarioResumenApi {
  id: IdentificadorApi
  nombre: string
  nombreUsuario: string
  perfil: RolUsuario
  /** Presente en respuestas de sesión y login (claves de `backend-permisos.md`). */
  permisos?: string[]
}

/**
 * Solicitud de inicio de sesión (`POST /api/auth/login`).
 * `usuario` acepta `nombreUsuario` o `correoElectronico` del empleado.
 */
export type SolicitudLogin = {
  usuario: string
  contrasena: string
}

/** Respuesta de `POST /api/auth/login` y `GET /api/auth/session`. */
export interface RespuestaSesion {
  usuario: UsuarioResumenApi
  permisos: string[]
  debeCambiarContrasena: boolean
  expiraEn: InstanteApi
  /** Token CSRF para adjuntar en la cabecera `X-CSRF-Token` en solicitudes mutadoras. */
  csrfToken?: string
}

/** `POST /api/auth/login` devuelve la misma forma que la sesión. */
export type RespuestaLogin = RespuestaSesion

/** Cuerpo de `POST /api/auth/primer-acceso` y `POST /api/auth/cambiar-contrasena`. */
export type SolicitudCambioContrasena = {
  contrasenaActual: string
  nuevaContrasena: string
}
