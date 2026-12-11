import { useCallback, useEffect, useState } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  EncabezadoPagina,
  Insignia,
  ListaRegistros,
  Selector,
  TarjetaIndicador,
} from '@/components/ui'
import { calendarioService } from '@/services'
import type { CalendarioItemApi, VistaCalendario } from '@/types/dto'
import { fechaActualMexico, sumarDiasCalendario } from '@/utils/fechas'

/** Calendario de ocupación por habitación y rango de fechas. */
export function PaginaCalendario() {
  const [desde, setDesde] = useState(fechaActualMexico())
  const [hasta, setHasta] = useState(sumarDiasCalendario(fechaActualMexico(), 30))
  const [vista, setVista] = useState<VistaCalendario>('mes')
  const [datos, setDatos] = useState<CalendarioItemApi[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  const cargar = useCallback(async () => {
    if (desde > hasta) { setError(true); setCargando(false); return }
    setCargando(true)
    setError(false)
    try {
      setDatos(await calendarioService.obtener({ desde, hasta, vista }))
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [desde, hasta, vista])

  useEffect(() => { void cargar() }, [cargar])

  const ocupados = datos.filter((item) => item.estado !== null && item.estado !== undefined).length
  const libres = datos.length - ocupados

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Calendario de reservaciones"
        descripcion="Disponibilidad y estado de cada habitación en el periodo seleccionado."
        acciones={<Boton variante="secundaria" iconoIzquierda="refresh" onClick={() => void cargar()}>Actualizar</Boton>}
      />
      <div className="grid gap-4 rounded-card border border-line bg-surface p-4 shadow-e1 md:grid-cols-4">
        <CampoTexto etiqueta="Desde" type="date" value={desde} onChange={(evento) => setDesde(evento.target.value)} />
        <CampoTexto etiqueta="Hasta" type="date" value={hasta} onChange={(evento) => setHasta(evento.target.value)} />
        <Selector
          etiqueta="Vista"
          value={vista}
          opciones={[{ valor: 'dia', etiqueta: 'Día' }, { valor: 'semana', etiqueta: 'Semana' }, { valor: 'mes', etiqueta: 'Mes' }]}
          onChange={(evento) => setVista(evento.target.value as VistaCalendario)}
        />
        <div className="flex items-end"><Boton onClick={() => void cargar()} iconoIzquierda="search">Consultar</Boton></div>
      </div>
      {error ? <AvisoEnLinea variante="error" titulo="No se pudo cargar el calendario" onCerrar={() => setError(false)}>Verifique que la fecha «hasta» sea posterior a «desde».</AvisoEnLinea> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <TarjetaIndicador etiqueta="Habitaciones en periodo" valor={datos.length} />
        <TarjetaIndicador etiqueta="Con reservación" valor={ocupados} />
        <TarjetaIndicador etiqueta="Disponibles" valor={libres} />
      </div>
      <ListaRegistros
        etiqueta="Calendario"
        elementos={datos}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        claveItem={(item) => `${item.habitacionId}-${item.fechaEntrada}-${item.reservacionId ?? 'libre'}`}
        tituloVacio="Sin información en el periodo"
        descripcionVacio="Amplíe el rango de fechas para consultar la ocupación."
        onReintentar={() => void cargar()}
        renderItem={(item) => (
          <article className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-e1">
            <div>
              <p className="text-body font-semibold text-fg-strong">Habitación {item.numeroHabitacion}</p>
              <p className="text-body-sm text-fg-muted">{item.fechaEntrada} → {item.fechaSalida}</p>
            </div>
            <div className="flex items-center gap-2">
              {item.estado ? <Insignia variante="informacion">{item.estado}</Insignia> : <Insignia variante="exito">Sin reservación</Insignia>}
              {item.reservacionId ? <span className="text-caption text-fg-subtle">Reservación #{item.reservacionId}</span> : null}
            </div>
          </article>
        )}
      />
    </div>
  )
}
