import { Controller, Get, Param, Post, Query, Req, Res } from '@nestjs/common'
import type { Request, Response } from 'express'
import { z } from 'zod'

import { ReportesService, type PeriodoReporte, type TipoReporte } from '../../application/reportes/reportes.service.js'
import { DomainError } from '../../domain/common/domain-error.js'
import { generarPdf } from '../../infrastructure/reportes/generador-pdf.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'
import type { UsuarioSesion } from '../common/seguridad/usuario-actual.decorator.js'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const esquemaFiltros = z.object({
  periodo: z.enum(['dia', 'semana', 'mes', 'personalizado']).default('mes'),
  desde: fecha.optional(),
  hasta: fecha.optional(),
})

const permisosPorReporte: Record<TipoReporte, string> = {
  ocupacion: 'reportes.ocupacion.ver',
  reservaciones: 'reportes.reservaciones.ver',
  ingresos: 'reportes.ingresos.ver',
  habitaciones: 'reportes.habitaciones.ver',
  servicios: 'reportes.servicios.ver',
  actividades: 'reportes.actividades.ver',
}

const titulosPorReporte: Record<TipoReporte, string> = {
  ocupacion: 'Ocupación',
  reservaciones: 'Reservaciones',
  ingresos: 'Ingresos',
  habitaciones: 'Habitaciones',
  servicios: 'Servicios adicionales',
  actividades: 'Actividades del personal',
}

interface SolicitudAutenticada extends Request {
  autenticacion?: UsuarioSesion
}

@Controller('reportes')
export class ReportesController {
  constructor(private readonly servicio: ReportesService) {}

  @Get(':tipo')
  async consultar(
    @Param('tipo') tipo: string,
    @Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>,
    @Req() solicitud: SolicitudAutenticada,
  ) {
    const tipoValido = this.validarTipo(tipo)
    this.validarPermiso(solicitud, tipoValido)
    const reporte = await this.servicio.consultar(
      tipoValido,
      filtros.periodo as PeriodoReporte,
      filtros.desde,
      filtros.hasta,
    )
    return reporte.datos
  }

  @Post(':tipo/exportar-pdf')
  @RequierePermiso('reportes.exportarPdf')
  async exportar(
    @Param('tipo') tipo: string,
    @Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>,
    @Req() solicitud: SolicitudAutenticada,
    @Res() respuesta: Response,
  ) {
    const tipoValido = this.validarTipo(tipo)
    this.validarPermiso(solicitud, tipoValido)
    const reporte = await this.servicio.consultar(
      tipoValido,
      filtros.periodo as PeriodoReporte,
      filtros.desde,
      filtros.hasta,
    )
    const pdf = generarPdf(`Hotel Aurea - Reporte de ${titulosPorReporte[tipoValido]}`, reporte.lineas)
    respuesta.status(200)
    respuesta.setHeader('Content-Type', 'application/pdf')
    respuesta.setHeader('Content-Disposition', `attachment; filename="reporte-${tipoValido}-${reporte.metadatos.hasta}.pdf"`)
    respuesta.setHeader('Content-Length', String(pdf.length))
    respuesta.end(pdf)
  }

  private validarTipo(tipo: string): TipoReporte {
    if (!(tipo in permisosPorReporte)) {
      throw DomainError.noEncontrado('TIPO_REPORTE_INVALIDO', 'El tipo de reporte no existe.')
    }
    return tipo as TipoReporte
  }

  private validarPermiso(solicitud: SolicitudAutenticada, tipo: TipoReporte): void {
    const permiso = permisosPorReporte[tipo]
    if (!solicitud.autenticacion?.permisos?.includes(permiso)) {
      throw DomainError.sinPermiso('SIN_PERMISO', 'No tiene permiso para consultar este reporte.', [
        { campo: 'permiso', mensaje: permiso },
      ])
    }
  }
}
