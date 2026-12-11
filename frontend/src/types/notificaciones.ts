import type { FechaHoraISO, Identificador } from './comunes'

/**
 * Tipos de aviso interno (documento maestro, sección 16).
 *
 * PROVISIONAL: los nombres reproducen las categorías del documento maestro;
 * el contrato de API fijará los códigos definitivos.
 */
export type TipoNotificacion =
  | 'Llegadas del día'
  | 'Salidas pendientes'
  | 'Habitaciones que requieren limpieza'
  | 'Mantenimiento pendiente'
  | 'Reservaciones próximas'

/**
 * Notificación interna (documento maestro, sección 16).
 * Los avisos respetan los permisos de cada puesto.
 *
 * PROVISIONAL: `mensaje`, `leida` y el destinatario no se detallan en el
 * documento maestro; el contrato de API debe confirmarlos.
 */
export interface Notificacion {
  id: Identificador
  tipo: TipoNotificacion
  mensaje: string
  fechaHora: FechaHoraISO
  leida: boolean
  /** Usuario destinatario del aviso. */
  usuarioId?: Identificador
}
