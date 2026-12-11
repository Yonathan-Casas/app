import { useCallback, useEffect, useState } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  CeldaTabla,
  ColumnaTabla,
  DialogoConfirmacion,
  EncabezadoPagina,
  FilaTabla,
  InsigniaEstado,
  TablaDatos,
} from '@/components/ui'
import { recepcionService } from '@/services'
import type { ItemLlegadaSalidaApi } from '@/types/dto'
import { fechaActualMexico, formatearFechaHoraMexico } from '@/utils/fechas'
import { useSesion } from '@/features/auth/contexto-sesion'

/** Llegadas, salidas y registro de check-in / check-out. */
export function PaginaRecepcion() {
  const { tienePermiso } = useSesion()
  const [pestana, setPestana] = useState<'llegadas' | 'salidas'>('llegadas')
  const [fecha, setFecha] = useState(fechaActualMexico())
  const [datos, setDatos] = useState<ItemLlegadaSalidaApi[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [accion, setAccion] = useState<{ tipo: 'checkin' | 'checkout'; item: ItemLlegadaSalidaApi } | null>(null)
  const [procesando, setProcesando] = useState(false)
  const [aviso, setAviso] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const respuesta = pestana === 'llegadas'
        ? await recepcionService.llegadas({ fecha })
        : await recepcionService.salidas({ fecha })
      setDatos(respuesta)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [pestana, fecha])

  useEffect(() => { void cargar() }, [cargar])

  async function confirmar() {
    if (!accion) return
    setProcesando(true)
    setAviso('')
    try {
      if (accion.tipo === 'checkin') await recepcionService.checkIn({ reservacionId: accion.item.reservacionId })
      else await recepcionService.checkOut({ reservacionId: accion.item.reservacionId })
      setAccion(null)
      await cargar()
    } catch {
      setAviso(`No se pudo registrar el ${accion.tipo === 'checkin' ? 'check-in' : 'check-out'}. Revise el estado de la reservación.`)
    } finally {
      setProcesando(false)
    }
  }

  const puedeCheckin = tienePermiso('recepcion.checkin')
  const puedeCheckout = tienePermiso('recepcion.checkout')

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Recepción"
        descripcion="Control de llegadas, salidas y estado operativo de las estancias."
      />
      <div className="flex flex-wrap items-end gap-4 rounded-card border border-line bg-surface p-4 shadow-e1">
        <CampoTexto etiqueta="Fecha" type="date" value={fecha} onChange={(evento) => setFecha(evento.target.value)} />
        <div className="flex gap-2 border-b border-line">
          <button type="button" onClick={() => setPestana('llegadas')} className={`ha-focus-ring -mb-px border-b-2 px-4 py-2 text-body-sm font-medium ${pestana === 'llegadas' ? 'border-ink-950 text-fg-strong' : 'border-transparent text-fg-muted'}`}>Llegadas</button>
          <button type="button" onClick={() => setPestana('salidas')} className={`ha-focus-ring -mb-px border-b-2 px-4 py-2 text-body-sm font-medium ${pestana === 'salidas' ? 'border-ink-950 text-fg-strong' : 'border-transparent text-fg-muted'}`}>Salidas</button>
        </div>
        <Boton variante="secundaria" iconoIzquierda="refresh" onClick={() => void cargar()}>Actualizar</Boton>
      </div>
      {error ? <AvisoEnLinea variante="error" titulo="No se pudo consultar la recepción" onCerrar={() => setError(false)}>Intente de nuevo.</AvisoEnLinea> : null}
      {aviso ? <AvisoEnLinea variante="error" titulo="Operación no completada" onCerrar={() => setAviso('')}>{aviso}</AvisoEnLinea> : null}
      <TablaDatos
        etiqueta={pestana === 'llegadas' ? 'Llegadas del día' : 'Salidas del día'}
        columnas={7}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        tituloVacio={pestana === 'llegadas' ? 'Sin llegadas para esta fecha' : 'Sin salidas para esta fecha'}
        descripcionVacio="Seleccione otra fecha o consulte reservaciones."
        onReintentar={() => void cargar()}
        cabecera={
          <FilaTabla>
            <ColumnaTabla>Huésped</ColumnaTabla>
            <ColumnaTabla>Habitación</ColumnaTabla>
            <ColumnaTabla>Entrada</ColumnaTabla>
            <ColumnaTabla>Salida</ColumnaTabla>
            <ColumnaTabla>Huéspedes</ColumnaTabla>
            <ColumnaTabla alineacion="derecha">Pendiente</ColumnaTabla>
            <ColumnaTabla>Acción</ColumnaTabla>
          </FilaTabla>
        }
      >
        {datos.map((item) => {
          const yaRegistrado = pestana === 'llegadas'
            ? Boolean(item.estancia?.checkInEn)
            : Boolean(item.estancia?.checkOutEn)
          const permitido = pestana === 'llegadas' ? puedeCheckin : puedeCheckout
          return (
            <FilaTabla key={item.reservacionId}>
              <CeldaTabla cabeceraFila>
                <p className="font-semibold">{item.huesped.nombreCompleto}</p>
                <p className="text-caption text-fg-muted">{item.huesped.telefono}</p>
              </CeldaTabla>
              <CeldaTabla>Hab. {item.habitacion.numero} · {item.habitacion.tipoNombre}</CeldaTabla>
              <CeldaTabla className="whitespace-nowrap">{item.fechaEntrada}</CeldaTabla>
              <CeldaTabla className="whitespace-nowrap">{item.fechaSalida}</CeldaTabla>
              <CeldaTabla numerica>{item.cantidadHuespedes}</CeldaTabla>
              <CeldaTabla numerica>{item.pendientePago ?? '—'}</CeldaTabla>
              <CeldaTabla>
                <div className="flex flex-wrap items-center gap-2">
                  <InsigniaEstado estado={item.estadoReservacion} />
                  {permitido && !yaRegistrado ? (
                    <Boton
                      tamano="sm"
                      onClick={() => setAccion({ tipo: pestana === 'llegadas' ? 'checkin' : 'checkout', item })}
                    >
                      {pestana === 'llegadas' ? 'Check-in' : 'Check-out'}
                    </Boton>
                  ) : null}
                  {yaRegistrado ? (
                    <span className="text-caption text-fg-muted">
                      {formatearFechaHoraMexico(
                        pestana === 'llegadas' ? item.estancia!.checkInEn : item.estancia!.checkOutEn!,
                      )}
                    </span>
                  ) : null}
                </div>
              </CeldaTabla>
            </FilaTabla>
          )
        })}
      </TablaDatos>
      <DialogoConfirmacion
        abierto={accion !== null}
        onCerrar={() => setAccion(null)}
        onConfirmar={() => void confirmar()}
        titulo={accion?.tipo === 'checkin' ? 'Registrar check-in' : 'Registrar check-out'}
        descripcion={
          accion
            ? `Se registrará el ${accion.tipo === 'checkin' ? 'check-in' : 'check-out'} de ${accion.item.huesped.nombreCompleto} en la habitación ${accion.item.habitacion.numero}.`
            : ''
        }
        textoConfirmar="Confirmar"
        cargando={procesando}
      />
    </div>
  )
}
