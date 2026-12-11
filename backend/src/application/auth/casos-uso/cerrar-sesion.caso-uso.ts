/**
 * Caso de uso: cerrar la sesión actual.
 *
 * Solo revoca la sesión identificada por la cookie; no elimina al usuario ni el
 * historial y no revoca otras sesiones del mismo empleado (regla aprobada:
 * no hay política por dispositivo y el cierre no debe afectar sesiones ajenas).
 */

import { Inject, Injectable } from '@nestjs/common';

import { AUDIT_PORT, type AuditPort } from '../../common/audit.port.js';
import { ACCIONES_AUTENTICACION, ENTIDAD_SESION } from '../auditoria-auth.js';
import { SESIONES_PORT, type SesionesPort } from '../ports/sesiones.port.js';

export interface EntradaCerrarSesion {
  readonly sesionId: number;
  readonly usuarioId: number;
}

@Injectable()
export class CerrarSesion {
  constructor(
    @Inject(SESIONES_PORT) private readonly sesiones: SesionesPort,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async ejecutar(entrada: EntradaCerrarSesion): Promise<void> {
    const ahora = new Date();

    await this.sesiones.revocar(entrada.sesionId, ahora);

    await this.auditoria.registrar({
      usuarioId: entrada.usuarioId,
      accion: ACCIONES_AUTENTICACION.SESION_CERRADA,
      descripcion: 'Cierre de la sesión actual.',
      entidad: ENTIDAD_SESION,
      entidadId: entrada.sesionId,
      fechaHora: ahora,
    });
  }
}
