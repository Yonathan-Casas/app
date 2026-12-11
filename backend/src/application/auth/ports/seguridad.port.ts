/**
 * Puerto de seguridad criptográfica (capa Application).
 *
 * La implementación aprobada usa `node:crypto`:
 * - Contraseñas: `scrypt` con sal aleatoria y formato `scrypt$<salt>$<hash>`.
 * - Token de sesión: bytes aleatorios de alta entropía; en base de datos solo
 *   se guarda su hash SHA-256.
 * - Token CSRF: derivado del token de sesión mediante HMAC-SHA-256, por lo que
 *   es verificable por el backend sin almacenar un valor adicional.
 */

export interface SeguridadPort {
  /** Genera el hash de una contraseña (nunca se almacena en claro). */
  hashContrasena(contrasena: string): Promise<string>;

  /** Verifica una contraseña contra el hash almacenado. */
  verificarContrasena(contrasena: string, hashGuardado: string): Promise<boolean>;

  /** Genera un token de sesión opaco de alta entropía. */
  generarTokenSesion(): string;

  /** Hash SHA-256 del token de sesión para persistirlo. */
  hashTokenSesion(tokenSesion: string): string;

  /** Deriva el token CSRF propio de la sesión. */
  derivarTokenCsrf(tokenSesion: string): string;

  /** Comparación de tokens en tiempo constante. */
  sonIguales(a: string, b: string): boolean;
}

/** Token de inyección del puerto. */
export const SEGURIDAD_PORT = Symbol('SEGURIDAD_PORT');
