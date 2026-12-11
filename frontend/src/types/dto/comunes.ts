/**
 * Tipos comunes de los contratos de solicitud y respuesta de la API.
 *
 * Fuente: `docs/coordinacion/propuestas/backend-contratos-api.md` (contrato
 * aprobado conjuntamente por Frontend y Backend).
 *
 * Diferencias deliberadas con `@/types` (tipos de dominio):
 * - `IdentificadorApi` es numérico (`number`), correspondiente al `id` entero
 *   autoincremental del modelo de datos.
 * - `ImporteApi` es una cadena decimal con dos posiciones (`"1580.00"`). El
 *   backend calcula todos los importes y el frontend nunca recalcula el total
 *   de una reservación confirmada.
 */

import type { FechaHoraISO, FechaISO } from '../comunes'

/** Identificador expuesto por la API (entero autoincremental). */
export type IdentificadorApi = number

/** Importe monetario serializado como cadena decimal de dos posiciones. */
export type ImporteApi = string

/** Fecha de calendario `AAAA-MM-DD` en America/Mexico_City. */
export type FechaApi = FechaISO

/** Instante ISO 8601 con desfase (America/Mexico_City). */
export type InstanteApi = FechaHoraISO

/** Elemento de `detalles` en el sobre de error (errores de validación). */
export interface DetalleErrorApi {
  campo: string
  mensaje: string
}

/**
 * Sobre uniforme de error de la API (todas las respuestas no exitosas).
 * En tiempo de ejecución se representa con `ErrorApi` (`@/services/http`).
 */
export interface SobreErrorApi {
  codigo: string
  mensaje: string
  detalles?: DetalleErrorApi[]
  correlationId?: string
}

/** Respuesta paginada `{ datos, pagina, porPagina, total }` (`porPagina` máx. 100). */
export interface PaginaApi<T> {
  datos: T[]
  pagina: number
  porPagina: number
  total: number
}

/** Parámetros de paginación aceptados por los listados. */
export type ParametrosPaginacion = {
  pagina?: number
  porPagina?: number
}

/** Dirección de ordenamiento permitida por el contrato. */
export type DireccionOrden = 'asc' | 'desc'

/** Parámetros de ordenamiento aceptados por los listados. */
export type ParametrosOrden = {
  ordenarPor?: string
  direccion?: DireccionOrden
}

/** Solicitud de activación/desactivación (sin borrado físico). */
export type SolicitudCambioActivo = {
  activo: boolean
}

/** Ajuste de permiso personalizado por usuario. */
export type AjustePermiso = {
  clave: string
  efecto: 'CONCEDER' | 'REVOCAR'
}

/** Respuesta de las operaciones que devuelven permisos efectivos. */
export type RespuestaPermisos = {
  permisos: string[]
}
