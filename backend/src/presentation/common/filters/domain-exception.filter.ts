/**
 * Filtro global de errores HTTP de Hotel Aurea.
 *
 * Traduce errores de dominio y de la aplicación al sobre uniforme acordado en
 * `docs/coordinacion/propuestas/backend-contratos-api.md`:
 *
 * ```json
 * { "codigo": "HABITACION_NO_DISPONIBLE", "mensaje": "...", "detalles": [{ "campo": "...", "mensaje": "..." }], "correlationId": "..." }
 * ```
 *
 * - `detalles` solo aparece cuando existen detalles por campo.
 * - Nunca se exponen hashes, contraseñas, tokens, rutas internas ni stack traces.
 * - Códigos HTTP: 400 datos/validación, 401 sesión ausente o inválida,
 *   403 sin permiso, 404 no encontrado, 409 conflicto de negocio, 500 inesperado.
 * - El `correlationId` se toma de la cabecera `x-correlation-id` o se genera, y
 *   se devuelve en la cabecera `X-Correlation-Id`.
 */

import { randomUUID } from 'node:crypto';

import { Catch, HttpException, Logger, type ExceptionFilter, type ArgumentsHost } from '@nestjs/common';
import { ZodError } from 'zod';

import { DomainError, type DetalleError, type TipoErrorDominio } from '../../../domain/common/domain-error.js';

/** Código HTTP asociado a cada familia de error de dominio. */
export const ESTADO_HTTP_POR_TIPO: Readonly<Record<TipoErrorDominio, number>> = Object.freeze({
  VALIDACION: 400,
  NO_AUTENTICADO: 401,
  SIN_PERMISO: 403,
  NO_ENCONTRADO: 404,
  CONFLICTO: 409,
  INESPERADO: 500,
});

/** Cuerpo de toda respuesta de error. */
export interface CuerpoError {
  readonly codigo: string;
  readonly mensaje: string;
  readonly detalles?: DetalleError[];
  readonly correlationId: string;
}

/** Código HTTP que corresponde a un estado HTTP de NestJS. */
export const CODIGO_POR_ESTADO_HTTP: Readonly<Record<number, string>> = Object.freeze({
  400: 'DATOS_INVALIDOS',
  401: 'SESION_NO_VALIDA',
  403: 'SIN_PERMISO',
  404: 'NO_ENCONTRADO',
  405: 'METODO_NO_PERMITIDO',
  409: 'CONFLICTO',
  413: 'SOLICITUD_DEMASIADO_GRANDE',
  415: 'TIPO_CONTENIDO_NO_SOPORTADO',
  422: 'DATOS_INVALIDOS',
  429: 'DEMASIADAS_SOLICITUDES',
});

/** Acceso mínimo al objeto de solicitud (evita depender del tipo de Express). */
interface SolicitudHttp {
  readonly headers?: Readonly<Record<string, string | string[] | undefined>>;
}

/** Acceso mínimo al objeto de respuesta. */
interface RespuestaHttp {
  status(codigo: number): RespuestaHttp;
  json(cuerpo: unknown): unknown;
  setHeader(nombre: string, valor: string): unknown;
}

const MENSAJE_INTERNO = 'Ocurrió un error inesperado. Intente de nuevo más tarde.';
const CABECERA_CORRELACION = 'x-correlation-id';

/**
 * Mensajes en español para los errores HTTP generados por NestJS o Express
 * (por ejemplo, una ruta inexistente). Solo se aplican cuando el error no trae
 * un `codigo` propio, para no reemplazar mensajes de negocio.
 */
export const MENSAJE_POR_ESTADO_HTTP: Readonly<Record<number, string>> = Object.freeze({
  400: 'La solicitud contiene datos inválidos.',
  401: 'La sesión no es válida o ha expirado.',
  403: 'No tiene permiso para realizar esta operación.',
  404: 'El recurso solicitado no existe.',
  405: 'El método HTTP no está permitido para este recurso.',
  409: 'La operación entra en conflicto con el estado actual del registro.',
  415: 'El tipo de contenido de la solicitud no está soportado.',
  429: 'Se realizaron demasiadas solicitudes. Intente de nuevo más tarde.',
});

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  catch(excepcion: unknown, host: ArgumentsHost): void {
    const contexto = host.switchToHttp();
    const solicitud = contexto.getRequest<SolicitudHttp>();
    const respuesta = contexto.getResponse<RespuestaHttp>();
    const correlationId = this.obtenerCorrelationId(solicitud);
    const { estado, cuerpo } = this.traducir(excepcion, correlationId);

    if (estado >= 500) {
      this.logger.error(
        `[${correlationId}] ${cuerpo.codigo}: ${this.describirError(excepcion)}`,
        excepcion instanceof Error ? excepcion.stack : undefined,
      );
    } else if (estado === 401 || estado === 403) {
      this.logger.warn(`[${correlationId}] ${cuerpo.codigo}: ${cuerpo.mensaje}`);
    }

    respuesta.setHeader('X-Correlation-Id', correlationId);
    respuesta.status(estado).json(cuerpo);
  }

  /** Traduce cualquier excepción al par (estado HTTP, cuerpo uniforme). */
  private traducir(excepcion: unknown, correlationId: string): { estado: number; cuerpo: CuerpoError } {
    if (excepcion instanceof DomainError) {
      return {
        estado: ESTADO_HTTP_POR_TIPO[excepcion.tipo],
        cuerpo: this.construirCuerpo(excepcion.codigo, excepcion.mensaje, excepcion.detalles, correlationId),
      };
    }

    if (excepcion instanceof ZodError) {
      return {
        estado: 400,
        cuerpo: this.construirCuerpo(
          'DATOS_INVALIDOS',
          'La solicitud contiene datos inválidos.',
          this.detallesDeZod(excepcion),
          correlationId,
        ),
      };
    }

    if (excepcion instanceof HttpException) {
      return this.traducirHttpException(excepcion, correlationId);
    }

    // Error no controlado: mensaje genérico para no exponer información interna.
    return {
      estado: 500,
      cuerpo: this.construirCuerpo('ERROR_INTERNO', MENSAJE_INTERNO, [], correlationId),
    };
  }

  private traducirHttpException(
    excepcion: HttpException,
    correlationId: string,
  ): { estado: number; cuerpo: CuerpoError } {
    const estado = excepcion.getStatus();
    const respuesta = excepcion.getResponse();
    const codigo = CODIGO_POR_ESTADO_HTTP[estado] ?? (estado >= 500 ? 'ERROR_INTERNO' : 'ERROR_HTTP');

    let codigoFinal = codigo;
    let mensaje = MENSAJE_INTERNO;
    let detalles: DetalleError[] = [];
    let tieneCodigoPropio = false;

    if (typeof respuesta === 'string') {
      mensaje = estado >= 500 ? MENSAJE_INTERNO : respuesta;
    } else if (respuesta !== null && typeof respuesta === 'object') {
      const objeto = respuesta as { codigo?: unknown; message?: unknown; error?: unknown };
      if (typeof objeto.codigo === 'string' && objeto.codigo.length > 0) {
        codigoFinal = objeto.codigo;
        tieneCodigoPropio = true;
      }
      if (typeof objeto.message === 'string') {
        mensaje = estado >= 500 ? MENSAJE_INTERNO : objeto.message;
      } else if (Array.isArray(objeto.message)) {
        detalles = objeto.message
          .filter((item): item is string => typeof item === 'string')
          .map((item) => ({ mensaje: item }));
        mensaje = estado >= 500 ? MENSAJE_INTERNO : 'La solicitud contiene datos inválidos.';
      } else if (estado < 500) {
        mensaje = excepcion.message;
      }
    } else if (estado < 500) {
      mensaje = excepcion.message;
    }

    // Los errores técnicos de NestJS/Express llegan con mensajes en inglés y, a
    // veces, con la ruta solicitada: se sustituyen por mensajes estables en
    // español solo cuando el error no define un código de negocio propio.
    if (estado < 500 && !tieneCodigoPropio) {
      const mensajeEstandar = MENSAJE_POR_ESTADO_HTTP[estado];
      if (mensajeEstandar !== undefined) mensaje = mensajeEstandar;
    }

    return { estado, cuerpo: this.construirCuerpo(codigoFinal, mensaje, detalles, correlationId) };
  }

  private construirCuerpo(
    codigo: string,
    mensaje: string,
    detalles: readonly DetalleError[],
    correlationId: string,
  ): CuerpoError {
    const cuerpo: CuerpoError = { codigo, mensaje, correlationId };
    return detalles.length > 0 ? { ...cuerpo, detalles: [...detalles] } : cuerpo;
  }

  private detallesDeZod(error: ZodError): DetalleError[] {
    return error.issues.map((problema) => ({
      campo: problema.path.map((parte) => String(parte)).join('.') || 'solicitud',
      mensaje: problema.message,
    }));
  }

  private obtenerCorrelationId(solicitud: SolicitudHttp): string {
    const cabecera = solicitud.headers?.[CABECERA_CORRELACION];
    const valor = Array.isArray(cabecera) ? cabecera[0] : cabecera;
    return valor && valor.trim().length > 0 ? valor.trim() : randomUUID();
  }

  private describirError(excepcion: unknown): string {
    if (excepcion instanceof Error) return `${excepcion.name}: ${excepcion.message}`;
    return String(excepcion);
  }
}
