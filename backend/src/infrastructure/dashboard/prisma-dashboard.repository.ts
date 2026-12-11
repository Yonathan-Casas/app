/**
 * Adaptador Prisma del puerto del Dashboard (capa Infrastructure).
 *
 * Reglas aplicadas:
 * - Consultas de solo lectura: el Dashboard nunca modifica registros.
 * - Se consultan únicamente los campos necesarios (sin `SELECT *` lógico) y se
 *   usan agregaciones en base de datos para los contadores y los ingresos.
 * - Importes con `Decimal(12,2)`: se serializan como cadena de dos posiciones
 *   con aritmética exacta (`normalizarImporte`); nunca `Float`.
 * - Fechas `@db.Date`: se comparan como medianoche UTC (sin desplazar el día).
 *   Instantes `@db.Timestamptz`: se filtran con los límites reales del día en
 *   `America/Mexico_City` calculados por `rangoDelDiaEnZona`.
 * - Los estados de Prisma se traducen a las etiquetas oficiales de la sección
 *   5.1 mediante una única tabla de mapeo.
 */

import { Inject, Injectable } from '@nestjs/common';

import {
  ESTADOS_HABITACION,
  ESTADOS_RESERVACION,
  ESTADOS_TAREA,
  TIPOS_OPERACION_TAREA,
  type EstadoHabitacion,
  type EstadoReservacion,
  type EstadoTarea,
  type TipoOperacionTarea,
} from '../../domain/common/estados-oficiales.js';
import {
  IMPORTE_CERO,
  fechaCalendarioADate,
  normalizarImporte,
  type Importe,
} from '../../domain/common/fechas-moneda.js';
import type { Prisma } from '../../generated/prisma/client.js';
import {
  EstadoHabitacion as EstadoHabitacionPrisma,
  EstadoReservacion as EstadoReservacionPrisma,
  EstadoTarea as EstadoTareaPrisma,
  TipoOperacion as TipoOperacionPrisma,
} from '../../generated/prisma/enums.js';
import type { DashboardPort } from '../../application/dashboard/dashboard.port.js';
import type {
  ContadoresHabitacionesEstado,
  FiltroTareasPendientes,
  LlegadaSalidaDashboard,
  ReservacionDelDiaDashboard,
  TareaPendienteDashboard,
} from '../../application/dashboard/dashboard.types.js';
import { PrismaService } from '../persistence/prisma/prisma.service.js';

/** Etiquetas oficiales de los estados de habitación. */
const ETIQUETA_HABITACION: Record<
  (typeof EstadoHabitacionPrisma)[keyof typeof EstadoHabitacionPrisma],
  EstadoHabitacion
> = {
  [EstadoHabitacionPrisma.DISPONIBLE]: ESTADOS_HABITACION.DISPONIBLE,
  [EstadoHabitacionPrisma.OCUPADA]: ESTADOS_HABITACION.OCUPADA,
  [EstadoHabitacionPrisma.EN_LIMPIEZA]: ESTADOS_HABITACION.EN_LIMPIEZA,
  [EstadoHabitacionPrisma.EN_MANTENIMIENTO]: ESTADOS_HABITACION.EN_MANTENIMIENTO,
};

/** Etiquetas oficiales de los estados de reservación. */
const ETIQUETA_RESERVACION: Record<
  (typeof EstadoReservacionPrisma)[keyof typeof EstadoReservacionPrisma],
  EstadoReservacion
> = {
  [EstadoReservacionPrisma.PENDIENTE_DE_LLEGADA]: ESTADOS_RESERVACION.PENDIENTE_DE_LLEGADA,
  [EstadoReservacionPrisma.EN_ESTANCIA]: ESTADOS_RESERVACION.EN_ESTANCIA,
  [EstadoReservacionPrisma.FINALIZADA]: ESTADOS_RESERVACION.FINALIZADA,
  [EstadoReservacionPrisma.CANCELADA]: ESTADOS_RESERVACION.CANCELADA,
};

/** Etiquetas oficiales de los estados de tarea. */
const ETIQUETA_TAREA: Record<
  (typeof EstadoTareaPrisma)[keyof typeof EstadoTareaPrisma],
  EstadoTarea
> = {
  [EstadoTareaPrisma.PENDIENTE]: ESTADOS_TAREA.PENDIENTE,
  [EstadoTareaPrisma.EN_PROCESO]: ESTADOS_TAREA.EN_PROCESO,
  [EstadoTareaPrisma.COMPLETADA]: ESTADOS_TAREA.COMPLETADA,
};

/** Etiquetas oficiales del tipo de operación de una tarea. */
const ETIQUETA_TIPO_OPERACION: Record<
  (typeof TipoOperacionPrisma)[keyof typeof TipoOperacionPrisma],
  TipoOperacionTarea
> = {
  [TipoOperacionPrisma.LIMPIEZA]: TIPOS_OPERACION_TAREA.LIMPIEZA,
  [TipoOperacionPrisma.MANTENIMIENTO]: TIPOS_OPERACION_TAREA.MANTENIMIENTO,
};

/** Relaciones mínimas para los bloques 2 y 3. */
const INCLUIR_RESERVACION = {
  huesped: {
    select: { id: true, nombreCompleto: true, telefono: true, correo: true },
  },
  habitacion: {
    select: {
      id: true,
      numero: true,
      tipoHabitacionId: true,
      estadoOperativo: true,
      tipoHabitacion: { select: { nombre: true } },
    },
  },
} satisfies Prisma.ReservacionInclude;

type ReservacionConDetalle = Prisma.ReservacionGetPayload<{
  include: typeof INCLUIR_RESERVACION;
}>;

/** Relaciones mínimas para el bloque 5. */
const INCLUIR_TAREA = {
  habitacion: {
    select: {
      numero: true,
      tipoHabitacion: { select: { nombre: true } },
    },
  },
  responsable: { select: { nombreCompleto: true } },
} satisfies Prisma.TareaInclude;

type TareaConDetalle = Prisma.TareaGetPayload<{ include: typeof INCLUIR_TAREA }>;

/** Convierte una columna `@db.Date` (medianoche UTC) a `AAAA-MM-DD`. */
function aFechaCalendarioUtc(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

/** Serializa un `Decimal` de Prisma a cadena de dos posiciones. */
function aImporte(valor: Prisma.Decimal | null | undefined): Importe {
  return valor ? normalizarImporte(valor.toFixed(2)) : IMPORTE_CERO;
}

@Injectable()
export class PrismaDashboardRepository implements DashboardPort {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async contarHabitacionesPorEstado(): Promise<ContadoresHabitacionesEstado> {
    const filas = await this.prisma.habitacion.groupBy({
      by: ['estadoOperativo'],
      _count: { _all: true },
    });

    const contadores = this.contadoresEnCero();
    for (const fila of filas) {
      contadores[ETIQUETA_HABITACION[fila.estadoOperativo]] = fila._count._all;
    }
    return contadores;
  }

  async listarReservacionesDelDia(hoy: string): Promise<ReservacionDelDiaDashboard[]> {
    const fecha = fechaCalendarioADate(hoy);

    const reservaciones = await this.prisma.reservacion.findMany({
      where: {
        estado: { not: EstadoReservacionPrisma.CANCELADA },
        OR: [
          { fechaEntrada: fecha },
          { fechaSalida: fecha },
          {
            estado: EstadoReservacionPrisma.EN_ESTANCIA,
            fechaEntrada: { lte: fecha },
            fechaSalida: { gte: fecha },
          },
        ],
      },
      include: INCLUIR_RESERVACION,
      orderBy: [{ fechaEntrada: 'asc' }, { id: 'asc' }],
    });

    return reservaciones.map((reservacion) => this.aReservacionDelDia(reservacion));
  }

  async listarLlegadas(hoy: string): Promise<LlegadaSalidaDashboard[]> {
    const fecha = fechaCalendarioADate(hoy);

    const llegadas = await this.prisma.reservacion.findMany({
      where: {
        fechaEntrada: fecha,
        estado: {
          in: [
            EstadoReservacionPrisma.PENDIENTE_DE_LLEGADA,
            EstadoReservacionPrisma.EN_ESTANCIA,
          ],
        },
      },
      include: INCLUIR_RESERVACION,
      orderBy: [{ fechaEntrada: 'asc' }, { id: 'asc' }],
    });

    return llegadas.map((reservacion) => this.aLlegadaSalida(reservacion));
  }

  async listarSalidas(hoy: string): Promise<LlegadaSalidaDashboard[]> {
    const fecha = fechaCalendarioADate(hoy);

    const salidas = await this.prisma.reservacion.findMany({
      where: {
        fechaSalida: fecha,
        estado: EstadoReservacionPrisma.EN_ESTANCIA,
      },
      include: INCLUIR_RESERVACION,
      orderBy: [{ fechaSalida: 'asc' }, { id: 'asc' }],
    });

    return salidas.map((reservacion) => this.aLlegadaSalida(reservacion));
  }

  async sumarIngresosDelDia(desde: Date, hasta: Date): Promise<Importe> {
    const agregado = await this.prisma.pago.aggregate({
      where: { fechaHora: { gte: desde, lt: hasta } },
      _sum: { importe: true },
    });

    return aImporte(agregado._sum.importe);
  }

  async listarTareasPendientes(
    filtro: FiltroTareasPendientes,
  ): Promise<TareaPendienteDashboard[]> {
    if (!filtro.todas && filtro.usuarioId === undefined) {
      return [];
    }

    const where: Prisma.TareaWhereInput = {
      estado: { in: [EstadoTareaPrisma.PENDIENTE, EstadoTareaPrisma.EN_PROCESO] },
    };

    if (!filtro.todas) {
      where.responsableId = filtro.usuarioId ?? null;
      if (filtro.tipoOperacion) {
        where.tipoOperacion =
          filtro.tipoOperacion === TIPOS_OPERACION_TAREA.LIMPIEZA
            ? TipoOperacionPrisma.LIMPIEZA
            : TipoOperacionPrisma.MANTENIMIENTO;
      }
    }

    const tareas = await this.prisma.tarea.findMany({
      where,
      include: INCLUIR_TAREA,
      orderBy: [{ fecha: 'asc' }, { id: 'asc' }],
    });

    return tareas.map((tarea) => this.aTareaPendiente(tarea));
  }

  // -------------------------------------------------------------------------
  // Mapeo de modelos Prisma a tipos de aplicación
  // -------------------------------------------------------------------------

  private aReservacionDelDia(
    reservacion: ReservacionConDetalle,
  ): ReservacionDelDiaDashboard {
    return {
      id: reservacion.id,
      huespedId: reservacion.huespedId,
      habitacionId: reservacion.habitacionId,
      fechaEntrada: aFechaCalendarioUtc(reservacion.fechaEntrada),
      fechaSalida: aFechaCalendarioUtc(reservacion.fechaSalida),
      cantidadHuespedes: reservacion.cantidadHuespedes,
      tarifaPorNocheAcordada: aImporte(reservacion.tarifaPorNocheAcordada),
      totalAcordado: aImporte(reservacion.totalAcordado),
      estado: ETIQUETA_RESERVACION[reservacion.estado],
      motivoCancelacion: reservacion.motivoCancelacion,
      canceladaEn: reservacion.canceladaEn?.toISOString() ?? null,
      creadaPorId: reservacion.creadaPorId,
      creadoEn: reservacion.creadoEn.toISOString(),
      actualizadoEn: reservacion.actualizadoEn.toISOString(),
      huesped: {
        id: reservacion.huesped.id,
        nombreCompleto: reservacion.huesped.nombreCompleto,
        telefono: reservacion.huesped.telefono,
        correo: reservacion.huesped.correo,
      },
      habitacion: {
        id: reservacion.habitacion.id,
        numero: reservacion.habitacion.numero,
        tipoHabitacionId: reservacion.habitacion.tipoHabitacionId,
        tipoNombre: reservacion.habitacion.tipoHabitacion.nombre,
        estado: ETIQUETA_HABITACION[reservacion.habitacion.estadoOperativo],
      },
    };
  }

  private aLlegadaSalida(reservacion: ReservacionConDetalle): LlegadaSalidaDashboard {
    return {
      reservacionId: reservacion.id,
      fechaEntrada: aFechaCalendarioUtc(reservacion.fechaEntrada),
      fechaSalida: aFechaCalendarioUtc(reservacion.fechaSalida),
      cantidadHuespedes: reservacion.cantidadHuespedes,
      estadoReservacion: ETIQUETA_RESERVACION[reservacion.estado],
      huesped: {
        id: reservacion.huesped.id,
        nombreCompleto: reservacion.huesped.nombreCompleto,
        telefono: reservacion.huesped.telefono,
      },
      habitacion: {
        id: reservacion.habitacion.id,
        numero: reservacion.habitacion.numero,
        tipoNombre: reservacion.habitacion.tipoHabitacion.nombre,
        estado: ETIQUETA_HABITACION[reservacion.habitacion.estadoOperativo],
      },
    };
  }

  private aTareaPendiente(tarea: TareaConDetalle): TareaPendienteDashboard {
    return {
      id: tarea.id,
      habitacionId: tarea.habitacionId,
      numeroHabitacion: tarea.habitacion.numero,
      tipoHabitacionNombre: tarea.habitacion.tipoHabitacion.nombre,
      tipoOperacion: ETIQUETA_TIPO_OPERACION[tarea.tipoOperacion],
      responsableId: tarea.responsableId,
      responsableNombre: tarea.responsable?.nombreCompleto ?? null,
      fecha: aFechaCalendarioUtc(tarea.fecha),
      observaciones: tarea.observaciones,
      estado: ETIQUETA_TAREA[tarea.estado],
      creadaPorId: tarea.creadaPorId,
      completadaEn: tarea.completadaEn?.toISOString() ?? null,
      creadoEn: tarea.creadoEn.toISOString(),
      actualizadoEn: tarea.actualizadoEn.toISOString(),
    };
  }

  private contadoresEnCero(): ContadoresHabitacionesEstado {
    return {
      [ESTADOS_HABITACION.DISPONIBLE]: 0,
      [ESTADOS_HABITACION.OCUPADA]: 0,
      [ESTADOS_HABITACION.EN_LIMPIEZA]: 0,
      [ESTADOS_HABITACION.EN_MANTENIMIENTO]: 0,
    };
  }
}
