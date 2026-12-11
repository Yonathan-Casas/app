/**
 * Tipos de aplicación de Tipos de habitación y Habitaciones físicas.
 *
 * Reflejan el contrato aprobado (`frontend/src/types/dto/habitaciones.ts`):
 * la tarifa viaja como cadena decimal, el estado con su etiqueta oficial y la
 * habitación expone `tipoId` como alias de `tipoHabitacionId`.
 */

import type { EstadoHabitacion, EstadoReservacion, EstadoTarea, TipoOperacionTarea } from '../../domain/common/estados-oficiales.js'

export interface TipoHabitacionDto {
  readonly id: number
  readonly nombre: string
  readonly descripcion: string | null
  readonly capacidadMaxima: number
  readonly tarifaNoche: string
  readonly caracteristicas: string[] | null
  readonly activo: boolean
  readonly creadoEn: string
  readonly actualizadoEn: string
}

export interface DatosCrearTipoHabitacion {
  readonly nombre: string
  readonly descripcion?: string | null
  readonly capacidadMaxima: number
  readonly tarifaNoche: string
  readonly caracteristicas?: string[] | null
}

export type DatosActualizarTipoHabitacion = Partial<DatosCrearTipoHabitacion>

export interface HabitacionDto {
  readonly id: number
  readonly numero: string
  readonly tipoHabitacionId: number
  readonly tipoId: number
  readonly tipoNombre: string
  readonly estado: EstadoHabitacion
  readonly estadoOperativo: EstadoHabitacion
  readonly creadoEn: string
  readonly actualizadoEn: string
}

export interface OcupacionHistorialHabitacionDto {
  readonly reservacionId: number
  readonly huespedNombre?: string
  readonly fechaEntrada: string
  readonly fechaSalida: string
  readonly estado: EstadoReservacion
}

export interface OperacionHistorialHabitacionDto {
  readonly tareaId: number
  readonly tipoOperacion: TipoOperacionTarea
  readonly estado: EstadoTarea
  readonly fecha: string
  readonly responsableNombre?: string | null
  readonly observaciones?: string | null
}

export interface HabitacionDetalleDto extends HabitacionDto {
  readonly tipo: TipoHabitacionDto
  readonly historialOcupacion: OcupacionHistorialHabitacionDto[]
  readonly historialOperaciones: OperacionHistorialHabitacionDto[]
}

export interface DisponibilidadItemDto {
  readonly habitacionId: number
  readonly numero: string
  readonly tipoId: number
  readonly tipoNombre: string
  readonly capacidadMaxima: number
  readonly tarifaNoche: string
  readonly disponible: boolean
  readonly motivoNoDisponible?: string
}

export interface FiltrosHabitaciones {
  readonly tipoId?: number
  readonly estado?: EstadoHabitacion
  readonly buscar?: string
  readonly pagina: number
  readonly porPagina: number
  readonly ordenarPor?: string
  readonly direccion: 'asc' | 'desc'
}

export interface DatosCrearHabitacion {
  readonly numero: string
  readonly tipoId: number
}

export interface DatosActualizarHabitacion {
  readonly numero?: string
  readonly tipoId?: number
}

export interface ConsultaDisponibilidad {
  readonly fechaEntrada: string
  readonly fechaSalida: string
  readonly cantidadHuespedes: number
  readonly tipoId?: number
}
