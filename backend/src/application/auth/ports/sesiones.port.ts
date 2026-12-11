/**
 * Puerto de persistencia de sesiones opacas (capa Application).
 *
 * El token en claro nunca se guarda: el adaptador recibe y devuelve solo el
 * hash SHA-256 (`tokenHash`). Toda la información de vigencia vive en la
 * tabla `sesiones` (esquema aprobado, sin campos adicionales).
 */

import type { NuevaSesion, SesionPersistida } from '../auth.tipos.js';

export interface SesionesPort {
  /** Crea la sesión y devuelve el registro persistido. */
  crear(datos: NuevaSesion): Promise<SesionPersistida>;

  /** Busca una sesión por el hash de su token opaco. */
  buscarPorTokenHash(tokenHash: string): Promise<SesionPersistida | null>;

  /**
   * Desplaza la actividad de la sesión: actualiza `ultimaActividad` y el
   * límite de inactividad (`expiraEn`).
   */
  actualizarActividad(id: number, ultimaActividad: Date, expiraEn: Date): Promise<void>;

  /** Marca la sesión como revocada (idempotente). */
  revocar(id: number, revocadaEn: Date): Promise<void>;
}

/** Token de inyección del puerto. */
export const SESIONES_PORT = Symbol('SESIONES_PORT');
