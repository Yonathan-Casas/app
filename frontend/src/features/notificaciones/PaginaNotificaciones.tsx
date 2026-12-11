import { useCallback, useEffect, useState } from 'react'
import { AvisoEnLinea, EncabezadoPagina, Icono, ListaRegistros } from '@/components/ui'
import { notificacionesService } from '@/services'
import type { NotificacionApi } from '@/types/dto'

/** Avisos internos derivados de datos reales (sin estado leído/no leído). */
export function PaginaNotificaciones() {
  const [datos, setDatos] = useState<NotificacionApi[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      setDatos(await notificacionesService.listar())
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Notificaciones"
        descripcion="Avisos del día derivados de reservaciones, habitaciones y tareas pendientes."
      />
      {error ? (
        <AvisoEnLinea variante="error" titulo="No se pudieron cargar los avisos" onCerrar={() => setError(false)}>
          Intente nuevamente. Si el problema persiste, verifique su sesión.
        </AvisoEnLinea>
      ) : null}
      <ListaRegistros
        etiqueta="Notificaciones"
        elementos={datos}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        claveItem={(aviso) => `${aviso.tipo}-${aviso.titulo}-${aviso.fecha}`}
        tituloVacio="Sin avisos por ahora"
        descripcionVacio="Cuando haya llegadas, salidas o tareas pendientes aparecerán aquí."
        onReintentar={() => void cargar()}
        renderItem={(aviso) => (
          <article className="flex items-start gap-3 rounded-card border border-line bg-surface p-4 shadow-e1">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Icono nombre="notifications" tamano="sm" />
            </span>
            <div className="min-w-0">
              <p className="text-caption font-medium uppercase tracking-wide text-fg-muted">{aviso.tipo}</p>
              <h2 className="text-body font-semibold text-fg-strong">{aviso.titulo}</h2>
              <p className="mt-1 text-body-sm text-fg-muted">{aviso.detalle}</p>
              <p className="mt-1 text-caption text-fg-subtle">{aviso.fecha}</p>
            </div>
          </article>
        )}
      />
    </div>
  )
}
