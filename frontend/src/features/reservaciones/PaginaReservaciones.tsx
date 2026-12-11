import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  BarraBusqueda,
  Boton,
  CampoTexto,
  CasillaVerificacion,
  CeldaTabla,
  ColumnaTabla,
  DialogoConfirmacion,
  EncabezadoPagina,
  FilaTabla,
  InsigniaEstado,
  Modal,
  Paginacion,
  Selector,
  TablaDatos,
} from '@/components/ui'
import { huespedesService, habitacionesService, reservacionesService, serviciosService } from '@/services'
import type { EstadoReservacion } from '@/types'
import type {
  DesgloseApi,
  HuespedApi,
  HabitacionApi,
  HistorialReservacionApi,
  ReservacionApi,
  ReservacionDetalleApi,
  RespuestaPrevisualizarReservacion,
  ServicioApi,
  SolicitudCrearReservacion,
} from '@/types/dto'
import { fechaActualMexico, sumarDiasCalendario } from '@/utils/fechas'
import { formatearMoneda } from '@/utils/formatearMoneda'
import { formatearFechaHoraMexico } from '@/utils/fechas'
import { useSesion } from '@/features/auth/contexto-sesion'

const POR_PAGINA = 15
const ESTADOS: Array<{ valor: EstadoReservacion; etiqueta: string }> = [
  { valor: 'Pendiente de llegada', etiqueta: 'Pendiente de llegada' },
  { valor: 'En estancia', etiqueta: 'En estancia' },
  { valor: 'Finalizada', etiqueta: 'Finalizada' },
  { valor: 'Cancelada', etiqueta: 'Cancelada' },
]

type Formulario = {
  huespedId: string
  huespedNuevo: boolean
  nombre: string
  telefono: string
  correo: string
  fechaEntrada: string
  fechaSalida: string
  cantidadHuespedes: string
  habitacionId: string
  servicios: number[]
}
const VACIO: Formulario = {
  huespedId: '', huespedNuevo: false, nombre: '', telefono: '', correo: '',
  fechaEntrada: fechaActualMexico(), fechaSalida: sumarDiasCalendario(fechaActualMexico(), 2),
  cantidadHuespedes: '1', habitacionId: '', servicios: [],
}

/** Alta, consulta y cancelación de reservaciones. Los importes los calcula el backend. */
export function PaginaReservaciones() {
  const { tienePermiso } = useSesion()
  const [datos, setDatos] = useState<ReservacionApi[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState<EstadoReservacion | ''>('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [nueva, setNueva] = useState(false)
  const [formulario, setFormulario] = useState<Formulario>(VACIO)
  const [huespedes, setHuespedes] = useState<HuespedApi[]>([])
  const [habitaciones, setHabitaciones] = useState<HabitacionApi[]>([])
  const [servicios, setServicios] = useState<ServicioApi[]>([])
  const [previo, setPrevio] = useState<RespuestaPrevisualizarReservacion | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [detalle, setDetalle] = useState<ReservacionDetalleApi | null>(null)
  const [historial, setHistorial] = useState<HistorialReservacionApi[]>([])
  const [cancelar, setCancelar] = useState<ReservacionApi | null>(null)
  const [motivo, setMotivo] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const respuesta = await reservacionesService.listar({
        pagina,
        porPagina: POR_PAGINA,
        buscar: busqueda.trim() || undefined,
        estado: estado || undefined,
        ordenarPor: 'fechaEntrada',
        direccion: 'desc',
      })
      setDatos(respuesta.datos)
      setTotal(respuesta.total)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [pagina, busqueda, estado])

  useEffect(() => {
    const temporizador = window.setTimeout(() => void cargar(), 300)
    return () => window.clearTimeout(temporizador)
  }, [cargar])

  useEffect(() => {
    if (!nueva) return
    void Promise.all([
      huespedesService.listar({ pagina: 1, porPagina: 100, ordenarPor: 'nombreCompleto', direccion: 'asc' }),
      habitacionesService.listar({ pagina: 1, porPagina: 100 }),
      serviciosService.listar(),
    ]).then(([listaHuespedes, listaHabitaciones, listaServicios]) => {
      setHuespedes(listaHuespedes.datos)
      setHabitaciones(listaHabitaciones.datos)
      setServicios(listaServicios)
    }).catch(() => setAviso('No se pudieron cargar los catálogos de la reservación.'))
  }, [nueva])

  function abrirNueva() {
    setFormulario(VACIO)
    setPrevio(null)
    setAviso('')
    setNueva(true)
  }

  function construirSolicitud(): SolicitudCrearReservacion {
    const base = {
      fechaEntrada: formulario.fechaEntrada,
      fechaSalida: formulario.fechaSalida,
      cantidadHuespedes: Number(formulario.cantidadHuespedes),
      habitacionId: Number(formulario.habitacionId),
      servicios: formulario.servicios.map((servicioId) => ({ servicioId })),
    }
    if (formulario.huespedNuevo) {
      return {
        ...base,
        huespedNuevo: {
          nombreCompleto: formulario.nombre.trim(),
          telefono: formulario.telefono.trim(),
          correo: formulario.correo.trim() || null,
        },
      }
    }
    return { ...base, huespedId: Number(formulario.huespedId) }
  }

  async function previsualizar(evento: FormEvent) {
    evento.preventDefault()
    setGuardando(true)
    setAviso('')
    try {
      setPrevio(await reservacionesService.previsualizar(construirSolicitud()))
    } catch {
      setAviso('No se pudo previsualizar. Revise fechas, capacidad y disponibilidad de la habitación.')
    } finally {
      setGuardando(false)
    }
  }

  async function confirmar() {
    setGuardando(true)
    setAviso('')
    try {
      await reservacionesService.crear(construirSolicitud())
      setNueva(false)
      setPrevio(null)
      await cargar()
    } catch {
      setAviso('No se pudo confirmar la reservación. Verifique la disponibilidad e intente de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  async function abrirDetalle(reservacion: ReservacionApi) {
    setAviso('')
    try {
      const [detalleRespuesta, historialRespuesta] = await Promise.all([
        reservacionesService.obtener(reservacion.id),
        reservacionesService.obtenerHistorial(reservacion.id),
      ])
      setDetalle(detalleRespuesta)
      setHistorial(historialRespuesta)
    } catch {
      setError(true)
    }
  }

  async function confirmarCancelacion() {
    if (!cancelar || !motivo.trim()) return
    setGuardando(true)
    try {
      await reservacionesService.cancelar(cancelar.id, { motivo: motivo.trim() })
      setCancelar(null)
      setMotivo('')
      setDetalle(null)
      await cargar()
    } catch {
      setAviso('No se pudo cancelar la reservación. Revise su estado actual.')
    } finally {
      setGuardando(false)
    }
  }

  function alternarServicio(id: number) {
    setFormulario((estado) => ({
      ...estado,
      servicios: estado.servicios.includes(id)
        ? estado.servicios.filter((valor) => valor !== id)
        : [...estado.servicios, id],
    }))
  }

  function desgloseVista(desglose: DesgloseApi) {
    return (
      <div className="space-y-2 rounded-control border border-line bg-sunken p-4 text-body-sm">
        <p className="flex justify-between"><span>Noches</span><strong>{desglose.noches}</strong></p>
        <p className="flex justify-between"><span>Tarifa acordada</span><strong>{formatearMoneda(desglose.tarifaNocheAcordada)}</strong></p>
        <p className="flex justify-between"><span>Subtotal habitación</span><strong>{formatearMoneda(desglose.subtotalHabitacion)}</strong></p>
        {desglose.servicios.map((linea) => (
          <p key={`${linea.servicioId}-${linea.nombre}`} className="flex justify-between text-fg-muted">
            <span>{linea.nombre} × {linea.cantidad}</span><strong>{formatearMoneda(linea.importe)}</strong>
          </p>
        ))}
        <p className="flex justify-between border-t border-line pt-2 text-body font-semibold"><span>Total</span><strong>{formatearMoneda(desglose.total)}</strong></p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Reservaciones"
        descripcion="Una reservación por huésped y habitación. Las canceladas conservan su historial."
        acciones={tienePermiso('reservaciones.crear') ? <Boton iconoIzquierda="add" onClick={abrirNueva}>Nueva reservación</Boton> : undefined}
      />
      <div className="grid gap-4 rounded-card border border-line bg-surface p-4 shadow-e1 md:grid-cols-3">
        <BarraBusqueda etiqueta="Buscar reservaciones" valor={busqueda} onCambio={(valor) => { setBusqueda(valor); setPagina(1) }} marcador="Folio, huésped o habitación" mensajeResultados={`${total} reservaciones`} buscando={cargando} />
        <Selector etiqueta="Estado" value={estado} opciones={[{ valor: '', etiqueta: 'Todos los estados' }, ...ESTADOS]} onChange={(evento) => { setEstado(evento.target.value as EstadoReservacion | ''); setPagina(1) }} />
      </div>
      {error ? <AvisoEnLinea variante="error" titulo="No se pudieron cargar las reservaciones" onCerrar={() => setError(false)}>Intente de nuevo.</AvisoEnLinea> : null}
      {aviso ? <AvisoEnLinea variante="error" titulo="Operación no completada" onCerrar={() => setAviso('')}>{aviso}</AvisoEnLinea> : null}
      <TablaDatos
        etiqueta="Reservaciones"
        columnas={6}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        tituloVacio="Sin reservaciones en el filtro"
        descripcionVacio="Registre una reservación para comenzar."
        onReintentar={() => void cargar()}
        cabecera={
          <FilaTabla>
            <ColumnaTabla>Folio</ColumnaTabla>
            <ColumnaTabla>Huésped</ColumnaTabla>
            <ColumnaTabla>Habitación</ColumnaTabla>
            <ColumnaTabla>Estancia</ColumnaTabla>
            <ColumnaTabla>Estado</ColumnaTabla>
            <ColumnaTabla alineacion="derecha">Total</ColumnaTabla>
          </FilaTabla>
        }
      >
        {datos.map((reservacion) => (
          <FilaTabla key={reservacion.id}>
            <CeldaTabla>
              <button type="button" onClick={() => void abrirDetalle(reservacion)} className="ha-focus-ring rounded-xs font-semibold text-fg-strong underline decoration-line hover:decoration-ink-950">
                {reservacion.folio ?? `#${reservacion.id}`}
              </button>
            </CeldaTabla>
            <CeldaTabla>{reservacion.huesped?.nombreCompleto ?? `Huésped #${reservacion.huespedId}`}</CeldaTabla>
            <CeldaTabla>{reservacion.habitacion ? `Hab. ${reservacion.habitacion.numero}` : `Habitación #${reservacion.habitacionId}`}</CeldaTabla>
            <CeldaTabla className="whitespace-nowrap text-caption">{reservacion.fechaEntrada} → {reservacion.fechaSalida}</CeldaTabla>
            <CeldaTabla><InsigniaEstado estado={reservacion.estado} /></CeldaTabla>
            <CeldaTabla numerica>{formatearMoneda(reservacion.totalAcordado ?? '0.00')}</CeldaTabla>
          </FilaTabla>
        ))}
      </TablaDatos>
      <Paginacion pagina={pagina} porPagina={POR_PAGINA} total={total} onCambioPagina={setPagina} nombreRegistros="reservaciones" />

      <Modal
        abierto={nueva}
        onCerrar={() => setNueva(false)}
        titulo="Nueva reservación"
        descripcion="El desglose se calcula en el backend; primero se previsualiza y luego se confirma."
        tamano="lg"
        pie={
          previo
            ? <><Boton variante="secundaria" onClick={() => setPrevio(null)}>Volver</Boton><Boton onClick={() => void confirmar()} cargando={guardando}>Confirmar reservación</Boton></>
            : <><Boton variante="secundaria" onClick={() => setNueva(false)}>Cancelar</Boton><Boton tipo="submit" form="forma-reservacion" cargando={guardando}>Previsualizar</Boton></>
        }
      >
        {previo ? (
          <div className="space-y-4">
            <AvisoEnLinea variante={previo.disponible ? 'exito' : 'error'} titulo={previo.disponible ? 'Disponible' : 'No disponible'}>
              {previo.disponible ? 'La habitación está disponible para las fechas solicitadas.' : previo.motivos.join(' ')}
            </AvisoEnLinea>
            {desgloseVista(previo.desglose)}
          </div>
        ) : (
          <form id="forma-reservacion" onSubmit={(evento) => void previsualizar(evento)} className="space-y-4">
            <CasillaVerificacion etiqueta="Registrar un huésped nuevo" checked={formulario.huespedNuevo} onChange={(evento) => setFormulario({ ...formulario, huespedNuevo: evento.target.checked })} />
            {formulario.huespedNuevo ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <CampoTexto etiqueta="Nombre completo" obligatorio value={formulario.nombre} onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })} />
                <CampoTexto etiqueta="Teléfono" obligatorio value={formulario.telefono} onChange={(evento) => setFormulario({ ...formulario, telefono: evento.target.value })} />
                <CampoTexto etiqueta="Correo" type="email" value={formulario.correo} onChange={(evento) => setFormulario({ ...formulario, correo: evento.target.value })} />
              </div>
            ) : (
              <Selector etiqueta="Huésped" obligatorio value={formulario.huespedId} placeholder="Seleccione un huésped" opciones={huespedes.map((huesped) => ({ valor: String(huesped.id), etiqueta: huesped.nombreCompleto }))} onChange={(evento) => setFormulario({ ...formulario, huespedId: evento.target.value })} />
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <CampoTexto etiqueta="Fecha de entrada" type="date" obligatorio value={formulario.fechaEntrada} onChange={(evento) => setFormulario({ ...formulario, fechaEntrada: evento.target.value })} />
              <CampoTexto etiqueta="Fecha de salida" type="date" obligatorio value={formulario.fechaSalida} onChange={(evento) => setFormulario({ ...formulario, fechaSalida: evento.target.value })} />
              <Selector etiqueta="Habitación" obligatorio value={formulario.habitacionId} placeholder="Seleccione una habitación" opciones={habitaciones.map((habitacion) => ({ valor: String(habitacion.id), etiqueta: `Hab. ${habitacion.numero} · ${habitacion.tipoNombre}` }))} onChange={(evento) => setFormulario({ ...formulario, habitacionId: evento.target.value })} />
              <CampoTexto etiqueta="Cantidad de huéspedes" type="number" min={1} obligatorio value={formulario.cantidadHuespedes} onChange={(evento) => setFormulario({ ...formulario, cantidadHuespedes: evento.target.value })} />
            </div>
            <div>
              <p className="mb-2 text-body-sm font-medium text-fg-strong">Servicios adicionales</p>
              <div className="flex flex-wrap gap-4">
                {servicios.filter((servicio) => servicio.activo).map((servicio) => (
                  <CasillaVerificacion key={servicio.id} etiqueta={`${servicio.nombre} (${servicio.modalidad})`} checked={formulario.servicios.includes(servicio.id)} onChange={() => alternarServicio(servicio.id)} />
                ))}
              </div>
            </div>
            {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
          </form>
        )}
      </Modal>

      <Modal
        abierto={detalle !== null}
        onCerrar={() => setDetalle(null)}
        titulo={`Reservación ${detalle?.folio ?? ''}`}
        descripcion={detalle ? `${detalle.fechaEntrada} → ${detalle.fechaSalida} · ${detalle.huesped?.nombreCompleto ?? ''}` : undefined}
        tamano="lg"
        pie={
          detalle && detalle.estado !== 'Cancelada' && detalle.estado !== 'Finalizada' && tienePermiso('reservaciones.cancelar')
            ? <Boton variante="peligro-suave" iconoIzquierda="cancel" onClick={() => { setCancelar(detalle); setDetalle(null); setMotivo('') }}>Cancelar reservación</Boton>
            : undefined
        }
      >
        {detalle ? (
          <div className="space-y-5">
            <InsigniaEstado estado={detalle.estado} />
            {desgloseVista(detalle.desglose)}
            <div>
              <h3 className="mb-2 text-body font-semibold text-fg-strong">Historial de cambios</h3>
              {historial.length === 0 ? (
                <p className="text-body-sm text-fg-muted">Sin cambios registrados.</p>
              ) : (
                <ul className="space-y-2">
                  {historial.map((evento) => (
                    <li key={evento.id} className="rounded-control border border-line p-3 text-body-sm">
                      <p className="font-medium text-fg-strong">{evento.descripcion}</p>
                      <p className="text-caption text-fg-muted">{formatearFechaHoraMexico(evento.fechaHora)} · {evento.usuario?.nombre ?? `Usuario #${evento.usuarioId}`}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      <DialogoConfirmacion
        abierto={cancelar !== null}
        onCerrar={() => setCancelar(null)}
        onConfirmar={() => void confirmarCancelacion()}
        titulo="Cancelar reservación"
        descripcion="La reservación conservará su historial y no podrá reactivarse desde este flujo."
        registroAfectado={cancelar ? `${cancelar.folio ?? cancelar.id}` : undefined}
        variante="destructiva"
        textoConfirmar="Cancelar reservación"
        confirmarDeshabilitado={!motivo.trim()}
        cargando={guardando}
      >
        <div className="mt-4">
          <CampoTexto etiqueta="Motivo de la cancelación" obligatorio value={motivo} onChange={(evento) => setMotivo(evento.target.value)} />
        </div>
      </DialogoConfirmacion>
    </div>
  )
}
