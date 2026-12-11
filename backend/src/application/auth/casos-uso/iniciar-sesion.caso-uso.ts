/**
 * Caso de uso: iniciar sesión.
 *
 * Flujo aprobado (contratos de API y documento maestro, secciones 6 y 9):
 * 1. Buscar la cuenta por `usuario` (nombre de usuario o correo).
 * 2. Rechazar credenciales inválidas con un mensaje genérico (sin enumeración).
 * 3. Verificar la contraseña con `scrypt`.
 * 4. Crear una sesión opaca de 30 minutos deslizantes de inactividad.
 * 5. Auditar el inicio de sesión y devolver el perfil, los permisos efectivos,
 *    la bandera de cambio obligatorio y el token CSRF.
 */

import { Inject, Injectable } from '@nestjs/common';

import { AUDIT_PORT, type AuditPort } from '../../common/audit.port.js';
import { DomainError } from '../../../domain/common/domain-error.js';
import { calcularExpiracionSesion } from '../../../domain/auth/sesion.js';
import { ACCIONES_AUTENTICACION, ENTIDAD_SESION, ENTIDAD_USUARIO } from '../auditoria-auth.js';
import { AUTH_OPTIONS, type OpcionesAutenticacion } from '../auth.opciones.js';
import type { ResultadoSesion } from '../auth.tipos.js';
import { SESIONES_PORT, type SesionesPort } from '../ports/sesiones.port.js';
import { SEGURIDAD_PORT, type SeguridadPort } from '../ports/seguridad.port.js';
import { USUARIOS_AUTH_PORT, type UsuariosAuthPort } from '../ports/usuarios-auth.port.js';

/**
 * Hash ficticio bien formado usado cuando la cuenta no existe o está
 * deshabilitada. Fuerza el mismo costo de `scrypt` y evita filtrar la
 * existencia de cuentas por diferencias de tiempo de respuesta.
 */
const HASH_FICTICIO = `scrypt$${'00'.repeat(16)}$${'00'.repeat(64)}`;

/** Entrada del caso de uso. */
export interface EntradaIniciarSesion {
  readonly usuario: string;
  readonly contrasena: string;
}

@Injectable()
export class IniciarSesion {
  constructor(
    @Inject(USUARIOS_AUTH_PORT) private readonly usuarios: UsuariosAuthPort,
    @Inject(SESIONES_PORT) private readonly sesiones: SesionesPort,
    @Inject(SEGURIDAD_PORT) private readonly seguridad: SeguridadPort,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
    @Inject(AUTH_OPTIONS) private readonly opciones: OpcionesAutenticacion,
  ) {}

  async ejecutar(entrada: EntradaIniciarSesion): Promise<ResultadoSesion> {
    const ahora = new Date();
    const usuario = await this.usuarios.buscarPorIdentificador(entrada.usuario.trim());

    if (!usuario || !usuario.activo) {
      // Mismo costo de verificación que una cuenta válida.
      await this.seguridad.verificarContrasena(entrada.contrasena, HASH_FICTICIO);
      await this.registrarFallo(
        usuario?.id ?? null,
        usuario ? 'cuenta_deshabilitada' : 'cuenta_inexistente',
      );
      throw this.credencialesInvalidas();
    }

    const contrasenaValida = await this.seguridad.verificarContrasena(
      entrada.contrasena,
      usuario.hashContrasena,
    );

    if (!contrasenaValida) {
      await this.registrarFallo(usuario.id, 'contrasena_incorrecta');
      throw this.credencialesInvalidas();
    }

    const tokenSesion = this.seguridad.generarTokenSesion();
    const expiraEn = calcularExpiracionSesion(ahora, this.opciones.inactividadMinutos);

    const sesion = await this.sesiones.crear({
      usuarioId: usuario.id,
      tokenHash: this.seguridad.hashTokenSesion(tokenSesion),
      creadaEn: ahora,
      ultimaActividad: ahora,
      expiraEn,
    });

    await this.auditoria.registrar({
      usuarioId: usuario.id,
      accion: ACCIONES_AUTENTICACION.SESION_INICIADA,
      descripcion: `Inicio de sesión del empleado "${usuario.nombreUsuario}".`,
      entidad: ENTIDAD_SESION,
      entidadId: sesion.id,
      fechaHora: ahora,
      detalles: { perfil: usuario.perfil },
    });

    return {
      sesionId: sesion.id,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombreCompleto,
        nombreUsuario: usuario.nombreUsuario,
        perfil: usuario.perfil,
      },
      permisos: [...usuario.permisos],
      debeCambiarContrasena: usuario.debeCambiarContrasena,
      csrfToken: this.seguridad.derivarTokenCsrf(tokenSesion),
      expiraEn: expiraEn.toISOString(),
      tokenSesion,
    };
  }

  /** Error genérico: no revela si la cuenta existe. */
  private credencialesInvalidas(): DomainError {
    return DomainError.accesoNoAutorizado(
      'CREDENCIALES_INVALIDAS',
      'Usuario o contraseña incorrectos.',
    );
  }

  /** Audita el intento fallido sin datos sensibles. */
  private async registrarFallo(usuarioId: number | null, motivo: string): Promise<void> {
    await this.auditoria.registrar({
      usuarioId,
      accion: ACCIONES_AUTENTICACION.SESION_FALLIDA,
      descripcion: 'Intento de inicio de sesión fallido.',
      entidad: usuarioId === null ? ENTIDAD_SESION : ENTIDAD_USUARIO,
      entidadId: usuarioId,
      detalles: { motivo },
    });
  }
}
