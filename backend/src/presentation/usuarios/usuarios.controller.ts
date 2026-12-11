import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common'
import { z } from 'zod'

import { UsuariosService } from '../../application/usuarios/usuarios.service.js'
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js'
import { RequierePermiso } from '../common/seguridad/requiere-permiso.decorator.js'

const perfil = z.enum(['Administrador', 'Recepcionista', 'Limpieza', 'Mantenimiento'])
const ajuste = z.object({
  clave: z.string().trim().min(3).max(100),
  efecto: z.enum(['CONCEDER', 'REVOCAR']),
})

const esquemaFiltros = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  porPagina: z.coerce.number().int().min(1).max(100).default(20),
  activo: z.enum(['true', 'false']).transform((valor) => valor === 'true').optional(),
  rol: perfil.optional(),
  buscar: z.string().trim().min(1).max(150).optional(),
})

const esquemaCrear = z.object({
  nombreCompleto: z.string().trim().min(3).max(150),
  nombreUsuario: z.string().trim().min(3).max(60).regex(/^[A-Za-z0-9._-]+$/),
  correoElectronico: z.string().trim().email().max(150).optional().nullable(),
  rol: perfil,
  permisosAjustados: z.array(ajuste).max(60).optional(),
})

const esquemaActualizar = z
  .object({
    nombreCompleto: z.string().trim().min(3).max(150).optional(),
    nombreUsuario: z.string().trim().min(3).max(60).regex(/^[A-Za-z0-9._-]+$/).optional(),
    correoElectronico: z.string().trim().email().max(150).optional().nullable(),
    rol: perfil.optional(),
  })
  .refine((valor) => Object.keys(valor).length > 0, { message: 'Indica al menos un campo.' })

const esquemaEstado = z.object({ activo: z.boolean() })
const esquemaPermisos = z.object({ ajustes: z.array(ajuste).max(60) })

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly servicio: UsuariosService) {}

  @Get()
  @RequierePermiso('usuarios.listar')
  listar(@Query(new ZodValidationPipe(esquemaFiltros)) filtros: z.infer<typeof esquemaFiltros>) {
    return this.servicio.listar(filtros)
  }

  @Get(':id')
  @RequierePermiso('usuarios.listar')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.obtener(id)
  }

  @Post()
  @RequierePermiso('usuarios.crear')
  crear(@Body(new ZodValidationPipe(esquemaCrear)) datos: z.infer<typeof esquemaCrear>) {
    return this.servicio.crear(datos)
  }

  @Patch(':id')
  @RequierePermiso('usuarios.actualizar')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaActualizar)) datos: z.infer<typeof esquemaActualizar>,
  ) {
    return this.servicio.actualizar(id, datos)
  }

  @Patch(':id/estado')
  @RequierePermiso('usuarios.activarDesactivar')
  cambiarEstado(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaEstado)) datos: { activo: boolean },
  ) {
    return this.servicio.cambiarEstado(id, datos.activo)
  }

  @Patch(':id/permisos')
  @RequierePermiso('usuarios.permisos')
  ajustarPermisos(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(esquemaPermisos)) datos: { ajustes: Array<{ clave: string; efecto: 'CONCEDER' | 'REVOCAR' }> },
  ) {
    return this.servicio.ajustarPermisos(id, datos.ajustes)
  }

  @Post(':id/restablecer-contrasena')
  @RequierePermiso('usuarios.restablecerContrasena')
  restablecer(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.restablecerContrasena(id)
  }
}

@Controller('roles')
export class RolesController {
  constructor(private readonly servicio: UsuariosService) {}

  @Get()
  @RequierePermiso('roles.listar')
  listar() {
    return this.servicio.listarRoles()
  }
}
