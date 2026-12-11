import type { FechaHoraISO, Identificador } from './comunes'

/**
 * Registro de auditoría (documento maestro, sección 18).
 *
 * Cada evento conserva usuario, fecha, hora, acción y descripción.
 * Los empleados no pueden modificar ni eliminar el historial: el frontend
 * solo lo consulta.
 *
 * PROVISIONAL: el catálogo de acciones auditables se define en el contrato de
 * API; aquí `accion` se mantiene como texto para no inventar códigos.
 */
export interface RegistroAuditoria {
  id: Identificador
  /** Usuario responsable del evento. */
  usuarioId: Identificador
  fechaHora: FechaHoraISO
  accion: string
  descripcion: string
}
