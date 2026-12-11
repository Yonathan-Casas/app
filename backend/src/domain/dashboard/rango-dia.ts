/**
 * Límites del día civil en la zona horaria del hotel (dominio puro).
 *
 * Estrategia de fechas del Dashboard (`America/Mexico_City`):
 * - Las fechas de calendario viajan como `AAAA-MM-DD` y se comparan con las
 *   columnas `@db.Date` de Prisma, que se almacenan a medianoche UTC. Nunca se
 *   convierten con la zona horaria del hotel para evitar desplazar el día.
 * - Los instantes (creación, pagos, check-in/out) se almacenan en UTC
 *   (`@db.Timestamptz`) y se filtran con los límites reales del día en la zona
 *   del hotel. Este archivo calcula esos límites sin dependencias externas ni
 *   reglas de negocio: solo el intervalo `[inicio, inicio del día siguiente)`.
 *
 * El desfase se obtiene con `Intl.DateTimeFormat` para respetar cambios
 * históricos o de horario de verano de la zona configurada, en lugar de fijar
 * `UTC-6` en el código.
 */

import { exigirFechaCalendario, sumarDias } from '../common/fechas-moneda.js';
import { ZONA_HORARIA_HOTEL } from '../common/estados-oficiales.js';

/** Intervalo semiabierto `[desde, hasta)` que representa un día civil. */
export interface RangoDia {
  /** Primer instante del día (incluido). */
  readonly desde: Date;
  /** Primer instante del día siguiente (excluido). */
  readonly hasta: Date;
}

const MS_POR_MINUTO = 60_000;

/**
 * Desfase de la zona respecto a UTC, en minutos, para el instante indicado.
 * Un valor negativo significa que la zona está detrás de UTC.
 */
export function desfaseEnMinutos(instante: Date, zona: string = ZONA_HORARIA_HOTEL): number {
  const formato = new Intl.DateTimeFormat('en-US', {
    timeZone: zona,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const partes = formato.formatToParts(instante);
  const valor = (tipo: Intl.DateTimeFormatPartTypes): number => {
    const encontrado = partes.find((parte) => parte.type === tipo)?.value ?? '0';
    return Number(encontrado);
  };

  const comoUtc = Date.UTC(
    valor('year'),
    valor('month') - 1,
    valor('day'),
    valor('hour'),
    valor('minute'),
    valor('second'),
  );

  return Math.round((comoUtc - instante.getTime()) / MS_POR_MINUTO);
}

/**
 * Instante UTC exacto en que comienza el día `fecha` (AAAA-MM-DD) en la zona
 * indicada. Se resuelve en dos pasos para absorber cambios de desfase en la
 * medianoche (horario de verano).
 */
export function inicioDelDiaEnZona(fecha: string, zona: string = ZONA_HORARIA_HOTEL): Date {
  const dia = exigirFechaCalendario(fecha, 'fecha');
  const [anio, mes, numeroDia] = dia.split('-').map(Number) as [number, number, number];
  const medianocheUtc = Date.UTC(anio, mes - 1, numeroDia);

  const desfaseInicial = desfaseEnMinutos(new Date(medianocheUtc), zona);
  let instante = medianocheUtc - desfaseInicial * MS_POR_MINUTO;

  const desfaseReal = desfaseEnMinutos(new Date(instante), zona);
  if (desfaseReal !== desfaseInicial) {
    instante = medianocheUtc - desfaseReal * MS_POR_MINUTO;
  }

  return new Date(instante);
}

/**
 * Rango `[inicio del día, inicio del día siguiente)` en la zona del hotel.
 * Es el intervalo que debe usarse en filtros sobre columnas de instante
 * (por ejemplo, `pagos.fecha_hora`).
 */
export function rangoDelDiaEnZona(
  fecha: string,
  zona: string = ZONA_HORARIA_HOTEL,
): RangoDia {
  const dia = exigirFechaCalendario(fecha, 'fecha');
  return {
    desde: inicioDelDiaEnZona(dia, zona),
    hasta: inicioDelDiaEnZona(sumarDias(dia, 1), zona),
  };
}
