/**
 * Contratos API del módulo de Personal y usuarios (`/api/usuarios` y `/api/roles`).
 *
 * Fuente: `arquitectura-hotel-aurea.md` (sección 6),
 * `backend-modelo-datos.md` (sección 2) y `backend-contratos-api.md` (sección 4).
 * Las cuentas son creadas exclusivamente por el administrador. Nunca se exponen
 * hashes ni tokens.
 */

import type { RolUsuario } from '../roles'
import type {
  AjustePermiso,
  IdentificadorApi,
  InstanteApi,
  ParametrosOrden,
  ParametrosPaginacion,
} from './comunes'

/** DTO de `Rol` (`GET /api/roles`). */
export interface RolApi {
  id: IdentificadorApi
  nombre: RolUsuario
  descripcion?: string | null
  activo?: boolean
  permisosPorDefecto?: string[]
}

/** DTO de `Usuario` (`GET /api/usuarios`, `GET /api/usuarios/{id}`, `PATCH`). */
export interface UsuarioApi {
  id: IdentificadorApi
  nombreCompleto: string
  nombreUsuario: string
  correoElectronico?: string | null
  rolId?: IdentificadorApi
  rol: RolUsuario
  activo: boolean
  debeCambiarContrasena: boolean
  permisosEfectivos?: string[]
  ajustesPermisos?: AjustePermiso[]
  creadoEn?: InstanteApi
  actualizadoEn?: InstanteApi
}

/** Cuerpo de `POST /api/usuarios`. */
export type SolicitudCrearUsuario = {
  nombreCompleto: string
  nombreUsuario: string
  correoElectronico?: string | null
  rol: RolUsuario
  permisosAjustados?: AjustePermiso[]
}

/**
 * Respuesta de `POST /api/usuarios`.
 * `contrasenaTemporal` se entrega una sola vez y fuerza `debeCambiarContrasena = true`.
 */
export interface RespuestaCrearUsuario {
  usuario: UsuarioApi
  contrasenaTemporal: string
}

/** Cuerpo de `PATCH /api/usuarios/{id}`. */
export type SolicitudActualizarUsuario = {
  nombreCompleto?: string
  nombreUsuario?: string
  correoElectronico?: string | null
  rol?: RolUsuario
}

/** Cuerpo de `PATCH /api/usuarios/{id}/permisos`. */
export type SolicitudAjustarPermisos = {
  ajustes: AjustePermiso[]
}

/** Respuesta de `POST /api/usuarios/{id}/restablecer-contrasena`. */
export interface RespuestaRestablecerContrasena {
  contrasenaTemporal: string
}

/** Parámetros de consulta de `GET /api/usuarios`. */
export type FiltrosUsuarios = ParametrosPaginacion &
  ParametrosOrden & {
    activo?: boolean
    rol?: RolUsuario
    buscar?: string
  }
