/**
 * Servicio del Dashboard (`/api/dashboard`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Un único endpoint devuelve los
 * cinco bloques aprobados con datos reales del día en America/Mexico_City.
 * `ingresosDelDia` corresponde a pagos completos registrados, no a cargos.
 */

import type { DashboardApi } from '@/types/dto'
import { clienteHttp } from './http'

export const dashboardService = {
  /** `GET /api/dashboard` (`dashboard.ver`). */
  obtener(): Promise<DashboardApi> {
    return clienteHttp.get<DashboardApi>('/dashboard')
  },
}
