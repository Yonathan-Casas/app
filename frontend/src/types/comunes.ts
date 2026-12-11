/**
 * Tipos comunes del dominio de Hotel Aurea.
 *
 * Convenciones regionales (documento maestro, secciones 8.7 y 19):
 * - Idioma: español.
 * - Moneda: MXN.
 * - Zona horaria: America/Mexico_City.
 *
 * Este archivo no contiene lógica de negocio ni contratos de API.
 */

/**
 * Identificador opaco de una entidad.
 * El formato definitivo (uuid, entero, etc.) lo fija el contrato de API.
 */
export type Identificador = string

/**
 * Fecha sin hora en formato `AAAA-MM-DD`.
 * Se interpreta como fecha local de America/Mexico_City y no debe convertirse
 * a UTC, para no desplazar el día de entrada, salida o registro.
 */
export type FechaISO = string

/**
 * Fecha y hora en formato ISO 8601 en la zona America/Mexico_City.
 * El desplazamiento exacto que serializa el backend se acordará en el contrato
 * de API; el frontend no debe reinterpretar la hora local.
 */
export type FechaHoraISO = string

/** Hora del día en formato `HH:mm` (America/Mexico_City). */
export type HoraLocal = string

/**
 * Importe monetario en pesos mexicanos (MXN).
 *
 * PENDIENTE DE DEFINICIÓN: la representación exacta (entero de centavos,
 * decimal serializado o cadena) se acordará con el backend en el contrato de
 * API. Mientras tanto no se debe asumir aritmética de punto flotante ni
 * redondeos sobre este tipo.
 */
export type ImporteMXN = number
