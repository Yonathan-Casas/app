import type { HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

/**
 * Tamaños de la iconografía de Material Symbols (03-componentes.md §28).
 * `xs` (18 px) cubre los iconos compactos de botón de icono y de campo.
 */
export type TamanoIcono = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const TAMANOS: Record<TamanoIcono, string> = {
  xs: 'text-icon-xs',
  sm: 'text-icon-sm',
  md: 'text-icon-md',
  lg: 'text-icon-lg',
  xl: 'text-icon-xl',
}

export interface PropiedadesIcono extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Nombre del icono en Material Symbols (`search`, `close`, `check`…). */
  nombre: string
  tamano?: TamanoIcono
  /** Si se indica, el icono deja de ser decorativo y se anuncia con este texto. */
  etiqueta?: string
}

/**
 * Envoltorio de Material Symbols Outlined.
 *
 * - Decorativo por defecto (`aria-hidden`), como exige §28.
 * - El tamaño y el color se heredan de los tokens tipográficos y del texto.
 */
export function Icono({ nombre, tamano = 'md', etiqueta, className, ...resto }: PropiedadesIcono) {
  return (
    <span
      {...resto}
      className={cn('material-symbols-outlined shrink-0 select-none leading-none', TAMANOS[tamano], className)}
      aria-hidden={etiqueta ? undefined : true}
      role={etiqueta ? 'img' : undefined}
      aria-label={etiqueta}
    >
      {nombre}
    </span>
  )
}
