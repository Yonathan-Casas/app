/**
 * Servicio de Limpieza y mantenimiento (`/api/tareas`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Los perfiles operativos solo
 * pueden cambiar el estado de sus propias tareas; el backend valida el permiso
 * efectivo (`tareas.actualizar` frente a `tareas.actualizarPropias`).
 *
 * La tarea de limpieza generada por un check-out la crea el backend; este
 * servicio no la duplica.
 */

import type {
  FiltrosTareas,
  IdentificadorApi,
  PaginaApi,
  SolicitudAsignarTarea,
  SolicitudCambiarEstadoTarea,
  SolicitudCrearTarea,
  TareaApi,
} from '@/types/dto'
import { clienteHttp } from './http'

/**
 * Parámetros de `GET /api/tareas/mias`.
 * Tipo local mínimo: el contrato solo admite `?estado=`.
 */
export type FiltrosTareasPropias = {
  estado?: FiltrosTareas['estado']
}

export const tareasService = {
  /** `GET /api/tareas` — listado paginado (`tareas.listar`). */
  listar(filtros?: FiltrosTareas): Promise<PaginaApi<TareaApi>> {
    return clienteHttp.get<PaginaApi<TareaApi>>('/tareas', { parametros: filtros })
  },

  /**
   * `GET /api/tareas/mias` — tareas asignadas al usuario y de su tipo de
   * operación (`tareas.listarPropias`). El contrato no declara paginación.
   */
  listarMias(filtros?: FiltrosTareasPropias): Promise<TareaApi[]> {
    return clienteHttp.get<TareaApi[]>('/tareas/mias', { parametros: filtros })
  },

  /** `POST /api/tareas` (`tareas.crear`). */
  crear(solicitud: SolicitudCrearTarea): Promise<TareaApi> {
    return clienteHttp.post<TareaApi>('/tareas', solicitud)
  },

  /** `PATCH /api/tareas/{id}/asignar` (`tareas.asignar`). */
  asignar(id: IdentificadorApi, solicitud: SolicitudAsignarTarea): Promise<TareaApi> {
    return clienteHttp.patch<TareaApi>(`/tareas/${id}/asignar`, solicitud)
  },

  /** `PATCH /api/tareas/{id}/estado` (`tareas.actualizar` / `tareas.actualizarPropias`). */
  cambiarEstado(id: IdentificadorApi, solicitud: SolicitudCambiarEstadoTarea): Promise<TareaApi> {
    return clienteHttp.patch<TareaApi>(`/tareas/${id}/estado`, solicitud)
  },

  /** `GET /api/habitaciones/{id}/tareas` — historial de operaciones de la habitación. */
  listarPorHabitacion(habitacionId: IdentificadorApi): Promise<TareaApi[]> {
    return clienteHttp.get<TareaApi[]>(`/habitaciones/${habitacionId}/tareas`)
  },
}
