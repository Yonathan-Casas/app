import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, MouseEvent } from 'react'
import { Cargador } from './Cargador'
import { Icono } from './Icono'
import type { TamanoIcono } from './Icono'
import { cn } from '@/utils/cn'

export type VarianteBotonIcono = 'fantasma' | 'solido' | 'peligro'
export type TamanoBotonIcono = 'sm' | 'md' | 'lg'

const VARIANTES: Record<VarianteBotonIcono, string> = {
  fantasma:
    'bg-transparent text-fg-strong hover:bg-sunken disabled:bg-transparent disabled:text-fg-subtle',
  solido: 'bg-ink-950 text-fg-inverse hover:bg-ink-800 disabled:bg-sunken disabled:text-fg-subtle',
  peligro:
    'bg-transparent text-error hover:bg-error-soft disabled:bg-transparent disabled:text-fg-subtle',
}

const TAMANOS: Record<TamanoBotonIcono, string> = {
  sm: 'h-8 w-8 max-md:min-h-11 max-md:min-w-11',
  md: 'h-10 w-10 max-md:min-h-11 max-md:min-w-11',
  lg: 'h-11 w-11',
}

const TAMANOS_ICONO: Record<TamanoBotonIcono, TamanoIcono> = {
  sm: 'xs',
  md: 'md',
  lg: 'lg',
}

export interface PropiedadesBotonIcono
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'disabled' | 'children'> {
  /** Nombre accesible obligatorio (§2). */
  etiqueta: string
  /** Nombre del icono de Material Symbols. */
  icono: string
  variante?: VarianteBotonIcono
  tamano?: TamanoBotonIcono
  cargando?: boolean
  deshabilitado?: boolean
  tipo?: 'button' | 'submit' | 'reset'
}

/**
 * Botón de solo icono (§2). El nombre accesible es obligatorio: un icono nunca
 * es la única etiqueta de una acción.
 */
export const BotonIcono = forwardRef<HTMLButtonElement, PropiedadesBotonIcono>(function BotonIcono(
  {
    etiqueta,
    icono,
    variante = 'fantasma',
    tamano = 'md',
    cargando = false,
    deshabilitado = false,
    tipo = 'button',
    className,
    onClick,
    ...resto
  },
  ref,
) {
  const manejarClick = (evento: MouseEvent<HTMLButtonElement>) => {
    if (cargando) {
      evento.preventDefault()
      evento.stopPropagation()
      return
    }
    onClick?.(evento)
  }

  return (
    <button
      {...resto}
      ref={ref}
      type={tipo}
      disabled={deshabilitado}
      aria-label={etiqueta}
      aria-busy={cargando || undefined}
      onClick={manejarClick}
      className={cn(
        'ha-focus-ring inline-flex shrink-0 select-none items-center justify-center rounded-control transition-colors duration-fast ease-standard disabled:cursor-not-allowed',
        VARIANTES[variante],
        TAMANOS[tamano],
        className,
      )}
    >
      {cargando ? (
        <Cargador tamano="xs" ariaOculto tono="heredado" />
      ) : (
        <Icono nombre={icono} tamano={TAMANOS_ICONO[tamano]} />
      )}
    </button>
  )
})
