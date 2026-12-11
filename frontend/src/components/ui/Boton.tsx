import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, MouseEvent } from 'react'
import { Cargador } from './Cargador'
import { Icono } from './Icono'
import type { TamanoIcono } from './Icono'
import { cn } from '@/utils/cn'

export type VarianteBoton = 'primaria' | 'secundaria' | 'terciaria' | 'peligro' | 'peligro-suave'
export type TamanoBoton = 'sm' | 'md' | 'lg'

const VARIANTES: Record<VarianteBoton, string> = {
  primaria:
    'bg-ink-950 text-fg-inverse hover:bg-ink-800 active:translate-y-px disabled:bg-sunken disabled:text-fg-subtle',
  secundaria:
    'border border-control bg-surface text-fg-strong hover:bg-sunken active:translate-y-px disabled:border-line disabled:bg-surface disabled:text-fg-subtle',
  terciaria:
    'bg-transparent text-fg-strong hover:bg-sunken active:bg-sunken disabled:bg-transparent disabled:text-fg-subtle',
  peligro:
    'bg-error text-fg-inverse hover:bg-error-strong active:translate-y-px disabled:bg-sunken disabled:text-fg-subtle',
  'peligro-suave':
    'border border-error/30 bg-error-soft text-error hover:border-error/60 active:translate-y-px disabled:border-line disabled:bg-sunken disabled:text-fg-subtle',
}

const TAMANOS: Record<TamanoBoton, string> = {
  sm: 'h-8 px-3 text-body-sm',
  md: 'h-10 px-4 text-body-sm max-md:min-h-11',
  lg: 'h-12 px-6 text-body-lg',
}

const TAMANOS_ICONO: Record<TamanoBoton, TamanoIcono> = {
  sm: 'sm',
  md: 'xs',
  lg: 'md',
}

export interface PropiedadesBoton extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'disabled'> {
  variante?: VarianteBoton
  tamano?: TamanoBoton
  /** Nombre del icono de Material Symbols a la izquierda del texto. */
  iconoIzquierda?: string
  /** Icono a la derecha. Reservado para acciones que despliegan opciones. */
  iconoDerecha?: string
  cargando?: boolean
  deshabilitado?: boolean
  anchoCompleto?: boolean
  tipo?: 'button' | 'submit' | 'reset'
}

/**
 * Botón de acción (§1). Nunca navega; para navegar se usa un enlace.
 *
 * - Conserva el foco y anuncia `aria-busy` durante la carga.
 * - No dispara la acción mientras `cargando` es verdadero.
 */
export const Boton = forwardRef<HTMLButtonElement, PropiedadesBoton>(function Boton(
  {
    variante = 'primaria',
    tamano = 'md',
    iconoIzquierda,
    iconoDerecha,
    cargando = false,
    deshabilitado = false,
    anchoCompleto = false,
    tipo = 'button',
    className,
    children,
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
      aria-busy={cargando || undefined}
      onClick={manejarClick}
      className={cn(
        'ha-focus-ring inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-control font-semibold transition-colors duration-fast ease-standard disabled:cursor-not-allowed',
        VARIANTES[variante],
        TAMANOS[tamano],
        anchoCompleto && 'w-full',
        className,
      )}
    >
      {cargando ? (
        <Cargador tamano="sm" ariaOculto tono="heredado" />
      ) : iconoIzquierda ? (
        <Icono nombre={iconoIzquierda} tamano={TAMANOS_ICONO[tamano]} />
      ) : null}
      {children}
      {iconoDerecha ? <Icono nombre={iconoDerecha} tamano={TAMANOS_ICONO[tamano]} /> : null}
    </button>
  )
})
