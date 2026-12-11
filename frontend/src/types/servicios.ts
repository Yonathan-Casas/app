import type { Identificador, ImporteMXN } from './comunes'

/**
 * Modalidades de cobro de servicios adicionales (documento maestro, sección 12).
 * Valores exactos aprobados.
 */
export type ModalidadCobro =
  | 'Por persona'
  | 'Por noche'
  | 'Por habitación'
  | 'Por solicitud'

/**
 * Servicio adicional (documento maestro, sección 12).
 * El administrador puede crear, modificar y desactivar servicios.
 */
export interface ServicioAdicional {
  id: Identificador
  nombre: string
  /** PROVISIONAL: el documento maestro no detalla este campo para servicios. */
  descripcion?: string
  modalidadCobro: ModalidadCobro
  /** Precio vigente del servicio. No es el precio aplicado a una reservación. */
  precio: ImporteMXN
  activo: boolean
}
