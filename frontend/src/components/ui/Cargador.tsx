import { cn } from '@/utils/cn'

/** Tamaños de cargador: 14, 16, 24 y 32 px (03-componentes.md §25). */
export type TamanoCargador = 'xs' | 'sm' | 'md' | 'lg'
export type TonoCargador = 'claro' | 'oscuro' | 'heredado'

const TAMANOS: Record<TamanoCargador, string> = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
}

const TONOS: Record<TonoCargador, string> = {
  claro: 'text-fg-muted',
  oscuro: 'text-fg-inverse-muted',
  heredado: '',
}

export interface PropiedadesCargador {
  tamano?: TamanoCargador
  tono?: TonoCargador
  /** Texto del estado. Si se omite, se anuncia «Cargando…» solo a lectores de pantalla. */
  etiqueta?: string
  /**
   * Oculta el cargador a lectores de pantalla. Úsalo solo cuando ya existe
   * un texto o un control con `aria-busy` que anuncia la carga.
   */
  ariaOculto?: boolean
  className?: string
}

/**
 * Indicador de carga circular (§25.1). Respeta `prefers-reduced-motion`:
 * deja de girar, pero permanece visible para conservar su función.
 */
export function Cargador({
  tamano = 'sm',
  tono = 'claro',
  etiqueta,
  ariaOculto = false,
  className,
}: PropiedadesCargador) {
  const anillo = (
    <span
      aria-hidden="true"
      className={cn(
        'inline-block shrink-0 animate-girar rounded-full border-2 border-current/25 border-t-current motion-reduce:animate-none',
        TAMANOS[tamano],
        ariaOculto && TONOS[tono],
        className,
      )}
    />
  )

  if (ariaOculto) {
    return anillo
  }

  return (
    <span role="status" className={cn('inline-flex items-center gap-2', TONOS[tono])}>
      {anillo}
      <span className={etiqueta ? 'text-body-sm' : 'sr-only'}>{etiqueta ?? 'Cargando…'}</span>
    </span>
  )
}
