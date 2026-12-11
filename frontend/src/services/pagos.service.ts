/**
 * Servicio de Pagos (`/api/pagos`) y Cargos extraordinarios
 * (`/api/cargos-extraordinarios`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Reglas que la integración
 * respeta sin reimplementarlas:
 * - Solo se registran pagos completos en recepción; no hay anticipos,
 *   parciales ni pagos en línea. El importe lo valida el backend
 *   (`409 PAGO_PARCIAL_NO_PERMITIDO`).
 * - Un cargo extraordinario no constituye un pago.
 * - `metodoPago` y `momento` viajan tal como los define el DTO aprobado.
 */

import type {
  CargoExtraordinarioApi,
  FiltrosPagos,
  IdentificadorApi,
  PagoApi,
  PaginaApi,
  SolicitudRegistrarCargo,
  SolicitudRegistrarPago,
} from '@/types/dto'
import { clienteHttp } from './http'

/**
 * Parámetros de `GET /api/cargos-extraordinarios`.
 * Tipo local mínimo: el contrato solo admite `?reservacionId=`.
 */
export type FiltrosCargosExtraordinarios = {
  reservacionId?: IdentificadorApi
}

export const pagosService = {
  /** `GET /api/pagos` — listado paginado (`pagos.listar`). */
  listar(filtros?: FiltrosPagos): Promise<PaginaApi<PagoApi>> {
    return clienteHttp.get<PaginaApi<PagoApi>>('/pagos', { parametros: filtros })
  },

  /** `POST /api/pagos` — registro de pago completo (`pagos.registrar`). */
  registrar(solicitud: SolicitudRegistrarPago): Promise<PagoApi> {
    return clienteHttp.post<PagoApi>('/pagos', solicitud)
  },

  /** `GET /api/cargos-extraordinarios` (`cargosExtraordinarios.listar`). */
  listarCargos(filtros?: FiltrosCargosExtraordinarios): Promise<CargoExtraordinarioApi[]> {
    return clienteHttp.get<CargoExtraordinarioApi[]>('/cargos-extraordinarios', {
      parametros: filtros,
    })
  },

  /** `POST /api/cargos-extraordinarios` (`cargosExtraordinarios.registrar`). */
  registrarCargo(solicitud: SolicitudRegistrarCargo): Promise<CargoExtraordinarioApi> {
    return clienteHttp.post<CargoExtraordinarioApi>('/cargos-extraordinarios', solicitud)
  },
}
