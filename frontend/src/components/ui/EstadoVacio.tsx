import type { ReactNode } from 'react'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface PropiedadesEstadoVacio {
  titulo: string
  descripcion?: string
  icono?: string
  /** Acción real (botón o enlace) cuando el usuario tiene permiso. */
  accion?: ReactNode
  /** Versión para tablas y tarjetas: menos aire vertical. */
  compacto?: boolean
  className?: string
}

/**
 * Estado vacío (§26): explica por qué no hay contenido y qué puede hacer el
 * usuario. No se usa para mensajes genéricos ni para culpar al usuario.
 */
export function EstadoVacio({
  titulo,
  descripcion,
  icono = 'inbox',
  accion,
  compacto = false,
  className,
}: PropiedadesEstadoVacio) {
  return (
    <div
      role="status"
      className={cn(
        'animate__animated animate__fadeIn ha-anim-toast flex flex-col items-center justify-center px-4 text-center motion-reduce:animate-none',
        compacto ? 'py-6' : 'py-12',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex items-center justify-center rounded-pill bg-gold-100 text-fg-accent',
          compacto ? 'h-10 w-10' : 'h-14 w-14',
        )}
      >
        <Icono nombre={icono} tamano={compacto ? 'md' : 'xl'} />
      </span>

      <h3 className="mt-4 text-h3 text-fg-strong">{titulo}</h3>

      {descripcion ? (
        <p className="mt-1.5 max-w-[48ch] text-body-sm text-fg-muted">{descripcion}</p>
      ) : null}

      {accion ? <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{accion}</div> : null}
    </div>
  )
}
