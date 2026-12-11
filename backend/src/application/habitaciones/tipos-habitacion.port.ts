import type { ContextoTransaccion } from '../common/transaccion.port.js'
import type {
  DatosActualizarTipoHabitacion,
  DatosCrearTipoHabitacion,
  TipoHabitacionDto,
} from './habitaciones.types.js'

/** Contrato de persistencia de Tipos de habitación. */
export interface TiposHabitacionPort {
  listar(activo?: boolean): Promise<TipoHabitacionDto[]>
  obtener(id: number): Promise<TipoHabitacionDto | null>
  obtenerPorNombre(nombre: string, excluirId?: number): Promise<{ id: number } | null>
  crear(datos: DatosCrearTipoHabitacion, tx?: ContextoTransaccion): Promise<TipoHabitacionDto>
  actualizar(id: number, datos: DatosActualizarTipoHabitacion): Promise<TipoHabitacionDto | null>
  cambiarTarifa(id: number, tarifaNoche: string): Promise<TipoHabitacionDto | null>
  cambiarActivo(id: number, activo: boolean): Promise<TipoHabitacionDto | null>
}

export const TIPOS_HABITACION_PORT = Symbol('TIPOS_HABITACION_PORT')
