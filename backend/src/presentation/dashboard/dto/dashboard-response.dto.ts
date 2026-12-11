/**
 * DTO de respuesta de `GET /api/dashboard`.
 *
 * El contrato es el de `frontend/src/types/dto/dashboard.ts` (`DashboardApi`).
 * El backend no valida respuestas con el pipe global (solo entradas); este
 * esquema se usa como definición ejecutable del contrato en las pruebas.
 */

import { z } from 'zod';

import {
  ESTADOS_HABITACION,
  esEstadoHabitacion,
  esEstadoReservacion,
  esEstadoTarea,
  esTipoOperacionTarea,
  type EstadoHabitacion,
  type EstadoReservacion,
  type EstadoTarea,
  type TipoOperacionTarea,
} from '../../../domain/common/estados-oficiales.js';
import { PATRON_INSTANTE_ISO } from '../../../domain/common/fechas-moneda.js';

const esquemaIdentificador = z.number().int().positive();
const esquemaContador = z.number().int().nonnegative();
const esquemaImporte = z.string().regex(/^\d{1,15}\.\d{2}$/, 'Importe decimal de dos posiciones.');
const esquemaFecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha AAAA-MM-DD.');
const esquemaInstante = z
  .string()
  .regex(PATRON_INSTANTE_ISO, 'Instante ISO 8601 con desfase o Z.');

const esquemaEstadoHabitacion = z.custom<EstadoHabitacion>(esEstadoHabitacion, {
  message: 'Estado de habitación no oficial.',
});
const esquemaEstadoReservacion = z.custom<EstadoReservacion>(esEstadoReservacion, {
  message: 'Estado de reservación no oficial.',
});
const esquemaEstadoTarea = z.custom<EstadoTarea>(esEstadoTarea, {
  message: 'Estado de tarea no oficial.',
});
const esquemaTipoOperacion = z.custom<TipoOperacionTarea>(esTipoOperacionTarea, {
  message: 'Tipo de operación no oficial.',
});

const esquemaHuespedResumen = z.object({
  id: esquemaIdentificador,
  nombreCompleto: z.string().min(1),
  telefono: z.string().min(1),
  correo: z.string().nullable().optional(),
});

const esquemaHabitacionResumen = z.object({
  id: esquemaIdentificador,
  numero: z.string().min(1),
  tipoHabitacionId: esquemaIdentificador,
  tipoNombre: z.string().min(1),
  estado: esquemaEstadoHabitacion,
});

const esquemaReservacionDelDia = z.object({
  id: esquemaIdentificador,
  huespedId: esquemaIdentificador,
  habitacionId: esquemaIdentificador,
  fechaEntrada: esquemaFecha,
  fechaSalida: esquemaFecha,
  cantidadHuespedes: z.number().int().positive(),
  tarifaPorNocheAcordada: esquemaImporte,
  totalAcordado: esquemaImporte,
  estado: esquemaEstadoReservacion,
  motivoCancelacion: z.string().nullable(),
  canceladaEn: esquemaInstante.nullable(),
  creadaPorId: esquemaIdentificador,
  creadoEn: esquemaInstante,
  actualizadoEn: esquemaInstante,
  huesped: esquemaHuespedResumen,
  habitacion: esquemaHabitacionResumen,
});

const esquemaLlegadaSalida = z.object({
  reservacionId: esquemaIdentificador,
  fechaEntrada: esquemaFecha,
  fechaSalida: esquemaFecha,
  cantidadHuespedes: z.number().int().positive(),
  estadoReservacion: esquemaEstadoReservacion,
  huesped: z.object({
    id: esquemaIdentificador,
    nombreCompleto: z.string().min(1),
    telefono: z.string().min(1),
  }),
  habitacion: z.object({
    id: esquemaIdentificador,
    numero: z.string().min(1),
    tipoNombre: z.string().min(1),
    estado: esquemaEstadoHabitacion,
  }),
});

const esquemaTareaPendiente = z.object({
  id: esquemaIdentificador,
  habitacionId: esquemaIdentificador,
  numeroHabitacion: z.string().min(1),
  tipoHabitacionNombre: z.string().min(1),
  tipoOperacion: esquemaTipoOperacion,
  responsableId: esquemaIdentificador.nullable(),
  responsableNombre: z.string().nullable(),
  fecha: esquemaFecha,
  observaciones: z.string().nullable(),
  estado: esquemaEstadoTarea,
  creadaPorId: esquemaIdentificador,
  completadaEn: esquemaInstante.nullable(),
  creadoEn: esquemaInstante,
  actualizadoEn: esquemaInstante,
});

/** Esquema del contrato completo del Dashboard (cinco bloques). */
export const esquemaDashboardRespuesta = z.object({
  habitacionesPorEstado: z.object({
    [ESTADOS_HABITACION.DISPONIBLE]: esquemaContador,
    [ESTADOS_HABITACION.OCUPADA]: esquemaContador,
    [ESTADOS_HABITACION.EN_LIMPIEZA]: esquemaContador,
    [ESTADOS_HABITACION.EN_MANTENIMIENTO]: esquemaContador,
  }),
  reservacionesDelDia: z.array(esquemaReservacionDelDia),
  llegadas: z.array(esquemaLlegadaSalida),
  salidas: z.array(esquemaLlegadaSalida),
  ingresosDelDia: esquemaImporte,
  tareasPendientes: z.array(esquemaTareaPendiente),
});

/** Tipo derivado del contrato (equivalente a `DashboardApi` del frontend). */
export type DashboardRespuestaDto = z.infer<typeof esquemaDashboardRespuesta>;
