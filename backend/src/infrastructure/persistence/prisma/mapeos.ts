/**
 * Traducción entre el vocabulario cerrado de dominio (etiquetas oficiales en
 * español) y las claves internas de Prisma (identificadores sin acentos).
 *
 * - La API expone SIEMPRE la etiqueta oficial de `estados-oficiales.ts`.
 * - La base de datos almacena la clave del enum de Prisma y la columna aplica
 *   `@map` al texto oficial; este archivo es el único punto de conversión.
 * - Los importes se serializan como cadena decimal de dos posiciones y las
 *   fechas de calendario (`@db.Date`) como `AAAA-MM-DD` sin desfase de zona.
 */

import type {
  EstadoHabitacion as EstadoHabitacionPrisma,
  EstadoReservacion as EstadoReservacionPrisma,
  EstadoTarea as EstadoTareaPrisma,
  MetodoPago as MetodoPagoPrisma,
  ModalidadServicio as ModalidadServicioPrisma,
  Perfil as PerfilPrisma,
  TipoNotificacion as TipoNotificacionPrisma,
  TipoOperacion as TipoOperacionPrisma,
} from '../../../generated/prisma/enums.js'

import {
  ESTADOS_HABITACION,
  ESTADOS_RESERVACION,
  ESTADOS_TAREA,
  METODOS_PAGO,
  MODALIDADES_SERVICIO,
  PERFILES_USUARIO,
  TIPOS_NOTIFICACION,
  TIPOS_OPERACION_TAREA,
  type EstadoHabitacion,
  type EstadoReservacion,
  type EstadoTarea,
  type MetodoPago,
  type ModalidadServicio,
  type PerfilUsuario,
  type TipoNotificacion,
  type TipoOperacionTarea,
} from '../../../domain/common/estados-oficiales.js'
import { normalizarImporte, type Importe } from '../../../domain/common/fechas-moneda.js'

// ---------------------------------------------------------------------------
// Estados
// ---------------------------------------------------------------------------

const HABITACION_A_PRISMA: Readonly<Record<EstadoHabitacion, EstadoHabitacionPrisma>> = {
  [ESTADOS_HABITACION.DISPONIBLE]: 'DISPONIBLE',
  [ESTADOS_HABITACION.OCUPADA]: 'OCUPADA',
  [ESTADOS_HABITACION.EN_LIMPIEZA]: 'EN_LIMPIEZA',
  [ESTADOS_HABITACION.EN_MANTENIMIENTO]: 'EN_MANTENIMIENTO',
}

const HABITACION_DESDE_PRISMA: Readonly<Record<EstadoHabitacionPrisma, EstadoHabitacion>> = {
  DISPONIBLE: ESTADOS_HABITACION.DISPONIBLE,
  OCUPADA: ESTADOS_HABITACION.OCUPADA,
  EN_LIMPIEZA: ESTADOS_HABITACION.EN_LIMPIEZA,
  EN_MANTENIMIENTO: ESTADOS_HABITACION.EN_MANTENIMIENTO,
}

export function aEstadoHabitacionPrisma(estado: EstadoHabitacion): EstadoHabitacionPrisma {
  return HABITACION_A_PRISMA[estado]
}

export function aEstadoHabitacion(estado: EstadoHabitacionPrisma): EstadoHabitacion {
  return HABITACION_DESDE_PRISMA[estado]
}

const RESERVACION_A_PRISMA: Readonly<Record<EstadoReservacion, EstadoReservacionPrisma>> = {
  [ESTADOS_RESERVACION.PENDIENTE_DE_LLEGADA]: 'PENDIENTE_DE_LLEGADA',
  [ESTADOS_RESERVACION.EN_ESTANCIA]: 'EN_ESTANCIA',
  [ESTADOS_RESERVACION.FINALIZADA]: 'FINALIZADA',
  [ESTADOS_RESERVACION.CANCELADA]: 'CANCELADA',
}

const RESERVACION_DESDE_PRISMA: Readonly<Record<EstadoReservacionPrisma, EstadoReservacion>> = {
  PENDIENTE_DE_LLEGADA: ESTADOS_RESERVACION.PENDIENTE_DE_LLEGADA,
  EN_ESTANCIA: ESTADOS_RESERVACION.EN_ESTANCIA,
  FINALIZADA: ESTADOS_RESERVACION.FINALIZADA,
  CANCELADA: ESTADOS_RESERVACION.CANCELADA,
}

export function aEstadoReservacionPrisma(estado: EstadoReservacion): EstadoReservacionPrisma {
  return RESERVACION_A_PRISMA[estado]
}

export function aEstadoReservacion(estado: EstadoReservacionPrisma): EstadoReservacion {
  return RESERVACION_DESDE_PRISMA[estado]
}

const TAREA_A_PRISMA: Readonly<Record<EstadoTarea, EstadoTareaPrisma>> = {
  [ESTADOS_TAREA.PENDIENTE]: 'PENDIENTE',
  [ESTADOS_TAREA.EN_PROCESO]: 'EN_PROCESO',
  [ESTADOS_TAREA.COMPLETADA]: 'COMPLETADA',
}

const TAREA_DESDE_PRISMA: Readonly<Record<EstadoTareaPrisma, EstadoTarea>> = {
  PENDIENTE: ESTADOS_TAREA.PENDIENTE,
  EN_PROCESO: ESTADOS_TAREA.EN_PROCESO,
  COMPLETADA: ESTADOS_TAREA.COMPLETADA,
}

export function aEstadoTareaPrisma(estado: EstadoTarea): EstadoTareaPrisma {
  return TAREA_A_PRISMA[estado]
}

export function aEstadoTarea(estado: EstadoTareaPrisma): EstadoTarea {
  return TAREA_DESDE_PRISMA[estado]
}

const MODALIDAD_A_PRISMA: Readonly<Record<ModalidadServicio, ModalidadServicioPrisma>> = {
  [MODALIDADES_SERVICIO.POR_PERSONA]: 'POR_PERSONA',
  [MODALIDADES_SERVICIO.POR_NOCHE]: 'POR_NOCHE',
  [MODALIDADES_SERVICIO.POR_HABITACION]: 'POR_HABITACION',
  [MODALIDADES_SERVICIO.POR_SOLICITUD]: 'POR_SOLICITUD',
}

const MODALIDAD_DESDE_PRISMA: Readonly<Record<ModalidadServicioPrisma, ModalidadServicio>> = {
  POR_PERSONA: MODALIDADES_SERVICIO.POR_PERSONA,
  POR_NOCHE: MODALIDADES_SERVICIO.POR_NOCHE,
  POR_HABITACION: MODALIDADES_SERVICIO.POR_HABITACION,
  POR_SOLICITUD: MODALIDADES_SERVICIO.POR_SOLICITUD,
}

export function aModalidadPrisma(modalidad: ModalidadServicio): ModalidadServicioPrisma {
  return MODALIDAD_A_PRISMA[modalidad]
}

export function aModalidad(modalidad: ModalidadServicioPrisma): ModalidadServicio {
  return MODALIDAD_DESDE_PRISMA[modalidad]
}

const TIPO_OPERACION_A_PRISMA: Readonly<Record<TipoOperacionTarea, TipoOperacionPrisma>> = {
  [TIPOS_OPERACION_TAREA.LIMPIEZA]: 'LIMPIEZA',
  [TIPOS_OPERACION_TAREA.MANTENIMIENTO]: 'MANTENIMIENTO',
}

const TIPO_OPERACION_DESDE_PRISMA: Readonly<Record<TipoOperacionPrisma, TipoOperacionTarea>> = {
  LIMPIEZA: TIPOS_OPERACION_TAREA.LIMPIEZA,
  MANTENIMIENTO: TIPOS_OPERACION_TAREA.MANTENIMIENTO,
}

export function aTipoOperacionPrisma(tipo: TipoOperacionTarea): TipoOperacionPrisma {
  return TIPO_OPERACION_A_PRISMA[tipo]
}

export function aTipoOperacion(tipo: TipoOperacionPrisma): TipoOperacionTarea {
  return TIPO_OPERACION_DESDE_PRISMA[tipo]
}

const METODO_A_PRISMA: Readonly<Record<MetodoPago, MetodoPagoPrisma>> = {
  [METODOS_PAGO.EFECTIVO]: 'EFECTIVO',
  [METODOS_PAGO.TARJETA_DE_DEBITO]: 'TARJETA_DE_DEBITO',
  [METODOS_PAGO.TARJETA_DE_CREDITO]: 'TARJETA_DE_CREDITO',
  [METODOS_PAGO.TRANSFERENCIA]: 'TRANSFERENCIA',
}

const METODO_DESDE_PRISMA: Readonly<Record<MetodoPagoPrisma, MetodoPago>> = {
  EFECTIVO: METODOS_PAGO.EFECTIVO,
  TARJETA_DE_DEBITO: METODOS_PAGO.TARJETA_DE_DEBITO,
  TARJETA_DE_CREDITO: METODOS_PAGO.TARJETA_DE_CREDITO,
  TRANSFERENCIA: METODOS_PAGO.TRANSFERENCIA,
}

export function aMetodoPagoPrisma(metodo: MetodoPago): MetodoPagoPrisma {
  return METODO_A_PRISMA[metodo]
}

export function aMetodoPago(metodo: MetodoPagoPrisma): MetodoPago {
  return METODO_DESDE_PRISMA[metodo]
}

const PERFIL_A_PRISMA: Readonly<Record<PerfilUsuario, PerfilPrisma>> = {
  [PERFILES_USUARIO.ADMINISTRADOR]: 'ADMINISTRADOR',
  [PERFILES_USUARIO.RECEPCIONISTA]: 'RECEPCIONISTA',
  [PERFILES_USUARIO.LIMPIEZA]: 'LIMPIEZA',
  [PERFILES_USUARIO.MANTENIMIENTO]: 'MANTENIMIENTO',
}

const PERFIL_DESDE_PRISMA: Readonly<Record<PerfilPrisma, PerfilUsuario>> = {
  ADMINISTRADOR: PERFILES_USUARIO.ADMINISTRADOR,
  RECEPCIONISTA: PERFILES_USUARIO.RECEPCIONISTA,
  LIMPIEZA: PERFILES_USUARIO.LIMPIEZA,
  MANTENIMIENTO: PERFILES_USUARIO.MANTENIMIENTO,
}

export function aPerfilPrisma(perfil: PerfilUsuario): PerfilPrisma {
  return PERFIL_A_PRISMA[perfil]
}

export function aPerfil(perfil: PerfilPrisma): PerfilUsuario {
  return PERFIL_DESDE_PRISMA[perfil]
}

const NOTIFICACION_A_PRISMA: Readonly<Record<TipoNotificacion, TipoNotificacionPrisma>> = {
  [TIPOS_NOTIFICACION.LLEGADA_DEL_DIA]: 'LLEGADA_DEL_DIA',
  [TIPOS_NOTIFICACION.SALIDA_PENDIENTE]: 'SALIDA_PENDIENTE',
  [TIPOS_NOTIFICACION.HABITACION_REQUIERE_LIMPIEZA]: 'HABITACION_REQUIERE_LIMPIEZA',
  [TIPOS_NOTIFICACION.MANTENIMIENTO_PENDIENTE]: 'MANTENIMIENTO_PENDIENTE',
  [TIPOS_NOTIFICACION.RESERVACION_PROXIMA]: 'RESERVACION_PROXIMA',
}

const NOTIFICACION_DESDE_PRISMA: Readonly<Record<TipoNotificacionPrisma, TipoNotificacion>> = {
  LLEGADA_DEL_DIA: TIPOS_NOTIFICACION.LLEGADA_DEL_DIA,
  SALIDA_PENDIENTE: TIPOS_NOTIFICACION.SALIDA_PENDIENTE,
  HABITACION_REQUIERE_LIMPIEZA: TIPOS_NOTIFICACION.HABITACION_REQUIERE_LIMPIEZA,
  MANTENIMIENTO_PENDIENTE: TIPOS_NOTIFICACION.MANTENIMIENTO_PENDIENTE,
  RESERVACION_PROXIMA: TIPOS_NOTIFICACION.RESERVACION_PROXIMA,
}

export function aTipoNotificacionPrisma(tipo: TipoNotificacion): TipoNotificacionPrisma {
  return NOTIFICACION_A_PRISMA[tipo]
}

export function aTipoNotificacion(tipo: TipoNotificacionPrisma): TipoNotificacion {
  return NOTIFICACION_DESDE_PRISMA[tipo]
}

// ---------------------------------------------------------------------------
// Importes y fechas
// ---------------------------------------------------------------------------

/** Valor decimal de Prisma (o texto/número) serializado a `"0.00"`. */
export function aImporte(valor: { toString(): string } | string | number | null | undefined): Importe {
  if (valor === null || valor === undefined) return normalizarImporte(0)
  return normalizarImporte(valor.toString())
}

/** Día de calendario de una columna `@db.Date` (medianoche UTC). */
export function aFechaCalendarioDesdeDate(fecha: Date): string {
  return fecha.toISOString().slice(0, 10)
}

/** Instante ISO 8601 de una columna `timestamptz`. */
export function aInstante(fecha: Date): string {
  return fecha.toISOString()
}

// ---------------------------------------------------------------------------
// Rangos de día en la zona horaria del hotel
// ---------------------------------------------------------------------------

const MS_POR_MINUTO = 60_000

/** Desfase (minutos) de la zona del hotel respecto de UTC en la fecha dada. */
function desfaseMinutos(fecha: string, hora: string): number {
  const base = Date.parse(`${fecha}T${hora}Z`)
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Mexico_City',
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(base))
  const valor = (tipo: Intl.DateTimeFormatPartTypes): number =>
    Number(partes.find((parte) => parte.type === tipo)?.value ?? '0')
  const comoUtc = Date.UTC(
    valor('year'),
    valor('month') - 1,
    valor('day'),
    valor('hour') % 24,
    valor('minute'),
    valor('second'),
  )
  return (comoUtc - base) / MS_POR_MINUTO
}

/** Instante UTC del inicio del día de calendario en `America/Mexico_City`. */
export function inicioDelDiaHotel(fecha: string): Date {
  const desfase = desfaseMinutos(fecha, '00:00:00')
  return new Date(Date.parse(`${fecha}T00:00:00Z`) - desfase * MS_POR_MINUTO)
}
