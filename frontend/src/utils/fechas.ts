/**
 * Utilidades de fecha y hora de Hotel Aurea.
 *
 * Convenciones aprobadas:
 * - Las fechas de calendario (entrada, salida, tareas, filtros) viajan como
 *   `AAAA-MM-DD` y representan el día civil en `America/Mexico_City`.
 * - Los instantes viajan como ISO 8601 con desfase y se presentan en la zona
 *   del hotel (`America/Mexico_City`).
 *
 * Ninguna función de este módulo convierte una fecha de calendario a UTC ni la
 * reinterpreta en la zona local del navegador: se construyen fechas con
 * componentes UTC y se formatean con `timeZone: 'UTC'`, de modo que el día
 * mostrado es siempre el recibido.
 */

/** Zona horaria oficial del hotel (documento maestro, sección 19). */
export const ZONA_HORARIA_HOTEL = 'America/Mexico_City'

const MILISEGUNDOS_POR_DIA = 86_400_000

const FORMATO_FECHA_CORTA = new Intl.DateTimeFormat('es-MX', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})

const FORMATO_FECHA_LARGA = new Intl.DateTimeFormat('es-MX', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const FORMATO_FECHA_HORA_MEXICO = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: ZONA_HORARIA_HOTEL,
  hour12: false,
})

const FORMATO_HORA_MEXICO = new Intl.DateTimeFormat('es-MX', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: ZONA_HORARIA_HOTEL,
})

const FORMATO_PARTES_MEXICO = new Intl.DateTimeFormat('es-MX', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: ZONA_HORARIA_HOTEL,
})

const PATRON_FECHA_CALENDARIO = /^(\d{4})-(\d{2})-(\d{2})$/

interface PartesFechaCalendario {
  anio: number
  mes: number
  dia: number
}

/**
 * Valida y descompone una fecha `AAAA-MM-DD`.
 * Rechaza fechas inexistentes (por ejemplo `2026-02-30`).
 */
function descomponerFechaCalendario(fecha: string): PartesFechaCalendario | null {
  const coincidencia = PATRON_FECHA_CALENDARIO.exec(fecha.trim())
  if (!coincidencia) return null

  const anio = Number(coincidencia[1])
  const mes = Number(coincidencia[2])
  const dia = Number(coincidencia[3])
  const comprobacion = new Date(0)
  comprobacion.setUTCHours(0, 0, 0, 0)
  comprobacion.setUTCFullYear(anio, mes - 1, dia)

  if (
    comprobacion.getUTCFullYear() !== anio ||
    comprobacion.getUTCMonth() !== mes - 1 ||
    comprobacion.getUTCDate() !== dia
  ) {
    return null
  }

  return { anio, mes, dia }
}

/** Convierte una fecha de calendario en un `Date` a medianoche UTC. */
function aFechaUtc(fecha: string): Date | null {
  const partes = descomponerFechaCalendario(fecha)
  if (!partes) return null

  const resultado = new Date(0)
  resultado.setUTCHours(0, 0, 0, 0)
  resultado.setUTCFullYear(partes.anio, partes.mes - 1, partes.dia)
  return resultado
}

function aTextoFechaCalendario(fecha: Date): string {
  const anio = String(fecha.getUTCFullYear()).padStart(4, '0')
  const mes = String(fecha.getUTCMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getUTCDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

/**
 * Indica si un texto es una fecha de calendario `AAAA-MM-DD` existente.
 */
export function esFechaCalendarioValida(fecha: string): boolean {
  return descomponerFechaCalendario(fecha) !== null
}

/**
 * Formatea una fecha `AAAA-MM-DD` como fecha corta mexicana: `10/12/2026`.
 *
 * No aplica conversión de zona horaria: el día mostrado es el del contrato.
 * Si el texto no es una fecha válida, se devuelve tal cual para no ocultar el
 * dato inválido.
 */
export function formatearFechaCalendario(fecha: string): string {
  const valor = aFechaUtc(fecha)
  return valor ? FORMATO_FECHA_CORTA.format(valor) : fecha.trim()
}

/**
 * Formatea una fecha `AAAA-MM-DD` como fecha larga:
 * `jueves, 10 de diciembre de 2026`.
 */
export function formatearFechaCalendarioLarga(fecha: string): string {
  const valor = aFechaUtc(fecha)
  return valor ? FORMATO_FECHA_LARGA.format(valor) : fecha.trim()
}

/**
 * Formatea un instante ISO 8601 en la zona del hotel:
 * `10 dic 2026, 17:35`.
 *
 * El instante debe incluir su desfase (contrato de API). Si el valor no es una
 * fecha reconocible se devuelve tal cual.
 */
export function formatearFechaHoraMexico(instante: string | Date): string {
  const valor = instante instanceof Date ? instante : new Date(instante)
  if (Number.isNaN(valor.getTime())) {
    return typeof instante === 'string' ? instante : ''
  }

  return FORMATO_FECHA_HORA_MEXICO.format(valor)
}

/**
 * Formatea únicamente la hora de un instante ISO en la zona del hotel: `17:35`.
 */
export function formatearHoraMexico(instante: string | Date): string {
  const valor = instante instanceof Date ? instante : new Date(instante)
  if (Number.isNaN(valor.getTime())) {
    return typeof instante === 'string' ? instante : ''
  }

  return FORMATO_HORA_MEXICO.format(valor)
}

/**
 * Devuelve la fecha actual como `AAAA-MM-DD` en `America/Mexico_City`.
 *
 * Es la fecha con la que se consultan llegadas, salidas y dashboard por
 * defecto. El parámetro `ahora` existe para pruebas y no debe usarse para
 * simular otra zona horaria.
 */
export function fechaActualMexico(ahora: Date = new Date()): string {
  if (Number.isNaN(ahora.getTime())) return ''

  const partes = FORMATO_PARTES_MEXICO.formatToParts(ahora)
  const obtener = (tipo: Intl.DateTimeFormatPartTypes): string =>
    partes.find((parte) => parte.type === tipo)?.value ?? ''

  return `${obtener('year')}-${obtener('month')}-${obtener('day')}`
}

/**
 * Calcula las noches entre dos fechas de calendario para mostrarlas en la
 * interfaz (no sustituye el cálculo del backend).
 *
 * Devuelve `0` si alguna fecha no es válida. Un resultado menor o igual a cero
 * indica un rango no válido: la regla aprobada exige `fechaSalida >
 * fechaEntrada`.
 */
export function calcularNoches(fechaEntrada: string, fechaSalida: string): number {
  const entrada = aFechaUtc(fechaEntrada)
  const salida = aFechaUtc(fechaSalida)
  if (!entrada || !salida) return 0

  return Math.round((salida.getTime() - entrada.getTime()) / MILISEGUNDOS_POR_DIA)
}

/**
 * Comprueba la regla de rango de una reservación: la salida debe ser
 * posterior a la entrada. Ambas fechas deben ser válidas.
 */
export function esRangoDeFechasValido(fechaEntrada: string, fechaSalida: string): boolean {
  return calcularNoches(fechaEntrada, fechaSalida) > 0
}

/**
 * Suma (o resta, con días negativos) días a una fecha `AAAA-MM-DD` sin
 * cambiar de zona horaria. Útil para construir rangos de calendario.
 *
 * @returns la nueva fecha `AAAA-MM-DD`, o `''` si la fecha de origen no es
 * válida.
 */
export function sumarDiasCalendario(fecha: string, dias: number): string {
  const valor = aFechaUtc(fecha)
  if (!valor || !Number.isInteger(dias)) return ''

  valor.setUTCDate(valor.getUTCDate() + dias)
  return aTextoFechaCalendario(valor)
}
