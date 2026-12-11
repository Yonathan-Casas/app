/**
 * Servicios de Tipos de habitación (`/api/tipos-habitacion`) y Habitaciones
 * físicas (`/api/habitaciones`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Los catálogos no se eliminan:
 * se desactivan (`activo`) y las reservaciones confirmadas conservan la tarifa
 * acordada aunque cambie la tarifa vigente.
 *
 * Convención de respuesta: el contrato indica `200` sin detallar el cuerpo en
 * las operaciones de escritura; se tipa la entidad actualizada, que es lo que
 * devuelve el backend en el resto de operaciones equivalentes.
 */

import type {
  ConsultaDisponibilidad,
  DisponibilidadItemApi,
  FiltrosHabitaciones,
  HabitacionApi,
  HabitacionDetalleApi,
  IdentificadorApi,
  PaginaApi,
  SolicitudActualizarHabitacion,
  SolicitudActualizarTipoHabitacion,
  SolicitudCambiarEstadoHabitacion,
  SolicitudCambiarTarifa,
  SolicitudCambioActivo,
  SolicitudCrearHabitacion,
  SolicitudCrearTipoHabitacion,
  SolicitudHabilitarHabitacion,
  TipoHabitacionApi,
} from '@/types/dto'
import { clienteHttp } from './http'

/**
 * Parámetros de `GET /api/tipos-habitacion`.
 * Tipo local mínimo: el DTO aprobado no define un alias de filtros para este
 * catálogo y el contrato solo admite `?activo=`.
 */
export type FiltrosTiposHabitacion = {
  activo?: boolean
}

export const tiposHabitacionService = {
  /** `GET /api/tipos-habitacion` — catálogo directo (`tiposHabitacion.listar`). */
  listar(filtros?: FiltrosTiposHabitacion): Promise<TipoHabitacionApi[]> {
    return clienteHttp.get<TipoHabitacionApi[]>('/tipos-habitacion', { parametros: filtros })
  },

  /** `GET /api/tipos-habitacion/{id}`. */
  obtener(id: IdentificadorApi): Promise<TipoHabitacionApi> {
    return clienteHttp.get<TipoHabitacionApi>(`/tipos-habitacion/${id}`)
  },

  /** `POST /api/tipos-habitacion` (`tiposHabitacion.crear`). */
  crear(solicitud: SolicitudCrearTipoHabitacion): Promise<TipoHabitacionApi> {
    return clienteHttp.post<TipoHabitacionApi>('/tipos-habitacion', solicitud)
  },

  /** `PATCH /api/tipos-habitacion/{id}` (`tiposHabitacion.actualizar`). */
  actualizar(
    id: IdentificadorApi,
    solicitud: SolicitudActualizarTipoHabitacion,
  ): Promise<TipoHabitacionApi> {
    return clienteHttp.patch<TipoHabitacionApi>(`/tipos-habitacion/${id}`, solicitud)
  },

  /** `PATCH /api/tipos-habitacion/{id}/tarifa` (`tiposHabitacion.tarifa`). */
  cambiarTarifa(id: IdentificadorApi, solicitud: SolicitudCambiarTarifa): Promise<TipoHabitacionApi> {
    return clienteHttp.patch<TipoHabitacionApi>(`/tipos-habitacion/${id}/tarifa`, solicitud)
  },

  /** `PATCH /api/tipos-habitacion/{id}/estado` — activa o desactiva sin borrado. */
  cambiarEstado(id: IdentificadorApi, solicitud: SolicitudCambioActivo): Promise<TipoHabitacionApi> {
    return clienteHttp.patch<TipoHabitacionApi>(`/tipos-habitacion/${id}/estado`, solicitud)
  },
}

export const habitacionesService = {
  /** `GET /api/habitaciones` — listado paginado (`habitaciones.listar`). */
  listar(filtros?: FiltrosHabitaciones): Promise<PaginaApi<HabitacionApi>> {
    return clienteHttp.get<PaginaApi<HabitacionApi>>('/habitaciones', { parametros: filtros })
  },

  /** `GET /api/habitaciones/{id}` — detalle con historial de ocupación y operaciones. */
  obtener(id: IdentificadorApi): Promise<HabitacionDetalleApi> {
    return clienteHttp.get<HabitacionDetalleApi>(`/habitaciones/${id}`)
  },

  /** `POST /api/habitaciones` (`habitaciones.crear`). */
  crear(solicitud: SolicitudCrearHabitacion): Promise<HabitacionApi> {
    return clienteHttp.post<HabitacionApi>('/habitaciones', solicitud)
  },

  /** `PATCH /api/habitaciones/{id}` (`habitaciones.actualizar`). */
  actualizar(id: IdentificadorApi, solicitud: SolicitudActualizarHabitacion): Promise<HabitacionApi> {
    return clienteHttp.patch<HabitacionApi>(`/habitaciones/${id}`, solicitud)
  },

  /**
   * `GET /api/habitaciones/disponibilidad` — aplica capacidad, solapamiento y
   * excluye habitaciones en limpieza o mantenimiento.
   */
  consultarDisponibilidad(consulta: ConsultaDisponibilidad): Promise<DisponibilidadItemApi[]> {
    return clienteHttp.get<DisponibilidadItemApi[]>('/habitaciones/disponibilidad', {
      parametros: consulta,
    })
  },

  /** `PATCH /api/habitaciones/{id}/estado` (`habitaciones.cambiarEstado`). */
  cambiarEstado(
    id: IdentificadorApi,
    solicitud: SolicitudCambiarEstadoHabitacion,
  ): Promise<HabitacionApi> {
    return clienteHttp.patch<HabitacionApi>(`/habitaciones/${id}/estado`, solicitud)
  },

  /**
   * `POST /api/habitaciones/{id}/habilitar` (`habitaciones.habilitar`).
   * Responde `409` si quedan tareas bloqueantes pendientes.
   */
  habilitar(id: IdentificadorApi, solicitud?: SolicitudHabilitarHabitacion): Promise<HabitacionApi> {
    return clienteHttp.post<HabitacionApi>(`/habitaciones/${id}/habilitar`, solicitud)
  },
}
