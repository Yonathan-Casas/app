/**
 * Servicio de Recepción y estancias (`/api/recepcion`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. `check-in` y `check-out`
 * ejecutan transiciones de estado y auditoría en el backend; el frontend solo
 * envía el identificador de la reservación y presenta el resultado.
 */

import type {
  EstanciaApi,
  FechaApi,
  ItemLlegadaSalidaApi,
  SolicitudCheckIn,
  SolicitudCheckOut,
} from '@/types/dto'
import { clienteHttp } from './http'

/**
 * Parámetros de `GET /api/recepcion/llegadas` y `/salidas`.
 * Tipo local mínimo: el contrato solo admite `?fecha=` (por defecto hoy).
 */
export type FiltrosLlegadasSalidas = {
  fecha?: FechaApi
}

export const recepcionService = {
  /** `GET /api/recepcion/llegadas?fecha=` (`recepcion.llegadas`). */
  llegadas(filtros?: FiltrosLlegadasSalidas): Promise<ItemLlegadaSalidaApi[]> {
    return clienteHttp.get<ItemLlegadaSalidaApi[]>('/recepcion/llegadas', { parametros: filtros })
  },

  /** `GET /api/recepcion/salidas?fecha=` (`recepcion.salidas`). */
  salidas(filtros?: FiltrosLlegadasSalidas): Promise<ItemLlegadaSalidaApi[]> {
    return clienteHttp.get<ItemLlegadaSalidaApi[]>('/recepcion/salidas', { parametros: filtros })
  },

  /** `POST /api/recepcion/check-in` (`recepcion.checkin`). */
  checkIn(solicitud: SolicitudCheckIn): Promise<EstanciaApi> {
    return clienteHttp.post<EstanciaApi>('/recepcion/check-in', solicitud)
  },

  /** `POST /api/recepcion/check-out` (`recepcion.checkout`). */
  checkOut(solicitud: SolicitudCheckOut): Promise<EstanciaApi> {
    return clienteHttp.post<EstanciaApi>('/recepcion/check-out', solicitud)
  },
}
