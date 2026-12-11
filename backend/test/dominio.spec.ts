import { describe, expect, it } from 'vitest'

import { problemasContrasena } from '../src/domain/auth/contrasena.js'
import {
  ESTADOS_HABITACION,
  ESTADOS_RESERVACION,
  METODOS_PAGO_OFICIALES,
} from '../src/domain/common/estados-oficiales.js'
import {
  calcularNoches,
  exigirRangoDeEstancia,
  multiplicarImporte,
  normalizarImporte,
  restarImportes,
  sumarImportes,
} from '../src/domain/common/fechas-moneda.js'
import { construirPagina } from '../src/application/common/paginacion.js'
import { generarPdf } from '../src/infrastructure/reportes/generador-pdf.js'

describe('política de contraseñas aprobada', () => {
  it('acepta 8 caracteres con letra y número', () => {
    expect(problemasContrasena('Admin123')).toEqual([])
  })

  it('rechaza cortas, sin letras y sin números', () => {
    expect(problemasContrasena('abc123')).not.toHaveLength(0)
    expect(problemasContrasena('12345678')).not.toHaveLength(0)
    expect(problemasContrasena('abcdefgh')).not.toHaveLength(0)
  })
})

describe('importes decimales exactos', () => {
  it('normaliza a dos decimales', () => {
    expect(normalizarImporte('2500.5')).toBe('2500.50')
    expect(normalizarImporte(1234.5)).toBe('1234.50')
  })

  it('suma, resta y multiplica sin perder centavos', () => {
    expect(sumarImportes('0.10', '0.20')).toBe('0.30')
    expect(restarImportes('2500.00', '100.00')).toBe('2400.00')
    expect(multiplicarImporte('1250.00', 2)).toBe('2500.00')
    expect(multiplicarImporte('10.00', -1)).toBe('-10.00')
  })
})

describe('fechas de calendario del hotel', () => {
  it('calcula noches y valida el rango de estancia', () => {
    expect(calcularNoches('2026-12-18', '2026-12-20')).toBe(2)
    expect(exigirRangoDeEstancia('2026-12-18', '2026-12-20')).toBe(2)
    expect(() => exigirRangoDeEstancia('2026-12-20', '2026-12-18')).toThrow()
  })
})

describe('catálogos oficiales y paginación', () => {
  it('expone los estados y métodos de pago exactos', () => {
    expect(ESTADOS_HABITACION.DISPONIBLE).toBe('Disponible')
    expect(ESTADOS_RESERVACION.EN_ESTANCIA).toBe('En estancia')
    expect(METODOS_PAGO_OFICIALES).toContain('Tarjeta de débito')
  })

  it('construye la página con el sobre acordado', () => {
    expect(construirPagina([1, 2], 10, 1, 2)).toEqual({ datos: [1, 2], total: 10, pagina: 1, porPagina: 2 })
  })
})

describe('generador PDF nativo', () => {
  it('produce un PDF válido con datos acentuados', () => {
    const pdf = generarPdf('Reporte de ocupación', ['Habitaciones disponibles: 10', 'Porcentaje: 80.00%'])
    const texto = pdf.toString('latin1')
    expect(texto.startsWith('%PDF-1.4')).toBe(true)
    expect(texto).toContain('trailer')
    expect(texto.trimEnd().endsWith('%%EOF')).toBe(true)
    expect(pdf.length).toBeGreaterThan(400)
  })
})
