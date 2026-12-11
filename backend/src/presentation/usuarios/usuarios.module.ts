import { Module } from '@nestjs/common'

import { ServiciosComunesModule } from '../../application/common/common.module.js'
import { UsuariosService } from '../../application/usuarios/usuarios.service.js'
import { AuthModule } from '../../infrastructure/auth/auth.module.js'
import { RolesController, UsuariosController } from './usuarios.controller.js'

/** Personal y cuentas de acceso. */
@Module({
  imports: [ServiciosComunesModule, AuthModule],
  controllers: [UsuariosController, RolesController],
  providers: [UsuariosService],
})
export class UsuariosModule {}
