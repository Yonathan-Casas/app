/**
 * Módulo de autenticación (raíz de composición del dominio `auth`).
 *
 * - Registra casos de uso (Application), adaptadores (Infrastructure) y el
 *   controlador/guards (Presentation); es el único punto que conoce las tres
 *   capas, tal como exige la arquitectura limpia.
 * - Enlaza puertos con adaptadores: `{ provide: PUERTO, useClass: Adaptador }`.
 * - Publica los guards como `APP_GUARD`: toda ruta del backend exige sesión
 *   salvo las marcadas con `@RutaPublica()` (solo `login`).
 * - Reutiliza el `PrismaService` compartido (`PrismaModule` global) y el
 *   `AuditService` central; no crea conexiones ni auditoría paralelas.
 */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

import { AUDIT_PORT } from '../../application/common/audit.port.js';
import { AuditService } from '../../application/common/audit.service.js';
import { AUTH_OPTIONS, type OpcionesAutenticacion } from '../../application/auth/auth.opciones.js';
import { CambiarContrasena } from '../../application/auth/casos-uso/cambiar-contrasena.caso-uso.js';
import { CerrarSesion } from '../../application/auth/casos-uso/cerrar-sesion.caso-uso.js';
import { IniciarSesion } from '../../application/auth/casos-uso/iniciar-sesion.caso-uso.js';
import { ValidarSesion } from '../../application/auth/casos-uso/validar-sesion.caso-uso.js';
import { SESIONES_PORT } from '../../application/auth/ports/sesiones.port.js';
import { SEGURIDAD_PORT } from '../../application/auth/ports/seguridad.port.js';
import { USUARIOS_AUTH_PORT } from '../../application/auth/ports/usuarios-auth.port.js';
import { AuthController } from '../../presentation/auth/auth.controller.js';
import { PermisosGuard } from '../../presentation/auth/guards/permisos.guard.js';
import { SesionGuard } from '../../presentation/auth/guards/sesion.guard.js';
import { PrismaModule } from '../persistence/prisma/prisma.module.js';
import { PrismaSesionesRepositorio } from './prisma-sesiones.repositorio.js';
import { PrismaUsuariosAuthRepositorio } from './prisma-usuarios-auth.repositorio.js';
import { SeguridadNodeCrypto } from './seguridad-node-crypto.js';

/** Opciones de autenticación a partir del entorno validado. */
function crearOpcionesAutenticacion(configuracion: ConfigService): OpcionesAutenticacion {
  const minutos = Number(configuracion.get<string | number>('SESSION_INACTIVIDAD_MINUTOS'));

  return {
    inactividadMinutos: Number.isFinite(minutos) && minutos > 0 ? minutos : 30,
    nombreCookieSesion:
      configuracion.get<string>('SESSION_COOKIE_NAME') ?? 'ha_session',
    nombreCookieCsrf: configuracion.get<string>('CSRF_COOKIE_NAME') ?? 'ha_csrf',
    nombreCabeceraCsrf: configuracion.get<string>('CSRF_HEADER_NAME') ?? 'X-CSRF-Token',
    cookiesSeguras: configuracion.get<string>('NODE_ENV') === 'production',
  };
}

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [AuthController],
  providers: [
    // Casos de uso
    IniciarSesion,
    ValidarSesion,
    CerrarSesion,
    CambiarContrasena,

    // Puertos → adaptadores
    { provide: USUARIOS_AUTH_PORT, useClass: PrismaUsuariosAuthRepositorio },
    { provide: SESIONES_PORT, useClass: PrismaSesionesRepositorio },
    { provide: SEGURIDAD_PORT, useClass: SeguridadNodeCrypto },
    { provide: AUDIT_PORT, useClass: AuditService },

    // Opciones desde el entorno ya validado por ConfigModule
    {
      provide: AUTH_OPTIONS,
      inject: [ConfigService],
      useFactory: crearOpcionesAutenticacion,
    },

    // Guards globales: sesión primero, permisos después
    SesionGuard,
    PermisosGuard,
    { provide: APP_GUARD, useClass: SesionGuard },
    { provide: APP_GUARD, useClass: PermisosGuard },
  ],
  exports: [SesionGuard, PermisosGuard, AUTH_OPTIONS, SEGURIDAD_PORT],
})
export class AuthModule {}
