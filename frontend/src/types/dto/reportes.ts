/**
 * Contratos API del módulo de Reportes (`GET /api/reportes/{tipo}` y
 * `POST /api/reportes/{tipo}/exportar-pdf`).
 *
 * Fuente: `arquitectura-hotel-aurea.md` (sección 17) y
 * `backend-contratos-api.md` (sección 4).
 * La exportación es exclusivamente en formato PDF (`application/pdf`).
 */

import type { EstadoHabitacion } from '../habitaciones'
import type { EstadoReservacion } from '../reservaciones'
import type { ModalidadCobro } from '../servicios'
import type { EstadoTarea, TipoOperacionTarea } from '../tareas'
import type { FechaApi, IdentificadorApi, ImporteApi } from './comunes'
import type { MetodoPagoOficial } from './pagos'

/** Los seis tipos de reporte aprobados en la sección 17 del documento maestro. */
export type TipoReporte =
  | 'ocupacion'
  | 'reservaciones'
  | 'ingresos'
  | 'habitaciones'
  | 'servicios'
  | 'actividades'

/** Periodos de filtrado aprobados para reportes. */
export type PeriodoReporte = 'dia' | 'semana' | 'mes' | 'personalizado'

/** Parámetros de filtro para consultar o exportar un reporte. */
export type ConsultaReporte = {
  periodo: PeriodoReporte
  desde?: FechaApi
  hasta?: FechaApi
}

/** Encabezado común devuelto en las respuestas de reportes. */
export interface MetadatosReporteApi {
  tipo: TipoReporte
  periodo: PeriodoReporte
  desde: FechaApi
  hasta: FechaApi
}

/** Reporte de ocupación (`GET /api/reportes/ocupacion`). */
export interface ReporteOcupacionApi extends MetadatosReporteApi {
  tipo: 'ocupacion'
  totalHabitaciones: number
  nochesDisponibles: number
  nochesOcupadas: number
  porcentajeOcupacion: string
  desglosePorDia: Array<{
    fecha: FechaApi
    habitacionesOcupadas: number
    habitacionesDisponibles: number
    porcentajeOcupacion: string
  }>
}

/** Reporte de reservaciones (`GET /api/reportes/reservaciones`). */
export interface ReporteReservacionesApi extends MetadatosReporteApi {
  tipo: 'reservaciones'
  totalReservaciones: number
  porEstado: Record<EstadoReservacion, number>
  items: Array<{
    reservacionId: IdentificadorApi
    huespedNombre: string
    numeroHabitacion: string
    fechaEntrada: FechaApi
    fechaSalida: FechaApi
    estado: EstadoReservacion
    totalAcordado: ImporteApi
  }>
}

/** Reporte de ingresos (`GET /api/reportes/ingresos`). */
export interface ReporteIngresosApi extends MetadatosReporteApi {
  tipo: 'ingresos'
  totalIngresos: ImporteApi
  cantidadPagos: number
  porMetodoPago: Array<{
    metodoPago: MetodoPagoOficial
    cantidadPagos: number
    importeTotal: ImporteApi
  }>
  items: Array<{
    pagoId: IdentificadorApi
    reservacionId: IdentificadorApi
    fechaHora: string
    metodoPago: MetodoPagoOficial
    importe: ImporteApi
    usuarioResponsable: string
  }>
}

/** Reporte de habitaciones (`GET /api/reportes/habitaciones`). */
export interface ReporteHabitacionesApi extends MetadatosReporteApi {
  tipo: 'habitaciones'
  porEstado: Record<EstadoHabitacion, number>
  items: Array<{
    habitacionId: IdentificadorApi
    numero: string
    tipoNombre: string
    estadoActual: EstadoHabitacion
    estanciasEnPeriodo: number
    tareasEnPeriodo: number
  }>
}

/** Reporte de servicios adicionales (`GET /api/reportes/servicios`). */
export interface ReporteServiciosApi extends MetadatosReporteApi {
  tipo: 'servicios'
  totalIngresosServicios: ImporteApi
  items: Array<{
    servicioId: IdentificadorApi
    nombre: string
    modalidad: ModalidadCobro
    vecesAplicado: number
    unidadesVendidas: number
    importeTotal: ImporteApi
  }>
}

/** Reporte de actividades del personal (`GET /api/reportes/actividades`). */
export interface ReporteActividadesApi extends MetadatosReporteApi {
  tipo: 'actividades'
  totalTareas: number
  porEstado: Record<EstadoTarea, number>
  items: Array<{
    tareaId: IdentificadorApi
    habitacionNumero: string
    tipoOperacion: TipoOperacionTarea
    responsableNombre?: string | null
    fecha: FechaApi
    estado: EstadoTarea
  }>
}

/** Unión discriminada de respuestas de `GET /api/reportes/{tipo}`. */
export type RespuestaReporteApi =
  | ReporteOcupacionApi
  | ReporteReservacionesApi
  | ReporteIngresosApi
  | ReporteHabitacionesApi
  | ReporteServiciosApi
  | ReporteActividadesApi
