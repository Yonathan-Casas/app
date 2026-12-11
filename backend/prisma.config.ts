import 'dotenv/config'
import { defineConfig, env } from 'prisma/config'

/**
 * Configuración de Prisma 7.10.1.
 *
 * - El esquema vive en `prisma/schema.prisma`.
 * - La URL de conexión NO se escribe en el esquema: se resuelve aquí desde
 *   `DATABASE_URL` (cargada explícitamente con `dotenv/config`, porque
 *   Prisma 7 no lee `.env` automáticamente).
 * - Las migraciones son versionadas en `prisma/migrations`.
 * - La semilla se ejecuta de forma explícita con `prisma db seed`.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
})
