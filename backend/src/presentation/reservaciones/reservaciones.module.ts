import { Module } from '@nestjs/common'

import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { ReservacionesService } from '../../application/reservaciones/reservaciones.service.js'
import { ReservacionesController } from './reservaciones.controller.js'

/** Reservaciones: alta, consulta, modificación, cancelación e historial. */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [ReservacionesController],
  providers: [ReservacionesService],
  exports: [ReservacionesService],
})
export class ReservacionesModule {}
