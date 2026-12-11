/**
 * Controlador del Dashboard. Capa delgada: recibe la petición, adjunta el
 * contexto autenticado si existe y delega en el caso de uso.
 *
 * Contrato: `GET /api/dashboard` (prefijo global `api`) con permiso
 * `dashboard.ver`. El permiso y la sesión los aplica el guard de Autenticación
 * Backend; esta entrega no lo declara porque el módulo de auth se implementa en
 * paralelo.
 *
 * TODO(integración `backend/07`): añadir `@UseGuards(SesionGuard, PermisoGuard)`
 * con `dashboard.ver` cuando el módulo de autenticación exponga sus guards y
 * decoradores, y asegurar que el guard adjunte `request.usuario`.
 */

import { Controller, Get, Inject, Req } from '@nestjs/common';

import type { DashboardResumen } from '../../application/dashboard/dashboard.types.js';
import { ObtenerDashboardUseCase } from '../../application/dashboard/obtener-dashboard.use-case.js';
import { RequierePermiso } from '../auth/decoradores/requiere-permiso.decorator.js';
import {
  solicitanteDesdePeticion,
  type PeticionDashboard,
} from './dashboard.context.js';

@Controller('dashboard')
export class DashboardController {
  constructor(
    @Inject(ObtenerDashboardUseCase)
    private readonly obtenerDashboard: ObtenerDashboardUseCase,
  ) {}

  /** Devuelve los cinco bloques aprobados con datos reales del día. */
  @Get()
  @RequierePermiso('dashboard.ver')
  async obtener(@Req() peticion: PeticionDashboard): Promise<DashboardResumen> {
    return this.obtenerDashboard.ejecutar(solicitanteDesdePeticion(peticion));
  }
}
