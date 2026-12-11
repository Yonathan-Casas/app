import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface PropiedadesTarjeta {
  titulo?: string
  descripcion?: string
  /** Acción alineada a la derecha en la cabecera (enlace o botón). */
  accionCabecera?: ReactNode
  pie?: ReactNode
  /**
   * Añade la reacción de hover. Úsalo solo cuando toda la tarjeta es
   * clicable; en ese caso envuélvela en un enlace o botón real.
   */
  interactiva?: boolean
  className?: string
  children?: ReactNode
}

/**
 * Tarjeta contenedora (§11). Cabecera, cuerpo y pie son opcionales; la
 * tarjeta no reacciona al puntero salvo que sea interactiva.
 */
export function Tarjeta({
  titulo,
  descripcion,
  accionCabecera,
  pie,
  interactiva = false,
  className,
  children,
}: PropiedadesTarjeta) {
  const hayCabecera = Boolean(titulo || descripcion || accionCabecera)

  return (
    <section
      className={cn(
        'rounded-card border border-line bg-surface shadow-e1',
        interactiva &&
          'transition-colors duration-fast ease-standard hover:border-line-strong hover:shadow-e2',
        className,
      )}
    >
      {hayCabecera ? (
        <header className="flex items-start justify-between gap-3 px-4 pt-4 pb-3 lg:px-6 lg:pt-5">
          <div className="min-w-0">
            {titulo ? <h3 className="text-h3 text-fg-strong">{titulo}</h3> : null}
            {descripcion ? <p className="mt-0.5 text-body-sm text-fg-muted">{descripcion}</p> : null}
          </div>
          {accionCabecera ? <div className="shrink-0">{accionCabecera}</div> : null}
        </header>
      ) : null}

      {children ? (
        <div className={cn(hayCabecera ? 'px-4 pb-4 lg:px-6 lg:pb-6' : 'p-4 lg:p-6')}>{children}</div>
      ) : null}

      {pie ? (
        <footer className="border-t border-line bg-surface-muted px-4 py-3 lg:px-6">{pie}</footer>
      ) : null}
    </section>
  )
}
