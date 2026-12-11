/**
 * Servicio de Notificaciones (`/api/notificaciones`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. Las notificaciones se derivan
 * de datos reales, se filtran por permisos en el backend y no tienen estado
 * leído/no leído en el contrato aprobado.
 */

import type { NotificacionApi } from '@/types/dto'
import { clienteHttp } from './http'

export const notificacionesService = {
  /** `GET /api/notificaciones` (`notificaciones.ver`). */
  listar(): Promise<NotificacionApi[]> {
    return clienteHttp.get<NotificacionApi[]>('/notificaciones')
  },
}
