/**
 * Guard global de autenticación.
 *
 * Se ejecuta en cada solicitud (registrado con `APP_GUARD`) y:
 * 1. Deja pasar las rutas marcadas con `@RutaPublica()` (solo `login`).
 * 2. Valida la cookie `ha_session` con `ValidarSesion`: firma/opacidad,
 *    existencia, revocación, inactividad de 30 minutos y cuenta activa.
 * 3. Exige `X-CSRF-Token` en `POST`, `PUT`, `PATCH` y `DELETE`; el valor debe
 *    coincidir con la cookie `ha_csrf` y con el token derivado de la sesión.
 *    Si falta o no coincide responde 403 `SIN_PERMISO` con mensaje claro.
 * 4. Bloquea toda operación distinta de sesión/logout/cambio de contraseña
 *    mientras `debeCambiarContrasena` sea `true` (401
 *    `CAMBIO_CONTRASENA_REQUERIDO`).
 * 5. Adjunta a la solicitud el contexto autenticado (sin datos sensibles).
 *
 * Si la sesión no es válida, además de responder 401 limpia las cookies para
 * que el frontend no reintente con credenciales vencidas.
 */

import { Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';

import { AUTH_OPTIONS, type OpcionesAutenticacion } from '../../../application/auth/auth.opciones.js';
import type { ContextoAutenticacion } from '../../../application/auth/auth.tipos.js';
import { ValidarSesion } from '../../../application/auth/casos-uso/validar-sesion.caso-uso.js';
import { SEGURIDAD_PORT, type SeguridadPort } from '../../../application/auth/ports/seguridad.port.js';
import { DomainError } from '../../../domain/common/domain-error.js';
import { limpiarCookiesSesion } from '../cookies-sesion.js';
import { CLAVE_PERMITE_CONTRASENA_TEMPORAL } from '../decoradores/permite-contrasena-temporal.decorator.js';
import { CLAVE_RUTA_PUBLICA } from '../decoradores/ruta-publica.decorator.js';
import type { SolicitudAutenticada } from '../solicitud-autenticada.js';

/** Métodos que modifican estado y, por tanto, exigen token CSRF. */
const METODOS_CON_CSRF = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

@Injectable()
export class SesionGuard implements CanActivate {
  constructor(
    private readonly validarSesion: ValidarSesion,
    private readonly reflector: Reflector,
    @Inject(AUTH_OPTIONS) private readonly opciones: OpcionesAutenticacion,
    @Inject(SEGURIDAD_PORT) private readonly seguridad: SeguridadPort,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const solicitud = contexto.switchToHttp().getRequest<SolicitudAutenticada>();
    const respuesta = contexto.switchToHttp().getResponse<Response>();

    const rutaPublica = this.reflector.getAllAndOverride<boolean>(CLAVE_RUTA_PUBLICA, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);

    if (rutaPublica) return true;

    let sesionValidada;

    try {
      sesionValidada = await this.validarSesion.ejecutar(
        solicitud.cookies?.[this.opciones.nombreCookieSesion],
      );
    } catch (error) {
      if (error instanceof DomainError && error.tipo === 'NO_AUTENTICADO') {
        limpiarCookiesSesion(respuesta, this.opciones);
      }
      throw error;
    }

    if (METODOS_CON_CSRF.has(solicitud.method.toUpperCase())) {
      this.exigirTokenCsrf(solicitud, sesionValidada.csrfToken);
    }

    const permiteContrasenaTemporal =
      this.reflector.getAllAndOverride<boolean>(CLAVE_PERMITE_CONTRASENA_TEMPORAL, [
        contexto.getHandler(),
        contexto.getClass(),
      ]) === true;

    if (sesionValidada.usuario.debeCambiarContrasena && !permiteContrasenaTemporal) {
      throw DomainError.accesoNoAutorizado(
        'CAMBIO_CONTRASENA_REQUERIDO',
        'Debe establecer su contraseña personal antes de continuar.',
      );
    }

    const autenticacion: ContextoAutenticacion = {
      sesionId: sesionValidada.sesion.id,
      usuario: {
        id: sesionValidada.usuario.id,
        nombre: sesionValidada.usuario.nombreCompleto,
        nombreUsuario: sesionValidada.usuario.nombreUsuario,
        perfil: sesionValidada.usuario.perfil,
      },
      permisos: sesionValidada.usuario.permisos,
      debeCambiarContrasena: sesionValidada.usuario.debeCambiarContrasena,
      csrfToken: sesionValidada.csrfToken,
      expiraEn: sesionValidada.expiraEn.toISOString(),
    };

    solicitud.autenticacion = autenticacion;
    // Identidad espejo para los guards/decoradores de `presentation/common`.
    solicitud.usuario = {
      id: autenticacion.usuario.id,
      nombre: autenticacion.usuario.nombre,
      nombreUsuario: autenticacion.usuario.nombreUsuario,
      perfil: autenticacion.usuario.perfil,
      permisos: autenticacion.permisos,
    };

    return true;
  }

  /** Compara cabecera, cookie y token derivado de la sesión. */
  private exigirTokenCsrf(solicitud: SolicitudAutenticada, csrfEsperado: string): void {
    const valorCabecera = solicitud.headers[this.opciones.nombreCabeceraCsrf.toLowerCase()];
    const cabecera = Array.isArray(valorCabecera) ? valorCabecera[0] : valorCabecera;
    const cookie = solicitud.cookies?.[this.opciones.nombreCookieCsrf];

    const valido =
      typeof cabecera === 'string' &&
      cabecera.length > 0 &&
      typeof cookie === 'string' &&
      cookie.length > 0 &&
      this.seguridad.sonIguales(cabecera, cookie) &&
      this.seguridad.sonIguales(cabecera, csrfEsperado);

    if (!valido) {
      throw DomainError.sinPermiso(
        'SIN_PERMISO',
        `La solicitud requiere la cabecera ${this.opciones.nombreCabeceraCsrf} con un token CSRF válido. Vuelva a iniciar sesión si el problema persiste.`,
      );
    }
  }
}
