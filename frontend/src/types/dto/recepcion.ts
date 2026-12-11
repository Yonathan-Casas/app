/**
 * Contratos API del módulo de Recepción y estancias.
 *
 * Fuente: `backend-modelo-datos.md` (sección 2) y `backend-contratos-api.md`
 * (secciones 3 y 4).
 */

import type { EstadoHabitacion } from '../habitaciones'
import type { EstadoReservacion } from '../reservaciones'
import type { FechaApi, IdentificadorApi, ImporteApi, InstanteApi } from './comunes'

/** DTO de `Estancia` devuelto al ejecutar `check-in` o `check-out`. */
export interface EstanciaApi {
  id: IdentificadorApi
  reservacionId: IdentificadorApi
  checkInEn: InstanteApi
  checkOutEn?: InstanteApi | null
  usuarioCheckInId: IdentificadorApi
  usuarioCheckOutId?: IdentificadorApi | null
}

/** Elemento de los listados `GET /api/recepcion/llegadas` y `GET /api/recepcion/salidas`. */
export interface ItemLlegadaSalidaApi {
  reservacionId: IdentificadorApi
  fechaEntrada: FechaApi
  fechaSalida: FechaApi
  cantidadHuespedes: number
  estadoReservacion: EstadoReservacion
  huesped: {
    id: IdentificadorApi
    nombreCompleto: string
    telefono: string
  }
  habitacion: {
    id: IdentificadorApi
    numero: string
    tipoNombre: string
    estado: EstadoHabitacion
  }
  pendientePago?: ImporteApi
  estancia?: EstanciaApi | null
}

/** Cuerpo de `POST /api/recepcion/check-in`. */
export type SolicitudCheckIn = {
  reservacionId: IdentificadorApi
}

/** Cuerpo de `POST /api/recepcion/check-out`. */
export type SolicitudCheckOut = {
  reservacionId: IdentificadorApi
}
