import { Module } from '@nestjs/common'

import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { PagosService } from '../../application/pagos/pagos.service.js'
import { CargosController, PagosController } from './pagos.controller.js'

/** Pagos completos y cargos extraordinarios. */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [PagosController, CargosController],
  providers: [PagosService],
})
export class PagosModule {}
