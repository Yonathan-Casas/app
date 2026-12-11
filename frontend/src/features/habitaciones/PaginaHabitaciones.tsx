import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  CeldaTabla,
  ColumnaTabla,
  DialogoConfirmacion,
  EncabezadoPagina,
  FilaTabla,
  Insignia,
  InsigniaEstado,
  Modal,
  Paginacion,
  Selector,
  TablaDatos,
} from '@/components/ui'
import { habitacionesService, tiposHabitacionService } from '@/services'
import type { EstadoHabitacion } from '@/types'
import type { HabitacionApi, TipoHabitacionApi } from '@/types/dto'
import { formatearMoneda } from '@/utils/formatearMoneda'
import { useSesion } from '@/features/auth/contexto-sesion'

const POR_PAGINA = 15
const ESTADOS: Array<{ valor: EstadoHabitacion; etiqueta: string }> = [
  { valor: 'Disponible', etiqueta: 'Disponible' },
  { valor: 'En limpieza', etiqueta: 'En limpieza' },
  { valor: 'En mantenimiento', etiqueta: 'En mantenimiento' },
]

/** Habitaciones físicas y catálogo de tipos (tarifas y capacidad). */
export function PaginaHabitaciones() {
  const { tienePermiso } = useSesion()
  const [pestana, setPestana] = useState<'habitaciones' | 'tipos'>('habitaciones')
  const [habitaciones, setHabitaciones] = useState<HabitacionApi[]>([])
  const [tipos, setTipos] = useState<TipoHabitacionApi[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [tarifa, setTarifa] = useState<{ tipo: TipoHabitacionApi; valor: string } | null>(null)
  const [nueva, setNueva] = useState(false)
  const [numero, setNumero] = useState('')
  const [tipoId, setTipoId] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [habilitar, setHabilitar] = useState<HabitacionApi | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const [lista, catalogo] = await Promise.all([
        habitacionesService.listar({ pagina, porPagina: POR_PAGINA }),
        tiposHabitacionService.listar(),
      ])
      setHabitaciones(lista.datos)
      setTotal(lista.total)
      setTipos(catalogo)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [pagina])

  useEffect(() => { void cargar() }, [cargar])

  async function cambiarEstado(habitacion: HabitacionApi, estado: EstadoHabitacion) {
    try {
      await habitacionesService.cambiarEstado(habitacion.id, { estado })
      await cargar()
    } catch {
      setError(true)
    }
  }

  async function guardarTarifa(evento: FormEvent) {
    evento.preventDefault()
    if (!tarifa) return
    setGuardando(true)
    try {
      await tiposHabitacionService.cambiarTarifa(tarifa.tipo.id, { tarifaNoche: tarifa.valor })
      setTarifa(null)
      await cargar()
    } catch {
      setAviso('La tarifa debe ser un importe positivo con dos decimales.')
    } finally {
      setGuardando(false)
    }
  }

  async function crearHabitacion(evento: FormEvent) {
    evento.preventDefault()
    setGuardando(true)
    try {
      await habitacionesService.crear({ numero: numero.trim(), tipoId: Number(tipoId) })
      setNueva(false)
      setNumero('')
      await cargar()
    } catch {
      setAviso('No se pudo crear la habitación. Revise el número y el tipo.')
    } finally {
      setGuardando(false)
    }
  }

  async function confirmarHabilitacion() {
    if (!habilitar) return
    setGuardando(true)
    try {
      await habitacionesService.habilitar(habilitar.id)
      setHabilitar(null)
      await cargar()
    } catch {
      setAviso('No se pudo habilitar la habitación. Puede haber tareas pendientes del mismo tipo.')
      setHabilitar(null)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Habitaciones"
        descripcion="Habitaciones físicas, estados operativos y catálogo de tarifas."
        acciones={tienePermiso('habitaciones.crear') ? <Boton iconoIzquierda="add" onClick={() => { setNueva(true); setAviso('') }}>Nueva habitación</Boton> : undefined}
      />
      <div className="flex gap-2 border-b border-line">
        <button type="button" onClick={() => setPestana('habitaciones')} className={`ha-focus-ring -mb-px border-b-2 px-4 py-2 text-body-sm font-medium ${pestana === 'habitaciones' ? 'border-ink-950 text-fg-strong' : 'border-transparent text-fg-muted'}`}>Habitaciones ({total})</button>
        <button type="button" onClick={() => setPestana('tipos')} className={`ha-focus-ring -mb-px border-b-2 px-4 py-2 text-body-sm font-medium ${pestana === 'tipos' ? 'border-ink-950 text-fg-strong' : 'border-transparent text-fg-muted'}`}>Tipos y tarifas ({tipos.length})</button>
      </div>
      {error ? <AvisoEnLinea variante="error" titulo="No se pudo cargar la información" onCerrar={() => setError(false)}>Intente nuevamente.</AvisoEnLinea> : null}
      {aviso ? <AvisoEnLinea variante="error" titulo="Operación no completada" onCerrar={() => setAviso('')}>{aviso}</AvisoEnLinea> : null}
      {pestana === 'habitaciones' ? (
        <>
          <TablaDatos
            etiqueta="Habitaciones"
            columnas={5}
            estado={error ? 'error' : cargando ? 'cargando' : habitaciones.length === 0 ? 'vacio' : 'listo'}
            tituloVacio="Sin habitaciones registradas"
            onReintentar={() => void cargar()}
            cabecera={
              <FilaTabla>
                <ColumnaTabla>Número</ColumnaTabla>
                <ColumnaTabla>Tipo</ColumnaTabla>
                <ColumnaTabla>Estado</ColumnaTabla>
                <ColumnaTabla alineacion="derecha">Tarifa por noche</ColumnaTabla>
                <ColumnaTabla>Acciones</ColumnaTabla>
              </FilaTabla>
            }
          >
            {habitaciones.map((habitacion) => {
              const tipo = tipos.find((valor) => valor.id === habitacion.tipoHabitacionId)
              const noAsignable = habitacion.estado === 'Ocupada'
              return (
                <FilaTabla key={habitacion.id}>
                  <CeldaTabla cabeceraFila>{habitacion.numero}</CeldaTabla>
                  <CeldaTabla>{habitacion.tipoNombre}</CeldaTabla>
                  <CeldaTabla><InsigniaEstado estado={habitacion.estado} /></CeldaTabla>
                  <CeldaTabla numerica>{tipo ? formatearMoneda(tipo.tarifaNoche) : '—'}</CeldaTabla>
                  <CeldaTabla>
                    <div className="flex flex-wrap gap-2">
                      {tienePermiso('habitaciones.cambiarEstado') && habitacion.estado !== 'Ocupada' ? (
                        <Selector
                          etiqueta={`Cambiar estado de la habitación ${habitacion.numero}`}
                          etiquetaOculta
                          tamano="sm"
                          opciones={ESTADOS}
                          value={habitacion.estado}
                          onChange={(evento) => void cambiarEstado(habitacion, evento.target.value as EstadoHabitacion)}
                        />
                      ) : null}
                      {tienePermiso('habitaciones.habilitar') && habitacion.estado !== 'Disponible' && !noAsignable ? (
                        <Boton tamano="sm" variante="secundaria" onClick={() => setHabilitar(habitacion)}>Habilitar</Boton>
                      ) : null}
                    </div>
                  </CeldaTabla>
                </FilaTabla>
              )
            })}
          </TablaDatos>
          <Paginacion pagina={pagina} porPagina={POR_PAGINA} total={total} onCambioPagina={setPagina} nombreRegistros="habitaciones" />
        </>
      ) : (
        <TablaDatos
          etiqueta="Tipos de habitación"
          columnas={5}
          estado={error ? 'error' : cargando ? 'cargando' : tipos.length === 0 ? 'vacio' : 'listo'}
          tituloVacio="Sin tipos registrados"
          onReintentar={() => void cargar()}
          cabecera={
            <FilaTabla>
              <ColumnaTabla>Nombre</ColumnaTabla>
              <ColumnaTabla>Capacidad</ColumnaTabla>
              <ColumnaTabla alineacion="derecha">Tarifa por noche</ColumnaTabla>
              <ColumnaTabla>Estado</ColumnaTabla>
              <ColumnaTabla>Acciones</ColumnaTabla>
            </FilaTabla>
          }
        >
          {tipos.map((tipo) => (
            <FilaTabla key={tipo.id}>
              <CeldaTabla cabeceraFila>
                <p className="font-semibold">{tipo.nombre}</p>
                {tipo.descripcion ? <p className="text-caption text-fg-muted">{tipo.descripcion}</p> : null}
              </CeldaTabla>
              <CeldaTabla numerica>{tipo.capacidadMaxima}</CeldaTabla>
              <CeldaTabla numerica>{formatearMoneda(tipo.tarifaNoche)}</CeldaTabla>
              <CeldaTabla><Insignia variante={tipo.activo ? 'exito' : 'neutra'}>{tipo.activo ? 'Activo' : 'Desactivado'}</Insignia></CeldaTabla>
              <CeldaTabla>
                {tienePermiso('tiposHabitacion.tarifa') ? (
                  <Boton tamano="sm" variante="secundaria" onClick={() => { setTarifa({ tipo, valor: tipo.tarifaNoche }); setAviso('') }}>Cambiar tarifa</Boton>
                ) : null}
              </CeldaTabla>
            </FilaTabla>
          ))}
        </TablaDatos>
      )}

      <Modal
        abierto={tarifa !== null}
        onCerrar={() => setTarifa(null)}
        titulo="Modificar tarifa"
        descripcion="El cambio afecta a nuevas reservaciones; las confirmadas conservan la tarifa acordada."
        pie={<><Boton variante="secundaria" onClick={() => setTarifa(null)}>Cancelar</Boton><Boton tipo="submit" form="forma-tarifa" cargando={guardando}>Guardar</Boton></>}
      >
        <form id="forma-tarifa" onSubmit={(evento) => void guardarTarifa(evento)} className="space-y-4">
          <p className="text-body-sm text-fg-muted">{tarifa?.tipo.nombre}</p>
          <CampoTexto etiqueta="Tarifa por noche" obligatorio inputMode="decimal" value={tarifa?.valor ?? ''} onChange={(evento) => setTarifa(tarifa ? { ...tarifa, valor: evento.target.value } : null)} />
          {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
        </form>
      </Modal>

      <Modal
        abierto={nueva}
        onCerrar={() => setNueva(false)}
        titulo="Nueva habitación"
        descripcion="El número debe ser único en el hotel."
        pie={<><Boton variante="secundaria" onClick={() => setNueva(false)}>Cancelar</Boton><Boton tipo="submit" form="forma-habitacion" cargando={guardando}>Crear</Boton></>}
      >
        <form id="forma-habitacion" onSubmit={(evento) => void crearHabitacion(evento)} className="space-y-4">
          <CampoTexto etiqueta="Número" obligatorio value={numero} onChange={(evento) => setNumero(evento.target.value)} />
          <Selector etiqueta="Tipo de habitación" obligatorio value={tipoId} placeholder="Seleccione un tipo" opciones={tipos.map((tipo) => ({ valor: String(tipo.id), etiqueta: tipo.nombre }))} onChange={(evento) => setTipoId(evento.target.value)} />
          {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
        </form>
      </Modal>

      <DialogoConfirmacion
        abierto={habilitar !== null}
        onCerrar={() => setHabilitar(null)}
        onConfirmar={() => void confirmarHabilitacion()}
        titulo="Habilitar habitación"
        descripcion={`Se cambiará la habitación ${habilitar?.numero ?? ''} a «Disponible». No se puede habilitar una habitación ocupada ni con tareas pendientes del mismo tipo.`}
        textoConfirmar="Habilitar"
        cargando={guardando}
      />
    </div>
  )
}
