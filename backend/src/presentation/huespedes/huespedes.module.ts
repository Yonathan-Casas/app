import { Module } from '@nestjs/common'

import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { HUESPEDES_PORT } from '../../application/huespedes/huespedes.port.js'
import { HuespedesService } from '../../application/huespedes/huespedes.service.js'
import { HuespedesPrismaRepository } from '../../infrastructure/persistence/prisma/huespedes.prisma.repository.js'
import { HuespedesController } from './huespedes.controller.js'

/** Módulo funcional de Huéspedes. Lo registra el agente de integración. */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [HuespedesController],
  providers: [HuespedesService, { provide: HUESPEDES_PORT, useClass: HuespedesPrismaRepository }],
  exports: [HuespedesService],
})
export class HuespedesModule {}
