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

import { CalendarioService } from './application/calendario/calendario.service.js';
import { ServiciosComunesModule } from './application/common/common.module.js';
import { ConfiguracionService } from './application/configuracion/configuracion.service.js';
import { NotificacionesService } from './application/notificaciones/notificaciones.service.js';
import { ReportesService } from './application/reportes/reportes.service.js';
import { AuditoriaService } from './application/auditoria/auditoria.service.js';
import { validarEntornoParaNest } from './config/env.config.js';
import { AuthModule } from './infrastructure/auth/auth.module.js';
import { AuditoriaController } from './presentation/auditoria/auditoria.controller.js';
import { CalendarioController } from './presentation/calendario/calendario.controller.js';
import { ConfiguracionController } from './presentation/configuracion/configuracion.controller.js';
import { DashboardModule } from './presentation/dashboard/dashboard.module.js';
import { HabitacionesModule } from './presentation/habitaciones/habitaciones.module.js';
import { HuespedesModule } from './presentation/huespedes/huespedes.module.js';
import { NotificacionesController } from './presentation/notificaciones/notificaciones.controller.js';
import { PagosModule } from './presentation/pagos/pagos.module.js';
import { RecepcionModule } from './presentation/recepcion/recepcion.module.js';
import { ReportesController } from './presentation/reportes/reportes.controller.js';
import { ReservacionesModule } from './presentation/reservaciones/reservaciones.module.js';
import { ServiciosModule } from './presentation/servicios/servicios.module.js';
import { TareasModule } from './presentation/tareas/tareas.module.js';
import { UsuariosModule } from './presentation/usuarios/usuarios.module.js';

/** Módulo delgado para servicios sin estado propio (calendario, avisos, reportes, auditoría y configuración). */
@Module({
  imports: [ServiciosComunesModule],
  controllers: [
    CalendarioController,
    NotificacionesController,
    ReportesController,
    AuditoriaController,
    ConfiguracionController,
  ],
  providers: [
    CalendarioService,
    NotificacionesService,
    ReportesService,
    AuditoriaService,
    ConfiguracionService,
  ],
})
class ServiciosConsultaModule {}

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
    RecepcionModule,
    PagosModule,
    ServiciosModule,
    TareasModule,
    UsuariosModule,
    ServiciosConsultaModule,
  ],
})
export class AppModule {}
