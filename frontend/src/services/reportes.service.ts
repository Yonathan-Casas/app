/**
 * Servicio de Reportes (`/api/reportes/{tipo}`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4, y `arquitectura-hotel-aurea.md`,
 * sección 17. Seis tipos de reporte con periodo `dia`, `semana`, `mes` o
 * `personalizado` (`desde`/`hasta` en `AAAA-MM-DD`, America/Mexico_City).
 *
 * La exportación es exclusivamente PDF (`application/pdf`) y se descarga como
 * `Blob`, sin interpretar su contenido. Los filtros viajan como parámetros de
 * consulta (`?periodo=&desde=&hasta=`), igual que en la consulta GET; el
 * contrato no define un cuerpo para el POST de exportación.
 */

import type {
  ConsultaReporte,
  ReporteActividadesApi,
  ReporteHabitacionesApi,
  ReporteIngresosApi,
  ReporteOcupacionApi,
  ReporteReservacionesApi,
  ReporteServiciosApi,
  TipoReporte,
} from '@/types/dto'
import { clienteHttp } from './http'

/** Respuesta tipada de `GET /api/reportes/{tipo}` según el tipo solicitado. */
export interface MapaReportes {
  ocupacion: ReporteOcupacionApi
  reservaciones: ReporteReservacionesApi
  ingresos: ReporteIngresosApi
  habitaciones: ReporteHabitacionesApi
  servicios: ReporteServiciosApi
  actividades: ReporteActividadesApi
}

export const reportesService = {
  /** `GET /api/reportes/{tipo}?periodo=&desde=&hasta=` (`reportes.*.ver`). */
  obtener<T extends TipoReporte>(tipo: T, consulta: ConsultaReporte): Promise<MapaReportes[T]> {
    return clienteHttp.get<MapaReportes[T]>(`/reportes/${tipo}`, { parametros: consulta })
  },

  /**
   * `POST /api/reportes/{tipo}/exportar-pdf` (`reportes.exportarPdf`).
   * Devuelve el PDF como `Blob`; el nombre del archivo lo decide la interfaz.
   */
  exportarPdf(tipo: TipoReporte, consulta: ConsultaReporte): Promise<Blob> {
    return clienteHttp.descargar(`/reportes/${tipo}/exportar-pdf`, {
      metodo: 'POST',
      parametros: consulta,
    })
  },
}
