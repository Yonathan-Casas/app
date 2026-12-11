/**
 * Paginación y filtros comunes de los listados administrativos.
 *
 * Contrato aprobado (`backend-contratos-api.md`):
 * `?pagina=1&porPagina=20` (máximo 100) y respuesta
 * `{ datos, pagina, porPagina, total }`.
 */

import { z } from 'zod'

import { esFechaCalendario } from '../../domain/common/fechas-moneda.js'

/** Página de resultados del contrato de la API. */
export interface Pagina<T> {
  readonly datos: T[]
  readonly pagina: number
  readonly porPagina: number
  readonly total: number
}

/** Construye la respuesta paginada. */
export function construirPagina<T>(
  datos: T[],
  total: number,
  pagina: number,
  porPagina: number,
): Pagina<T> {
  return { datos, pagina, porPagina, total }
}

/** Dirección de ordenamiento admitida. */
export const DIRECCIONES_ORDEN = ['asc', 'desc'] as const
export type DireccionOrden = (typeof DIRECCIONES_ORDEN)[number]

/** Esquema de paginación reutilizable. */
export const esquemaPaginacion = {
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
}

/** Esquema de ordenamiento reutilizable (el campo se valida por listado). */
export const esquemaOrden = {
  ordenarPor: z.string().trim().min(1).optional(),
  direccion: z.enum(DIRECCIONES_ORDEN).default('asc'),
}

/** Fecha de calendario opcional para filtros `desde`/`hasta`. */
export const fechaCalendarioOpcional = z
  .string()
  .trim()
  .refine((valor) => esFechaCalendario(valor), {
    message: 'La fecha debe tener el formato AAAA-MM-DD y ser una fecha real.',
  })
  .optional()

/** Identificador numérico opcional en query (`?tipoId=`). */
export const idOpcional = z.coerce.number().int().positive().optional()

/** Booleano opcional en query (`?activo=true|false`). */
export const booleanoOpcional = z
  .enum(['true', 'false'])
  .transform((valor) => valor === 'true')
  .optional()

/** Texto libre opcional (`?buscar=`). */
export const textoOpcional = z.string().trim().min(1).max(150).optional()
