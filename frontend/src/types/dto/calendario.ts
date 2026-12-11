/**
 * Contratos API del Calendario de reservaciones (`GET /api/calendario`).
 *
 * Fuente: `arquitectura-hotel-aurea.md` (sección 15) y
 * `backend-contratos-api.md` (secciones 3 y 4).
 */

import type { EstadoReservacion } from '../reservaciones'
import type { FechaApi, IdentificadorApi } from './comunes'

/** Vistas oficiales del calendario (día, semana y mes). */
export type VistaCalendario = 'dia' | 'semana' | 'mes'

/** Elemento devuelto por `GET /api/calendario`. */
export interface CalendarioItemApi {
  reservacionId?: IdentificadorApi | null
  habitacionId: IdentificadorApi
  numeroHabitacion: string
  fechaEntrada: FechaApi
  fechaSalida: FechaApi
  estado?: EstadoReservacion | null
  disponible: boolean
}

/** Parámetros de consulta de `GET /api/calendario`. */
export type ConsultaCalendario = {
  desde: FechaApi
  hasta: FechaApi
  vista: VistaCalendario
}
