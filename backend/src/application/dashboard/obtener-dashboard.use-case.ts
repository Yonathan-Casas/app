/**
 * Caso de uso: obtener el Dashboard (`GET /api/dashboard`).
 *
 * Responsabilidades:
 * - Resolver la fecha de hoy en `America/Mexico_City` a partir del reloj
 *   recibido (nunca `new Date()` disperso en controladores ni adaptadores).
 * - Calcular los límites exactos del día para los filtros de instantes.
 * - Aplicar la visibilidad por permisos: los bloques que el usuario no puede
 *   consultar se devuelven vacíos (arreglo vacío o `"0.00"`), nunca con datos
 *   de otros módulos.
 * - Componer la respuesta de los cinco bloques aprobados.
 *
 * El cálculo de cada bloque vive en el puerto; aquí solo se orquesta y se
 * decide qué consultar.
 */

import { Inject, Injectable } from '@nestjs/common';

import {
  ESTADOS_HABITACION_OFICIALES,
  PERFILES_USUARIO,
  TIPOS_OPERACION_TAREA,
  ZONA_HORARIA_HOTEL,
  type EstadoHabitacion,
  type PerfilUsuario,
  type TipoOperacionTarea,
} from '../../domain/common/estados-oficiales.js';
import {
  IMPORTE_CERO,
  aFechaCalendario,
  type Importe,
} from '../../domain/common/fechas-moneda.js';
import { rangoDelDiaEnZona } from '../../domain/dashboard/rango-dia.js';
import { DASHBOARD_PORT, type DashboardPort } from './dashboard.port.js';
import type {
  ContadoresHabitacionesEstado,
  DashboardResumen,
  FiltroTareasPendientes,
  LlegadaSalidaDashboard,
  ReservacionDelDiaDashboard,
  SolicitanteDashboard,
  TareaPendienteDashboard,
} from './dashboard.types.js';

/** Permisos que habilitan cada bloque (catálogo de `backend-permisos.md`). */
const PERMISO_HABITACIONES = 'habitaciones.listar';
const PERMISO_RESERVACIONES = 'reservaciones.listar';
const PERMISO_LLEGADAS = 'recepcion.llegadas';
const PERMISO_SALIDAS = 'recepcion.salidas';
const PERMISO_PAGOS = 'pagos.listar';
const PERMISO_TAREAS = 'tareas.listar';
const PERMISO_TAREAS_PROPIAS = 'tareas.listarPropias';

@Injectable()
export class ObtenerDashboardUseCase {
  constructor(
    @Inject(DASHBOARD_PORT) private readonly dashboard: DashboardPort,
  ) {}

  /**
   * @param solicitante Identidad y permisos efectivos resueltos por
   *   Autenticación Backend. Si se omite, se asume contexto de sistema
   *   (solo mientras la protección de rutas no esté integrada).
   * @param ahora Reloj inyectable para pruebas; por defecto, el instante actual.
   */
  async ejecutar(
    solicitante?: SolicitanteDashboard,
    ahora: Date = new Date(),
  ): Promise<DashboardResumen> {
    const zona = ZONA_HORARIA_HOTEL;
    const hoy = aFechaCalendario(ahora, zona);
    const { desde, hasta } = rangoDelDiaEnZona(hoy, zona);

    const verHabitaciones = this.puedeConsultar(solicitante, PERMISO_HABITACIONES);
    const verReservaciones =
      this.puedeConsultar(solicitante, PERMISO_RESERVACIONES) ||
      this.puedeConsultar(solicitante, PERMISO_LLEGADAS) ||
      this.puedeConsultar(solicitante, PERMISO_SALIDAS);
    const verIngresos = this.puedeConsultar(solicitante, PERMISO_PAGOS);
    const filtroTareas = this.resolverFiltroTareas(solicitante);

    const [
      habitacionesPorEstado,
      reservacionesDelDia,
      llegadas,
      salidas,
      ingresosDelDia,
      tareasPendientes,
    ] = await Promise.all([
      verHabitaciones
        ? this.dashboard.contarHabitacionesPorEstado()
        : Promise.resolve(this.contadoresEnCero()),
      verReservaciones
        ? this.dashboard.listarReservacionesDelDia(hoy)
        : Promise.resolve<ReservacionDelDiaDashboard[]>([]),
      verReservaciones
        ? this.dashboard.listarLlegadas(hoy)
        : Promise.resolve<LlegadaSalidaDashboard[]>([]),
      verReservaciones
        ? this.dashboard.listarSalidas(hoy)
        : Promise.resolve<LlegadaSalidaDashboard[]>([]),
      verIngresos
        ? this.dashboard.sumarIngresosDelDia(desde, hasta)
        : Promise.resolve<Importe>(IMPORTE_CERO),
      filtroTareas
        ? this.dashboard.listarTareasPendientes(filtroTareas)
        : Promise.resolve<TareaPendienteDashboard[]>([]),
    ]);

    return {
      habitacionesPorEstado,
      reservacionesDelDia,
      llegadas,
      salidas,
      ingresosDelDia,
      tareasPendientes,
    };
  }

  /**
   * `true` si el solicitante tiene el permiso. Sin solicitante se asume
   * contexto de sistema: la protección de la ruta corresponde al guard de
   * Autenticación Backend (aún no integrado).
   */
  private puedeConsultar(solicitante: SolicitanteDashboard | undefined, clave: string): boolean {
    if (!solicitante) return true;
    return solicitante.permisos.includes(clave);
  }

  /**
   * Reglas de visibilidad de tareas:
   * - `tareas.listar` → todas las tareas de operación (Administración y Recepción).
   * - `tareas.listarPropias` → solo las tareas del usuario, limitadas al tipo de
   *   operación de su perfil (Limpieza / Mantenimiento).
   * - Sin permiso → bloque vacío.
   */
  private resolverFiltroTareas(
    solicitante: SolicitanteDashboard | undefined,
  ): FiltroTareasPendientes | null {
    if (!solicitante) return { todas: true };

    if (solicitante.permisos.includes(PERMISO_TAREAS)) {
      return { todas: true };
    }

    if (!solicitante.permisos.includes(PERMISO_TAREAS_PROPIAS)) {
      return null;
    }
    if (solicitante.usuarioId === null) {
      return null;
    }

    const tipoOperacion = this.tipoOperacionDelPerfil(solicitante.perfil);
    if (!tipoOperacion) return null;

    return {
      todas: false,
      usuarioId: solicitante.usuarioId,
      tipoOperacion,
    };
  }

  /** Tipo de operación que corresponde al perfil operativo. */
  private tipoOperacionDelPerfil(
    perfil: PerfilUsuario | null | undefined,
  ): TipoOperacionTarea | null {
    switch (perfil) {
      case PERFILES_USUARIO.LIMPIEZA:
        return TIPOS_OPERACION_TAREA.LIMPIEZA;
      case PERFILES_USUARIO.MANTENIMIENTO:
        return TIPOS_OPERACION_TAREA.MANTENIMIENTO;
      default:
        return null;
    }
  }

  /** Contadores con los cuatro estados oficiales en cero. */
  private contadoresEnCero(): ContadoresHabitacionesEstado {
    return ESTADOS_HABITACION_OFICIALES.reduce(
      (contadores, estado: EstadoHabitacion) => {
        contadores[estado] = 0;
        return contadores;
      },
      {} as ContadoresHabitacionesEstado,
    );
  }
}
