/**
 * Contratos API de Pagos y Cargos extraordinarios.
 *
 * Fuente: `backend-modelo-datos.md` (secciones 1 y 2) y
 * `backend-contratos-api.md` (secciones 3 y 4).
 *
 * Reglas aprobadas:
 * - Solo pagos completos realizados en recepción (sin anticipos, parciales ni pagos en línea).
 * - Métodos de pago oficiales: Efectivo, Tarjeta de débito, Tarjeta de crédito y
 *   Transferencia (registro manual; sin conexión bancaria).
 */

import type {
  FechaApi,
  IdentificadorApi,
  ImporteApi,
  InstanteApi,
  ParametrosOrden,
  ParametrosPaginacion,
} from './comunes'

/** Catálogo oficial cerrado de métodos de pago aprobados el 2026-12-10. */
export const METODOS_PAGO_OFICIALES = [
  'Efectivo',
  'Tarjeta de débito',
  'Tarjeta de crédito',
  'Transferencia',
] as const

export type MetodoPagoOficial = (typeof METODOS_PAGO_OFICIALES)[number]

/** Momento del registro del pago en recepción. */
export type MomentoPago = 'alLlegar' | 'alSalir'

/** DTO de `Pago` (`GET /api/pagos`, `POST /api/pagos`). */
export interface PagoApi {
  id: IdentificadorApi
  reservacionId: IdentificadorApi
  importe: ImporteApi
  fechaHora: InstanteApi
  usuarioResponsableId: IdentificadorApi
  usuarioResponsableNombre?: string
  metodoPago: MetodoPagoOficial
  momento?: MomentoPago
}

/** Cuerpo de `POST /api/pagos`. */
export type SolicitudRegistrarPago = {
  reservacionId: IdentificadorApi
  importe: ImporteApi
  metodoPago: MetodoPagoOficial
  momento: MomentoPago
}

/** DTO de `CargoExtraordinario` (`GET /api/cargos-extraordinarios`, `POST`). */
export interface CargoExtraordinarioApi {
  id: IdentificadorApi
  reservacionId: IdentificadorApi
  descripcion: string
  importe: ImporteApi
  fechaHora: InstanteApi
  usuarioId: IdentificadorApi
  usuarioNombre?: string
}

/** Cuerpo de `POST /api/cargos-extraordinarios`. */
export type SolicitudRegistrarCargo = {
  reservacionId: IdentificadorApi
  descripcion: string
  importe: ImporteApi
}

/** Parámetros de consulta de `GET /api/pagos`. */
export type FiltrosPagos = ParametrosPaginacion &
  ParametrosOrden & {
    reservacionId?: IdentificadorApi
    desde?: FechaApi
    hasta?: FechaApi
  }
