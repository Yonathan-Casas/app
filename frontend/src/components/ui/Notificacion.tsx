import { createContext, useCallback, useContext, useEffect, useId, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { BotonIcono } from './BotonIcono'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export type VarianteNotificacion = 'exito' | 'informacion' | 'advertencia' | 'error'

const CONFIGURACION_VARIANTE: Record<
  VarianteNotificacion,
  { icono: string; colorIcono: string; bordeIzquierdo: string; duracionMs: number | null }
> = {
  exito: {
    icono: 'check_circle',
    colorIcono: 'text-success',
    bordeIzquierdo: 'border-l-success',
    duracionMs: 4000,
  },
  informacion: {
    icono: 'info',
    colorIcono: 'text-info',
    bordeIzquierdo: 'border-l-info',
    duracionMs: 5000,
  },
  advertencia: {
    icono: 'warning',
    colorIcono: 'text-warning',
    bordeIzquierdo: 'border-l-warning',
    duracionMs: 8000,
  },
  error: {
    icono: 'error',
    colorIcono: 'text-error',
    bordeIzquierdo: 'border-l-error',
    duracionMs: null,
  },
}

export interface PropiedadesNotificacion {
  variante?: VarianteNotificacion
  titulo: string
  descripcion?: string
  accion?: ReactNode
  /** Duración personalizada en ms; para `error` siempre permanece hasta que el usuario cierre. */
  duracionMs?: number | null
  onCerrar?: () => void
  className?: string
}

/**
 * Notificación flotante individual (§18).
 *
 * - Los errores nunca se cierran solos.
 * - El temporizador se pausa al pasar el cursor o al enfocar dentro del aviso (WCAG 2.2.1).
 */
export function Notificacion({
  variante = 'informacion',
  titulo,
  descripcion,
  accion,
  duracionMs,
  onCerrar,
  className,
}: PropiedadesNotificacion) {
  const config = CONFIGURACION_VARIANTE[variante]
  const duracionEfectiva =
    variante === 'error' ? null : duracionMs !== undefined ? duracionMs : config.duracionMs

  const [pausada, setPausada] = useState(false)

  useEffect(() => {
    if (!onCerrar || duracionEfectiva === null || duracionEfectiva <= 0 || pausada) {
      return
    }
    const idTemporizador = window.setTimeout(() => {
      onCerrar()
    }, duracionEfectiva)

    return () => {
      window.clearTimeout(idTemporizador)
    }
  }, [duracionEfectiva, onCerrar, pausada])

  const esError = variante === 'error'

  return (
    <div
      role={esError ? 'alert' : 'status'}
      aria-live={esError ? 'assertive' : 'polite'}
      onMouseEnter={() => setPausada(true)}
      onMouseLeave={() => setPausada(false)}
      onFocus={() => setPausada(true)}
      onBlur={() => setPausada(false)}
      className={cn(
        'animate__animated animate__fadeInUp ha-anim-toast pointer-events-auto flex w-[calc(100vw-2rem)] items-start gap-3 rounded-card border border-line border-l-[3px] bg-surface p-3.5 shadow-e3 motion-reduce:animate-none md:w-toast',
        config.bordeIzquierdo,
        className,
      )}
    >
      <Icono nombre={config.icono} tamano="md" className={cn('mt-0.5', config.colorIcono)} />

      <div className="min-w-0 flex-1">
        <p className="text-body-sm font-semibold text-fg-strong">{titulo}</p>
        {descripcion ? <p className="mt-0.5 text-caption text-fg-muted">{descripcion}</p> : null}
        {accion ? <div className="mt-2 flex flex-wrap items-center gap-2">{accion}</div> : null}
      </div>

      {onCerrar ? (
        <BotonIcono
          etiqueta={`Cerrar notificación: ${titulo}`}
          icono="close"
          variante="fantasma"
          tamano="sm"
          onClick={onCerrar}
          className="-mt-1 -mr-1"
        />
      ) : null}
    </div>
  )
}

export interface DatosNotificacion {
  id: string
  variante?: VarianteNotificacion
  titulo: string
  descripcion?: string
  accion?: ReactNode
  duracionMs?: number | null
}

export type NuevaNotificacion = Omit<DatosNotificacion, 'id'> & { id?: string }

export interface ContextoNotificacionesValor {
  notificaciones: readonly DatosNotificacion[]
  notificar: (notificacion: NuevaNotificacion) => string
  descartar: (id: string) => void
  limpiar: () => void
}

const ContextoNotificaciones = createContext<ContextoNotificacionesValor | null>(null)

export interface PropiedadesProveedorNotificaciones {
  children: ReactNode
  /** Máximo de notificaciones visibles simultáneamente (3 por especificación §18). */
  maximoVisibles?: number
}

/**
 * Proveedor y contenedor global de notificaciones (§18).
 * Muestra hasta 3 notificaciones apiladas y mantiene las demás en cola.
 */
export function ProveedorNotificaciones({
  children,
  maximoVisibles = 3,
}: PropiedadesProveedorNotificaciones) {
  const prefijoId = useId()
  const [cola, setCola] = useState<DatosNotificacion[]>([])

  const descartar = useCallback((id: string) => {
    setCola((actual) => actual.filter((item) => item.id !== id))
  }, [])

  const limpiar = useCallback(() => {
    setCola([])
  }, [])

  const notificar = useCallback(
    (nueva: NuevaNotificacion): string => {
      const id =
        nueva.id ?? `${prefijoId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
      setCola((actual) => [...actual, { ...nueva, id }])
      return id
    },
    [prefijoId],
  )

  const valor = useMemo<ContextoNotificacionesValor>(
    () => ({
      notificaciones: cola,
      notificar,
      descartar,
      limpiar,
    }),
    [cola, descartar, limpiar, notificar],
  )

  const visibles = cola.slice(0, Math.max(1, maximoVisibles))

  return (
    <ContextoNotificaciones.Provider value={valor}>
      {children}
      {typeof document !== 'undefined' && visibles.length > 0
        ? createPortal(
            <section
              aria-label="Notificaciones del sistema"
              className="pointer-events-none fixed inset-x-4 bottom-20 z-toast flex flex-col items-center gap-2.5 md:top-20 md:right-4 md:bottom-auto md:left-auto md:items-end"
            >
              {visibles.map((item) => (
                <Notificacion
                  key={item.id}
                  variante={item.variante}
                  titulo={item.titulo}
                  descripcion={item.descripcion}
                  accion={item.accion}
                  duracionMs={item.duracionMs}
                  onCerrar={() => descartar(item.id)}
                />
              ))}
            </section>,
            document.body,
          )
        : null}
    </ContextoNotificaciones.Provider>
  )
}

/**
 * Hook para emitir o descartar notificaciones desde cualquier pantalla.
 */
export function useNotificaciones(): ContextoNotificacionesValor {
  const contexto = useContext(ContextoNotificaciones)
  if (!contexto) {
    throw new Error('useNotificaciones debe utilizarse dentro de un ProveedorNotificaciones.')
  }
  return contexto
}
