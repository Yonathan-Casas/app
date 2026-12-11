/**
 * Puerto del Dashboard (capa Application).
 *
 * Define las consultas que el caso de uso necesita. La implementación Prisma
 * vive en Infrastructure (`PrismaDashboardRepository`) y es la única que
 * conoce el esquema de la base de datos. El dominio y la aplicación no
 * importan Prisma.
 */

import type { Importe } from '../../domain/common/fechas-moneda.js';
import type {
  ContadoresHabitacionesEstado,
  FiltroTareasPendientes,
  LlegadaSalidaDashboard,
  ReservacionDelDiaDashboard,
  TareaPendienteDashboard,
} from './dashboard.types.js';

/** Token de inyección del puerto. */
export const DASHBOARD_PORT = Symbol('DASHBOARD_PORT');

export interface DashboardPort {
  /**
   * Cuenta las habitaciones físicas agrupadas por estado operativo oficial.
   * Siempre devuelve los cuatro estados, con cero cuando no hay habitaciones.
   */
  contarHabitacionesPorEstado(): Promise<ContadoresHabitacionesEstado>;

  /**
   * Reservaciones relacionadas con la fecha indicada (entrada hoy, salida hoy
   * o estancia vigente hoy), excluyendo las canceladas.
   */
  listarReservacionesDelDia(hoy: string): Promise<ReservacionDelDiaDashboard[]>;

  /** Reservaciones con llegada programada para hoy y no canceladas. */
  listarLlegadas(hoy: string): Promise<LlegadaSalidaDashboard[]>;

  /** Reservaciones en estancia con salida programada para hoy (pendientes de check-out). */
  listarSalidas(hoy: string): Promise<LlegadaSalidaDashboard[]>;

  /**
   * Suma de pagos completos registrados en el intervalo `[desde, hasta)`.
   * Los importes se calculan con decimales exactos y se devuelven como cadena.
   */
  sumarIngresosDelDia(desde: Date, hasta: Date): Promise<Importe>;

  /** Tareas en estado `Pendiente` o `En proceso` según el filtro de permisos. */
  listarTareasPendientes(filtro: FiltroTareasPendientes): Promise<TareaPendienteDashboard[]>;
}
