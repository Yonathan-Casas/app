/**
 * Acceso mínimo a la solicitud HTTP autenticada.
 *
 * Evita depender del tipo completo de Express en guards y decoradores, y deja
 * explícito qué datos usa el módulo de autenticación. `autenticacion` solo la
 * asigna `SesionGuard` después de validar la sesión en el backend.
 */

import type { ContextoAutenticacion } from '../../application/auth/auth.tipos.js';

export interface UsuarioSolicitud {
  readonly id: number;
  readonly nombre: string;
  readonly nombreUsuario: string;
  readonly perfil: string;
  readonly permisos: readonly string[];
}

export interface SolicitudAutenticada {
  readonly method: string;
  readonly headers: Readonly<Record<string, string | string[] | undefined>>;
  readonly cookies?: Readonly<Record<string, string | undefined>>;
  autenticacion?: ContextoAutenticacion;
  /** Identidad en la forma que consumen los guards y decoradores comunes. */
  usuario?: UsuarioSolicitud;
}
