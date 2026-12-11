import { Global, Module } from '@nestjs/common'
import { PrismaService } from './prisma.service.js'

/**
 * Módulo global de persistencia.
 *
 * Expone una única instancia de `PrismaService` para toda la aplicación, de
 * modo que los adaptadores de Infrastructure compartan la misma conexión y no
 * se creen clientes independientes por módulo.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
