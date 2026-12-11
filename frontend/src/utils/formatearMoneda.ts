/**
 * Formato y normalización de importes monetarios (MXN).
 *
 * Contrato aprobado (`docs/coordinacion/propuestas/backend-contratos-api.md`):
 * - Los importes viajan como cadena decimal con dos posiciones: `"1580.00"`.
 * - El frontend nunca recalcula totales confirmados; solo muestra y, cuando
 *   corresponde a un formulario, normaliza lo que el usuario escribe.
 *
 * Este módulo trabaja con el texto del importe (no con `parseFloat`), de modo
 * que ningún redondeo depende del punto flotante de JavaScript. La parte
 * entera se agrupa con `Intl` y los centavos se conservan como texto.
 */

/** Formateador de la parte entera con separador de miles de `es-MX`. */
const FORMATEADOR_ENTERO_MXN = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

/** Importe ya descompuesto en signo, parte entera y centavos. */
interface ImporteDescompuesto {
  negativo: boolean
  /** Parte entera sin ceros a la izquierda ni signo (puede ser `"0"`). */
  entero: string
  /** Exactamente dos dígitos. */
  centavos: string
}

/** Expresión aceptada: signo opcional, dígitos y punto decimal opcional. */
const PATRON_DECIMAL = /^[+-]?\d+(?:\.\d+)?$/

/**
 * Convierte un número a su representación decimal sin notación exponencial.
 * Los importes reales están muy lejos de los límites de `String(number)`, por
 * lo que esta ruta solo cubre entradas de conveniencia (datos de prueba).
 */
function numeroACadena(valor: number): string | null {
  if (!Number.isFinite(valor)) return null
  const texto = String(valor)
  return /e/i.test(texto) ? valor.toFixed(2) : texto
}

/**
 * Suma una unidad a la parte entera representada como texto, sin límite de
 * dígitos y sin conversiones numéricas.
 */
function incrementarEntero(entero: string): string {
  const digitos = entero.split('')
  let posicion = digitos.length - 1

  while (posicion >= 0) {
    if (digitos[posicion] === '9') {
      digitos[posicion] = '0'
      posicion -= 1
      continue
    }

    digitos[posicion] = String(Number(digitos[posicion]) + 1)
    return digitos.join('')
  }

  return `1${digitos.join('')}`
}

/**
 * Descompone un importe y aplica redondeo comercial (medio hacia arriba) a dos
 * posiciones usando únicamente el texto recibido.
 *
 * @returns `null` si el valor no tiene un formato decimal reconocible.
 */
function descomponerImporte(valor: string | number): ImporteDescompuesto | null {
  const texto = (typeof valor === 'number' ? numeroACadena(valor) : valor)?.trim()

  if (!texto || !PATRON_DECIMAL.test(texto)) return null

  const negativo = texto.startsWith('-')
  const sinSigno = texto.replace(/^[+-]/, '')

  const [parteEntera, parteDecimal = ''] = sinSigno.split('.')
  let entero = parteEntera.replace(/^0+(?=\d)/, '') || '0'
  const dosPrimeros = parteDecimal.slice(0, 2).padEnd(2, '0')
  const siguienteDigito = parteDecimal.charAt(2)
  let centavos = dosPrimeros

  if (siguienteDigito !== '' && Number(siguienteDigito) >= 5) {
    const centavosIncrementados = String(Number(centavos) + 1).padStart(2, '0')

    if (centavosIncrementados === '100') {
      centavos = '00'
      entero = incrementarEntero(entero)
    } else {
      centavos = centavosIncrementados
    }
  }

  return {
    negativo: negativo && !(entero === '0' && centavos === '00'),
    entero,
    centavos,
  }
}

/**
 * Formatea un importe como moneda mexicana: `$1,234.50`.
 *
 * Acepta la cadena decimal del contrato (`"1234.5"` se completa a `"1234.50"`)
 * y números de conveniencia. Si el valor no es un decimal reconocible devuelve
 * el texto original sin alterarlo, para no ocultar datos inválidos.
 */
export function formatearMoneda(valor: string | number): string {
  const importe = descomponerImporte(valor)

  if (!importe) return String(valor).trim()

  const enteroConSigno = importe.negativo ? `-${importe.entero}` : importe.entero
  const enteroFormateado = FORMATEADOR_ENTERO_MXN.format(BigInt(enteroConSigno))

  return `${enteroFormateado}.${importe.centavos}`
}

/**
 * Normaliza un importe a la cadena decimal de dos posiciones que espera la API
 * (`"1234.50"`), aplicando el mismo redondeo comercial que `formatearMoneda`.
 *
 * Pensada para los formularios de pago y cargos: valida el texto del usuario
 * antes de enviarlo (`SolicitudRegistrarPago.importe`).
 *
 * @returns `null` cuando el valor no es un decimal reconocible.
 */
export function normalizarImporteDecimal(valor: string | number): string | null {
  const importe = descomponerImporte(valor)

  if (!importe) return null

  return `${importe.negativo ? '-' : ''}${importe.entero}.${importe.centavos}`
}
