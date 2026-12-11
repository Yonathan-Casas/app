/**
 * Servicio de Huéspedes (`/api/huespedes`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Los huéspedes son registros
 * administrativos sin credenciales de acceso. No existe borrado físico: solo
 * alta y actualización.
 */

import type {
  FiltrosHuespedes,
  HuespedApi,
  HuespedDetalleApi,
  IdentificadorApi,
  PaginaApi,
  SolicitudActualizarHuesped,
  SolicitudCrearHuesped,
} from '@/types/dto'
import { clienteHttp } from './http'

export const huespedesService = {
  /** `GET /api/huespedes` — listado paginado (`huespedes.listar`). */
  listar(filtros?: FiltrosHuespedes): Promise<PaginaApi<HuespedApi>> {
    return clienteHttp.get<PaginaApi<HuespedApi>>('/huespedes', { parametros: filtros })
  },

  /** `GET /api/huespedes/{id}` — detalle con historial de reservaciones. */
  obtener(id: IdentificadorApi): Promise<HuespedDetalleApi> {
    return clienteHttp.get<HuespedDetalleApi>(`/huespedes/${id}`)
  },

  /** `POST /api/huespedes` — alta (`huespedes.crear`). */
  crear(solicitud: SolicitudCrearHuesped): Promise<HuespedApi> {
    return clienteHttp.post<HuespedApi>('/huespedes', solicitud)
  },

  /** `PATCH /api/huespedes/{id}` — actualización parcial (`huespedes.actualizar`). */
  actualizar(id: IdentificadorApi, solicitud: SolicitudActualizarHuesped): Promise<HuespedApi> {
    return clienteHttp.patch<HuespedApi>(`/huespedes/${id}`, solicitud)
  },
}
