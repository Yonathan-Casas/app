import { ESTILOS_ESTADO } from './estadosOficiales'
import type { EstadoOficial } from './estadosOficiales'
import { Esqueleto } from './Esqueleto'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface PropiedadesTarjetaIndicador {
  etiqueta: string
  /** Valor ya formateado por la capa de datos. */
  valor?: string | number | null
  contexto?: string
  /** Nombre del icono decorativo de Material Symbols. */
  icono?: string
  estado?: EstadoOficial
  /** Fondo negro con cifra blanca. Máximo una por pantalla. */
  destacada?: boolean
  cargando?: boolean
  className?: string
}

/**
 * Tarjeta de indicador del Dashboard (§12).
 *
 * Recibe la cifra ya resuelta; no calcula importes ni proporciones. La cifra
 * y la etiqueta se anuncian juntas como un solo grupo accesible.
 */
export function TarjetaIndicador({
  etiqueta,
  valor,
  contexto,
  icono,
  estado,
  destacada = false,
  cargando = false,
  className,
}: PropiedadesTarjetaIndicador) {
  const tieneValor = valor !== undefined && valor !== null && String(valor).length > 0
  const textoValor = tieneValor ? String(valor) : '—'
  const textoAccesible = cargando
    ? `${etiqueta}: cargando`
    : tieneValor
      ? `${etiqueta}: ${textoValor}${contexto ? `, ${contexto}` : ''}`
      : `${etiqueta}: sin dato`

  const punto = estado ? ESTILOS_ESTADO[estado].punto : undefined

  return (
    <div
      role="group"
      aria-label={textoAccesible}
      aria-busy={cargando || undefined}
      className={cn(
        'flex flex-col gap-2 rounded-card border p-4 lg:p-5',
        destacada ? 'border-ink-950 bg-ink-950 text-fg-inverse' : 'border-line bg-surface shadow-e1',
        className,
      )}
    >
      {cargando ? (
        <>
          <Esqueleto forma="linea" className="h-3 w-24" />
          <Esqueleto forma="linea" className="mt-1 h-8 w-16" />
          <Esqueleto forma="linea" className="h-2.5 w-28" />
        </>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              {punto ? <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-pill', punto)} /> : null}
              <span
                className={cn(
                  'min-w-0 text-body-sm font-semibold',
                  destacada ? 'text-fg-inverse-muted' : 'text-fg-muted',
                )}
              >
                {etiqueta}
              </span>
            </div>

            {icono ? (
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-pill max-[359px]:hidden',
                  destacada ? 'bg-inverse-raised text-gold-500' : 'bg-gold-100 text-fg-accent',
                )}
              >
                <Icono nombre={icono} tamano="md" />
              </span>
            ) : null}
          </div>

          <p className={cn('text-metric ha-numeric', destacada ? 'text-fg-inverse' : 'text-fg-strong')}>
            {textoValor}
          </p>

          {contexto ? (
            <p className={cn('text-caption', destacada ? 'text-fg-inverse-muted' : 'text-fg-muted')}>
              {contexto}
            </p>
          ) : null}
        </>
      )}
    </div>
  )
}
