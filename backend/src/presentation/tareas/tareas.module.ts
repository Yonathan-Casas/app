import { Module } from '@nestjs/common'

import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { TareasService } from '../../application/tareas/tareas.service.js'
import { TareasController } from './tareas.controller.js'

/** Limpieza y mantenimiento. */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [TareasController],
  providers: [TareasService],
  exports: [TareasService],
})
export class TareasModule {}
