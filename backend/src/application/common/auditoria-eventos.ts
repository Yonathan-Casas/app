/**
 * Catálogo de eventos de auditoría de Hotel Aurea.
 *
 * Complementa al puerto `audit.port.ts` sin modificarlo: allí vive la interfaz
 * `AuditPort` y el tipo `EventoAuditoria`; aquí se fija el vocabulario estable
 * de `accion` y `entidad` que deben usar todos los casos de uso, de modo que
 * el filtro `?accion=` de `GET /api/auditoria` y los reportes de actividades
 * del personal (documento maestro, secciones 18 y 17) sean consistentes.
 *
 * Reglas:
 * - La auditoría es automática y solo de inserción: ningún empleado puede
 *   modificar ni eliminar registros (documento maestro, sección 18).
 * - Las acciones son códigos estables en MAYÚSCULAS_CON_GUION; no se crean
 *   sinónimos ni se renombran sin actualizar este catálogo y los contratos.
 * - Nunca se guardan contraseñas, hashes, tokens ni secretos en `detalles`.
 */

/** Acciones auditables exigidas por la sección 18 del documento maestro. */
export const ACCIONES_AUDITORIA = {
  RESERVACION_CREADA: 'RESERVACION_CREADA',
  RESERVACION_MODIFICADA: 'RESERVACION_MODIFICADA',
  RESERVACION_CANCELADA: 'RESERVACION_CANCELADA',
  PAGO_REGISTRADO: 'PAGO_REGISTRADO',
  CARGO_EXTRAORDINARIO_REGISTRADO: 'CARGO_EXTRAORDINARIO_REGISTRADO',
  CHECK_IN_REGISTRADO: 'CHECK_IN_REGISTRADO',
  CHECK_OUT_REGISTRADO: 'CHECK_OUT_REGISTRADO',
  HABITACION_CREADA: 'HABITACION_CREADA',
  HABITACION_ESTADO_CAMBIADO: 'HABITACION_ESTADO_CAMBIADO',
  HABITACION_HABILITADA: 'HABITACION_HABILITADA',
  TARIFA_MODIFICADA: 'TARIFA_MODIFICADA',
  SERVICIO_CREADO: 'SERVICIO_CREADO',
  SERVICIO_MODIFICADO: 'SERVICIO_MODIFICADO',
  SERVICIO_DESACTIVADO: 'SERVICIO_DESACTIVADO',
  TAREA_CREADA: 'TAREA_CREADA',
  TAREA_ASIGNADA: 'TAREA_ASIGNADA',
  TAREA_FINALIZADA: 'TAREA_FINALIZADA',
  USUARIO_CREADO: 'USUARIO_CREADO',
  USUARIO_MODIFICADO: 'USUARIO_MODIFICADO',
  USUARIO_ESTADO_CAMBIADO: 'USUARIO_ESTADO_CAMBIADO',
  USUARIO_PERMISOS_CAMBIADOS: 'USUARIO_PERMISOS_CAMBIADOS',
  CONTRASENA_RESTABLECIDA: 'CONTRASENA_RESTABLECIDA',
  CONFIGURACION_ACTUALIZADA: 'CONFIGURACION_ACTUALIZADA',
} as const;

/** Acción de auditoría válida. */
export type AccionAuditoria = (typeof ACCIONES_AUDITORIA)[keyof typeof ACCIONES_AUDITORIA];

/** Lista plana de acciones auditables. */
export const ACCIONES_AUDITORIA_OFICIALES: readonly AccionAuditoria[] = Object.freeze(
  Object.values(ACCIONES_AUDITORIA),
) as readonly AccionAuditoria[];

/** Entidad de negocio afectada por el evento auditado. */
export const ENTIDADES_AUDITADAS = {
  RESERVACION: 'Reservacion',
  PAGO: 'Pago',
  CARGO_EXTRAORDINARIO: 'CargoExtraordinario',
  HABITACION: 'Habitacion',
  TIPO_HABITACION: 'TipoHabitacion',
  SERVICIO: 'Servicio',
  TAREA: 'Tarea',
  USUARIO: 'Usuario',
  CONFIGURACION_HOTEL: 'ConfiguracionHotel',
} as const;

/** Entidad auditable válida. */
export type EntidadAuditada = (typeof ENTIDADES_AUDITADAS)[keyof typeof ENTIDADES_AUDITADAS];

/** Verifica si un valor es una acción de auditoría del catálogo. */
export function esAccionAuditoria(valor: unknown): valor is AccionAuditoria {
  return typeof valor === 'string' && (ACCIONES_AUDITORIA_OFICIALES as readonly string[]).includes(valor);
}

/** Verifica si un valor es una entidad auditable del catálogo. */
export function esEntidadAuditada(valor: unknown): valor is EntidadAuditada {
  return (
    typeof valor === 'string' &&
    (Object.values(ENTIDADES_AUDITADAS) as readonly string[]).includes(valor)
  );
}
