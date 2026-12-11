import type { ContextoTransaccion } from '../common/transaccion.port.js'
import type {
  DatosActualizarHuesped,
  DatosCrearHuesped,
  FiltrosHuespedes,
  HuespedDetalleDto,
  HuespedDto,
} from './huespedes.types.js'

/** Resultado de un listado paginado de huéspedes. */
export interface ResultadoListaHuespedes {
  readonly filas: HuespedDto[]
  readonly total: number
}

/** Contrato de persistencia del módulo de Huéspedes. */
export interface HuespedesPort {
  listar(filtros: FiltrosHuespedes): Promise<ResultadoListaHuespedes>
  obtener(id: number): Promise<HuespedDetalleDto | null>
  crear(datos: DatosCrearHuesped, tx?: ContextoTransaccion): Promise<HuespedDto>
  actualizar(id: number, datos: DatosActualizarHuesped): Promise<HuespedDto | null>
}

export const HUESPEDES_PORT = Symbol('HUESPEDES_PORT')
