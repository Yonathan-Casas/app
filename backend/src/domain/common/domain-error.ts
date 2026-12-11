/**
 * Error de negocio del dominio de Hotel Aurea.
 *
 * Propósito: representar de forma centralizada y uniforme cualquier fallo de
 * regla de negocio, sin depender de HTTP, NestJS ni Prisma. La traducción a
 * códigos HTTP ocurre únicamente en
 * `presentation/common/filters/domain-exception.filter.ts`.
 *
 * Estructura del sobre acordado (ver `backend-contratos-api.md`):
 * `{ codigo, mensaje, detalles?, correlationId }`
 * donde `codigo` es estable, en MAYÚSCULAS_CON_GUION y en español.
 */

/** Detalle por campo de un error de validación. */
export interface DetalleError {
  /** Campo o ruta del dato inválido (por ejemplo `reservaciones.fechaEntrada`). */
  readonly campo?: string;
  /** Mensaje comprensible para el usuario. */
  readonly mensaje: string;
}

/**
 * Familia del error. Cada familia se traduce a un único código HTTP:
 * `VALIDACION` → 400, `NO_AUTENTICADO` → 401, `SIN_PERMISO` → 403,
 * `NO_ENCONTRADO` → 404, `CONFLICTO` → 409, `INESPERADO` → 500.
 */
export type TipoErrorDominio =
  | 'VALIDACION'
  | 'NO_AUTENTICADO'
  | 'SIN_PERMISO'
  | 'NO_ENCONTRADO'
  | 'CONFLICTO'
  | 'INESPERADO';

/**
 * Error de negocio. Se lanza desde el dominio y desde los casos de uso.
 * No debe capturarse para convertirlo en otro tipo de excepción: el filtro
 * global ya lo traduce a la respuesta HTTP acordada.
 */
export class DomainError extends Error {
  /** Código estable para el frontend (MAYUSCULAS_CON_GUION). */
  readonly codigo: string;
  /** Mensaje comprensible para el usuario final. */
  readonly mensaje: string;
  /** Familia del error; determina el código HTTP. */
  readonly tipo: TipoErrorDominio;
  /** Detalles por campo, presentes sobre todo en errores de validación. */
  readonly detalles: DetalleError[];

  constructor(
    codigo: string,
    mensaje: string,
    tipo: TipoErrorDominio = 'VALIDACION',
    detalles: DetalleError[] = [],
  ) {
    super(mensaje);
    this.name = 'DomainError';
    this.codigo = codigo;
    this.mensaje = mensaje;
    this.tipo = tipo;
    this.detalles = [...detalles];
    // Preserva `instanceof DomainError` al compilar a ES2023 con herencia nativa.
    Object.setPrototypeOf(this, DomainError.prototype);
  }

  /** Datos inválidos o incompletos (HTTP 400). */
  static datosInvalidos(
    codigo = 'DATOS_INVALIDOS',
    mensaje = 'La solicitud contiene datos inválidos.',
    detalles: DetalleError[] = [],
  ): DomainError {
    return new DomainError(codigo, mensaje, 'VALIDACION', detalles);
  }

  /** Recurso inexistente (HTTP 404). */
  static noEncontrado(
    codigo = 'NO_ENCONTRADO',
    mensaje = 'El registro solicitado no existe.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'NO_ENCONTRADO');
  }

  /** Información duplicada (HTTP 409). */
  static duplicado(
    codigo = 'REGISTRO_DUPLICADO',
    mensaje = 'La información ya existe en el sistema.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'CONFLICTO');
  }

  /** Operación no permitida por el estado actual del recurso (HTTP 409). */
  static operacionNoPermitida(
    codigo = 'OPERACION_NO_PERMITIDA',
    mensaje = 'La operación no está permitida en el estado actual del registro.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'CONFLICTO');
  }

  /** Transición de estado inválida (HTTP 409). */
  static transicionInvalida(
    codigo = 'TRANSICION_ESTADO_INVALIDA',
    mensaje = 'El cambio de estado solicitado no es válido.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'CONFLICTO');
  }

  /** La habitación no está disponible para las fechas solicitadas (HTTP 409). */
  static disponibilidadInsuficiente(
    codigo = 'HABITACION_NO_DISPONIBLE',
    mensaje = 'La habitación no está disponible para las fechas solicitadas.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'CONFLICTO');
  }

  /**
   * La cantidad de huéspedes excede la capacidad del tipo de habitación.
   * El contrato aprobado la trata como error de datos (HTTP 400).
   */
  static capacidadExcedida(
    codigo = 'CAPACIDAD_EXCEDIDA',
    mensaje = 'La cantidad de huéspedes excede la capacidad máxima de la habitación.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'VALIDACION');
  }

  /** Conflicto de reservación por solapamiento de fechas (HTTP 409). */
  static conflictoReservacion(
    codigo = 'CONFLICTO_RESERVACION',
    mensaje = 'La habitación tiene otra reservación que se solapa con las fechas solicitadas.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'CONFLICTO');
  }

  /** Sesión ausente, inválida o expirada (HTTP 401). */
  static accesoNoAutorizado(
    codigo = 'SESION_NO_VALIDA',
    mensaje = 'La sesión no es válida o ha expirado.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'NO_AUTENTICADO');
  }

  /** El usuario autenticado carece del permiso requerido (HTTP 403). */
  static sinPermiso(
    codigo = 'SIN_PERMISO',
    mensaje = 'No tiene permiso para realizar esta operación.',
    detalles: DetalleError[] = [],
  ): DomainError {
    return new DomainError(codigo, mensaje, 'SIN_PERMISO', detalles);
  }

  /** Fallo inesperado controlado (HTTP 500). El detalle no se expone. */
  static interno(
    codigo = 'ERROR_INTERNO',
    mensaje = 'Ocurrió un error inesperado. Intente de nuevo más tarde.',
  ): DomainError {
    return new DomainError(codigo, mensaje, 'INESPERADO');
  }
}

/** Guardia de tipo para distinguir errores de negocio de fallos técnicos. */
export function esDomainError(valor: unknown): valor is DomainError {
  return valor instanceof DomainError;
}
