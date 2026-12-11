import type { Identificador, ImporteMXN } from './comunes'

/**
 * Estados operativos de una habitación (documento maestro, sección 5.1).
 * Valores oficiales: no admite sinónimos, abreviaturas ni traducciones.
 */
export type EstadoHabitacion =
  | 'Disponible'
  | 'Ocupada'
  | 'En limpieza'
  | 'En mantenimiento'

/**
 * Tipo de habitación (documento maestro, sección 8).
 * La tarifa puede modificarse desde Configuración, pero las reservaciones
 * confirmadas conservan el precio acordado originalmente.
 */
export interface TipoHabitacion {
  id: Identificador
  nombre: string
  descripcion: string
  capacidadMaxima: number
  tarifaPorNoche: ImporteMXN
  caracteristicas: string[]
}

/**
 * Habitación física (documento maestro, sección 8).
 * Se mantiene separada del tipo de habitación y de la reservación.
 *
 * El historial de ocupación y operaciones se obtiene por consulta
 * (reservaciones y auditoría); no se almacena dentro de esta entidad.
 */
export interface Habitacion {
  id: Identificador
  /** Número o identificador de la habitación. */
  numero: string
  tipoHabitacionId: Identificador
  estadoOperativo: EstadoHabitacion
}
