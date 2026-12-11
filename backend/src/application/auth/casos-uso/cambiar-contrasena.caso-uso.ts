/**
 * Caso de uso: cambiar la contraseña propia.
 *
 * Cubre también el primer acceso: mientras `debeCambiarContrasena` sea `true`
 * el guard solo permite consultar la sesión, cerrarla o ejecutar esta
 * operación. Al completarse se limpia la bandera y se audita el evento.
 *
 * Reglas aprobadas:
 * - Política: mínimo 8 caracteres, al menos una letra y un número.
 * - Se exige la contraseña actual (salvo que la cuenta siga en primer acceso
 *   con contraseña temporal, donde también se solicita).
 * - Nunca se almacena ni se registra la contraseña en texto plano.
 * - No se revocan otras sesiones del empleado: no existe regla aprobada.
 */

import { Inject, Injectable } from '@nestjs/common';

import { AUDIT_PORT, type AuditPort } from '../../common/audit.port.js';
import { DomainError } from '../../../domain/common/domain-error.js';
import { validarPoliticaContrasena } from '../../../domain/auth/contrasena.js';
import { ACCIONES_AUTENTICACION, ENTIDAD_USUARIO } from '../auditoria-auth.js';
import { SEGURIDAD_PORT, type SeguridadPort } from '../ports/seguridad.port.js';
import { USUARIOS_AUTH_PORT, type UsuariosAuthPort } from '../ports/usuarios-auth.port.js';

export interface EntradaCambiarContrasena {
  readonly usuarioId: number;
  readonly contrasenaActual: string;
  readonly nuevaContrasena: string;
}

@Injectable()
export class CambiarContrasena {
  constructor(
    @Inject(USUARIOS_AUTH_PORT) private readonly usuarios: UsuariosAuthPort,
    @Inject(SEGURIDAD_PORT) private readonly seguridad: SeguridadPort,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async ejecutar(entrada: EntradaCambiarContrasena): Promise<void> {
    validarPoliticaContrasena(entrada.nuevaContrasena);

    const usuario = await this.usuarios.buscarPorId(entrada.usuarioId);

    if (!usuario || !usuario.activo) {
      throw DomainError.accesoNoAutorizado(
        'SESION_NO_VALIDA',
        'La cuenta ya no está habilitada.',
      );
    }

    const actualValida = await this.seguridad.verificarContrasena(
      entrada.contrasenaActual,
      usuario.hashContrasena,
    );

    if (!actualValida) {
      throw DomainError.accesoNoAutorizado(
        'CONTRASENA_ACTUAL_INCORRECTA',
        'La contraseña actual no es correcta.',
      );
    }

    if (entrada.nuevaContrasena === entrada.contrasenaActual) {
      throw DomainError.datosInvalidos(
        'CONTRASENA_SIN_CAMBIOS',
        'La nueva contraseña debe ser distinta de la actual.',
        [{ campo: 'nuevaContrasena', mensaje: 'Elija una contraseña diferente.' }],
      );
    }

    const hashContrasena = await this.seguridad.hashContrasena(entrada.nuevaContrasena);
    const eraPrimerAcceso = usuario.debeCambiarContrasena;

    await this.usuarios.actualizarContrasena(usuario.id, hashContrasena, false);

    await this.auditoria.registrar({
      usuarioId: usuario.id,
      accion: eraPrimerAcceso
        ? ACCIONES_AUTENTICACION.PRIMER_ACCESO_COMPLETADO
        : ACCIONES_AUTENTICACION.CONTRASENA_CAMBIADA,
      descripcion: eraPrimerAcceso
        ? 'El empleado estableció su contraseña personal en el primer acceso.'
        : 'El empleado cambió su contraseña.',
      entidad: ENTIDAD_USUARIO,
      entidadId: usuario.id,
    });
  }
}
