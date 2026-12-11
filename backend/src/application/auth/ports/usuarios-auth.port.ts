/**
 * Puerto de lectura/actualización de las cuentas de empleado usadas por la
 * autenticación (capa Application).
 *
 * El adaptador Prisma calcula los permisos efectivos (permisos del perfil más
 * concesiones/revocaciones personalizadas) en cada consulta, de modo que los
 * cambios de permisos surtan efecto en la siguiente solicitud.
 */

import type { UsuarioAutenticable } from '../auth.tipos.js';

export interface UsuariosAuthPort {
  /**
   * Busca una cuenta activa o inactiva por `nombreUsuario` o
   * `correoElectronico` (sin distinguir mayúsculas).
   */
  buscarPorIdentificador(identificador: string): Promise<UsuarioAutenticable | null>;

  /** Busca una cuenta por identificador interno. */
  buscarPorId(id: number): Promise<UsuarioAutenticable | null>;

  /**
   * Guarda el nuevo hash de contraseña y actualiza la bandera de cambio
   * obligatorio. Nunca recibe la contraseña en texto plano.
   */
  actualizarContrasena(
    id: number,
    hashContrasena: string,
    debeCambiarContrasena: boolean,
  ): Promise<void>;
}

/** Token de inyección del puerto. */
export const USUARIOS_AUTH_PORT = Symbol('USUARIOS_AUTH_PORT');
