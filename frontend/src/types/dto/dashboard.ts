/**
 * Contratos API del Dashboard (`GET /api/dashboard`).
 *
 * Fuente: `arquitectura-hotel-aurea.md` (sección 14) y
 * `backend-contratos-api.md` (secciones 3 y 4).
 * Presenta exactamente los cinco bloques aprobados con datos reales de la base
 * de datos y estados oficiales de la sección 5.1.
 */

import type { EstadoHabitacion } from '../habitaciones'
import type { ImporteApi } from './comunes'
import type { ItemLlegadaSalidaApi } from './recepcion'
import type { ReservacionApi } from './reservaciones'
import type { TareaApi } from './tareas'

/**
 * Contadores de habitaciones por estado operativo oficial.
 * Las claves respetan literalmente las etiquetas de la sección 5.1.
 */
export type ContadoresHabitacionesEstadoApi = Record<EstadoHabitacion, number>

/** Respuesta de `GET /api/dashboard`. */
export interface DashboardApi {
  /** Bloque 1: habitaciones disponibles, ocupadas, en limpieza y en mantenimiento. */
  habitacionesPorEstado: ContadoresHabitacionesEstadoApi
  /** Bloque 2: reservaciones del día. */
  reservacionesDelDia: ReservacionApi[]
  /** Bloque 3: llegadas y salidas del día. */
  llegadas: ItemLlegadaSalidaApi[]
  salidas: ItemLlegadaSalidaApi[]
  /** Bloque 4: ingresos del día en MXN (cadena decimal). */
  ingresosDelDia: ImporteApi
  /** Bloque 5: tareas pendientes (filtradas según los permisos del usuario). */
  tareasPendientes: TareaApi[]
}
