import { Body, Controller, Get, Patch } from '@nestjs/common'
import { z } from 'zod'

import { ConfiguracionService } from '../../application/configuracion/configuracion.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'

const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const esquema = z
  .object({
    nombre: z.string().trim().min(2).max(150).optional(),
    logotipoRuta: z.string().trim().max(255).optional().nullable(),
    direccion: z.string().trim().max(255).optional().nullable(),
    telefono: z.string().trim().max(30).optional().nullable(),
    correo: z.string().trim().email().max(150).optional().nullable(),
    horaCheckIn: hora.optional().nullable(),
    horaCheckOut: hora.optional().nullable(),
  })
  .refine((valor) => Object.keys(valor).length > 0, { message: 'Indica al menos un campo.' })

@Controller('configuracion-hotel')
export class ConfiguracionController {
  constructor(private readonly servicio: ConfiguracionService) {}

  @Get()
  @RequierePermiso('configuracionHotel.ver')
  obtener() {
    return this.servicio.obtener()
  }

  @Patch()
  @RequierePermiso('configuracionHotel.actualizar')
  actualizar(@Body(new ZodValidationPipe(esquema)) datos: z.infer<typeof esquema>) {
    return this.servicio.actualizar(datos)
  }
}
