import { Controller, Get, Query } from '@nestjs/common'
import { z } from 'zod'

import { CalendarioService } from '../../application/calendario/calendario.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const esquema = z.object({
  desde: fecha,
  hasta: fecha,
  vista: z.enum(['dia', 'semana', 'mes']).default('mes'),
})

@Controller('calendario')
export class CalendarioController {
  constructor(private readonly servicio: CalendarioService) {}

  @Get()
  @RequierePermiso('calendario.ver')
  obtener(@Query(new ZodValidationPipe(esquema)) consulta: z.infer<typeof esquema>) {
    return this.servicio.obtener(consulta)
  }
}
