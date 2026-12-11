/**
 * Catálogo oficial de estados y valores cerrados de Hotel Aurea.
 *
 * FUENTE ÚNICA: `arquitectura-hotel-aurea.md`, sección 5.1 (estados) más las
 * decisiones funcionales aprobadas conjuntamente el 2026-12-10
 * (`docs/coordinacion/bitacora.md`).
 *
 * REGLAS:
 * - Los textos se escriben de forma idéntica al documento maestro:
 *   mismos acentos, espacios y mayúsculas. No se crean sinónimos,
 *   abreviaturas ni traducciones alternativas.
 * - Estos textos son los que viajan en la API (JSON), en los filtros,
 *   en los reportes y en las pruebas. La base de datos almacena el mismo
 *   texto mediante `@map` en el esquema de Prisma.
 * - Este archivo NO depende de NestJS, Prisma ni PostgreSQL: es dominio puro.
 *
 * Este archivo no define entidades ni casos de uso; solo el vocabulario
 * cerrado que todos los módulos deben compartir.
 */

/** Zona horaria civil del hotel (documento maestro, sección 19). */
export const ZONA_HORARIA_HOTEL = 'America/Mexico_City' as const;

/** Moneda del hotel (documento maestro, sección 19). */
export const MONEDA_HOTEL = 'MXN' as const;

/** Idioma del hotel (documento maestro, sección 19). */
export const IDIOMA_HOTEL = 'es' as const;

/** Etiqueta numérica de fechas de calendario usada en la API. */
export const FORMATO_FECHA_CALENDARIO = 'AAAA-MM-DD' as const;

// ---------------------------------------------------------------------------
// Estados operativos de habitaciones (sección 5.1)
// ---------------------------------------------------------------------------

export const ESTADOS_HABITACION = {
  DISPONIBLE: 'Disponible',
  OCUPADA: 'Ocupada',
  EN_LIMPIEZA: 'En limpieza',
  EN_MANTENIMIENTO: 'En mantenimiento',
} as const;

export type EstadoHabitacion = (typeof ESTADOS_HABITACION)[keyof typeof ESTADOS_HABITACION];

export const ESTADOS_HABITACION_OFICIALES: readonly EstadoHabitacion[] = Object.freeze(
  Object.values(ESTADOS_HABITACION),
) as readonly EstadoHabitacion[];

/**
 * Estados que impiden asignar una habitación a una reservación
 * (documento maestro, sección 5.1, reglas 5 y 6).
 * El estado `Disponible` NO sustituye la validación de disponibilidad por fechas.
 */
export const ESTADOS_HABITACION_NO_ASIGNABLES: readonly EstadoHabitacion[] = Object.freeze([
  ESTADOS_HABITACION.EN_LIMPIEZA,
  ESTADOS_HABITACION.EN_MANTENIMIENTO,
]);

export function esEstadoHabitacion(valor: unknown): valor is EstadoHabitacion {
  return typeof valor === 'string' && (ESTADOS_HABITACION_OFICIALES as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Estados de reservaciones (sección 5.1)
// ---------------------------------------------------------------------------

export const ESTADOS_RESERVACION = {
  PENDIENTE_DE_LLEGADA: 'Pendiente de llegada',
  EN_ESTANCIA: 'En estancia',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada',
} as const;

export type EstadoReservacion = (typeof ESTADOS_RESERVACION)[keyof typeof ESTADOS_RESERVACION];

export const ESTADOS_RESERVACION_OFICIALES: readonly EstadoReservacion[] = Object.freeze(
  Object.values(ESTADOS_RESERVACION),
) as readonly EstadoReservacion[];

/** Estado inicial de toda reservación registrada manualmente. */
export const ESTADO_RESERVACION_INICIAL: EstadoReservacion = ESTADOS_RESERVACION.PENDIENTE_DE_LLEGADA;

export function esEstadoReservacion(valor: unknown): valor is EstadoReservacion {
  return typeof valor === 'string' && (ESTADOS_RESERVACION_OFICIALES as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Estados de tareas de limpieza y mantenimiento (sección 5.1)
// ---------------------------------------------------------------------------

export const ESTADOS_TAREA = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En proceso',
  COMPLETADA: 'Completada',
} as const;

export type EstadoTarea = (typeof ESTADOS_TAREA)[keyof typeof ESTADOS_TAREA];

export const ESTADOS_TAREA_OFICIALES: readonly EstadoTarea[] = Object.freeze(
  Object.values(ESTADOS_TAREA),
) as readonly EstadoTarea[];

/** Estado inicial de la tarea generada automáticamente por el check-out. */
export const ESTADO_TAREA_INICIAL: EstadoTarea = ESTADOS_TAREA.PENDIENTE;

export function esEstadoTarea(valor: unknown): valor is EstadoTarea {
  return typeof valor === 'string' && (ESTADOS_TAREA_OFICIALES as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Tipo de operación de las tareas (sección 13)
// ---------------------------------------------------------------------------

export const TIPOS_OPERACION_TAREA = {
  LIMPIEZA: 'Limpieza',
  MANTENIMIENTO: 'Mantenimiento',
} as const;

export type TipoOperacionTarea = (typeof TIPOS_OPERACION_TAREA)[keyof typeof TIPOS_OPERACION_TAREA];

export const TIPOS_OPERACION_TAREA_OFICIALES: readonly TipoOperacionTarea[] = Object.freeze(
  Object.values(TIPOS_OPERACION_TAREA),
) as readonly TipoOperacionTarea[];

/** El check-out genera siempre una tarea de este tipo (sección 5.1, regla 3). */
export const TIPO_OPERACION_CHECKOUT: TipoOperacionTarea = TIPOS_OPERACION_TAREA.LIMPIEZA;

export function esTipoOperacionTarea(valor: unknown): valor is TipoOperacionTarea {
  return typeof valor === 'string' && (TIPOS_OPERACION_TAREA_OFICIALES as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Modalidades de servicios adicionales (sección 12) — propuesta aprobada
// ---------------------------------------------------------------------------

export const MODALIDADES_SERVICIO = {
  POR_PERSONA: 'Por persona',
  POR_NOCHE: 'Por noche',
  POR_HABITACION: 'Por habitación',
  POR_SOLICITUD: 'Por solicitud',
} as const;

export type ModalidadServicio = (typeof MODALIDADES_SERVICIO)[keyof typeof MODALIDADES_SERVICIO];

export const MODALIDADES_SERVICIO_OFICIALES: readonly ModalidadServicio[] = Object.freeze(
  Object.values(MODALIDADES_SERVICIO),
) as readonly ModalidadServicio[];

export function esModalidadServicio(valor: unknown): valor is ModalidadServicio {
  return typeof valor === 'string' && (MODALIDADES_SERVICIO_OFICIALES as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Métodos de pago (sección 11) — decisión funcional cerrada el 2026-12-10
// ---------------------------------------------------------------------------

/**
 * Conjunto cerrado de métodos de pago aprobados. El registro es manual en
 * recepción: no existe anticipo, pago parcial, pago en línea ni pasarela.
 *
 * NOTA DE COORDINACIÓN: `backend-modelo-datos.md` (M1) escribía esta cuarta
 * etiqueta como «Transferencia bancaria»; la decisión cerrada de la bitácora,
 * `prisma/schema.prisma` y este catálogo usan «Transferencia». Solo falta
 * corregir el texto de la propuesta (sin cambio de código).
 */
export const METODOS_PAGO = {
  EFECTIVO: 'Efectivo',
  TARJETA_DE_DEBITO: 'Tarjeta de débito',
  TARJETA_DE_CREDITO: 'Tarjeta de crédito',
  TRANSFERENCIA: 'Transferencia',
} as const;

export type MetodoPago = (typeof METODOS_PAGO)[keyof typeof METODOS_PAGO];

export const METODOS_PAGO_OFICIALES: readonly MetodoPago[] = Object.freeze(
  Object.values(METODOS_PAGO),
) as readonly MetodoPago[];

export function esMetodoPago(valor: unknown): valor is MetodoPago {
  return typeof valor === 'string' && (METODOS_PAGO_OFICIALES as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Perfiles de usuario (sección 6)
// ---------------------------------------------------------------------------

export const PERFILES_USUARIO = {
  ADMINISTRADOR: 'Administrador',
  RECEPCIONISTA: 'Recepcionista',
  LIMPIEZA: 'Limpieza',
  MANTENIMIENTO: 'Mantenimiento',
} as const;

export type PerfilUsuario = (typeof PERFILES_USUARIO)[keyof typeof PERFILES_USUARIO];

export const PERFILES_USUARIO_OFICIALES: readonly PerfilUsuario[] = Object.freeze(
  Object.values(PERFILES_USUARIO),
) as readonly PerfilUsuario[];

export function esPerfilUsuario(valor: unknown): valor is PerfilUsuario {
  return typeof valor === 'string' && (PERFILES_USUARIO_OFICIALES as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Tipos de notificación interna (sección 16) — derivadas de datos reales
// ---------------------------------------------------------------------------

export const TIPOS_NOTIFICACION = {
  LLEGADA_DEL_DIA: 'Llegada del día',
  SALIDA_PENDIENTE: 'Salida pendiente',
  HABITACION_REQUIERE_LIMPIEZA: 'Habitación que requiere limpieza',
  MANTENIMIENTO_PENDIENTE: 'Mantenimiento pendiente',
  RESERVACION_PROXIMA: 'Reservación próxima',
} as const;

export type TipoNotificacion = (typeof TIPOS_NOTIFICACION)[keyof typeof TIPOS_NOTIFICACION];

export const TIPOS_NOTIFICACION_OFICIALES: readonly TipoNotificacion[] = Object.freeze(
  Object.values(TIPOS_NOTIFICACION),
) as readonly TipoNotificacion[];

export function esTipoNotificacion(valor: unknown): valor is TipoNotificacion {
  return typeof valor === 'string' && (TIPOS_NOTIFICACION_OFICIALES as readonly string[]).includes(valor);
}
