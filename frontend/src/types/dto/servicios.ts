/**
 * Contratos API del catálogo de Servicios adicionales.
 *
 * Fuente: `backend-modelo-datos.md` (secciones 1, 2 y 2.1) y
 * `backend-contratos-api.md` (secciones 3 y 4).
 */

import type { ModalidadCobro } from '../servicios'
import type { IdentificadorApi, ImporteApi, InstanteApi } from './comunes'

/** DTO de `Servicio` (`GET /api/servicios`, `POST`, `PATCH`). */
export interface ServicioApi {
  id: IdentificadorApi
  nombre: string
  descripcion?: string | null
  precio: ImporteApi
  modalidad: ModalidadCobro
  activo: boolean
  creadoEn?: InstanteApi
  actualizadoEn?: InstanteApi
}

/** Cuerpo de `POST /api/servicios`. */
export type SolicitudCrearServicio = {
  nombre: string
  descripcion?: string | null
  precio: ImporteApi
  modalidad: ModalidadCobro
}

/** Cuerpo de `PATCH /api/servicios/{id}`. */
export type SolicitudActualizarServicio = {
  nombre?: string
  descripcion?: string | null
  precio?: ImporteApi
  modalidad?: ModalidadCobro
}
