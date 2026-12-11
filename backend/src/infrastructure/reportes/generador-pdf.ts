/**
 * Generador PDF nativo (sin dependencias externas).
 *
 * Produce un PDF 1.4 válido con una sola página y texto Helvetica. Se usa
 * exclusivamente para la exportación de reportes; el contenido se deriva de
 * los mismos datos que devuelve `GET /api/reportes/{tipo}`, de modo que nunca
 * se muestra información distinta entre pantalla y PDF.
 */

export type LineaPdf = string | {
  texto: string
  negrita?: boolean
  tamano?: number
}

function textoDeLinea(linea: LineaPdf): { texto: string; tamano: number } {
  if (typeof linea === 'string') return { texto: linea, tamano: 10 }
  return { texto: linea.texto, tamano: linea.tamano ?? 10 }
}

function escaparTexto(texto: string): string {
  return texto
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    // Se normalizan saltos de línea inadvertidos: cada línea es una celda.
    .replace(/\r?\n/g, ' ')
}

/** Convierte acentos españoles a su representación WinAnsi (Latin-1). */
function aLatin1(texto: string): string {
  return texto
    .replace(/[^\u0000-\u00ff]/g, (caracter) => {
      const mapa: Record<string, string> = {
        'Á': '\u00c1', 'É': '\u00c9', 'Í': '\u00cd', 'Ó': '\u00d3', 'Ú': '\u00da',
        'Ñ': '\u00d1', 'á': '\u00e1', 'é': '\u00e9', 'í': '\u00ed', 'ó': '\u00f3',
        'ú': '\u00fa', 'ñ': '\u00f1', 'ü': '\u00fc', '€': '\u0080',
        '“': '\u0093', '”': '\u0094', '–': '\u0096', '—': '\u0097', "'": '\u0092',
      }
      return mapa[caracter] ?? '?'
    })
}

export function generarPdf(titulo: string, lineas: LineaPdf[]): Buffer {
  const contenido: string[] = []
  contenido.push('BT')
  contenido.push('/F1 16 Tf')
  contenido.push('1 0 0 1 50 790 Tm')
  contenido.push(`(${escaparTexto(aLatin1(titulo))}) Tj`)
  contenido.push('/F1 10 Tf')

  let y = 762
  for (const linea of lineas) {
    if (y < 50) break
    const { texto, tamano } = textoDeLinea(linea)
    contenido.push(`/F1 ${tamano} Tf`)
    contenido.push('1 0 0 1 50 ' + y + ' Tm')
    contenido.push(`(${escaparTexto(aLatin1(texto))}) Tj`)
    y -= 15
  }
  contenido.push('ET')
  const flujo = contenido.join('\n')

  const objetos: string[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(flujo, 'latin1')} >>\nstream\n${flujo}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objetos.forEach((objeto, indice) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'))
    pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`
  })
  const inicioXref = Buffer.byteLength(pdf, 'latin1')
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`

  return Buffer.from(pdf, 'latin1')
}
