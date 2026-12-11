import { Module } from '@nestjs/common'

import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { RecepcionService } from '../../application/recepcion/recepcion.service.js'
import { RecepcionController, TareasHabitacionController } from './recepcion.controller.js'

/** Recepción: llegadas, salidas, check-in y check-out. */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [RecepcionController, TareasHabitacionController],
  providers: [RecepcionService],
})
export class RecepcionModule {}
