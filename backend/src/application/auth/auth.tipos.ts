/**
 * Tipos compartidos del módulo de autenticación (capa Application).
 *
 * No dependen de NestJS ni de Prisma: describen únicamente lo que los casos de
 * uso, los puertos y la capa de presentación intercambian.
 */

import type { PerfilUsuario } from '../../domain/common/estados-oficiales.js';

/** Datos mínimos del empleado autenticado que viajan en la API. */
export interface UsuarioSesionResumen {
  readonly id: number;
  readonly nombre: string;
  readonly nombreUsuario: string;
  readonly perfil: PerfilUsuario;
}

/**
 * Contexto que los guards adjuntan a la solicitud autenticada.
 * Nunca contiene hash de contraseña, token de sesión ni secretos.
 */
export interface ContextoAutenticacion {
  readonly sesionId: number;
  readonly usuario: UsuarioSesionResumen;
  readonly permisos: readonly string[];
  readonly debeCambiarContrasena: boolean;
  readonly csrfToken: string;
  readonly expiraEn: string;
}

/**
 * Empleado con los datos necesarios para autenticar y calcular sus permisos
 * efectivos. Vive solo entre la infraestructura y los casos de uso; el hash
 * nunca abandona este límite.
 */
export interface UsuarioAutenticable {
  readonly id: number;
  readonly nombreCompleto: string;
  readonly nombreUsuario: string;
  readonly correoElectronico: string | null;
  readonly perfil: PerfilUsuario;
  readonly hashContrasena: string;
  readonly debeCambiarContrasena: boolean;
  readonly activo: boolean;
  /** Permisos efectivos: perfil + concesiones/revocaciones del usuario. */
  readonly permisos: readonly string[];
}

/** Sesión persistida, tal como la devuelve el repositorio. */
export interface SesionPersistida {
  readonly id: number;
  readonly usuarioId: number;
  readonly creadaEn: Date;
  readonly ultimaActividad: Date;
  readonly expiraEn: Date;
  readonly revocadaEn: Date | null;
}

/** Datos para crear una sesión opaca. */
export interface NuevaSesion {
  readonly usuarioId: number;
  /** Solo el hash SHA-256 del token; el token en claro nunca se almacena. */
  readonly tokenHash: string;
  readonly creadaEn: Date;
  readonly ultimaActividad: Date;
  readonly expiraEn: Date;
}

/** Resultado interno de un inicio de sesión. */
export interface ResultadoSesion extends ContextoAutenticacion {
  /** Token opaco que solo viaja en la cookie httpOnly. */
  readonly tokenSesion: string;
}

/** Resultado de validar una sesión en cada solicitud. */
export interface SesionValidada {
  readonly sesion: SesionPersistida;
  readonly usuario: UsuarioAutenticable;
  readonly csrfToken: string;
  readonly expiraEn: Date;
}
