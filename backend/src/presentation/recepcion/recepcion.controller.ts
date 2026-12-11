import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common'
import { z } from 'zod'

import { RecepcionService } from '../../application/recepcion/recepcion.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'
import { UsuarioActual, type UsuarioSesion } from '../common/seguridad/usuario-actual.decorator.js'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const esquemaFecha = z.object({ fecha: fecha.optional() })
const esquemaReservacion = z.object({ reservacionId: z.coerce.number().int().positive() })

@Controller('recepcion')
export class RecepcionController {
  constructor(private readonly servicio: RecepcionService) {}

  @Get('llegadas')
  @RequierePermiso('recepcion.llegadas')
  llegadas(@Query(new ZodValidationPipe(esquemaFecha)) consulta: { fecha?: string }) {
    return this.servicio.llegadas(consulta.fecha)
  }

  @Get('salidas')
  @RequierePermiso('recepcion.salidas')
  salidas(@Query(new ZodValidationPipe(esquemaFecha)) consulta: { fecha?: string }) {
    return this.servicio.salidas(consulta.fecha)
  }

  @Post('check-in')
  @RequierePermiso('recepcion.checkin')
  checkIn(
    @Body(new ZodValidationPipe(esquemaReservacion)) solicitud: { reservacionId: number },
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.checkIn(solicitud.reservacionId, usuario.id)
  }

  @Post('check-out')
  @RequierePermiso('recepcion.checkout')
  checkOut(
    @Body(new ZodValidationPipe(esquemaReservacion)) solicitud: { reservacionId: number },
    @UsuarioActual() usuario: UsuarioSesion,
  ) {
    return this.servicio.checkOut(solicitud.reservacionId, usuario.id)
  }
}

/** Historial de tareas de una habitación (usado por la pantalla de limpieza). */
@Controller('habitaciones')
export class TareasHabitacionController {
  constructor(private readonly servicio: RecepcionService) {}

  @Get(':id/tareas')
  @RequierePermiso('tareas.listar')
  tareas(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.tareasDeHabitacion(id)
  }
}
