import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  CeldaTabla,
  ColumnaTabla,
  EncabezadoPagina,
  FilaTabla,
  Selector,
  TablaDatos,
  TarjetaIndicador,
} from '@/components/ui'
import { reportesService } from '@/services'
import type { PeriodoReporte, TipoReporte } from '@/types/dto'
import { fechaActualMexico } from '@/utils/fechas'
import { useSesion } from '@/features/auth/contexto-sesion'

const TIPOS: Array<{ valor: TipoReporte; etiqueta: string }> = [
  { valor: 'ocupacion', etiqueta: 'Ocupación' },
  { valor: 'reservaciones', etiqueta: 'Reservaciones' },
  { valor: 'ingresos', etiqueta: 'Ingresos' },
  { valor: 'habitaciones', etiqueta: 'Habitaciones' },
  { valor: 'servicios', etiqueta: 'Servicios adicionales' },
  { valor: 'actividades', etiqueta: 'Actividades del personal' },
]
const PERIODOS: Array<{ valor: PeriodoReporte; etiqueta: string }> = [
  { valor: 'dia', etiqueta: 'Hoy' },
  { valor: 'semana', etiqueta: 'Últimos 7 días' },
  { valor: 'mes', etiqueta: 'Mes en curso' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
]

type FilaReporte = Record<string, unknown>

/** Consulta de los seis reportes aprobados y exportación en PDF. */
export function PaginaReportes() {
  const { tienePermiso } = useSesion()
  const [tipo, setTipo] = useState<TipoReporte>('ocupacion')
  const [periodo, setPeriodo] = useState<PeriodoReporte>('mes')
  const [desde, setDesde] = useState(fechaActualMexico())
  const [hasta, setHasta] = useState(fechaActualMexico())
  const [datos, setDatos] = useState<Record<string, unknown> | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [exportando, setExportando] = useState(false)
  const [aviso, setAviso] = useState('')

  const consulta = periodo === 'personalizado' ? { periodo, desde, hasta } : { periodo }

  const cargar = useCallback(async () => {
    if (periodo === 'personalizado' && desde > hasta) {
      setError(true)
      return
    }
    setCargando(true)
    setError(false)
    try {
      const respuesta = await reportesService.obtener(tipo, consulta)
      setDatos(respuesta as unknown as Record<string, unknown>)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
    // La consulta se reconstruye en cada render; sus campos son primitivos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipo, periodo, desde, hasta])

  useEffect(() => { void cargar() }, [cargar])

  async function exportar() {
    setExportando(true)
    setAviso('')
    try {
      const blob = await reportesService.exportarPdf(tipo, consulta)
      const url = URL.createObjectURL(blob)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = `reporte-${tipo}-${hasta}.pdf`
      document.body.appendChild(enlace)
      enlace.click()
      enlace.remove()
      URL.revokeObjectURL(url)
    } catch {
      setAviso('No se pudo generar el PDF. Verifique sus permisos e intente de nuevo.')
    } finally {
      setExportando(false)
    }
  }

  const filas: FilaReporte[] = Array.isArray(datos?.items)
    ? datos.items as FilaReporte[]
    : Array.isArray(datos?.desglosePorDia)
      ? datos.desglosePorDia as FilaReporte[]
      : []
  const columnas = filas.length > 0 ? Object.keys(filas[0]) : []
  const indicadores = [
    ['totalHabitaciones', 'Habitaciones'],
    ['nochesOcupadas', 'Noches ocupadas'],
    ['porcentajeOcupacion', 'Ocupación'],
    ['totalReservaciones', 'Reservaciones'],
    ['totalIngresos', 'Ingresos totales'],
    ['cantidadPagos', 'Pagos'],
    ['totalIngresosServicios', 'Ingresos por servicios'],
    ['totalTareas', 'Tareas'],
  ].filter(([clave]) => datos && clave in datos)

  function renderValor(valor: unknown): string {
    if (valor === null || valor === undefined) return '—'
    if (typeof valor === 'object') return JSON.stringify(valor)
    return String(valor)
  }

  const etiquetaTipo = TIPOS.find((valor) => valor.valor === tipo)?.etiqueta ?? tipo

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Reportes"
        descripcion="Consultas operativas sobre datos reales. La exportación se genera en PDF."
        acciones={tienePermiso('reportes.exportarPdf') ? <Boton iconoIzquierda="picture_as_pdf" onClick={() => void exportar()} cargando={exportando}>Exportar PDF</Boton> : undefined}
      />
      <form
        className="grid gap-4 rounded-card border border-line bg-surface p-4 shadow-e1 md:grid-cols-4"
        onSubmit={(evento: FormEvent) => { evento.preventDefault(); void cargar() }}
      >
        <Selector etiqueta="Reporte" value={tipo} opciones={TIPOS} onChange={(evento) => setTipo(evento.target.value as TipoReporte)} />
        <Selector etiqueta="Periodo" value={periodo} opciones={PERIODOS} onChange={(evento) => setPeriodo(evento.target.value as PeriodoReporte)} />
        {periodo === 'personalizado' ? (
          <>
            <CampoTexto etiqueta="Desde" type="date" value={desde} onChange={(evento) => setDesde(evento.target.value)} />
            <CampoTexto etiqueta="Hasta" type="date" value={hasta} onChange={(evento) => setHasta(evento.target.value)} />
          </>
        ) : (
          <div className="flex items-end"><Boton tipo="submit" iconoIzquierda="search">Consultar</Boton></div>
        )}
      </form>
      {error ? <AvisoEnLinea variante="error" titulo="No se pudo consultar el reporte" onCerrar={() => setError(false)}>Verifique el periodo y sus permisos.</AvisoEnLinea> : null}
      {aviso ? <AvisoEnLinea variante="error" titulo="Exportación no completada" onCerrar={() => setAviso('')}>{aviso}</AvisoEnLinea> : null}
      {datos ? (
        <>
          <p className="text-body-sm text-fg-muted">
            {etiquetaTipo} · {datos.desde as string} al {datos.hasta as string}
          </p>
          {indicadores.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {indicadores.map(([clave, etiqueta]) => (
                <TarjetaIndicador key={clave} etiqueta={etiqueta} valor={String(datos[clave])} />
              ))}
            </div>
          ) : null}
          <TablaDatos
            etiqueta={`Detalle del reporte de ${etiquetaTipo}`}
            columnas={Math.max(1, columnas.length)}
            estado={cargando ? 'cargando' : filas.length === 0 ? 'vacio' : 'listo'}
            tituloVacio="Sin datos en el periodo"
            descripcionVacio="Seleccione otro periodo para consultar información."
            cabecera={
              <FilaTabla>
                {columnas.map((columna) => <ColumnaTabla key={columna}>{columna}</ColumnaTabla>)}
              </FilaTabla>
            }
          >
            {filas.map((fila, indice) => (
              <FilaTabla key={indice}>
                {columnas.map((columna) => <CeldaTabla key={columna}>{renderValor(fila[columna])}</CeldaTabla>)}
              </FilaTabla>
            ))}
          </TablaDatos>
        </>
      ) : null}
    </div>
  )
}
