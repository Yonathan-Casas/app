/**
 * Servicio de Reservaciones (`/api/reservaciones`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Reglas que la integración
 * respeta sin reimplementarlas:
 * - Una reservación corresponde a un solo huésped y a una sola habitación física.
 * - `previsualizar` no persiste nada; solo `POST /api/reservaciones` confirma.
 * - Los importes y el desglose los calcula el backend; el frontend los muestra.
 * - Las canceladas conservan su historial y no se eliminan.
 *
 * `modificar` y `cancelar` devuelven `200` con la reservación y su historial;
 * se tipa con `ReservacionDetalleApi` (reservación + desglose) porque el DTO
 * aprobado no declara un sobre con historial anidado.
 */

import type {
  DesgloseApi,
  FiltrosReservaciones,
  HistorialReservacionApi,
  IdentificadorApi,
  PaginaApi,
  ReservacionApi,
  ReservacionDetalleApi,
  RespuestaPrevisualizarReservacion,
  SolicitudCancelarReservacion,
  SolicitudCrearReservacion,
  SolicitudModificarReservacion,
  SolicitudPrevisualizarReservacion,
} from '@/types/dto'
import { clienteHttp } from './http'

export const reservacionesService = {
  /** `GET /api/reservaciones` — listado paginado (`reservaciones.listar`). */
  listar(filtros?: FiltrosReservaciones): Promise<PaginaApi<ReservacionApi>> {
    return clienteHttp.get<PaginaApi<ReservacionApi>>('/reservaciones', { parametros: filtros })
  },

  /** `GET /api/reservaciones/{id}` — detalle con desglose (`reservaciones.consultar`). */
  obtener(id: IdentificadorApi): Promise<ReservacionDetalleApi> {
    return clienteHttp.get<ReservacionDetalleApi>(`/reservaciones/${id}`)
  },

  /** `GET /api/reservaciones/{id}/historial` (`reservaciones.historial`). */
  obtenerHistorial(id: IdentificadorApi): Promise<HistorialReservacionApi[]> {
    return clienteHttp.get<HistorialReservacionApi[]>(`/reservaciones/${id}/historial`)
  },

  /**
   * `POST /api/reservaciones/previsualizar` — calcula desglose y disponibilidad
   * sin persistir nada (`reservaciones.crear`).
   */
  previsualizar(
    solicitud: SolicitudPrevisualizarReservacion,
  ): Promise<RespuestaPrevisualizarReservacion> {
    return clienteHttp.post<RespuestaPrevisualizarReservacion>(
      '/reservaciones/previsualizar',
      solicitud,
    )
  },

  /** `POST /api/reservaciones` — confirma la reservación (`201`). */
  crear(solicitud: SolicitudCrearReservacion): Promise<ReservacionDetalleApi> {
    return clienteHttp.post<ReservacionDetalleApi>('/reservaciones', solicitud)
  },

  /** `PATCH /api/reservaciones/{id}` — modificación permitida (`reservaciones.modificar`). */
  modificar(
    id: IdentificadorApi,
    solicitud: SolicitudModificarReservacion,
  ): Promise<ReservacionDetalleApi> {
    return clienteHttp.patch<ReservacionDetalleApi>(`/reservaciones/${id}`, solicitud)
  },

  /** `POST /api/reservaciones/{id}/cancelar` — motivo obligatorio (`reservaciones.cancelar`). */
  cancelar(
    id: IdentificadorApi,
    solicitud: SolicitudCancelarReservacion,
  ): Promise<ReservacionDetalleApi> {
    return clienteHttp.post<ReservacionDetalleApi>(`/reservaciones/${id}/cancelar`, solicitud)
  },

  /** `GET /api/reservaciones/{id}/desglose` — desglose económico calculado por el backend. */
  obtenerDesglose(id: IdentificadorApi): Promise<DesgloseApi> {
    return clienteHttp.get<DesgloseApi>(`/reservaciones/${id}/desglose`)
  },
}
