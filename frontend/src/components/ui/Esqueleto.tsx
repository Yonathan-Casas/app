import { cn } from '@/utils/cn'

export type FormaEsqueleto = 'linea' | 'bloque' | 'circulo'

const FORMAS: Record<FormaEsqueleto, string> = {
  linea: 'h-3 rounded-sm',
  bloque: 'rounded-card',
  circulo: 'aspect-square rounded-pill',
}

export interface PropiedadesEsqueleto {
  forma?: FormaEsqueleto
  /** Ancho y alto concretos del contenido final; se pasan por clase. */
  className?: string
  /** Si se indica, el esqueleto se anuncia como carga. */
  etiqueta?: string
}

/**
 * Esqueleto de carga (§25.2). Ocupa el lugar del contenido final para evitar
 * saltos de maquetación y deja de pulsar con movimiento reducido.
 */
export function Esqueleto({ forma = 'linea', className, etiqueta }: PropiedadesEsqueleto) {
  return (
    <span
      aria-hidden={etiqueta ? undefined : true}
      role={etiqueta ? 'status' : undefined}
      aria-label={etiqueta}
      className={cn(
        'block animate-pulso-suave bg-sunken motion-reduce:animate-none',
        FORMAS[forma],
        className,
      )}
    />
  )
}
