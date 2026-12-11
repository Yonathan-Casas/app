import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { z } from 'zod'

import { ReservacionesService } from '../../application/reservaciones/reservaciones.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'
import { UsuarioActual, type UsuarioSesion } from '../common/seguridad/usuario-actual.decorator.js'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa el formato AAAA-MM-DD.')
const importe = z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, 'Importe con dos decimales.')

const esquemaHuespedNuevo = z.object({
  nombreCompleto: z.string().trim().min(3).max(150),
  telefono: z.string().trim().min(7).max(30),
  correo: z.string().trim().email().max(150).optional().nullable(),
  tipoDocumento: z.string().trim().max(50).optional().nullable(),
  numeroDocumento: z.string().trim().max(60).optional().nullable(),
})

const esquemaServicios = z.array(
  z.object({
    servicioId: z.coerce.number().int().positive(),
    cantidad: z.coerce.number().int().min(1).max(100).optional(),
  }),
)

const esquemaSolicitud = z.object({
  huespedId: z.coerce.number().int().positive().optional(),
  huespedNuevo: esquemaHuespedNuevo.optional(),
  fechaEntrada: fecha,
  fechaSalida: fecha,
  cantidadHuespedes: z.coerce.number().int().min(1).max(50),
  habitacionId: z.coerce.number().int().positive(),
  servicios: esquemaServicios.default([]),
})

const esquemaModificar = z
  .object({
    fechaEntrada: fecha.optional(),
    fechaSalida: fecha.optional(),
    cantidadHuespedes: z.coerce.number().int().min(1).max(50).optional(),
    habitacionId: z.coerce.number().int().positive().optional(),
    servicios: esquemaServicios.optional(),
  })
  .refine((valor) => Object.keys(valor).length > 0, { message: 'Indica al menos un cambio.' })

const esquemaCancelar = z.object({
  motivo: z.string().trim().min(3).max(500),
})

const esquemaFiltros = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
  estado: z.enum(['Pendiente de llegada', 'En estancia', 'Finalizada', 'Cancelada']).optional(),
  desde: fecha.optional(),
  hasta: fecha.optional(),
  huespedId: z.coerce.number().int().positive().optional(),
  habitacionId: z.coerce.number().int().positive().optional(),
  buscar: z.string().trim().min(1).max(100).optional(),
  ordenarPor: z.string().trim().optional(),
  direccion: z.enum(['asc', 'desc']).optional(),
})

@Controller('reservaciones')
export class ReservacionesController {
  constructor(private readonly servicio: ReservacionesService) {}

  @Get()
  @RequierePermiso('reservaciones.listar')
  listar(@Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>) {
    return this.servicio.listar(filtros)
  }

  @Post('previsualizar')
  @RequierePermiso('reservaciones.crear')
  previsualizar(
    @Body(new ZodValidationPipe(esquemaSolicitud)) solicitud: z.infer<typeof esquemaSolicitud>,
  ) {
    return this.servicio.previsualizar(solicitud)
  }

  @Post()
  @RequierePermiso('reservaciones.crear')
  crear(
    @Body(new ZodValidationPipe(esquemaSolicitud)) solicitud: z.infer<typeof esquemaSolicitud>,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.crear(solicitud, usuario.id)
  }

  @Get(':id')
  @RequierePermiso('reservaciones.consultar')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id)
  }

  @Get(':id/desglose')
  @RequierePermiso('reservaciones.consultar')
  desglose(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.desglose(id)
  }

  @Get(':id/historial')
  @RequierePermiso('reservaciones.historial')
  historial(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.historial(id)
  }

  @Patch(':id')
  @RequierePermiso('reservaciones.modificar')
  modificar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaModificar)) solicitud: z.infer<typeof esquemaModificar>,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.modificar(id, solicitud, usuario.id)
  }

  @Post(':id/cancelar')
  @RequierePermiso('reservaciones.cancelar')
  cancelar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaCancelar)) solicitud: z.infer<typeof esquemaCancelar>,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.cancelar(id, solicitud.motivo, usuario.id)
  }
}

// `importe` se usa en los esquemas de pagos; se conserva para evitar duplicarlo.
export { importe as esquemaImporteReservacion }
