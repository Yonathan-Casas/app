/**
 * Contratos API del módulo de Limpieza y mantenimiento (Tareas).
 *
 * Fuente: `backend-modelo-datos.md` (sección 2) y `backend-contratos-api.md`
 * (secciones 3 y 4).
 */

import type { EstadoTarea, TipoOperacionTarea } from '../tareas'
import type {
  FechaApi,
  IdentificadorApi,
  InstanteApi,
  ParametrosOrden,
  ParametrosPaginacion,
} from './comunes'

/** DTO de `Tarea` (`GET /api/tareas`, `GET /api/tareas/mias`, `POST`, `PATCH`). */
export interface TareaApi {
  id: IdentificadorApi
  habitacionId: IdentificadorApi
  numeroHabitacion?: string
  tipoHabitacionNombre?: string
  tipoOperacion: TipoOperacionTarea
  responsableId?: IdentificadorApi | null
  responsableNombre?: string | null
  fecha: FechaApi
  observaciones?: string | null
  estado: EstadoTarea
  creadaPorId: IdentificadorApi
  completadaEn?: InstanteApi | null
  creadoEn?: InstanteApi
  actualizadoEn?: InstanteApi
}

/** Cuerpo de `POST /api/tareas`. */
export type SolicitudCrearTarea = {
  habitacionId: IdentificadorApi
  tipoOperacion: TipoOperacionTarea
  responsableId?: IdentificadorApi | null
  fecha: FechaApi
  observaciones?: string | null
}

/** Cuerpo de `PATCH /api/tareas/{id}/asignar`. */
export type SolicitudAsignarTarea = {
  responsableId: IdentificadorApi
}

/** Cuerpo de `PATCH /api/tareas/{id}/estado`. */
export type SolicitudCambiarEstadoTarea = {
  estado: EstadoTarea
}

/** Parámetros de consulta de `GET /api/tareas` y `GET /api/tareas/mias`. */
export type FiltrosTareas = ParametrosPaginacion &
  ParametrosOrden & {
    habitacionId?: IdentificadorApi
    responsableId?: IdentificadorApi
    estado?: EstadoTarea
    tipoOperacion?: TipoOperacionTarea
    fecha?: FechaApi
  }
