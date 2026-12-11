import type { FechaHoraISO, Identificador } from './comunes'

/**
 * Tipos de documento admitidos (documento maestro, sección 7).
 *
 * PROVISIONAL: el documento cita estos valores como ejemplos («INE, pasaporte,
 * identificación extranjera u otro documento oficial»). El catálogo definitivo
 * se cerrará con el backend en el contrato de API.
 */
export type TipoDocumentoHuesped =
  | 'INE'
  | 'Pasaporte'
  | 'Identificación extranjera'
  | 'Otro documento oficial'

/**
 * Huésped: persona registrada para gestionar sus reservaciones y estancias.
 * No tiene cuenta de acceso ni credenciales (documento maestro, secciones 7 y 20.5).
 *
 * El historial de reservaciones, habitaciones ocupadas, fechas, estados y
 * cancelaciones se obtiene por consulta; no se almacena dentro de esta entidad.
 */
export interface Huesped {
  id: Identificador
  /** Obligatorio. */
  nombreCompleto: string
  /** Obligatorio. */
  telefono: string
  /** Opcional. */
  correoElectronico?: string
  /** Opcional. */
  tipoDocumento?: TipoDocumentoHuesped
  /** Opcional. */
  numeroDocumento?: string
  creadoEn?: FechaHoraISO
  actualizadoEn?: FechaHoraISO
}
