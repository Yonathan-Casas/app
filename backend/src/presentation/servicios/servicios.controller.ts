import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common'
import { z } from 'zod'

import { ServiciosService } from '../../application/servicios/servicios.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'

const modalidad = z.enum(['Por persona', 'Por noche', 'Por habitación', 'Por solicitud'])
const precio = z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, 'Precio con dos decimales.')

const esquemaCrear = z.object({
  nombre: z.string().trim().min(2).max(150),
  descripcion: z.string().trim().max(500).optional().nullable(),
  precio,
  modalidad,
})

const esquemaActualizar = esquemaCrear.partial()

const esquemaEstado = z.object({ activo: z.boolean() })

@Controller('servicios')
export class ServiciosController {
  constructor(private readonly servicio: ServiciosService) {}

  @Get()
  @RequierePermiso('servicios.listar')
  listar() {
    return this.servicio.listar()
  }

  @Post()
  @RequierePermiso('servicios.crear')
  crear(@Body(new ZodValidationPipe(esquemaCrear)) datos: z.infer<typeof esquemaCrear>) {
    return this.servicio.crear(datos)
  }

  @Patch(':id')
  @RequierePermiso('servicios.actualizar')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaActualizar)) datos: z.infer<typeof esquemaActualizar>,
  ) {
    return this.servicio.actualizar(id, datos)
  }

  @Patch(':id/estado')
  @RequierePermiso('servicios.desactivar')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaEstado)) datos: { activo: boolean },
  ) {
    return this.servicio.cambiarEstado(id, datos.activo)
  }
}
