import { Global, Module } from '@nestjs/common'

import { PrismaModule } from '../../infrastructure/persistence/prisma/prisma.module.js'
import { TransaccionPrisma } from '../../infrastructure/persistence/prisma/transaccion.prisma.js'
import { AuditService } from './audit.service.js'
import { AUDIT_PORT } from './audit.port.js'
import { TRANSACCION_PORT } from './transaccion.port.js'

/**
 * Servicios comunes de aplicación.
 *
 * Expone el puerto de auditoría, el puerto de transacciones y la conexión de
 * persistencia compartida. Es global: cada módulo funcional lo importa y
 * obtiene las mismas instancias (no se crean conexiones independientes).
 */
@Global()
@Module({
  imports: [PrismaModule],
  providers: [
    AuditService,
    { provide: AUDIT_PORT, useClass: AuditService },
    TransaccionPrisma,
    { provide: TRANSACCION_PORT, useClass: TransaccionPrisma },
  ],
  exports: [AUDIT_PORT, TRANSACCION_PORT, PrismaModule],
})
export class ServiciosComunesModule {}
