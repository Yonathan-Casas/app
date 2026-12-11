import { useCallback, useEffect, useState } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  EncabezadoPagina,
  Insignia,
  Paginacion,
  TablaDatos,
  FilaTabla,
  ColumnaTabla,
  CeldaTabla,
} from '@/components/ui'
import { auditoriaService } from '@/services'
import type { AuditoriaApi } from '@/types/dto'

const POR_PAGINA = 15

/** Historial de auditoría: solo lectura, sin edición ni eliminación. */
export function PaginaAuditoria() {
  const [datos, setDatos] = useState<AuditoriaApi[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [accion, setAccion] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const respuesta = await auditoriaService.listar({
        pagina,
        porPagina: POR_PAGINA,
        ordenarPor: 'fechaHora',
        direccion: 'desc',
        accion: accion.trim() || undefined,
        desde: desde || undefined,
        hasta: hasta || undefined,
      })
      setDatos(respuesta.datos)
      setTotal(respuesta.total)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [pagina, accion, desde, hasta])

  useEffect(() => {
    const temporizador = window.setTimeout(() => void cargar(), 250)
    return () => window.clearTimeout(temporizador)
  }, [cargar])

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Auditoría"
        descripcion="Registro automático de las operaciones. No se puede modificar ni eliminar."
        acciones={<Boton variante="secundaria" iconoIzquierda="refresh" onClick={() => void cargar()}>Actualizar</Boton>}
      />
      {error ? (
        <AvisoEnLinea variante="error" titulo="No se pudo consultar la auditoría" onCerrar={() => setError(false)}>
          Revise los filtros e intente de nuevo.
        </AvisoEnLinea>
      ) : null}
      <div className="grid gap-4 rounded-card border border-line bg-surface p-4 shadow-e1 md:grid-cols-3">
        <CampoTexto etiqueta="Acción" placeholder="RESERVACION_CREADA" value={accion} onChange={(evento) => { setAccion(evento.target.value); setPagina(1) }} />
        <CampoTexto etiqueta="Desde" type="date" value={desde} onChange={(evento) => { setDesde(evento.target.value); setPagina(1) }} />
        <CampoTexto etiqueta="Hasta" type="date" value={hasta} onChange={(evento) => { setHasta(evento.target.value); setPagina(1) }} />
      </div>
      <TablaDatos
        etiqueta="Eventos de auditoría"
        columnas={5}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        tituloVacio="Sin eventos en el periodo"
        descripcionVacio="Ajuste los filtros para consultar otro periodo."
        onReintentar={() => void cargar()}
        cabecera={
          <FilaTabla>
            <ColumnaTabla>Fecha</ColumnaTabla>
            <ColumnaTabla>Acción</ColumnaTabla>
            <ColumnaTabla>Entidad</ColumnaTabla>
            <ColumnaTabla>Descripción</ColumnaTabla>
            <ColumnaTabla>Usuario</ColumnaTabla>
          </FilaTabla>
        }
      >
        {datos.map((evento) => (
          <FilaTabla key={evento.id}>
            <CeldaTabla className="whitespace-nowrap text-caption text-fg-muted">
              {new Date(evento.fechaHora).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
            </CeldaTabla>
            <CeldaTabla><Insignia variante="informacion">{evento.accion}</Insignia></CeldaTabla>
            <CeldaTabla className="text-body-sm">{evento.entidad}{evento.entidadId ? ` #${evento.entidadId}` : ''}</CeldaTabla>
            <CeldaTabla className="max-w-md text-body-sm">{evento.descripcion}</CeldaTabla>
            <CeldaTabla className="text-body-sm">{evento.usuarioNombre ?? 'Sistema'}</CeldaTabla>
          </FilaTabla>
        ))}
      </TablaDatos>
      <Paginacion pagina={pagina} porPagina={POR_PAGINA} total={total} onCambioPagina={setPagina} nombreRegistros="eventos" />
    </div>
  )
}
