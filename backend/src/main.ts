/**
 * Punto de entrada del backend de Hotel Aurea.
 *
 * Configuración transversal definida aquí (y solo aquí):
 * - Prefijo global `api` (contrato aprobado: `/api/...`).
 * - `cookie-parser` para las cookies de sesión `ha_session` y CSRF `ha_csrf`.
 * - Filtro global de errores (`DomainExceptionFilter`) con el sobre uniforme.
 * - Pipe global de validación Zod (los DTO declaran su esquema).
 * - CORS con credenciales, para el proxy de Vite en desarrollo.
 * - Puerto y prefijo leídos de variables de entorno validadas.
 */

import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';

import { AppModule } from './app.module.js';
import { origenesCors } from './config/env.config.js';
import { DomainExceptionFilter } from './presentation/common/filters/domain-exception.filter.js';
import { ZodValidationPipe } from './presentation/common/pipes/zod-validation.pipe.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configuracion = app.get(ConfigService);

  const puerto = Number(configuracion.get<string | number>('PORT') ?? 3000);
  const prefijo = configuracion.get<string>('API_PREFIX') ?? 'api';
  const origenes = origenesCors(configuracion.get<string>('CORS_ORIGINS'));

  app.setGlobalPrefix(prefijo);

  // Cookies: sesión opaca `ha_session` y token CSRF `ha_csrf`.
  app.use(cookieParser());

  // Manejo uniforme de errores y validación de entrada.
  app.useGlobalFilters(new DomainExceptionFilter());
  app.useGlobalPipes(new ZodValidationPipe());

  // El frontend envía `credentials: 'include'`; en desarrollo usa proxy de Vite.
  app.enableCors({ origin: origenes, credentials: true });

  app.enableShutdownHooks();

  await app.listen(puerto);
  Logger.log(
    `Hotel Aurea API disponible en http://localhost:${puerto}/${prefijo}`,
    'Bootstrap',
  );
}

await bootstrap();
