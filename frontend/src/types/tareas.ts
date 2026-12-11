import type { FechaISO, Identificador } from './comunes'

/**
 * Estados de una tarea de limpieza o mantenimiento
 * (documento maestro, sección 5.1). Valores oficiales.
 *
 * No debe confundirse con el estado operativo de la habitación ni con el
 * estado de una reservación.
 */
export type EstadoTarea = 'Pendiente' | 'En proceso' | 'Completada'

/**
 * Tipo de operación de una tarea (documento maestro, sección 13).
 * Los dos tipos aprobados corresponden a los módulos de limpieza y
 * mantenimiento; no se definen subtipos en la primera versión.
 */
export type TipoOperacionTarea = 'Limpieza' | 'Mantenimiento'

/**
 * Campos comunes de una tarea (documento maestro, sección 13):
 * habitación relacionada, tipo de operación, responsable, fecha,
 * observaciones y estado.
 */
interface TareaBase {
  id: Identificador
  /** Habitación física a la que pertenece la tarea. */
  habitacionId: Identificador
  /**
   * Empleado responsable. PROVISIONAL: el documento permite crear tareas y
   * asignarlas a empleados, pero no aclara si toda tarea debe tener
   * responsable desde su creación.
   */
  responsableId?: Identificador
  fecha: FechaISO
  observaciones?: string
  estado: EstadoTarea
}

/** Tarea de limpieza. Se genera al completar un check-out (sección 10). */
export interface TareaLimpieza extends TareaBase {
  tipoOperacion: 'Limpieza'
}

/** Tarea de mantenimiento. */
export interface TareaMantenimiento extends TareaBase {
  tipoOperacion: 'Mantenimiento'
}

/** Tarea de limpieza o mantenimiento, discriminada por `tipoOperacion`. */
export type Tarea = TareaLimpieza | TareaMantenimiento
