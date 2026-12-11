import type { FechaHoraISO, FechaISO, Identificador, ImporteMXN } from './comunes'
import type { ModalidadCobro } from './servicios'

/**
 * Estados de una reservación (documento maestro, sección 5.1).
 * Valores oficiales: no admite sinónimos ni traducciones.
 * No debe confundirse con el estado operativo de la habitación ni con el
 * estado de una tarea.
 */
export type EstadoReservacion =
  | 'Pendiente de llegada'
  | 'En estancia'
  | 'Finalizada'
  | 'Cancelada'

/**
 * Servicio adicional aplicado a una reservación.
 *
 * Conserva el precio y la modalidad vigentes en el momento de la aplicación,
 * de modo que un cambio posterior del servicio general no altere el acuerdo
 * (documento maestro, secciones 9 y 12).
 */
export interface ServicioAplicadoReservacion {
  id: Identificador
  servicioId: Identificador
  /** Nombre del servicio al momento de aplicarlo. */
  nombreServicio: string
  modalidadCobro: ModalidadCobro
  /** Precio unitario acordado, distinto del precio vigente del servicio. */
  precioAcordado: ImporteMXN
  cantidad: number
  /** Importe resultante de la modalidad de cobro aplicada. */
  importe: ImporteMXN
}

/**
 * Datos de cancelación (documento maestro, sección 9).
 * El motivo es obligatorio y se conservan fecha, hora y responsable.
 */
export interface CancelacionReservacion {
  motivo: string
  fechaHora: FechaHoraISO
  usuarioId: Identificador
}

/**
 * Reservación (documento maestro, secciones 9 y 10).
 *
 * Reglas reflejadas en el tipo:
 * - Corresponde a un solo huésped y a una sola habitación física.
 * - Un huésped puede tener varias reservaciones.
 * - Las canceladas no se eliminan: conservan su historial y su motivo.
 * - Los precios acordados se conservan aunque cambie la tarifa general.
 *
 * No existe una entidad `Estancia` separada: la estancia es la reservación
 * en estado `En estancia`.
 */
export interface Reservacion {
  id: Identificador
  huespedId: Identificador
  habitacionId: Identificador
  fechaEntrada: FechaISO
  fechaSalida: FechaISO
  cantidadHuespedes: number
  estado: EstadoReservacion
  /** Tarifa por noche acordada al confirmar la reservación. */
  tarifaPorNocheAcordada: ImporteMXN
  servicios: ServicioAplicadoReservacion[]
  /** Total acordado del desglose de importes de la reservación. */
  totalAcordado: ImporteMXN
  /** Presente únicamente cuando el estado es `Cancelada`. */
  cancelacion?: CancelacionReservacion
  creadaEn?: FechaHoraISO
  actualizadaEn?: FechaHoraISO
}
