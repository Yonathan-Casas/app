/**
 * Contratos API del módulo de Notificaciones (`GET /api/notificaciones`).
 *
 * Fuente: `arquitectura-hotel-aurea.md` (sección 16) y
 * `backend-contratos-api.md` (secciones 3 y 4).
 * Las notificaciones son derivadas de datos reales y respetan los permisos de
 * cada puesto; no tienen estado leído/no leído en el contrato aprobado.
 */

import type { FechaApi, InstanteApi } from './comunes'

/** Tipos de notificación expuestos por el DTO de la API. */
export type TipoNotificacionApi =
  | 'Llegada del día'
  | 'Salida pendiente'
  | 'Habitación que requiere limpieza'
  | 'Mantenimiento pendiente'
  | 'Reservación próxima'

/** Elemento devuelto por `GET /api/notificaciones`. */
export interface NotificacionApi {
  tipo: TipoNotificacionApi
  titulo: string
  detalle: string
  fecha: FechaApi | InstanteApi
}
