/**
 * Parámetro `@UsuarioActual()` de los controladores.
 *
 * Lee la identidad que publica el módulo de Autenticación en la solicitud
 * (`request.usuario`). Si la sesión no está resuelta, responde 401 con el
 * sobre uniforme: ningún endpoint administrativo se ejecuta sin identidad.
 *
 * Se tolera también `request.user` para facilitar la integración con guards de
 * terceros; la forma canónica es `{ id, nombre, nombreUsuario, perfil, permisos }`.
 */

import { createParamDecorator, type ExecutionContext } from '@nestjs/common'

import {
  PERFILES_USUARIO,
  esPerfilUsuario,
  type PerfilUsuario,
} from '../../../domain/common/estados-oficiales.js'
import { DomainError } from '../../../domain/common/domain-error.js'

/** Identidad publicada por la capa de autenticación. */
export interface UsuarioSesion {
  id: number
  nombre?: string
  nombreUsuario?: string
  perfil?: PerfilUsuario | string
  permisos?: readonly string[]
}

interface SolicitudConUsuario {
  usuario?: UsuarioSesion
  user?: UsuarioSesion
}

const PERFIL_POR_CLAVE: Readonly<Record<string, PerfilUsuario>> = Object.freeze(
  Object.fromEntries(Object.entries(PERFILES_USUARIO).map(([clave, valor]) => [clave, valor])),
)

/** Normaliza el perfil (etiqueta oficial o clave interna) de la sesión. */
export function normalizarPerfil(valor: unknown): PerfilUsuario | undefined {
  if (esPerfilUsuario(valor)) return valor
  if (typeof valor === 'string') {
    return PERFIL_POR_CLAVE[valor.trim().toUpperCase()]
  }
  return undefined
}

/** Obtiene la identidad de la solicitud, o lanza 401 si no existe. */
export function leerUsuarioSesion(solicitud: SolicitudConUsuario): UsuarioSesion {
  const usuario = solicitud.usuario ?? solicitud.user
  if (!usuario || typeof usuario.id !== 'number' || !Number.isInteger(usuario.id)) {
    throw DomainError.accesoNoAutorizado(
      'SESION_NO_VALIDA',
      'La sesión no es válida o ha expirado.',
    )
  }
  return usuario
}

/** Inyecta la identidad autenticada en el parámetro del controlador. */
export const UsuarioActual = createParamDecorator(
  (_datos: unknown, contexto: ExecutionContext): UsuarioSesion => {
    const solicitud = contexto.switchToHttp().getRequest<SolicitudConUsuario>()
    return leerUsuarioSesion(solicitud)
  },
)
