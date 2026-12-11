/**
 * Puerto de auditoría (capa Application).
 *
 * Un único `AuditService` implementa este puerto y es invocado por los casos
 * de uso dentro de su transacción. El dominio y la capa de aplicación no
 * conocen Prisma: el segundo parámetro es opaco para el puerto y el adaptador
 * lo interpreta como el cliente transaccional concreto.
 *
 * Eventos exigidos: documento maestro, sección 18. Los registros no incluyen
 * contraseñas, hashes, tokens ni secretos.
 */

/** Datos mínimos de un evento de auditoría. */
export interface EventoAuditoria {
  /** Usuario responsable. Puede ser nulo en eventos del sistema. */
  usuarioId?: number | null
  /** Acción auditada (código estable, p. ej. `reservacion.crear`). */
  accion: string
  /** Descripción legible del evento. */
  descripcion: string
  /** Entidad afectada (p. ej. `reservacion`). */
  entidad: string
  /** Identificador de la entidad afectada, cuando aplica. */
  entidadId?: number | null
  /** Datos adicionales sin secretos. */
  detalles?: Record<string, unknown> | null
  /** Momento del evento. Por defecto, el instante actual. */
  fechaHora?: Date
}

/** Puerto que expone el registro de auditoría a la capa de aplicación. */
export interface AuditPort {
  /**
   * Registra un evento de auditoría.
   *
   * @param evento Datos del evento.
   * @param transaccion Cliente transaccional opaco definido por el adaptador
   *   (permite auditar en la misma transacción que la operación de negocio).
   */
  registrar(evento: EventoAuditoria, transaccion?: unknown): Promise<void>
}

/** Token de inyección del puerto de auditoría. */
export const AUDIT_PORT = Symbol('AUDIT_PORT')
