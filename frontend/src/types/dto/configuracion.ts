/**
 * Contratos API de Configuración del hotel (`/api/configuracion-hotel`).
 *
 * Fuente: `arquitectura-hotel-aurea.md` (sección 19),
 * `backend-modelo-datos.md` (sección 2) y `backend-contratos-api.md` (secciones 3 y 4).
 */

import type { HoraLocal } from '../comunes'
import type { IdentificadorApi, InstanteApi } from './comunes'

/** DTO de `ConfiguracionHotel` (`GET /api/configuracion-hotel`, `PATCH`). */
export interface ConfiguracionHotelApi {
  id: IdentificadorApi
  nombre: string
  logotipoRuta?: string | null
  logotipoUrl?: string | null
  direccion?: string | null
  telefono?: string | null
  correo?: string | null
  moneda: 'MXN'
  horaCheckIn?: HoraLocal | null
  horaCheckOut?: HoraLocal | null
  idioma: 'es'
  zonaHoraria: 'America/Mexico_City'
  actualizadoEn?: InstanteApi
}

/** Cuerpo de `PATCH /api/configuracion-hotel`. */
export type SolicitudActualizarConfiguracionHotel = {
  nombre?: string
  logotipoRuta?: string | null
  direccion?: string | null
  telefono?: string | null
  correo?: string | null
  horaCheckIn?: HoraLocal | null
  horaCheckOut?: HoraLocal | null
}
