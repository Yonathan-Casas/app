import { Module } from '@nestjs/common'

import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { ServiciosService } from '../../application/servicios/servicios.service.js'
import { ServiciosController } from './servicios.controller.js'

/** Catálogo de servicios adicionales (se desactivan, no se eliminan). */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [ServiciosController],
  providers: [ServiciosService],
})
export class ServiciosModule {}
