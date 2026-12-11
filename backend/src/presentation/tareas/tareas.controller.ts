import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common'
import { z } from 'zod'

import { TareasService } from '../../application/tareas/tareas.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'
import { UsuarioActual, type UsuarioSesion } from '../common/seguridad/usuario-actual.decorator.js'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const estado = z.enum(['Pendiente', 'En proceso', 'Completada'])
const tipoOperacion = z.enum(['Limpieza', 'Mantenimiento'])

const esquemaFiltros = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
  habitacionId: z.coerce.number().int().positive().optional(),
  responsableId: z.coerce.number().int().positive().optional(),
  estado: estado.optional(),
  tipoOperacion: tipoOperacion.optional(),
  fecha: fecha.optional(),
})

const esquemaMias = z.object({ estado: estado.optional() })

const esquemaCrear = z.object({
  habitacionId: z.coerce.number().int().positive(),
  tipoOperacion,
  responsableId: z.coerce.number().int().positive().optional().nullable(),
  fecha,
  observaciones: z.string().trim().max(1000).optional().nullable(),
})

const esquemaAsignar = z.object({ responsableId: z.coerce.number().int().positive() })
const esquemaEstado = z.object({ estado })

@Controller('tareas')
export class TareasController {
  constructor(private readonly servicio: TareasService) {}

  @Get()
  @RequierePermiso('tareas.listar')
  listar(@Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>) {
    return this.servicio.listar(filtros)
  }

  @Get('mias')
  @RequierePermiso('tareas.listarPropias')
  mias(
    @Query(new ZodValidationPipe(esquemaMias)) filtros: { estado?: z.infer<typeof estado> },
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.mias(usuario.id, filtros.estado)
  }

  @Post()
  @RequierePermiso('tareas.crear')
  crear(
    @Body(new ZodValidationPipe(esquemaCrear)) datos: z.infer<typeof esquemaCrear>,
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.crear(datos, usuario.id)
  }

  @Patch(':id/asignar')
  @RequierePermiso('tareas.asignar')
  asignar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaAsignar)) datos: { responsableId: number },
  ) {
    return this.servicio.asignar(id, datos.responsableId)
  }

  @Patch(':id/estado')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaEstado)) datos: { estado: z.infer<typeof estado> },
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.cambiarEstado(id, datos.estado, {
      id: usuario.id,
      permisos: usuario.permisos ?? [],
    })
  }
}
