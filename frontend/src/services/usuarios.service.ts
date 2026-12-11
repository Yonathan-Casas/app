/**
 * Servicio de Personal y usuarios (`/api/usuarios`) y catálogo de perfiles
 * (`/api/roles`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Las cuentas las crea
 * exclusivamente el administrador; la contraseña temporal se devuelve una sola
 * vez y debe mostrarse sin registrarla ni persistirla. No hay registro público.
 */

import type {
  FiltrosUsuarios,
  IdentificadorApi,
  PaginaApi,
  RespuestaCrearUsuario,
  RespuestaPermisos,
  RespuestaRestablecerContrasena,
  RolApi,
  SolicitudActualizarUsuario,
  SolicitudAjustarPermisos,
  SolicitudCambioActivo,
  SolicitudCrearUsuario,
  UsuarioApi,
} from '@/types/dto'
import { clienteHttp } from './http'

export const usuariosService = {
  /** `GET /api/usuarios` — listado paginado sin hashes ni tokens (`usuarios.listar`). */
  listar(filtros?: FiltrosUsuarios): Promise<PaginaApi<UsuarioApi>> {
    return clienteHttp.get<PaginaApi<UsuarioApi>>('/usuarios', { parametros: filtros })
  },

  /** `GET /api/usuarios/{id}`. */
  obtener(id: IdentificadorApi): Promise<UsuarioApi> {
    return clienteHttp.get<UsuarioApi>(`/usuarios/${id}`)
  },

  /** `POST /api/usuarios` — alta con contraseña temporal de un solo uso (`usuarios.crear`). */
  crear(solicitud: SolicitudCrearUsuario): Promise<RespuestaCrearUsuario> {
    return clienteHttp.post<RespuestaCrearUsuario>('/usuarios', solicitud)
  },

  /** `PATCH /api/usuarios/{id}` — datos del empleado (`usuarios.actualizar`). */
  actualizar(id: IdentificadorApi, solicitud: SolicitudActualizarUsuario): Promise<UsuarioApi> {
    return clienteHttp.patch<UsuarioApi>(`/usuarios/${id}`, solicitud)
  },

  /** `PATCH /api/usuarios/{id}/estado` — afecta sesiones vigentes (`usuarios.activarDesactivar`). */
  cambiarEstado(id: IdentificadorApi, solicitud: SolicitudCambioActivo): Promise<UsuarioApi> {
    return clienteHttp.patch<UsuarioApi>(`/usuarios/${id}/estado`, solicitud)
  },

  /** `PATCH /api/usuarios/{id}/permisos` — concede o revoca claves (`usuarios.permisos`). */
  ajustarPermisos(
    id: IdentificadorApi,
    solicitud: SolicitudAjustarPermisos,
  ): Promise<RespuestaPermisos> {
    return clienteHttp.patch<RespuestaPermisos>(`/usuarios/${id}/permisos`, solicitud)
  },

  /** `POST /api/usuarios/{id}/restablecer-contrasena` (`usuarios.restablecerContrasena`). */
  restablecerContrasena(id: IdentificadorApi): Promise<RespuestaRestablecerContrasena> {
    return clienteHttp.post<RespuestaRestablecerContrasena>(
      `/usuarios/${id}/restablecer-contrasena`,
    )
  },

  /** `GET /api/roles` — los cuatro perfiles con etiquetas oficiales (`roles.listar`). */
  listarRoles(): Promise<RolApi[]> {
    return clienteHttp.get<RolApi[]>('/roles')
  },
}
