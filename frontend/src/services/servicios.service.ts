/**
 * Servicio del catálogo de Servicios adicionales (`/api/servicios`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Los servicios no se eliminan:
 * se desactivan. Un cambio de precio no reescribe los precios ya aplicados a
 * reservaciones.
 *
 * El contrato no declara paginación para este catálogo, por lo que se tipa
 * como arreglo directo; si el backend responde `{ datos, ... }` debe
 * registrarse la discrepancia y corregirse el contrato, no el servicio.
 */

import type {
  IdentificadorApi,
  ServicioApi,
  SolicitudActualizarServicio,
  SolicitudCambioActivo,
  SolicitudCrearServicio,
} from '@/types/dto'
import { clienteHttp } from './http'

export const serviciosService = {
  /** `GET /api/servicios` (`servicios.listar`). */
  listar(): Promise<ServicioApi[]> {
    return clienteHttp.get<ServicioApi[]>('/servicios')
  },

  /** `POST /api/servicios` (`servicios.crear`). */
  crear(solicitud: SolicitudCrearServicio): Promise<ServicioApi> {
    return clienteHttp.post<ServicioApi>('/servicios', solicitud)
  },

  /** `PATCH /api/servicios/{id}` (`servicios.actualizar`). */
  actualizar(id: IdentificadorApi, solicitud: SolicitudActualizarServicio): Promise<ServicioApi> {
    return clienteHttp.patch<ServicioApi>(`/servicios/${id}`, solicitud)
  },

  /** `PATCH /api/servicios/{id}/estado` — activa o desactiva sin borrado. */
  cambiarEstado(id: IdentificadorApi, solicitud: SolicitudCambioActivo): Promise<ServicioApi> {
    return clienteHttp.patch<ServicioApi>(`/servicios/${id}/estado`, solicitud)
  },
}
