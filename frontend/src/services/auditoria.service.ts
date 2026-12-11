/**
 * Servicio de Historial de actividad y auditoría (`/api/auditoria`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Solo lectura: el frontend no
 * modifica ni elimina registros de auditoría.
 */

import type { AuditoriaApi, FiltrosAuditoria, PaginaApi } from '@/types/dto'
import { clienteHttp } from './http'

export const auditoriaService = {
  /** `GET /api/auditoria` — listado paginado (`auditoria.ver`). */
  listar(filtros?: FiltrosAuditoria): Promise<PaginaApi<AuditoriaApi>> {
    return clienteHttp.get<PaginaApi<AuditoriaApi>>('/auditoria', { parametros: filtros })
  },
}
