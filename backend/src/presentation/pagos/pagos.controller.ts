import { Body, Controller, Get, Post, Query } from '@nestjs/common'
import { z } from 'zod'

import { PagosService } from '../../application/pagos/pagos.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'
import { UsuarioActual, type UsuarioSesion } from '../common/seguridad/usuario-actual.decorator.js'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const importe = z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, 'Importe con dos decimales.')
const metodo = z.enum(['Efectivo', 'Tarjeta de débito', 'Tarjeta de crédito', 'Transferencia'])

const esquemaFiltros = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
  reservacionId: z.coerce.number().int().positive().optional(),
  desde: fecha.optional(),
  hasta: fecha.optional(),
})

const esquemaPago = z.object({
  reservacionId: z.coerce.number().int().positive(),
  importe,
  metodoPago: metodo,
  momento: z.enum(['alLlegar', 'alSalir']),
})

const esquemaCargo = z.object({
  reservacionId: z.coerce.number().int().positive(),
  descripcion: z.string().trim().min(3).max(500),
  importe,
})

const esquemaFiltrosCargos = z.object({
  reservacionId: z.coerce.number().int().positive().optional(),
})

@Controller('pagos')
export class PagosController {
  constructor(private readonly servicio: PagosService) {}

  @Get()
  @RequierePermiso('pagos.listar')
  listar(@Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>) {
    return this.servicio.listar(filtros)
  }

  @Post()
  @RequierePermiso('pagos.registrar')
  registrar(
    @Body(new ZodValidationPipe(esquemaPago)) solicitud: z.infer<typeof esquemaPago>,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.registrar(solicitud, usuario.id)
  }
}

@Controller('cargos-extraordinarios')
export class CargosController {
  constructor(private readonly servicio: PagosService) {}

  @Get()
  @RequierePermiso('cargosExtraordinarios.listar')
  listar(@Query(new ZodValidationPipe(esquemaFiltrosCargos)) filtros: { reservacionId?: number }) {
    return this.servicio.listarCargos(filtros.reservacionId)
  }

  @Post()
  @RequierePermiso('cargosExtraordinarios.registrar')
  registrar(
    @Body(new ZodValidationPipe(esquemaCargo)) solicitud: z.infer<typeof esquemaCargo>,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.registrarCargo(solicitud, usuario.id)
  }
}
