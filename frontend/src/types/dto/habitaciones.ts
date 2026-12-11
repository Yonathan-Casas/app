/**
 * Contratos API de Tipos de habitación y Habitaciones físicas.
 *
 * Fuente: `backend-modelo-datos.md` (sección 2) y `backend-contratos-api.md`
 * (secciones 3 y 4).
 */

import type { EstadoHabitacion } from '../habitaciones'
import type { EstadoReservacion } from '../reservaciones'
import type { EstadoTarea, TipoOperacionTarea } from '../tareas'
import type {
  FechaApi,
  IdentificadorApi,
  ImporteApi,
  InstanteApi,
  ParametrosOrden,
  ParametrosPaginacion,
} from './comunes'

/** DTO de `TipoHabitacion` (`GET /api/tipos-habitacion`, `POST`, `PATCH`). */
export interface TipoHabitacionApi {
  id: IdentificadorApi
  nombre: string
  descripcion?: string | null
  capacidadMaxima: number
  tarifaNoche: ImporteApi
  caracteristicas?: string[] | null
  activo: boolean
  creadoEn?: InstanteApi
  actualizadoEn?: InstanteApi
}

/** Cuerpo de `POST /api/tipos-habitacion`. */
export type SolicitudCrearTipoHabitacion = {
  nombre: string
  descripcion?: string | null
  capacidadMaxima: number
  tarifaNoche: ImporteApi
  caracteristicas?: string[]
}

/** Cuerpo de `PATCH /api/tipos-habitacion/{id}`. */
export type SolicitudActualizarTipoHabitacion = {
  nombre?: string
  descripcion?: string | null
  capacidadMaxima?: number
  tarifaNoche?: ImporteApi
  caracteristicas?: string[]
}

/** Cuerpo de `PATCH /api/tipos-habitacion/{id}/tarifa`. */
export type SolicitudCambiarTarifa = {
  tarifaNoche: ImporteApi
}

/** DTO de `Habitacion` física (`GET /api/habitaciones`, `POST`, `PATCH`). */
export interface HabitacionApi {
  id: IdentificadorApi
  numero: string
  tipoHabitacionId: IdentificadorApi
  /** Alias admitido en respuestas que incluyen el identificador del tipo como `tipoId`. */
  tipoId?: IdentificadorApi
  tipoNombre: string
  /** Estado operativo oficial (`Disponible`, `Ocupada`, `En limpieza`, `En mantenimiento`). */
  estado: EstadoHabitacion
  /** Campo del modelo de datos equivalente a `estado`. */
  estadoOperativo?: EstadoHabitacion
  creadoEn?: InstanteApi
  actualizadoEn?: InstanteApi
}

/** Elemento de ocupación histórica de una habitación. */
export interface OcupacionHistorialHabitacionApi {
  reservacionId: IdentificadorApi
  huespedNombre?: string
  fechaEntrada: FechaApi
  fechaSalida: FechaApi
  estado: EstadoReservacion
}

/** Elemento de operación histórica (limpieza/mantenimiento) de una habitación. */
export interface OperacionHistorialHabitacionApi {
  tareaId: IdentificadorApi
  tipoOperacion: TipoOperacionTarea
  estado: EstadoTarea
  fecha: FechaApi
  responsableNombre?: string | null
  observaciones?: string | null
}

/** Detalle de habitación (`GET /api/habitaciones/{id}`). */
export interface HabitacionDetalleApi extends HabitacionApi {
  tipo?: TipoHabitacionApi
  historialOcupacion?: OcupacionHistorialHabitacionApi[]
  historialOperaciones?: OperacionHistorialHabitacionApi[]
}

/** Cuerpo de `POST /api/habitaciones`. */
export type SolicitudCrearHabitacion = {
  numero: string
  tipoId: IdentificadorApi
}

/** Cuerpo de `PATCH /api/habitaciones/{id}`. */
export type SolicitudActualizarHabitacion = {
  numero?: string
  tipoId?: IdentificadorApi
}

/** Cuerpo de `PATCH /api/habitaciones/{id}/estado`. */
export type SolicitudCambiarEstadoHabitacion = {
  estado: EstadoHabitacion
  motivo?: string
}

/** Cuerpo de `POST /api/habitaciones/{id}/habilitar`. */
export type SolicitudHabilitarHabitacion = {
  observaciones?: string
}

/** Parámetros de `GET /api/habitaciones/disponibilidad`. */
export type ConsultaDisponibilidad = {
  fechaEntrada: FechaApi
  fechaSalida: FechaApi
  cantidadHuespedes: number
  tipoId?: IdentificadorApi
}

/** Elemento devuelto por `GET /api/habitaciones/disponibilidad`. */
export interface DisponibilidadItemApi {
  habitacionId: IdentificadorApi
  numero: string
  tipoId: IdentificadorApi
  tipoNombre?: string
  capacidadMaxima?: number
  tarifaNoche?: ImporteApi
  disponible: boolean
  motivoNoDisponible?: string
}

/** Parámetros de consulta de `GET /api/habitaciones`. */
export type FiltrosHabitaciones = ParametrosPaginacion &
  ParametrosOrden & {
    tipoId?: IdentificadorApi
    estado?: EstadoHabitacion
    buscar?: string
  }
