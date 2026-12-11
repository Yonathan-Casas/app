import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export type EstadoPaso = 'completado' | 'actual' | 'pendiente' | 'error'

export interface PasoIndicador {
  id: string
  etiqueta: string
  /** Aclaración breve que se muestra bajo la etiqueta en la versión compacta. */
  descripcion?: string
}

export interface PropiedadesPasos {
  pasos: readonly PasoIndicador[]
  /** Índice (base 0) del paso actual. */
  actual: number
  /** Índices de pasos con error de validación. */
  conError?: readonly number[]
  /**
   * Si se indica, los pasos completados se convierten en botones que vuelven a
   * ese paso. Nunca se permite saltar a un paso posterior.
   */
  onIrAPaso?: (indice: number) => void
  /** Nombre accesible del conjunto de pasos. */
  etiqueta?: string
  className?: string
}

const CIRCULO_BASE =
  'relative z-sticky flex h-8 w-8 shrink-0 items-center justify-center rounded-pill text-label'

const CIRCULOS: Record<EstadoPaso, string> = {
  completado: 'bg-ink-950 text-fg-inverse',
  actual: 'bg-ink-950 text-fg-inverse ring-2 ring-gold-500 ring-offset-2 ring-offset-canvas',
  pendiente: 'border border-control bg-surface text-fg-muted',
  error: 'border border-error/30 bg-error-soft text-error',
}

const ETIQUETAS: Record<EstadoPaso, string> = {
  completado: 'text-fg-strong',
  actual: 'font-semibold text-fg-strong',
  pendiente: 'text-fg-muted',
  error: 'text-fg-strong',
}

const DESCRIPCION_ESTADO: Record<EstadoPaso, string> = {
  completado: 'Completado',
  actual: 'Paso actual',
  pendiente: 'Pendiente',
  error: 'Con error',
}

/**
 * Indicador de avance por pasos (§31).
 *
 * - Escritorio: `<ol>` horizontal con estado por paso, conector de 2 px y
 *   `aria-current="step"` en el actual.
 * - Móvil: resumen de una línea, barra de progreso de un segmento por paso y
 *   panel «Ver pasos» con `<details>`, para no comprimir cuatro columnas.
 * - El cambio de paso se anuncia de forma cortés.
 */
export function Pasos({
  pasos,
  actual,
  conError = [],
  onIrAPaso,
  etiqueta = 'Progreso del formulario',
  className,
}: PropiedadesPasos) {
  const total = pasos.length
  if (total === 0) return null

  const indiceActual = Math.min(Math.max(actual, 0), total - 1)
  const pasoActual = pasos[indiceActual]

  const estadoDe = (indice: number): EstadoPaso => {
    if (conError.includes(indice)) return 'error'
    if (indice === indiceActual) return 'actual'
    if (indice < indiceActual) return 'completado'
    return 'pendiente'
  }

  const circulo = (estado: EstadoPaso, indice: number) => (
    <span aria-hidden="true" className={cn(CIRCULO_BASE, CIRCULOS[estado])}>
      {estado === 'completado' ? <Icono nombre="check" tamano="sm" /> : indice + 1}
    </span>
  )

  const contenidoPaso = (paso: PasoIndicador, indice: number, estado: EstadoPaso) => (
    <>
      {circulo(estado, indice)}
      <span className={cn('text-label', ETIQUETAS[estado])}>{paso.etiqueta}</span>
    </>
  )

  return (
    <div className={className}>
      <p aria-live="polite" className="sr-only">
        Paso {indiceActual + 1} de {total}: {pasoActual.etiqueta}
      </p>

      {/* Escritorio y tableta */}
      <ol aria-label={etiqueta} className="hidden md:flex md:items-start">
        {pasos.map((paso, indice) => {
          const estado = estadoDe(indice)
          const esUltimo = indice === total - 1
          const puedeVolver = estado === 'completado' && onIrAPaso !== undefined

          return (
            <li
              key={paso.id}
              aria-current={indice === indiceActual ? 'step' : undefined}
              className="relative flex flex-1 flex-col items-center gap-2 text-center"
            >
              {!esUltimo ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-4 left-1/2 z-base h-0.5 w-full',
                    estado === 'completado' ? 'bg-ink-950' : 'bg-line',
                  )}
                />
              ) : null}

              {puedeVolver ? (
                <button
                  type="button"
                  onClick={() => onIrAPaso?.(indice)}
                  className="ha-focus-ring relative z-sticky flex w-full flex-col items-center gap-2 rounded-control"
                >
                  {contenidoPaso(paso, indice, estado)}
                </button>
              ) : (
                <div className="relative z-sticky flex w-full flex-col items-center gap-2">
                  {contenidoPaso(paso, indice, estado)}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      {/* Celular */}
      <div className="md:hidden">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <p className="text-body-sm font-semibold text-fg-strong">
            Paso <span className="ha-numeric">{indiceActual + 1}</span> de{' '}
            <span className="ha-numeric">{total}</span> · {pasoActual.etiqueta}
          </p>
          <p className="text-caption text-fg-muted">{DESCRIPCION_ESTADO[estadoDe(indiceActual)]}</p>
        </div>

        <div
          role="progressbar"
          aria-label={`Paso ${indiceActual + 1} de ${total}`}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={indiceActual + 1}
          className="mt-2 flex gap-1"
        >
          {pasos.map((paso, indice) => (
            <span
              key={paso.id}
              aria-hidden="true"
              className={cn(
                'h-1 flex-1 rounded-pill',
                indice <= indiceActual ? 'bg-ink-950' : 'bg-line',
              )}
            />
          ))}
        </div>

        <details className="mt-2">
          <summary className="ha-focus-ring inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-control px-1 text-body-sm font-semibold text-fg-muted hover:text-fg-strong">
            Ver pasos
          </summary>

          <ol aria-label={etiqueta} className="mt-2 space-y-3">
            {pasos.map((paso, indice) => {
              const estado = estadoDe(indice)
              return (
                <li
                  key={paso.id}
                  aria-current={indice === indiceActual ? 'step' : undefined}
                  className="flex items-start gap-3"
                >
                  {circulo(estado, indice)}
                  <div className="min-w-0">
                    <p className={cn('text-body-sm', ETIQUETAS[estado])}>{paso.etiqueta}</p>
                    {paso.descripcion ? (
                      <p className="text-caption text-fg-muted">{paso.descripcion}</p>
                    ) : null}
                    <p className="text-caption text-fg-muted">{DESCRIPCION_ESTADO[estado]}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </details>
      </div>
    </div>
  )
}
