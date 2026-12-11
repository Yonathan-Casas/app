/**
 * Extracción del contexto autenticado para el Dashboard.
 *
 * Autenticación Backend (`backend/04`) es la única fuente de identidad y
 * permisos efectivos. Este módulo no confía en parámetros del cliente: solo
 * lee lo que el guard de sesión adjunte a la petición.
 *
 * Contrato esperado con el guard (a integrar por `backend/07`):
 * `request.usuario = { id, permisos: string[], perfil: string }`
 * o, equivalentemente, `usuarioId` en lugar de `id`.
 *
 * Mientras la protección de rutas no esté registrada en `main.ts`, el
 * controlador no declara guard y la petición no trae usuario: el caso de uso
 * trabaja en contexto de sistema (solo para verificación local).
 */

import {
  esPerfilUsuario,
  type PerfilUsuario,
} from '../../domain/common/estados-oficiales.js';
import type { SolicitanteDashboard } from '../../application/dashboard/dashboard.types.js';

/** Forma mínima del usuario adjuntado por el guard de sesión. */
export interface UsuarioAutenticadoDashboard {
  id?: number;
  usuarioId?: number;
  permisos?: readonly string[];
  perfil?: string;
}

/** Petición con el usuario autenticado, si el guard ya lo adjuntó. */
export interface PeticionDashboard {
  usuario?: UsuarioAutenticadoDashboard;
}

/** Construye el solicitante del caso de uso a partir de la petición. */
export function solicitanteDesdePeticion(
  peticion: PeticionDashboard | undefined,
): SolicitanteDashboard | undefined {
  const usuario = peticion?.usuario;
  if (!usuario) return undefined;

  const usuarioId = usuario.usuarioId ?? usuario.id;
  if (typeof usuarioId !== 'number' || !Number.isInteger(usuarioId)) {
    return undefined;
  }

  const permisos = Array.isArray(usuario.permisos)
    ? usuario.permisos.filter((clave): clave is string => typeof clave === 'string')
    : [];

  const perfil: PerfilUsuario | null = esPerfilUsuario(usuario.perfil)
    ? usuario.perfil
    : null;

  return { usuarioId, permisos, perfil };
}
