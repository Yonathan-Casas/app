/**
 * Contratos API del módulo de Historial de actividad y auditoría (`GET /api/auditoria`).
 *
 * Fuente: `arquitectura-hotel-aurea.md` (sección 18),
 * `backend-modelo-datos.md` (sección 2) y `backend-contratos-api.md` (secciones 3 y 4).
 * Solo lectura: ningún empleado puede modificar ni eliminar registros de auditoría.
 */

import type {
  FechaApi,
  IdentificadorApi,
  InstanteApi,
  ParametrosOrden,
  ParametrosPaginacion,
} from './comunes'

/** DTO de `Auditoria` (`GET /api/auditoria`). */
export interface AuditoriaApi {
  id: IdentificadorApi
  usuarioId?: IdentificadorApi | null
  usuarioNombre?: string | null
  accion: string
  descripcion: string
  entidad: string
  entidadId?: IdentificadorApi | null
  fechaHora: InstanteApi
  detalles?: Record<string, unknown> | null
}

/** Parámetros de consulta de `GET /api/auditoria`. */
export type FiltrosAuditoria = ParametrosPaginacion &
  ParametrosOrden & {
    usuarioId?: IdentificadorApi
    desde?: FechaApi
    hasta?: FechaApi
    accion?: string
  }
