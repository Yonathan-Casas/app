import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  CeldaTabla,
  ColumnaTabla,
  EncabezadoPagina,
  FilaTabla,
  InsigniaEstado,
  Modal,
  Paginacion,
  Selector,
  TablaDatos,
} from '@/components/ui'
import { habitacionesService, tareasService, usuariosService } from '@/services'
import type { EstadoTarea, TipoOperacionTarea } from '@/types'
import type { HabitacionApi, TareaApi, UsuarioApi } from '@/types/dto'
import { fechaActualMexico, formatearFechaCalendario } from '@/utils/fechas'
import { useSesion } from '@/features/auth/contexto-sesion'

const POR_PAGINA = 15
const ESTADOS: Array<{ valor: EstadoTarea; etiqueta: string }> = [
  { valor: 'Pendiente', etiqueta: 'Pendiente' },
  { valor: 'En proceso', etiqueta: 'En proceso' },
  { valor: 'Completada', etiqueta: 'Completada' },
]
const OPERACIONES: Array<{ valor: TipoOperacionTarea; etiqueta: string }> = [
  { valor: 'Limpieza', etiqueta: 'Limpieza' },
  { valor: 'Mantenimiento', etiqueta: 'Mantenimiento' },
]

type Formulario = { habitacionId: string; tipoOperacion: TipoOperacionTarea; responsableId: string; fecha: string; observaciones: string }
const VACIO: Formulario = { habitacionId: '', tipoOperacion: 'Limpieza', responsableId: '', fecha: fechaActualMexico(), observaciones: '' }

/** Limpieza y mantenimiento: creación, asignación y cambio de estado. */
export function PaginaLimpieza() {
  const { tienePermiso } = useSesion()
  const [mias, setMias] = useState(false)
  const [datos, setDatos] = useState<TareaApi[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [estado, setEstado] = useState<EstadoTarea | ''>('')
  const [operacion, setOperacion] = useState<TipoOperacionTarea | ''>('')
  const [habitaciones, setHabitaciones] = useState<HabitacionApi[]>([])
  const [empleados, setEmpleados] = useState<UsuarioApi[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [modal, setModal] = useState(false)
  const [formulario, setFormulario] = useState<Formulario>(VACIO)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const [tareas, catalogoHabitaciones, usuarios] = await Promise.all([
        mias
          ? tareasService.listarMias({ estado: estado || undefined }).then((lista) => ({ datos: lista, total: lista.length }))
          : tareasService.listar({
              pagina,
              porPagina: POR_PAGINA,
              estado: estado || undefined,
              tipoOperacion: operacion || undefined,
            }),
        habitacionesService.listar({ pagina: 1, porPagina: 100 }),
        usuariosService.listar({ pagina: 1, porPagina: 100, activo: true }),
      ])
      setDatos(tareas.datos)
      setTotal(tareas.total)
      setHabitaciones(catalogoHabitaciones.datos)
      setEmpleados(usuarios.datos)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [mias, pagina, estado, operacion])

  useEffect(() => { void cargar() }, [cargar])

  async function cambiarEstado(tarea: TareaApi, nuevo: EstadoTarea) {
    setGuardando(true)
    try {
      await tareasService.cambiarEstado(tarea.id, { estado: nuevo })
      await cargar()
    } catch {
      setAviso('No se pudo cambiar el estado de la tarea. Verifique sus permisos.')
    } finally {
      setGuardando(false)
    }
  }

  async function asignar(tarea: TareaApi, responsableId: string) {
    if (!responsableId) return
    try {
      await tareasService.asignar(tarea.id, { responsableId: Number(responsableId) })
      await cargar()
    } catch {
      setAviso('No se pudo asignar la tarea.')
    }
  }

  async function crear(evento: FormEvent) {
    evento.preventDefault()
    setGuardando(true)
    setAviso('')
    try {
      await tareasService.crear({
        habitacionId: Number(formulario.habitacionId),
        tipoOperacion: formulario.tipoOperacion,
        responsableId: formulario.responsableId ? Number(formulario.responsableId) : null,
        fecha: formulario.fecha,
        observaciones: formulario.observaciones.trim() || null,
      })
      setModal(false)
      await cargar()
    } catch {
      setAviso('No se pudo crear la tarea. Revise la habitación y la fecha.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Limpieza y mantenimiento"
        descripcion="Tareas operativas. Completar la tarea de limpieza de una habitación la devuelve a «Disponible» cuando no quedan pendientes."
        acciones={
          tienePermiso('tareas.crear') ? <Boton iconoIzquierda="add" onClick={() => { setFormulario(VACIO); setAviso(''); setModal(true) }}>Nueva tarea</Boton> : undefined
        }
      />
      <div className="grid gap-4 rounded-card border border-line bg-surface p-4 shadow-e1 md:grid-cols-4">
        <Selector etiqueta="Estado" value={estado} opciones={[{ valor: '', etiqueta: 'Todos' }, ...ESTADOS]} onChange={(evento) => { setEstado(evento.target.value as EstadoTarea | ''); setPagina(1) }} />
        <Selector etiqueta="Operación" value={operacion} opciones={[{ valor: '', etiqueta: 'Todas' }, ...OPERACIONES]} onChange={(evento) => { setOperacion(evento.target.value as TipoOperacionTarea | ''); setPagina(1) }} />
        <label className="flex items-end gap-2 pb-2 text-body-sm text-fg-strong">
          <input type="checkbox" checked={mias} onChange={(evento) => { setMias(evento.target.checked); setPagina(1) }} className="h-4 w-4" />
          Solo mis tareas
        </label>
        <div className="flex items-end"><Boton variante="secundaria" iconoIzquierda="refresh" onClick={() => void cargar()}>Actualizar</Boton></div>
      </div>
      {error ? <AvisoEnLinea variante="error" titulo="No se pudieron cargar las tareas" onCerrar={() => setError(false)}>Intente de nuevo.</AvisoEnLinea> : null}
      {aviso ? <AvisoEnLinea variante="error" titulo="Operación no completada" onCerrar={() => setAviso('')}>{aviso}</AvisoEnLinea> : null}
      <TablaDatos
        etiqueta="Tareas"
        columnas={7}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        tituloVacio="Sin tareas en el filtro seleccionado"
        descripcionVacio="Las tareas de limpieza se generan automáticamente al registrar un check-out."
        onReintentar={() => void cargar()}
        cabecera={
          <FilaTabla>
            <ColumnaTabla>Habitación</ColumnaTabla>
            <ColumnaTabla>Operación</ColumnaTabla>
            <ColumnaTabla>Fecha</ColumnaTabla>
            <ColumnaTabla>Responsable</ColumnaTabla>
            <ColumnaTabla>Estado</ColumnaTabla>
            <ColumnaTabla>Observaciones</ColumnaTabla>
            <ColumnaTabla>Acciones</ColumnaTabla>
          </FilaTabla>
        }
      >
        {datos.map((tarea) => (
          <FilaTabla key={tarea.id}>
            <CeldaTabla cabeceraFila>
              {tarea.numeroHabitacion ? `Hab. ${tarea.numeroHabitacion}` : `Habitación #${tarea.habitacionId}`}
              {tarea.tipoHabitacionNombre ? <p className="text-caption text-fg-muted">{tarea.tipoHabitacionNombre}</p> : null}
            </CeldaTabla>
            <CeldaTabla>{tarea.tipoOperacion}</CeldaTabla>
            <CeldaTabla className="whitespace-nowrap">{formatearFechaCalendario(tarea.fecha)}</CeldaTabla>
            <CeldaTabla>
              <Selector
                etiqueta={`Asignar tarea ${tarea.id}`}
                etiquetaOculta
                tamano="sm"
                value={tarea.responsableId ? String(tarea.responsableId) : ''}
                placeholder="Sin asignar"
                opciones={empleados.map((empleado) => ({ valor: String(empleado.id), etiqueta: empleado.nombreCompleto }))}
                deshabilitado={!tienePermiso('tareas.asignar') || tarea.estado === 'Completada'}
                onChange={(evento) => void asignar(tarea, evento.target.value)}
              />
            </CeldaTabla>
            <CeldaTabla><InsigniaEstado estado={tarea.estado} /></CeldaTabla>
            <CeldaTabla className="max-w-xs text-body-sm text-fg-muted">{tarea.observaciones ?? '—'}</CeldaTabla>
            <CeldaTabla>
              {tarea.estado !== 'Completada' ? (
                <Selector
                  etiqueta={`Cambiar estado de la tarea ${tarea.id}`}
                  etiquetaOculta
                  tamano="sm"
                  value={tarea.estado}
                  opciones={ESTADOS}
                  deshabilitado={guardando}
                  onChange={(evento) => void cambiarEstado(tarea, evento.target.value as EstadoTarea)}
                />
              ) : null}
            </CeldaTabla>
          </FilaTabla>
        ))}
      </TablaDatos>
      {!mias ? <Paginacion pagina={pagina} porPagina={POR_PAGINA} total={total} onCambioPagina={setPagina} nombreRegistros="tareas" /> : null}

      <Modal
        abierto={modal}
        onCerrar={() => setModal(false)}
        titulo="Nueva tarea operativa"
        descripcion="La tarea se conserva en el historial de la habitación y puede asignarse después."
        pie={<><Boton variante="secundaria" onClick={() => setModal(false)}>Cancelar</Boton><Boton tipo="submit" form="forma-tarea" cargando={guardando}>Crear</Boton></>}
      >
        <form id="forma-tarea" onSubmit={(evento) => void crear(evento)} className="space-y-4">
          <Selector etiqueta="Habitación" obligatorio value={formulario.habitacionId} placeholder="Seleccione una habitación" opciones={habitaciones.map((habitacion) => ({ valor: String(habitacion.id), etiqueta: `Hab. ${habitacion.numero} · ${habitacion.tipoNombre}` }))} onChange={(evento) => setFormulario({ ...formulario, habitacionId: evento.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Selector etiqueta="Operación" opciones={OPERACIONES} value={formulario.tipoOperacion} onChange={(evento) => setFormulario({ ...formulario, tipoOperacion: evento.target.value as TipoOperacionTarea })} />
            <CampoTexto etiqueta="Fecha" type="date" obligatorio value={formulario.fecha} onChange={(evento) => setFormulario({ ...formulario, fecha: evento.target.value })} />
          </div>
          <Selector etiqueta="Responsable" value={formulario.responsableId} placeholder="Sin asignar" opciones={empleados.map((empleado) => ({ valor: String(empleado.id), etiqueta: `${empleado.nombreCompleto} · ${empleado.rol}` }))} onChange={(evento) => setFormulario({ ...formulario, responsableId: evento.target.value })} />
          <CampoTexto etiqueta="Observaciones" value={formulario.observaciones} onChange={(evento) => setFormulario({ ...formulario, observaciones: evento.target.value })} />
          {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
        </form>
      </Modal>
    </div>
  )
}
