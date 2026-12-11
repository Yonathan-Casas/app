/**
 * Tipos de salida del Dashboard (capa Application).
 *
 * Contrato: `frontend/src/types/dto/dashboard.ts` (`DashboardApi`) y
 * `docs/coordinacion/propuestas/backend-contratos-api.md` (sección 3).
 * Se replica aquí sin importar el frontend para mantener el backend
 * autocontenido y las capas desacopladas.
 *
 * Los importes son cadenas decimales con dos posiciones; las fechas de
 * calendario son `AAAA-MM-DD` y los instantes ISO 8601 en UTC.
 */

import type {
  EstadoHabitacion,
  EstadoReservacion,
  EstadoTarea,
  PerfilUsuario,
  TipoOperacionTarea,
} from '../../domain/common/estados-oficiales.js';
import type { Importe } from '../../domain/common/fechas-moneda.js';

/** Identificador expuesto por la API (entero autoincremental). */
export type IdentificadorDashboard = number;

/** Fecha de calendario `AAAA-MM-DD` en la zona del hotel. */
export type FechaDashboard = string;

/** Instante ISO 8601 (`Date#toISOString`). */
export type InstanteDashboard = string;

/** Contadores de habitaciones por cada estado operativo oficial. */
export type ContadoresHabitacionesEstado = Record<EstadoHabitacion, number>;

/** Resumen del huésped incluido en el Dashboard (sin datos innecesarios). */
export interface HuespedResumenDashboard {
  id: IdentificadorDashboard;
  nombreCompleto: string;
  telefono: string;
  correo?: string | null;
}

/** Resumen de la habitación física incluida en el Dashboard. */
export interface HabitacionResumenDashboard {
  id: IdentificadorDashboard;
  numero: string;
  tipoHabitacionId: IdentificadorDashboard;
  tipoNombre: string;
  estado: EstadoHabitacion;
}

/** Reservación relacionada con el día actual (bloque 2). */
export interface ReservacionDelDiaDashboard {
  id: IdentificadorDashboard;
  huespedId: IdentificadorDashboard;
  habitacionId: IdentificadorDashboard;
  fechaEntrada: FechaDashboard;
  fechaSalida: FechaDashboard;
  cantidadHuespedes: number;
  tarifaPorNocheAcordada: Importe;
  totalAcordado: Importe;
  estado: EstadoReservacion;
  motivoCancelacion: string | null;
  canceladaEn: InstanteDashboard | null;
  creadaPorId: IdentificadorDashboard;
  creadoEn: InstanteDashboard;
  actualizadoEn: InstanteDashboard;
  huesped: HuespedResumenDashboard;
  habitacion: HabitacionResumenDashboard;
}

/** Elemento de los bloques de llegadas y salidas (bloque 3). */
export interface LlegadaSalidaDashboard {
  reservacionId: IdentificadorDashboard;
  fechaEntrada: FechaDashboard;
  fechaSalida: FechaDashboard;
  cantidadHuespedes: number;
  estadoReservacion: EstadoReservacion;
  huesped: {
    id: IdentificadorDashboard;
    nombreCompleto: string;
    telefono: string;
  };
  habitacion: {
    id: IdentificadorDashboard;
    numero: string;
    tipoNombre: string;
    estado: EstadoHabitacion;
  };
}

/** Tarea pendiente o en proceso (bloque 5). */
export interface TareaPendienteDashboard {
  id: IdentificadorDashboard;
  habitacionId: IdentificadorDashboard;
  numeroHabitacion: string;
  tipoHabitacionNombre: string;
  tipoOperacion: TipoOperacionTarea;
  responsableId: IdentificadorDashboard | null;
  responsableNombre: string | null;
  fecha: FechaDashboard;
  observaciones: string | null;
  estado: EstadoTarea;
  creadaPorId: IdentificadorDashboard;
  completadaEn: InstanteDashboard | null;
  creadoEn: InstanteDashboard;
  actualizadoEn: InstanteDashboard;
}

/**
 * Respuesta completa de `GET /api/dashboard`: exactamente los cinco bloques
 * aprobados de la sección 14 del documento maestro.
 */
export interface DashboardResumen {
  /** Bloque 1: habitaciones por estado operativo oficial. */
  habitacionesPorEstado: ContadoresHabitacionesEstado;
  /** Bloque 2: reservaciones relacionadas con la fecha actual del hotel. */
  reservacionesDelDia: ReservacionDelDiaDashboard[];
  /** Bloque 3a: llegadas programadas para hoy. */
  llegadas: LlegadaSalidaDashboard[];
  /** Bloque 3b: salidas de hoy pendientes de check-out. */
  salidas: LlegadaSalidaDashboard[];
  /** Bloque 4: suma de pagos completos registrados hoy (MXN). */
  ingresosDelDia: Importe;
  /** Bloque 5: tareas pendientes o en proceso, filtradas por permisos. */
  tareasPendientes: TareaPendienteDashboard[];
}

/**
 * Contexto del usuario autenticado que consume el Dashboard.
 * La identidad y los permisos efectivos los resuelve Autenticación Backend;
 * el Dashboard nunca confía en identificadores enviados por el frontend.
 */
export interface SolicitanteDashboard {
  usuarioId: number | null;
  permisos: readonly string[];
  perfil?: PerfilUsuario | null;
}

/**
 * Filtro de tareas pendientes aplicado en la consulta.
 * - `todas`: el usuario puede consultar todas las tareas de operación.
 * - Restringido: solo las tareas asignadas al usuario y de su tipo de operación.
 */
export interface FiltroTareasPendientes {
  todas: boolean;
  usuarioId?: number | null;
  tipoOperacion?: TipoOperacionTarea;
}
