/**
 * Barrel de contratos DTO de la API (`@/types/dto`).
 *
 * Fuente única: propuestas aprobadas conjuntamente en `docs/coordinacion/propuestas/`:
 * - `backend-modelo-datos.md`
 * - `backend-contratos-api.md`
 * - `backend-permisos.md`
 */

export type * from './comunes'
export type * from './auth'
export { CLAVES_PERMISO } from './permisos'
export type { ClavePermiso } from './permisos'
export type * from './huespedes'
export type * from './habitaciones'
export type * from './reservaciones'
export type * from './recepcion'
export { METODOS_PAGO_OFICIALES } from './pagos'
export type * from './pagos'
export type * from './servicios'
export type * from './tareas'
export type * from './dashboard'
export type * from './calendario'
export type * from './notificaciones'
export type * from './reportes'
export type * from './auditoria'
export type * from './usuarios'
export type * from './configuracion'
