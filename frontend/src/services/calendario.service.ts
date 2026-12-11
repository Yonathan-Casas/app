/**
 * Servicio del Calendario de reservaciones (`/api/calendario`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Las fechas viajan como
 * `AAAA-MM-DD` en America/Mexico_City, sin conversión de zona.
 */

import type { CalendarioItemApi, ConsultaCalendario } from '@/types/dto'
import { clienteHttp } from './http'

export const calendarioService = {
  /** `GET /api/calendario?desde=&hasta=&vista=` (`calendario.ver`). */
  obtener(consulta: ConsultaCalendario): Promise<CalendarioItemApi[]> {
    return clienteHttp.get<CalendarioItemApi[]>('/calendario', { parametros: consulta })
  },
}
