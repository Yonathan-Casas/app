import type { HTMLAttributes, ReactNode } from 'react'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export type VarianteInsignia = 'neutra' | 'exito' | 'advertencia' | 'error' | 'informacion' | 'acento'
export type TamanoInsignia = 'sm' | 'md'

const VARIANTES: Record<VarianteInsignia, string> = {
  neutra: 'border-line bg-sunken text-fg-strong',
  exito: 'border-success/30 bg-success-soft text-success',
  advertencia: 'border-warning/30 bg-warning-soft text-warning',
  error: 'border-error/30 bg-error-soft text-error',
  informacion: 'border-info/30 bg-info-soft text-info',
  acento: 'border-gold-200 bg-gold-100 text-fg-strong',
}

const PUNTOS: Record<VarianteInsignia, string> = {
  neutra: 'bg-fg-muted',
  exito: 'bg-success',
  advertencia: 'bg-warning',
  error: 'bg-error',
  informacion: 'bg-info',
  acento: 'bg-gold-600',
}

const TAMANOS: Record<TamanoInsignia, string> = {
  sm: 'min-h-5 px-2 text-badge-sm',
  md: 'min-h-6 px-2.5 text-badge',
}

export interface PropiedadesInsignia extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  variante?: VarianteInsignia
  tamano?: TamanoInsignia
  /** Punto de 6 px a la izquierda. Es decorativo: el texto siempre existe. */
  punto?: boolean
  /** Nombre del icono decorativo opcional de Material Symbols. */
  icono?: string
  /** Nombre accesible cuando el estado no se deduce por el contexto. */
  etiquetaAccesible?: string
  children: ReactNode
}

/**
 * Insignia de categoría o clasificación (§13). No depende solo del color:
 * siempre contiene texto y, opcionalmente, punto e icono.
 */
export function Insignia({
  variante = 'neutra',
  tamano = 'md',
  punto = false,
  icono,
  etiquetaAccesible,
  className,
  children,
  ...resto
}: PropiedadesInsignia) {
  return (
    <span
      {...resto}
      aria-label={etiquetaAccesible}
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-pill border text-center leading-tight',
        VARIANTES[variante],
        TAMANOS[tamano],
        className,
      )}
    >
      {punto ? <span aria-hidden="true" className={cn('h-1.5 w-1.5 shrink-0 rounded-pill', PUNTOS[variante])} /> : null}
      {icono ? <Icono nombre={icono} tamano="sm" /> : null}
      <span>{children}</span>
    </span>
  )
}
