import { Module } from '@nestjs/common'

import { HabitacionesService } from '../../application/habitaciones/habitaciones.service.js'
import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { HabitacionesController, TiposHabitacionController } from './habitaciones.controller.js'

/** Tipos de habitación y habitaciones físicas. */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [TiposHabitacionController, HabitacionesController],
  providers: [HabitacionesService],
  exports: [HabitacionesService],
})
export class HabitacionesModule {}
