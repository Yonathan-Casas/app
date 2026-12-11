import type { FechaHoraISO, Identificador, ImporteMXN } from './comunes'

/**
 * Pago (documento maestro, sección 11).
 *
 * Representa dinero efectivamente recibido en recepción por el importe total
 * pendiente. No existen anticipos, pagos parciales ni pagos en línea, por lo
 * que no hay saldo ni abono dentro de este tipo.
 */
export interface Pago {
  id: Identificador
  reservacionId: Identificador
  importe: ImporteMXN
  fechaHora: FechaHoraISO
  /** Usuario responsable de registrar el pago. */
  usuarioId: Identificador
  /**
   * PENDIENTE DE DEFINICIÓN: los métodos de pago específicos deben aprobarse
   * antes de implementarse (secciones 11 y 21). No se publica una lista.
   */
  metodoPago?: string
}

/**
 * Cargo adicional (documento maestro, sección 12).
 *
 * Es un importe cargado a una reservación, NO un pago recibido. No debe
 * mezclarse con `Pago` ni generar movimientos de dinero por sí mismo.
 */
export interface CargoAdicional {
  id: Identificador
  reservacionId: Identificador
  descripcion: string
  importe: ImporteMXN
  fechaHora: FechaHoraISO
  /** Usuario responsable de registrar el cargo. */
  usuarioId: Identificador
}
