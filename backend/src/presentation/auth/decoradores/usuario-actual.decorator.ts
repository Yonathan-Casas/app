/**
 * Inyecta el contexto del empleado autenticado.
 *
 * El contexto lo coloca `SesionGuard` tras validar la sesión en el backend.
 * Nunca contiene contraseñas, hashes ni tokens de sesión.
 */

import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

import { DomainError } from '../../../domain/common/domain-error.js';
import type { ContextoAutenticacion } from '../../../application/auth/auth.tipos.js';
import type { SolicitudAutenticada } from '../solicitud-autenticada.js';

export const UsuarioActual = createParamDecorator(
  (_dato: unknown, contexto: ExecutionContext): ContextoAutenticacion => {
    const solicitud = contexto.switchToHttp().getRequest<SolicitudAutenticada>();

    if (!solicitud.autenticacion) {
      throw DomainError.accesoNoAutorizado(
        'SESION_NO_VALIDA',
        'No hay una sesión activa. Inicie sesión nuevamente.',
      );
    }

    return solicitud.autenticacion;
  },
);
