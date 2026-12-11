import { Module } from '@nestjs/common';

import { ServiciosComunesModule } from '../../application/common/common.module.js';
import { DASHBOARD_PORT } from '../../application/dashboard/dashboard.port.js';
import { ObtenerDashboardUseCase } from '../../application/dashboard/obtener-dashboard.use-case.js';
import { PrismaDashboardRepository } from '../../infrastructure/dashboard/prisma-dashboard.repository.js';
import { DashboardController } from './dashboard.controller.js';

/**
 * Módulo funcional del Dashboard.
 *
 * Expone `GET /api/dashboard` con los cinco bloques aprobados, calculados con
 * datos reales de PostgreSQL. La protección por sesión y permiso
 * (`dashboard.ver`) la aplican los guards globales de Autenticación.
 */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [DashboardController],
  providers: [
    ObtenerDashboardUseCase,
    { provide: DASHBOARD_PORT, useClass: PrismaDashboardRepository },
  ],
})
export class DashboardModule {}
