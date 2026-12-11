import { Controller, Get } from '@nestjs/common'

import { NotificacionesService } from '../../application/notificaciones/notificaciones.service.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'

@Controller('notificaciones')
export class NotificacionesController {
  constructor(private readonly servicio: NotificacionesService) {}

  @Get()
  @RequierePermiso('notificaciones.ver')
  listar() {
    return this.servicio.listar()
  }
}
