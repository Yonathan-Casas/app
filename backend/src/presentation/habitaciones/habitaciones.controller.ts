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

import { HabitacionesService } from '../../application/habitaciones/habitaciones.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'

const esquemaImporte = z.string().regex(/^\d{1,10}(\.\d{1,2})?$/, 'Importe con dos decimales.')

const esquemaCrearTipo = z.object({
  nombre: z.string().trim().min(2).max(100),
  descripcion: z.string().trim().max(500).optional().nullable(),
  capacidadMaxima: z.coerce.number().int().min(1).max(20),
  tarifaNoche: esquemaImporte,
  caracteristicas: z.array(z.string().trim().min(1).max(100)).max(30).optional(),
})

const esquemaActualizarTipo = esquemaCrearTipo.partial()

const esquemaTarifa = z.object({ tarifaNoche: esquemaImporte })

const esquemaActivo = z.object({ activo: z.boolean() })

const esquemaFiltros = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
  tipoId: z.coerce.number().int().positive().optional(),
  estado: z
    .enum(['Disponible', 'Ocupada', 'En limpieza', 'En mantenimiento'])
    .optional(),
  buscar: z.string().trim().min(1).max(50).optional(),
})

const esquemaCrear = z.object({
  numero: z.string().trim().min(1).max(20),
  tipoId: z.coerce.number().int().positive(),
})

const esquemaActualizar = z
  .object({
    numero: z.string().trim().min(1).max(20).optional(),
    tipoId: z.coerce.number().int().positive().optional(),
  })
  .refine((valor) => Object.keys(valor).length > 0, { message: 'Indica al menos un campo.' })

const esquemaEstado = z.object({
  estado: z.enum(['Disponible', 'Ocupada', 'En limpieza', 'En mantenimiento']),
  motivo: z.string().trim().max(500).optional(),
})

const esquemaHabilitar = z
  .object({ observaciones: z.string().trim().max(500).optional() })
  .optional()

const esquemaDisponibilidad = z
  .object({
    fechaEntrada: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    fechaSalida: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    cantidadHuespedes: z.coerce.number().int().min(1).max(50),
    tipoId: z.coerce.number().int().positive().optional(),
  })

const esquemaFiltrosTipos = z.object({
  activo: z.enum(['true', 'false']).transform((valor) => valor === 'true').optional(),
})

@Controller('tipos-habitacion')
export class TiposHabitacionController {
  constructor(private readonly servicio: HabitacionesService) {}

  @Get()
  @RequierePermiso('tiposHabitacion.listar')
  listar(@Query(new ZodValidationPipe(esquemaFiltrosTipos)) filtros: { activo?: boolean }) {
    return this.servicio.listarTipos(filtros.activo)
  }

  @Get(':id')
  @RequierePermiso('tiposHabitacion.listar')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtenerTipo(id)
  }

  @Post()
  @RequierePermiso('tiposHabitacion.crear')
  crear(@Body(new ZodValidationPipe(esquemaCrearTipo)) datos: z.infer<typeof esquemaCrearTipo>) {
    return this.servicio.crearTipo(datos)
  }

  @Patch(':id')
  @RequierePermiso('tiposHabitacion.actualizar')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaActualizarTipo)) datos: z.infer<typeof esquemaActualizarTipo>,
  ) {
    return this.servicio.actualizarTipo(id, datos)
  }

  @Patch(':id/tarifa')
  @RequierePermiso('tiposHabitacion.tarifa')
  cambiarTarifa(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaTarifa)) datos: z.infer<typeof esquemaTarifa>,
  ) {
    return this.servicio.cambiarTarifa(id, datos.tarifaNoche)
  }

  @Patch(':id/estado')
  @RequierePermiso('tiposHabitacion.desactivar')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaActivo)) datos: z.infer<typeof esquemaActivo>,
  ) {
    return this.servicio.cambiarEstadoTipo(id, datos.activo)
  }
}

@Controller('habitaciones')
export class HabitacionesController {
  constructor(private readonly servicio: HabitacionesService) {}

  @Get('disponibilidad')
  @RequierePermiso('habitaciones.listar')
  disponibilidad(
    @Query(new ZodValidationPipe(esquemaDisponibilidad))
    consulta: z.infer<typeof esquemaDisponibilidad>,
  ) {
    return this.servicio.disponibilidad(consulta)
  }

  @Get()
  @RequierePermiso('habitaciones.listar')
  listar(@Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>) {
    return this.servicio.listar(filtros)
  }

  @Get(':id')
  @RequierePermiso('habitaciones.listar')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id)
  }

  @Post()
  @RequierePermiso('habitaciones.crear')
  crear(@Body(new ZodValidationPipe(esquemaCrear)) datos: z.infer<typeof esquemaCrear>) {
    return this.servicio.crear(datos)
  }

  @Patch(':id')
  @RequierePermiso('habitaciones.actualizar')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaActualizar)) datos: z.infer<typeof esquemaActualizar>,
  ) {
    return this.servicio.actualizar(id, datos)
  }

  @Patch(':id/estado')
  @RequierePermiso('habitaciones.cambiarEstado')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaEstado)) datos: z.infer<typeof esquemaEstado>,
  ) {
    return this.servicio.cambiarEstado(id, datos.estado)
  }

  @Post(':id/habilitar')
  @RequierePermiso('habitaciones.habilitar')
  habilitar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaHabilitar)) datos?: z.infer<typeof esquemaHabilitar>,
  ) {
    return this.servicio.habilitar(id, datos?.observaciones)
  }
}
