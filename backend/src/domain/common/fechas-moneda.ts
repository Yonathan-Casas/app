/**
 * Utilidades de fechas de calendario e importes monetarios de Hotel Aurea.
 *
 * Reglas que implementa (contratos aprobados, `backend-contratos-api.md`):
 * - Las fechas de calendario (entrada, salida, fecha de tarea, filtros de
 *   periodo) viajan como `"AAAA-MM-DD"` interpretadas en `America/Mexico_City`.
 * - Los instantes viajan en ISO 8601 con desfase.
 * - Los importes viajan como cadena decimal con dos posiciones (`"1580.00"`).
 *   NUNCA se usa punto flotante para dinero: toda la aritmética se hace con
 *   enteros (BigInt) y se redondea a 2 decimales.
 *
 * Este archivo es dominio puro: no depende de NestJS, Prisma ni PostgreSQL.
 */

import { DomainError } from './domain-error.js';
import { ZONA_HORARIA_HOTEL } from './estados-oficiales.js';

// ---------------------------------------------------------------------------
// Fechas de calendario (AAAA-MM-DD)
// ---------------------------------------------------------------------------

/** Patrón estricto de fecha de calendario. */
export const PATRON_FECHA_CALENDARIO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Patrón de instante ISO 8601 con desfase horario. */
export const PATRON_INSTANTE_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/;

interface PartesFecha {
  readonly anio: number;
  readonly mes: number;
  readonly dia: number;
}

function descomponerFecha(fecha: string): PartesFecha {
  const coincidencia = PATRON_FECHA_CALENDARIO.exec(fecha);
  if (!coincidencia) {
    throw DomainError.datosInvalidos(
      'FECHA_INVALIDA',
      'La fecha debe tener el formato AAAA-MM-DD.',
      [{ campo: 'fecha', mensaje: `Valor recibido: "${fecha}".` }],
    );
  }
  return {
    anio: Number(coincidencia[1]),
    mes: Number(coincidencia[2]),
    dia: Number(coincidencia[3]),
  };
}

function componerFecha(anio: number, mes: number, dia: number): string {
  return `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/** Convierte una fecha de calendario en un `Date` a medianoche UTC (uso interno). */
function aUtcMedianoche(fecha: string): Date {
  const { anio, mes, dia } = descomponerFecha(fecha);
  return new Date(Date.UTC(anio, mes - 1, dia));
}

/** Día de la semana no aplica: se usa solo para aritmética en milisegundos. */
const MS_POR_DIA = 24 * 60 * 60 * 1000;

/**
 * Devuelve la fecha de calendario (`AAAA-MM-DD`) de un instante en la zona
 * horaria del hotel. Si no se indica zona, usa `America/Mexico_City`.
 */
export function aFechaCalendario(fecha: Date, zona: string = ZONA_HORARIA_HOTEL): string {
  if (Number.isNaN(fecha.getTime())) {
    throw DomainError.datosInvalidos('FECHA_INVALIDA', 'La fecha recibida no es válida.');
  }
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: zona,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(fecha);
  const valor = (tipo: Intl.DateTimeFormatPartTypes): string =>
    partes.find((parte) => parte.type === tipo)?.value ?? '00';
  return `${valor('year')}-${valor('month')}-${valor('day')}`;
}

/** Fecha de hoy en la zona horaria del hotel, como `AAAA-MM-DD`. */
export function hoyEnElHotel(zona: string = ZONA_HORARIA_HOTEL): string {
  return aFechaCalendario(new Date(), zona);
}

/** Indica si una cadena es una fecha de calendario real (`AAAA-MM-DD`). */
export function esFechaCalendario(valor: unknown): valor is string {
  if (typeof valor !== 'string') return false;
  const coincidencia = PATRON_FECHA_CALENDARIO.exec(valor);
  if (!coincidencia) return false;
  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
  );
}

/** Valida una fecha de calendario y la devuelve; lanza `DomainError` si no lo es. */
export function exigirFechaCalendario(valor: unknown, campo = 'fecha'): string {
  if (!esFechaCalendario(valor)) {
    throw DomainError.datosInvalidos(
      'FECHA_INVALIDA',
      'La fecha debe tener el formato AAAA-MM-DD y ser una fecha real.',
      [{ campo, mensaje: `Valor recibido: "${String(valor)}".` }],
    );
  }
  return valor;
}

/** Instante ISO 8601 a partir de una fecha de calendario (medianoche UTC). */
export function fechaCalendarioAInstante(fecha: string): string {
  return aUtcMedianoche(fecha).toISOString();
}

/** `Date` para columnas `@db.Date` de Prisma (medianoche UTC del día indicado). */
export function fechaCalendarioADate(fecha: string): Date {
  return aUtcMedianoche(fecha);
}

/** Suma (o resta, con valores negativos) días a una fecha de calendario. */
export function sumarDias(fecha: string, dias: number): string {
  if (!Number.isInteger(dias)) {
    throw DomainError.datosInvalidos('DIAS_INVALIDOS', 'La cantidad de días debe ser un entero.');
  }
  const resultado = new Date(aUtcMedianoche(fecha).getTime() + dias * MS_POR_DIA);
  return componerFecha(
    resultado.getUTCFullYear(),
    resultado.getUTCMonth() + 1,
    resultado.getUTCDate(),
  );
}

/** Compara dos fechas de calendario: negativo si `a < b`, 0 si iguales, positivo si `a > b`. */
export function compararFechas(a: string, b: string): number {
  return aUtcMedianoche(a).getTime() - aUtcMedianoche(b).getTime();
}

/** `true` si `a` es estrictamente anterior a `b`. */
export function esFechaAnterior(a: string, b: string): boolean {
  return compararFechas(a, b) < 0;
}

/** `true` si `a` es estrictamente posterior a `b`. */
export function esFechaPosterior(a: string, b: string): boolean {
  return compararFechas(a, b) > 0;
}

/** Número de noches entre la entrada y la salida (aritmética entera, sin horas). */
export function calcularNoches(fechaEntrada: string, fechaSalida: string): number {
  const noches = Math.round(compararFechas(fechaSalida, fechaEntrada) / MS_POR_DIA);
  return noches;
}

/**
 * Valida un rango de estancia: ambas fechas reales y `fechaSalida > fechaEntrada`.
 * Devuelve el número de noches.
 */
export function exigirRangoDeEstancia(fechaEntrada: unknown, fechaSalida: unknown): number {
  const entrada = exigirFechaCalendario(fechaEntrada, 'fechaEntrada');
  const salida = exigirFechaCalendario(fechaSalida, 'fechaSalida');
  const noches = calcularNoches(entrada, salida);
  if (noches <= 0) {
    throw DomainError.datosInvalidos(
      'RANGO_FECHAS_INVALIDO',
      'La fecha de salida debe ser posterior a la fecha de entrada.',
      [
        { campo: 'fechaEntrada', mensaje: `Fecha de entrada: ${entrada}.` },
        { campo: 'fechaSalida', mensaje: `Fecha de salida: ${salida}.` },
      ],
    );
  }
  return noches;
}

/**
 * Indica si dos rangos de fechas se solapan, considerando la fecha de salida
 * como día no ocupado (una estancia `10 → 12` no choca con una `12 → 14`).
 * Se usa para validar disponibilidad de habitaciones.
 */
export function rangosSeSolapan(
  entradaA: string,
  salidaA: string,
  entradaB: string,
  salidaB: string,
): boolean {
  return esFechaAnterior(entradaA, salidaB) && esFechaAnterior(entradaB, salidaA);
}

/** Instante actual en ISO 8601 con desfase (por ejemplo `2026-12-10T17:35:00-06:00`). */
export function instanteActual(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Importes monetarios (cadena decimal con dos posiciones)
// ---------------------------------------------------------------------------

/**
 * Importe monetario en MXN serializado como cadena decimal con dos posiciones.
 * Ejemplo: `"1580.00"`. El frontend solo lo muestra; nunca recalcula.
 */
export type Importe = string;

/** Escala interna: 6 decimales para absorber multiplicaciones exactas. */
const ESCALA = 6;
const FACTOR = 10n ** BigInt(ESCALA);
const DIVISOR_A_CENTAVOS = 10n ** BigInt(ESCALA - 2);
const PATRON_DECIMAL = /^(-)?(\d{1,15})(?:\.(\d{1,6}))?$/;

function parsearEscalado(valor: string | number, campo = 'importe'): bigint {
  const texto = typeof valor === 'number' ? valor.toFixed(ESCALA) : valor.trim();
  const coincidencia = PATRON_DECIMAL.exec(texto);
  if (!coincidencia) {
    throw DomainError.datosInvalidos(
      'IMPORTE_INVALIDO',
      'El importe debe ser un número decimal con hasta dos posiciones.',
      [{ campo, mensaje: `Valor recibido: "${String(valor)}".` }],
    );
  }
  const negativo = coincidencia[1] === '-';
  const entero = BigInt(coincidencia[2] ?? '0');
  const decimales = (coincidencia[3] ?? '').padEnd(ESCALA, '0');
  const escalado = entero * FACTOR + BigInt(decimales === '' ? '0' : decimales);
  return negativo ? -escalado : escalado;
}

/** Redondeo half-up (alejado de cero) de una división entera. */
function dividirRedondeando(dividendo: bigint, divisor: bigint): bigint {
  const negativo = dividendo < 0n;
  const absoluto = negativo ? -dividendo : dividendo;
  let cociente = absoluto / divisor;
  const resto = absoluto % divisor;
  if (resto * 2n >= divisor) cociente += 1n;
  return negativo ? -cociente : cociente;
}

function formatearEscalado(escalado: bigint): Importe {
  // De 6 decimales a 2, redondeando half-up.
  const centavos = dividirRedondeando(escalado, DIVISOR_A_CENTAVOS);
  const negativo = centavos < 0n;
  const absoluto = negativo ? -centavos : centavos;
  const entero = absoluto / 100n;
  const decimales = absoluto % 100n;
  return `${negativo ? '-' : ''}${entero.toString()}.${decimales.toString().padStart(2, '0')}`;
}

/** Normaliza cualquier importe válido a cadena con dos decimales (`"1580.5"` → `"1580.50"`). */
export function normalizarImporte(valor: string | number): Importe {
  return formatearEscalado(parsearEscalado(valor));
}

/** Indica si el valor puede interpretarse como importe decimal no negativo. */
export function esImporteValido(valor: unknown): valor is string | number {
  if (typeof valor !== 'string' && typeof valor !== 'number') return false;
  try {
    parsearEscalado(valor);
    return true;
  } catch {
    return false;
  }
}

/** Indica si el valor es un importe válido mayor que cero. */
export function esImportePositivo(valor: unknown): valor is string | number {
  return esImporteValido(valor) && parsearEscalado(valor) > 0n;
}

/** Suma exacta de importes; devuelve cadena con dos decimales. */
export function sumarImportes(...importes: readonly (string | number)[]): Importe {
  return formatearEscalado(importes.reduce<bigint>((total, importe) => total + parsearEscalado(importe), 0n));
}

/** Resta exacta de importes (`minuendo - sustraendo`). */
export function restarImportes(minuendo: string | number, sustraendo: string | number): Importe {
  return formatearEscalado(parsearEscalado(minuendo) - parsearEscalado(sustraendo));
}

/**
 * Multiplica un importe por una cantidad (entera o decimal) con redondeo a dos
 * decimales. Es la operación usada en el desglose de servicios y noches.
 */
export function multiplicarImporte(
  importe: string | number,
  cantidad: string | number,
): Importe {
  const producto = parsearEscalado(importe) * parsearEscalado(cantidad);
  return formatearEscalado(dividirRedondeando(producto, FACTOR));
}

/** Compara dos importes: negativo si `a < b`, 0 si iguales, positivo si `a > b`. */
export function compararImportes(a: string | number, b: string | number): number {
  const izquierda = parsearEscalado(a);
  const derecha = parsearEscalado(b);
  if (izquierda === derecha) return 0;
  return izquierda < derecha ? -1 : 1;
}

/** `true` si ambos importes representan el mismo valor monetario. */
export function importesIguales(a: string | number, b: string | number): boolean {
  return parsearEscalado(a) === parsearEscalado(b);
}

/** Importe cero (`"0.00"`). */
export const IMPORTE_CERO: Importe = '0.00';
