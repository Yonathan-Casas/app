/**
 * Implementación de `SeguridadPort` con `node:crypto` (decisión aprobada).
 *
 * - Contraseñas: `scrypt` (N=16384, r=8, p=1, clave de 64 bytes) con sal
 *   aleatoria de 16 bytes y formato `scrypt$<saltHex>$<hashHex>`, idéntico al
 *   usado por la semilla aprobada.
 * - Token de sesión: 32 bytes aleatorios en base64url.
 * - Persistencia: hash SHA-256 del token (alta entropía; el token en claro no
 *   se almacena).
 * - CSRF: HMAC-SHA-256 del token de sesión, verificable sin columnas extra.
 * - Comparaciones en tiempo constante con `timingSafeEqual`.
 */

import {
  createHash,
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  type ScryptOptions,
} from 'node:crypto';
import { promisify } from 'node:util';

import { Injectable } from '@nestjs/common';

import type { SeguridadPort } from '../../application/auth/ports/seguridad.port.js';

const scryptAsync = promisify(scryptCallback) as (
  contrasena: string,
  sal: string,
  longitud: number,
  opciones: ScryptOptions,
) => Promise<Buffer>;

/** Parámetros de `scrypt` (mismos de la semilla). */
const PARAMETROS_SCRYPT: ScryptOptions = {
  N: 16384,
  r: 8,
  p: 1,
  maxmem: 64 * 1024 * 1024,
};

const LONGITUD_CLAVE = 64;
const LONGITUD_SAL_BYTES = 16;
const LONGITUD_TOKEN_BYTES = 32;
const ETIQUETA_CSRF = 'hotel-aurea:csrf:v1';

@Injectable()
export class SeguridadNodeCrypto implements SeguridadPort {
  async hashContrasena(contrasena: string): Promise<string> {
    const sal = randomBytes(LONGITUD_SAL_BYTES).toString('hex');
    const derivada = await scryptAsync(contrasena, sal, LONGITUD_CLAVE, PARAMETROS_SCRYPT);
    return `scrypt$${sal}$${derivada.toString('hex')}`;
  }

  async verificarContrasena(contrasena: string, hashGuardado: string): Promise<boolean> {
    const partes = hashGuardado.split('$');

    if (partes.length !== 3 || partes[0] !== 'scrypt') return false;

    const sal = partes[1] ?? '';
    const hashHex = partes[2] ?? '';

    if (!/^[0-9a-f]+$/i.test(sal) || !/^[0-9a-f]+$/i.test(hashHex)) return false;

    try {
      const esperado = Buffer.from(hashHex, 'hex');
      if (esperado.length === 0) return false;

      const derivada = await scryptAsync(contrasena, sal, esperado.length, PARAMETROS_SCRYPT);
      return esperado.length === derivada.length && timingSafeEqual(esperado, derivada);
    } catch {
      return false;
    }
  }

  generarTokenSesion(): string {
    return randomBytes(LONGITUD_TOKEN_BYTES).toString('base64url');
  }

  hashTokenSesion(tokenSesion: string): string {
    return createHash('sha256').update(tokenSesion).digest('hex');
  }

  derivarTokenCsrf(tokenSesion: string): string {
    return createHmac('sha256', tokenSesion).update(ETIQUETA_CSRF).digest('base64url');
  }

  sonIguales(a: string, b: string): boolean {
    const primero = Buffer.from(a, 'utf8');
    const segundo = Buffer.from(b, 'utf8');
    return primero.length === segundo.length && timingSafeEqual(primero, segundo);
  }
}
