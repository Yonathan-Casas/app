/**
 * Módulo raíz de la aplicación.
 *
 * En esta etapa solo registra la configuración global del entorno. Los módulos
 * funcionales (`auth`, `usuarios`, `huespedes`, `habitaciones`, `reservaciones`,
 * `recepcion`, `pagos`, `servicios`, `cargos-extraordinarios`, `tareas`,
 * `dashboard`, `calendario`, `notificaciones`, `reportes`, `auditoria`,
 * `configuracion-hotel`) los registra el agente de integración en este mismo
 * arreglo `imports`, cada uno con su capa de presentación, aplicación e
 * infraestructura.
 *
 * Convención de inyección de dependencias:
 * - Los casos de uso se declaran como proveedores en el módulo de su dominio.
 * - Los repositorios se enlazan a su puerto (`{ provide: X_PORT, useClass: PrismaXRepository }`).
 * - El dominio no conoce el contenedor de NestJS: los tokens viven en la capa
 *   de aplicación (`Symbol`) y las implementaciones en infraestructura.
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { ServiciosComunesModule } from './application/common/common.module.js';
import { validarEntornoParaNest } from './config/env.config.js';
import { AuthModule } from './infrastructure/auth/auth.module.js';
import { DashboardModule } from './presentation/dashboard/dashboard.module.js';
import { HabitacionesModule } from './presentation/habitaciones/habitaciones.module.js';
import { HuespedesModule } from './presentation/huespedes/huespedes.module.js';
import { ReservacionesModule } from './presentation/reservaciones/reservaciones.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env.local', '.env'],
      // Nunca lanza: aplica valores por defecto seguros si falta una variable.
      validate: validarEntornoParaNest,
      expandVariables: true,
    }),
    // Servicios comunes globales: persistencia, auditoría y transacciones.
    ServiciosComunesModule,
    // Autenticación de empleados: sesión opaca, CSRF y guards globales.
    AuthModule,
    // Módulos funcionales registrados hasta la fecha.
    DashboardModule,
    HuespedesModule,
    HabitacionesModule,
    ReservacionesModule,
  ],
})
export class AppModule {}
