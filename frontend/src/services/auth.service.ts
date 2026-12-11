/**
 * Servicio de autenticación y sesión (`/api/auth`).
 *
 * Fuente: `backend-contratos-api.md`, sección 2 (aprobado conjuntamente).
 * La sesión vive en la cookie `httpOnly` `ha_session`; este servicio no
 * almacena credenciales ni tokens de sesión. El `csrfToken` que devuelve
 * `login`/`session` se conserva solo en memoria dentro del cliente HTTP, como
 * respaldo cuando la cookie `ha_csrf` no es legible desde JavaScript.
 *
 * La protección de rutas, el cierre por inactividad y el estado de sesión son
 * responsabilidad del agente de Autenticación del frontend.
 */

import type {
  RespuestaLogin,
  RespuestaSesion,
  SolicitudCambioContrasena,
  SolicitudLogin,
} from '@/types/dto'
import { clienteHttp, establecerTokenCsrf, limpiarTokenCsrf } from './http'

export const authService = {
  /** `POST /api/auth/login` — público. */
  async iniciarSesion(solicitud: SolicitudLogin): Promise<RespuestaLogin> {
    const respuesta = await clienteHttp.post<RespuestaLogin>('/auth/login', solicitud)
    establecerTokenCsrf(respuesta?.csrfToken)
    return respuesta
  },

  /** `GET /api/auth/session` — sesión vigente (`auth.sesion`). */
  async consultarSesion(): Promise<RespuestaSesion> {
    const respuesta = await clienteHttp.get<RespuestaSesion>('/auth/session')
    establecerTokenCsrf(respuesta?.csrfToken)
    return respuesta
  },

  /** `POST /api/auth/logout` — revoca la sesión actual (`204`). */
  async cerrarSesion(): Promise<void> {
    try {
      await clienteHttp.post<void>('/auth/logout')
    } finally {
      limpiarTokenCsrf()
    }
  },

  /** `POST /api/auth/primer-acceso` — establece la contraseña personal (`204`). */
  primerAcceso(solicitud: SolicitudCambioContrasena): Promise<void> {
    return clienteHttp.post<void>('/auth/primer-acceso', solicitud)
  },

  /** `POST /api/auth/cambiar-contrasena` (`204`). */
  cambiarContrasena(solicitud: SolicitudCambioContrasena): Promise<void> {
    return clienteHttp.post<void>('/auth/cambiar-contrasena', solicitud)
  },
}
