import type { EstadoHabitacion, EstadoReservacion, EstadoTarea } from '@/types'

/**
 * Los once estados oficiales de Hotel Aurea (documento maestro, sección 5.1).
 *
 * El tipo se deriva de los tipos de dominio publicados en `@/types`, de modo
 * que pasar un estado no oficial es un error de TypeScript y no una variante.
 */
export type EstadoOficial = EstadoHabitacion | EstadoReservacion | EstadoTarea

export type FamiliaEstado = 'exito' | 'informacion' | 'advertencia' | 'error'

export interface EstiloEstado {
  familia: FamiliaEstado
  fondo: string
  texto: string
  borde: string
  punto: string
  icono: string
}

/**
 * Orden oficial de los estados: habitaciones (1→4), reservaciones (5→8) y
 * tareas (9→11). No se ordena alfabéticamente.
 */
export const ESTADOS_OFICIALES = [
  'Disponible',
  'Ocupada',
  'En limpieza',
  'En mantenimiento',
  'Pendiente de llegada',
  'En estancia',
  'Finalizada',
  'Cancelada',
  'Pendiente',
  'En proceso',
  'Completada',
] as const satisfies readonly EstadoOficial[]

export const ESTILOS_ESTADO: Record<EstadoOficial, EstiloEstado> = {
  Disponible: {
    familia: 'exito',
    fondo: 'bg-success-soft',
    texto: 'text-success',
    borde: 'border-success/30',
    punto: 'bg-success',
    icono: 'check_circle',
  },
  Ocupada: {
    familia: 'informacion',
    fondo: 'bg-info-soft',
    texto: 'text-info',
    borde: 'border-info/30',
    punto: 'bg-info',
    icono: 'person',
  },
  'En limpieza': {
    familia: 'advertencia',
    fondo: 'bg-warning-soft',
    texto: 'text-warning',
    borde: 'border-warning/30',
    punto: 'bg-warning',
    icono: 'cleaning_services',
  },
  'En mantenimiento': {
    familia: 'error',
    fondo: 'bg-error-soft',
    texto: 'text-error',
    borde: 'border-error/30',
    punto: 'bg-error',
    icono: 'build',
  },
  'Pendiente de llegada': {
    familia: 'advertencia',
    fondo: 'bg-warning-soft',
    texto: 'text-warning',
    borde: 'border-warning/30',
    punto: 'bg-warning',
    icono: 'schedule',
  },
  'En estancia': {
    familia: 'informacion',
    fondo: 'bg-info-soft',
    texto: 'text-info',
    borde: 'border-info/30',
    punto: 'bg-info',
    icono: 'hotel',
  },
  Finalizada: {
    familia: 'exito',
    fondo: 'bg-success-soft',
    texto: 'text-success',
    borde: 'border-success/30',
    punto: 'bg-success',
    icono: 'task_alt',
  },
  Cancelada: {
    familia: 'error',
    fondo: 'bg-error-soft',
    texto: 'text-error',
    borde: 'border-error/30',
    punto: 'bg-error',
    icono: 'cancel',
  },
  Pendiente: {
    familia: 'advertencia',
    fondo: 'bg-warning-soft',
    texto: 'text-warning',
    borde: 'border-warning/30',
    punto: 'bg-warning',
    icono: 'pending',
  },
  'En proceso': {
    familia: 'informacion',
    fondo: 'bg-info-soft',
    texto: 'text-info',
    borde: 'border-info/30',
    punto: 'bg-info',
    icono: 'autorenew',
  },
  Completada: {
    familia: 'exito',
    fondo: 'bg-success-soft',
    texto: 'text-success',
    borde: 'border-success/30',
    punto: 'bg-success',
    icono: 'done_all',
  },
}

export function esEstadoOficial(valor: string): valor is EstadoOficial {
  return Object.prototype.hasOwnProperty.call(ESTILOS_ESTADO, valor)
}
