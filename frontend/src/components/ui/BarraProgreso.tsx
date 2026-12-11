import { cn } from '@/utils/cn'

export type TonoBarraProgreso = 'acento' | 'exito' | 'error'

const TONOS: Record<TonoBarraProgreso, string> = {
  acento: 'bg-gold-600',
  exito: 'bg-success',
  error: 'bg-error',
}

export interface PropiedadesBarraProgreso {
  /** Valor entre 0 y 100. Si se omite, la barra es indeterminada. */
  valor?: number
  /** Etiqueta accesible de lo que se está midiendo. */
  etiqueta: string
  /** Altura: `sm` (4 px) o `md` (8 px). */
  tamano?: 'sm' | 'md'
  tono?: TonoBarraProgreso
  className?: string
}

/**
 * Barra de progreso determinada o indeterminada (§23).
 * La indeterminada anima un segmento; con movimiento reducido permanece fija.
 */
export function BarraProgreso({
  valor,
  etiqueta,
  tamano = 'sm',
  tono = 'acento',
  className,
}: PropiedadesBarraProgreso) {
  const determinado = typeof valor === 'number' && Number.isFinite(valor)
  const porcentaje = determinado ? Math.min(100, Math.max(0, Math.round(valor))) : 0

  return (
    <div
      role="progressbar"
      aria-label={etiqueta}
      aria-valuemin={determinado ? 0 : undefined}
      aria-valuemax={determinado ? 100 : undefined}
      aria-valuenow={determinado ? porcentaje : undefined}
      aria-valuetext={determinado ? undefined : 'Procesando'}
      className={cn(
        'relative w-full overflow-hidden rounded-pill bg-sunken',
        tamano === 'sm' ? 'h-1' : 'h-2',
        className,
      )}
    >
      {determinado ? (
        <span
          className={cn('block h-full rounded-pill transition-[width] duration-slow ease-standard', TONOS[tono])}
          style={{ width: `${porcentaje}%` }}
        />
      ) : (
        <span
          className={cn(
            'absolute inset-y-0 left-0 w-1/3 animate__animated animate__slideInLeft rounded-pill motion-reduce:animate-none',
            TONOS[tono],
          )}
          style={{ animationIterationCount: 'infinite' }}
        />
      )}
    </div>
  )
}
