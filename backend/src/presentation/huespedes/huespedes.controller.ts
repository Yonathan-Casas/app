/**
 * Endpoints de Huéspedes (`/api/huespedes`).
 *
 * Contrato: `backend-contratos-api.md` §4. Todos los endpoints exigen sesión
 * (`@UsuarioActual`) y el permiso indicado (`PermisosGuard`). No existe
 * `DELETE`: los huéspedes con historial se conservan.
 */

import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'

import { HuespedesService } from '../../application/huespedes/huespedes.service.js'
import { construirPagina, type Pagina } from '../../application/common/paginacion.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { PermisosGuard } from '../common/seguridad/permisos.guard.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'
import { UsuarioActual, type UsuarioSesion } from '../common/seguridad/usuario-actual.decorator.js'
import type { HuespedDetalleDto, HuespedDto } from '../../application/huespedes/huespedes.types.js'
import {
  esquemaActualizarHuesped,
  esquemaCrearHuesped,
  esquemaFiltrosHuespedes,
  type ConsultaFiltrosHuespedes,
  type SolicitudActualizarHuesped,
  type SolicitudCrearHuesped,
} from './huespedes.dto.js'

@Controller('huespedes')
@UseGuards(PermisosGuard)
export class HuespedesController {
  constructor(private readonly servicio: HuespedesService) {}

  @Get()
  @RequierePermiso('huespedes.listar')
  async listar(
    @Query(new ZodValidationPipe(esquemaFiltrosHuespedes)) consulta: ConsultaFiltrosHuespedes,
    @UsuarioActual() _usuario: UsuarioSesion,
  ): Promise<Pagina<HuespedDto>> {
    const resultado = await this.servicio.listar({
      buscar: consulta.buscar,
      telefono: consulta.telefono,
      numeroDocumento: consulta.numeroDocumento,
      pagina: consulta.pagina,
      porPagina: consulta.porPagina,
      ordenarPor: consulta.ordenarPor,
      direccion: consulta.direccion,
    })
    return construirPagina(resultado.datos, resultado.total, consulta.pagina, consulta.porPagina)
  }

  @Get(':id')
  @RequierePermiso('huespedes.listar')
  obtener(@Param('id', ParseIntPipe) id: number): Promise<HuespedDetalleDto> {
    return this.servicio.obtener(id)
  }

  @Post()
  @RequierePermiso('huespedes.crear')
  crear(
    @Body(new ZodValidationPipe(esquemaCrearHuesped)) solicitud: SolicitudCrearHuesped,
    @UsuarioActual() _usuario: UsuarioSesion,
  ): Promise<HuespedDto> {
    return this.servicio.crear({
      nombreCompleto: solicitud.nombreCompleto,
      telefono: solicitud.telefono,
      correo: solicitud.correo,
      tipoDocumento: solicitud.tipoDocumento,
      numeroDocumento: solicitud.numeroDocumento,
    })
  }

  @Patch(':id')
  @RequierePermiso('huespedes.actualizar')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaActualizarHuesped)) solicitud: SolicitudActualizarHuesped,
    @UsuarioActual() _usuario: UsuarioSesion,
  ): Promise<HuespedDto> {
    return this.servicio.actualizar(id, solicitud)
  }
}
