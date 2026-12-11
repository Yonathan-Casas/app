import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface Pestana {
  id: string
  etiqueta: string
  /** Contador opcional a la derecha del texto, p. ej. «Pagos (3)». */
  contador?: number
  /** Nombre del icono de Material Symbols; decorativo junto al texto. */
  icono?: string
  deshabilitada?: boolean
}

export interface PropiedadesPestanas {
  pestanas: readonly Pestana[]
  /** Identificador de la pestaña activa. */
  activa: string
  onCambio: (id: string) => void
  /** Nombre accesible del conjunto de pestañas. */
  etiqueta?: string
  /**
   * Prefijo para asociar pestañas y paneles. Si se indica, cada pestaña recibe
   * `id="{prefijo}-tab-{id}"` y `aria-controls="{prefijo}-panel-{id}"`. El panel
   * debe renderizarse con `role="tabpanel"`, ese `id` y
   * `aria-labelledby="{prefijo}-tab-{id}"`.
   */
  prefijoId?: string
  className?: string
}

const ESTILO_PESTANA =
  'ha-focus-ring relative inline-flex h-11 shrink-0 items-center gap-2 rounded-t-control px-3 text-body-sm font-semibold transition-colors duration-fast ease-standard'

const ESTADO_ACTIVA = 'text-fg-strong'
const ESTADO_INACTIVA = 'text-fg-muted hover:bg-sunken hover:text-fg-strong'
const ESTADO_DESHABILITADA = 'cursor-not-allowed text-fg-subtle hover:bg-transparent'

/**
 * Pestañas para vistas hermanas de un mismo contexto (§15).
 *
 * - Patrón `tablist`/`tab` con activación automática: flechas izquierda/derecha,
 *   Home y End mueven el foco y cambian la pestaña.
 * - Solo la pestaña activa entra en el orden de tabulación (roving tabindex).
 * - La fila se desplaza horizontalmente en pantallas estrechas sin perder la
 *   pestaña activa.
 */
export function Pestanas({
  pestanas,
  activa,
  onCambio,
  etiqueta = 'Secciones',
  prefijoId,
  className,
}: PropiedadesPestanas) {
  const idGenerado = useId()
  const prefijo = prefijoId ?? idGenerado
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const indiceActivo = pestanas.findIndex((pestana) => pestana.id === activa)
  const indiceAnterior = useRef(indiceActivo)

  // Garantiza que la pestaña activa quede visible al cambiarla desde código,
  // sin desplazar la página en el montaje inicial.
  useEffect(() => {
    if (indiceAnterior.current === indiceActivo) return
    indiceAnterior.current = indiceActivo
    if (indiceActivo < 0) return
    refs.current[indiceActivo]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [indiceActivo])

  const irA = (destino: number) => {
    const pestana = pestanas[destino]
    if (!pestana || pestana.deshabilitada) return
    onCambio(pestana.id)
    refs.current[destino]?.focus()
  }

  const manejarTeclado = (evento: KeyboardEvent<HTMLDivElement>) => {
    const total = pestanas.length
    if (total === 0) return

    if (evento.key === 'Home' || evento.key === 'End') {
      evento.preventDefault()
      const orden = pestanas.map((_pestana, indice) => indice)
      const recorrido = evento.key === 'Home' ? orden : orden.reverse()
      const destino = recorrido.find((indice) => !pestanas[indice].deshabilitada)
      if (destino !== undefined) irA(destino)
      return
    }

    const paso = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0
    if (paso === 0) return

    evento.preventDefault()
    let cursor = indiceActivo < 0 ? (paso > 0 ? -1 : 0) : indiceActivo
    for (let intentos = 0; intentos < total; intentos += 1) {
      cursor = (cursor + paso + total) % total
      if (!pestanas[cursor].deshabilitada) {
        irA(cursor)
        return
      }
    }
  }

  return (
    <div
      role="tablist"
      aria-label={etiqueta}
      onKeyDown={manejarTeclado}
      className={cn(
        'ha-scroll-x-oculto flex gap-1 overflow-x-auto border-b border-line',
        className,
      )}
    >
      {pestanas.map((pestana, indice) => {
        const esActiva = pestana.id === activa
        const deshabilitada = pestana.deshabilitada === true

        return (
          <button
            key={pestana.id}
            ref={(nodo) => {
              refs.current[indice] = nodo
            }}
            type="button"
            role="tab"
            id={`${prefijo}-tab-${pestana.id}`}
            aria-selected={esActiva}
            aria-controls={prefijoId ? `${prefijo}-panel-${pestana.id}` : undefined}
            aria-label={
              pestana.contador !== undefined ? `${pestana.etiqueta}, ${pestana.contador}` : undefined
            }
            aria-disabled={deshabilitada || undefined}
            disabled={deshabilitada}
            tabIndex={esActiva ? 0 : -1}
            onClick={() => {
              if (!deshabilitada) onCambio(pestana.id)
            }}
            className={cn(
              ESTILO_PESTANA,
              deshabilitada ? ESTADO_DESHABILITADA : esActiva ? ESTADO_ACTIVA : ESTADO_INACTIVA,
            )}
          >
            {pestana.icono ? <Icono nombre={pestana.icono} tamano="xs" /> : null}
            <span className="whitespace-nowrap">{pestana.etiqueta}</span>

            {pestana.contador !== undefined ? (
              <span
                aria-hidden="true"
                className={cn(
                  'ha-numeric rounded-pill px-1.5 py-0.5 text-badge-sm',
                  esActiva ? 'bg-ink-950 text-fg-inverse' : 'bg-sunken text-fg-muted',
                )}
              >
                {pestana.contador}
              </span>
            ) : null}

            {esActiva ? (
              <span aria-hidden="true" className="absolute inset-x-1 -bottom-px h-0.5 bg-gold-500" />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
