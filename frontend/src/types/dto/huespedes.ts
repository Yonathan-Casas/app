/**
 * Contratos API del módulo de Huéspedes.
 *
 * Fuente: `backend-modelo-datos.md` (sección 2) y `backend-contratos-api.md`
 * (secciones 3 y 4). Los huéspedes son registros administrativos y no tienen
 * credenciales de acceso.
 */

import type { EstadoReservacion } from '../reservaciones'
import type {
  FechaApi,
  IdentificadorApi,
  ImporteApi,
  InstanteApi,
  ParametrosOrden,
  ParametrosPaginacion,
} from './comunes'

/** Resumen de reservación incluido en el historial del detalle de un huésped. */
export interface ReservacionHistorialHuespedApi {
  id: IdentificadorApi
  habitacionId: IdentificadorApi
  numeroHabitacion?: string
  fechaEntrada: FechaApi
  fechaSalida: FechaApi
  cantidadHuespedes: number
  estado: EstadoReservacion
  tarifaPorNocheAcordada: ImporteApi
  totalAcordado?: ImporteApi
  motivoCancelacion?: string | null
  canceladaEn?: InstanteApi | null
}

/** Entidad `Huesped` expuesta por la API (`GET /api/huespedes`, `POST`, `PATCH`). */
export interface HuespedApi {
  id: IdentificadorApi
  nombreCompleto: string
  telefono: string
  correo?: string | null
  tipoDocumento?: string | null
  numeroDocumento?: string | null
  creadoEn?: InstanteApi
  actualizadoEn?: InstanteApi
}

/** Detalle de huésped con historial de reservaciones (`GET /api/huespedes/{id}`). */
export interface HuespedDetalleApi extends HuespedApi {
  reservaciones: ReservacionHistorialHuespedApi[]
}

/** Cuerpo de `POST /api/huespedes`. */
export type SolicitudCrearHuesped = {
  nombreCompleto: string
  telefono: string
  correo?: string | null
  tipoDocumento?: string | null
  numeroDocumento?: string | null
}

/** Cuerpo de `PATCH /api/huespedes/{id}`. */
export type SolicitudActualizarHuesped = {
  nombreCompleto?: string
  telefono?: string
  correo?: string | null
  tipoDocumento?: string | null
  numeroDocumento?: string | null
}

/** Parámetros de consulta de `GET /api/huespedes`. */
export type FiltrosHuespedes = ParametrosPaginacion &
  ParametrosOrden & {
    buscar?: string
    telefono?: string
    numeroDocumento?: string
  }
