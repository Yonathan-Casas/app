import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common'
import { z } from 'zod'

import { AuditoriaService } from '../../application/auditoria/auditoria.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'

const esquemaFiltros = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
  usuarioId: z.coerce.number().int().positive().optional(),
  desde: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  hasta: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  accion: z.string().trim().max(100).optional(),
})

@Controller('auditoria')
export class AuditoriaController {
  constructor(private readonly servicio: AuditoriaService) {}

  @Get()
  @RequierePermiso('auditoria.ver')
  listar(@Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>) {
    return this.servicio.listar(filtros)
  }

  @Get(':id')
  @RequierePermiso('auditoria.ver')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id)
  }
}
