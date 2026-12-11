/**
 * Controlador de autenticación (`/api/auth`).
 *
 * Contrato aprobado:
 * | Método | Ruta | Permiso |
 * |---|---|---|
 * | POST | `/api/auth/login` | público |
 * | GET | `/api/auth/session` | `auth.sesion` |
 * | POST | `/api/auth/logout` | `auth.sesion` |
 * | POST | `/api/auth/cambiar-contrasena` | `auth.cambiarContrasena` |
 *
 * No existe registro público ni ruta de recuperación pública. El controlador
 * es delgado: valida con el pipe global, delega en los casos de uso y solo
 * gestiona cookies y la forma de la respuesta.
 */

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';

import {
  AUTH_OPTIONS,
  type OpcionesAutenticacion,
} from '../../application/auth/auth.opciones.js';
import type { ContextoAutenticacion } from '../../application/auth/auth.tipos.js';
import { CambiarContrasena } from '../../application/auth/casos-uso/cambiar-contrasena.caso-uso.js';
import { CerrarSesion } from '../../application/auth/casos-uso/cerrar-sesion.caso-uso.js';
import { IniciarSesion } from '../../application/auth/casos-uso/iniciar-sesion.caso-uso.js';
import {
  establecerCookiesSesion,
  limpiarCookiesSesion,
} from './cookies-sesion.js';
import { PermiteContrasenaTemporal } from './decoradores/permite-contrasena-temporal.decorator.js';
import { RequierePermiso } from './decoradores/requiere-permiso.decorator.js';
import { RutaPublica } from './decoradores/ruta-publica.decorator.js';
import { UsuarioActual } from './decoradores/usuario-actual.decorator.js';
import { CambiarContrasenaDto } from './dto/cambiar-contrasena.dto.js';
import { LoginDto } from './dto/login.dto.js';

/** Respuesta de sesión/login acordada con el frontend. */
export interface RespuestaSesion {
  readonly usuario: {
    readonly id: number;
    readonly nombre: string;
    readonly nombreUsuario: string;
    readonly perfil: string;
  };
  readonly perfil: string;
  readonly permisos: string[];
  readonly debeCambiarContrasena: boolean;
  readonly csrfToken: string;
  readonly expiraEn: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly iniciarSesion: IniciarSesion,
    private readonly cerrarSesion: CerrarSesion,
    private readonly cambiarContrasena: CambiarContrasena,
    @Inject(AUTH_OPTIONS) private readonly opciones: OpcionesAutenticacion,
  ) {}

  /** Inicio de sesión de empleados. Única ruta pública del sistema. */
  @RutaPublica()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() cuerpo: LoginDto,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<RespuestaSesion> {
    const resultado = await this.iniciarSesion.ejecutar(cuerpo);

    establecerCookiesSesion(
      respuesta,
      this.opciones,
      resultado.tokenSesion,
      resultado.csrfToken,
    );

    return this.construirRespuesta(resultado);
  }

  /**
   * Comprueba la sesión vigente. El guard ya validó firma, existencia,
   * revocación, inactividad y estado de la cuenta, y desplazó la actividad.
   */
  @Get('session')
  @RequierePermiso('auth.sesion')
  @PermiteContrasenaTemporal()
  consultarSesion(@UsuarioActual() contexto: ContextoAutenticacion): RespuestaSesion {
    return this.construirRespuesta(contexto);
  }

  /** Cierra únicamente la sesión actual y limpia las cookies. */
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequierePermiso('auth.sesion')
  @PermiteContrasenaTemporal()
  async logout(
    @UsuarioActual() contexto: ContextoAutenticacion,
    @Res({ passthrough: true }) respuesta: Response,
  ): Promise<void> {
    await this.cerrarSesion.ejecutar({
      sesionId: contexto.sesionId,
      usuarioId: contexto.usuario.id,
    });

    limpiarCookiesSesion(respuesta, this.opciones);
  }

  /**
   * Cambia la contraseña propia. También completa el primer acceso: mientras
   * `debeCambiarContrasena` sea `true` es una de las tres operaciones
   * autorizadas.
   */
  @Post('cambiar-contrasena')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequierePermiso('auth.cambiarContrasena')
  @PermiteContrasenaTemporal()
  async cambiar(
    @UsuarioActual() contexto: ContextoAutenticacion,
    @Body() cuerpo: CambiarContrasenaDto,
  ): Promise<void> {
    await this.cambiarContrasena.ejecutar({
      usuarioId: contexto.usuario.id,
      contrasenaActual: cuerpo.contrasenaActual,
      nuevaContrasena: cuerpo.nuevaContrasena,
    });
  }

  private construirRespuesta(contexto: ContextoAutenticacion): RespuestaSesion {
    return {
      usuario: {
        id: contexto.usuario.id,
        nombre: contexto.usuario.nombre,
        nombreUsuario: contexto.usuario.nombreUsuario,
        perfil: contexto.usuario.perfil,
      },
      perfil: contexto.usuario.perfil,
      permisos: [...contexto.permisos],
      debeCambiarContrasena: contexto.debeCambiarContrasena,
      csrfToken: contexto.csrfToken,
      expiraEn: contexto.expiraEn,
    };
  }
}
