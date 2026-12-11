/**
 * Caso de uso: validar la sesión de una solicitud autenticada.
 *
 * Es la única rutina que decide si una cookie `ha_session` autoriza:
 * - El hash del token debe existir en `sesiones` y no estar revocado.
 * - La inactividad no puede alcanzar el límite de 30 minutos.
 * - La cuenta debe seguir activa.
 * - Cada solicitud válida desplaza `ultimaActividad` y `expiraEn`.
 *
 * Una sesión vencida no se restaura: el siguiente acceso exige credenciales.
 */

import { Inject, Injectable } from '@nestjs/common';

import { DomainError } from '../../../domain/common/domain-error.js';
import { calcularExpiracionSesion, sesionExpiradaPorInactividad } from '../../../domain/auth/sesion.js';
import { AUTH_OPTIONS, type OpcionesAutenticacion } from '../auth.opciones.js';
import type { SesionValidada } from '../auth.tipos.js';
import { SESIONES_PORT, type SesionesPort } from '../ports/sesiones.port.js';
import { SEGURIDAD_PORT, type SeguridadPort } from '../ports/seguridad.port.js';
import { USUARIOS_AUTH_PORT, type UsuariosAuthPort } from '../ports/usuarios-auth.port.js';

@Injectable()
export class ValidarSesion {
  constructor(
    @Inject(USUARIOS_AUTH_PORT) private readonly usuarios: UsuariosAuthPort,
    @Inject(SESIONES_PORT) private readonly sesiones: SesionesPort,
    @Inject(SEGURIDAD_PORT) private readonly seguridad: SeguridadPort,
    @Inject(AUTH_OPTIONS) private readonly opciones: OpcionesAutenticacion,
  ) {}

  /**
   * Valida el token de sesión y devuelve el contexto autorizado.
   * Lanza `DomainError` 401 cuando la sesión no autoriza.
   */
  async ejecutar(tokenSesion: string | null | undefined): Promise<SesionValidada> {
    if (!tokenSesion) {
      throw DomainError.accesoNoAutorizado(
        'SESION_NO_VALIDA',
        'No hay una sesión activa. Inicie sesión nuevamente.',
      );
    }

    const ahora = new Date();
    const tokenHash = this.seguridad.hashTokenSesion(tokenSesion);
    const sesion = await this.sesiones.buscarPorTokenHash(tokenHash);

    if (!sesion || sesion.revocadaEn) {
      throw DomainError.accesoNoAutorizado(
        'SESION_NO_VALIDA',
        'La sesión no es válida. Inicie sesión nuevamente.',
      );
    }

    if (sesionExpiradaPorInactividad(sesion, ahora, this.opciones.inactividadMinutos)) {
      throw DomainError.accesoNoAutorizado(
        'SESION_EXPIRADA',
        'La sesión se cerró por inactividad. Inicie sesión nuevamente.',
      );
    }

    const usuario = await this.usuarios.buscarPorId(sesion.usuarioId);

    if (!usuario || !usuario.activo) {
      throw DomainError.accesoNoAutorizado(
        'SESION_NO_VALIDA',
        'La cuenta ya no está habilitada. Inicie sesión nuevamente.',
      );
    }

    const expiraEn = calcularExpiracionSesion(ahora, this.opciones.inactividadMinutos);
    await this.sesiones.actualizarActividad(sesion.id, ahora, expiraEn);

    return {
      sesion: { ...sesion, ultimaActividad: ahora, expiraEn },
      usuario,
      csrfToken: this.seguridad.derivarTokenCsrf(tokenSesion),
      expiraEn,
    };
  }
}
