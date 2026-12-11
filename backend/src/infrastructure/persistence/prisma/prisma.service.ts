import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../../generated/prisma/client.js'

/**
 * Servicio único de persistencia (arquitectura limpia, capa Infrastructure).
 *
 * - Instancia compartida de Prisma Client con el adaptador `@prisma/adapter-pg`
 *   (Prisma 7 sobre el driver `pg`).
 * - La conexión se toma de `DATABASE_URL`; nunca se codifican credenciales.
 * - Ciclo de vida gestionado por NestJS (connect/disconnect).
 * - Los repositorios de Infrastructure lo inyectan; los controladores no
 *   consultan Prisma directamente.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name)

  constructor() {
    const connectionString = process.env.DATABASE_URL

    if (!connectionString) {
      throw new Error(
        'DATABASE_URL no está definida. Configure la variable de entorno antes de iniciar la API.',
      )
    }

    const adapter = new PrismaPg({ connectionString })

    super({
      adapter,
      log:
        process.env.NODE_ENV === 'production'
          ? ['error']
          : ['error', 'warn'],
    })
  }

  async onModuleInit(): Promise<void> {
    await this.$connect()
    this.logger.log('Conexión a PostgreSQL establecida.')
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect()
    this.logger.log('Conexión a PostgreSQL cerrada.')
  }
}
