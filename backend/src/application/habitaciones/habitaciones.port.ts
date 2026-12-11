import type { EstadoHabitacion } from '../../domain/common/estados-oficiales.js'
import type { ContextoTransaccion } from '../common/transaccion.port.js'
import type {
  ConsultaDisponibilidad,
  DatosActualizarHabitacion,
  DatosCrearHabitacion,
  DisponibilidadItemDto,
  FiltrosHabitaciones,
  HabitacionDetalleDto,
  HabitacionDto,
} from './habitaciones.types.js'

/** Fila base de habitación usada por disponibilidad. */
export interface HabitacionDisponibilidadBase {
  readonly id: number
  readonly numero: string
  readonly tipoId: number
  readonly tipoNombre: string
  readonly capacidadMaxima: number
  readonly tarifaNoche: string
  readonly estadoOperativo: EstadoHabitacion
}

/** Resultado de un listado paginado de habitaciones. */
export interface ResultadoListaHabitaciones {
  readonly filas: HabitacionDto[]
  readonly total: number
}

/** Contrato de persistencia de Habitaciones físicas. */
export interface HabitacionesPort {
  listar(filtros: FiltrosHabitaciones): Promise<ResultadoListaHabitaciones>
  obtener(id: number): Promise<HabitacionDetalleDto | null>
  obtenerBasico(id: number): Promise<HabitacionDto | null>
  obtenerPorNumero(numero: string, excluirId?: number): Promise<{ id: number } | null>
  crear(datos: DatosCrearHabitacion, tx?: ContextoTransaccion): Promise<HabitacionDto>
  actualizar(id: number, datos: DatosActualizarHabitacion): Promise<HabitacionDto | null>
  cambiarEstado(id: number, estado: EstadoHabitacion): Promise<HabitacionDto | null>
  baseParaDisponibilidad(consulta: ConsultaDisponibilidad): Promise<HabitacionDisponibilidadBase[]>
  habitacionesConReservacionSolapada(
    ids: number[],
    fechaEntrada: string,
    fechaSalida: string,
  ): Promise<Set<number>>
  tareasPendientes(habitacionId: number): Promise<number>
}

export const HABITACIONES_PORT = Symbol('HABITACIONES_PORT')
