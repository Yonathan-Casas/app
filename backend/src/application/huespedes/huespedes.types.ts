/**
 * Tipos de aplicación del módulo de Huéspedes.
 *
 * Reflejan exactamente el contrato aprobado (`HuespedApi` /
 * `HuespedDetalleApi` de `frontend/src/types/dto/huespedes.ts`).
 */

import type { EstadoReservacion } from '../../domain/common/estados-oficiales.js'

export interface HuespedDto {
  readonly id: number
  readonly nombreCompleto: string
  readonly telefono: string
  readonly correo: string | null
  readonly tipoDocumento: string | null
  readonly numeroDocumento: string | null
  readonly creadoEn: string
  readonly actualizadoEn: string
}

export interface ReservacionHistorialHuespedDto {
  readonly id: number
  readonly habitacionId: number
  readonly numeroHabitacion?: string
  readonly fechaEntrada: string
  readonly fechaSalida: string
  readonly cantidadHuespedes: number
  readonly estado: EstadoReservacion
  readonly tarifaPorNocheAcordada: string
  readonly totalAcordado: string
  readonly motivoCancelacion: string | null
  readonly canceladaEn: string | null
}

export interface HuespedDetalleDto extends HuespedDto {
  readonly reservaciones: ReservacionHistorialHuespedDto[]
}

export interface FiltrosHuespedes {
  readonly buscar?: string
  readonly telefono?: string
  readonly numeroDocumento?: string
  readonly pagina: number
  readonly porPagina: number
  readonly ordenarPor?: string
  readonly direccion: 'asc' | 'desc'
}

export interface DatosCrearHuesped {
  readonly nombreCompleto: string
  readonly telefono: string
  readonly correo?: string | null
  readonly tipoDocumento?: string | null
  readonly numeroDocumento?: string | null
}

/**
 * Campos editables de un huésped. Se declara mutable (sin `readonly`) para
 * poder construir el objeto parcial campo a campo en el caso de uso.
 */
export interface DatosActualizarHuesped {
  nombreCompleto?: string
  telefono?: string
  correo?: string | null
  tipoDocumento?: string | null
  numeroDocumento?: string | null
}
