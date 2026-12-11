/**
 * Contratos API del módulo de Reservaciones.
 *
 * Fuente: `backend-modelo-datos.md` (secciones 2 y 2.1) y
 * `backend-contratos-api.md` (secciones 3 y 4).
 */

import type { EstadoHabitacion } from '../habitaciones'
import type { EstadoReservacion } from '../reservaciones'
import type { ModalidadCobro } from '../servicios'
import type { UsuarioResumenApi } from './auth'
import type {
  FechaApi,
  IdentificadorApi,
  ImporteApi,
  InstanteApi,
  ParametrosOrden,
  ParametrosPaginacion,
} from './comunes'
import type { SolicitudCrearHuesped } from './huespedes'
import type { CargoExtraordinarioApi, PagoApi } from './pagos'

/** Resumen del huésped incluido en la reservación. */
export interface HuespedResumenReservacionApi {
  id: IdentificadorApi
  nombreCompleto: string
  telefono: string
  correo?: string | null
}

/** Resumen de la habitación física incluido en la reservación. */
export interface HabitacionResumenReservacionApi {
  id: IdentificadorApi
  numero: string
  tipoHabitacionId: IdentificadorApi
  tipoNombre?: string
  estado?: EstadoHabitacion
}

/** Línea de servicio adicional dentro de `DesgloseApi` o `ReservacionApi`. */
export interface LineaServicioDesgloseApi {
  id?: IdentificadorApi
  servicioId: IdentificadorApi
  nombre: string
  /** Alias del modelo de datos (`nombreServicio`). */
  nombreServicio?: string
  modalidad: ModalidadCobro
  /** Alias del modelo de datos (`modalidadCobro`). */
  modalidadCobro?: ModalidadCobro
  cantidad: number
  precioUnitario: ImporteApi
  /** Alias del modelo de datos (`precioAcordado`). */
  precioAcordado?: ImporteApi
  importe: ImporteApi
}

/**
 * Desglose económico calculado por el backend (`GET /api/reservaciones/{id}/desglose`,
 * `POST /api/reservaciones/previsualizar`, `POST /api/reservaciones`).
 */
export interface DesgloseApi {
  noches: number
  tarifaNocheAcordada: ImporteApi
  subtotalHabitacion: ImporteApi
  servicios: LineaServicioDesgloseApi[]
  cargosExtraordinarios: CargoExtraordinarioApi[]
  total: ImporteApi
  pagado: ImporteApi
  pendiente: ImporteApi
}

/** DTO de `Reservacion` en listados y respuestas generales. */
export interface ReservacionApi {
  id: IdentificadorApi
  /** Folio legible `R-AAAA-####` asignado por el backend. */
  folio?: string
  huespedId: IdentificadorApi
  habitacionId: IdentificadorApi
  fechaEntrada: FechaApi
  fechaSalida: FechaApi
  cantidadHuespedes: number
  tarifaPorNocheAcordada: ImporteApi
  totalAcordado?: ImporteApi
  estado: EstadoReservacion
  motivoCancelacion?: string | null
  canceladaEn?: InstanteApi | null
  creadaPorId?: IdentificadorApi
  creadoEn?: InstanteApi
  actualizadoEn?: InstanteApi
  huesped?: HuespedResumenReservacionApi
  habitacion?: HabitacionResumenReservacionApi
}

/** Respuesta de `GET /api/reservaciones/{id}` y `POST /api/reservaciones`. */
export interface ReservacionDetalleApi extends ReservacionApi {
  desglose: DesgloseApi
  pagos?: PagoApi[]
}

/** Registro de cambio en el historial de una reservación (`GET /api/reservaciones/{id}/historial`). */
export interface HistorialReservacionApi {
  id: IdentificadorApi
  reservacionId: IdentificadorApi
  descripcion: string
  valoresAnteriores?: Record<string, unknown> | null
  valoresNuevos?: Record<string, unknown> | null
  fechaHora: InstanteApi
  usuarioId: IdentificadorApi
  usuario?: Pick<UsuarioResumenApi, 'id' | 'nombre' | 'nombreUsuario' | 'perfil'>
}

/** Ítem de servicio solicitado al previsualizar o registrar una reservación. */
export type ItemServicioSolicitudReservacion = {
  servicioId: IdentificadorApi
  /** Requerido cuando la modalidad es `Por solicitud`; en otras modalidades lo deriva el backend. */
  cantidad?: number
}

/**
 * Cuerpo de `POST /api/reservaciones/previsualizar`.
 * No persiste datos; calcula el desglose y valida disponibilidad/capacidad.
 */
export type SolicitudPrevisualizarReservacion = {
  huespedId?: IdentificadorApi
  huespedNuevo?: SolicitudCrearHuesped
  fechaEntrada: FechaApi
  fechaSalida: FechaApi
  cantidadHuespedes: number
  habitacionId: IdentificadorApi
  servicios: ItemServicioSolicitudReservacion[]
}

/** Respuesta de `POST /api/reservaciones/previsualizar`. */
export interface RespuestaPrevisualizarReservacion {
  desglose: DesgloseApi
  disponible: boolean
  motivos: string[]
}

/** Cuerpo de `POST /api/reservaciones` (misma estructura que previsualizar). */
export type SolicitudCrearReservacion = SolicitudPrevisualizarReservacion

/** Cuerpo de `PATCH /api/reservaciones/{id}`. */
export type SolicitudModificarReservacion = {
  fechaEntrada?: FechaApi
  fechaSalida?: FechaApi
  cantidadHuespedes?: number
  habitacionId?: IdentificadorApi
  servicios?: ItemServicioSolicitudReservacion[]
}

/** Cuerpo de `POST /api/reservaciones/{id}/cancelar`. */
export type SolicitudCancelarReservacion = {
  motivo: string
}

/** Parámetros de consulta de `GET /api/reservaciones`. */
export type FiltrosReservaciones = ParametrosPaginacion &
  ParametrosOrden & {
    estado?: EstadoReservacion
    desde?: FechaApi
    hasta?: FechaApi
    huespedId?: IdentificadorApi
    habitacionId?: IdentificadorApi
    buscar?: string
  }
