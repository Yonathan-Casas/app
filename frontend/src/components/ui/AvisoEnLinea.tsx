import type { ReactNode } from 'react'
import { BotonIcono } from './BotonIcono'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export type VarianteAviso = 'informacion' | 'exito' | 'advertencia' | 'error'

const ESTILOS: Record<VarianteAviso, { contenedor: string; icono: string; color: string }> = {
  informacion: {
    contenedor: 'border-info/30 bg-info-soft',
    icono: 'info',
    color: 'text-info',
  },
  exito: {
    contenedor: 'border-success/30 bg-success-soft',
    icono: 'check_circle',
    color: 'text-success',
  },
  advertencia: {
    contenedor: 'border-warning/30 bg-warning-soft',
    icono: 'warning',
    color: 'text-warning',
  },
  error: {
    contenedor: 'border-error/30 bg-error-soft',
    icono: 'error',
    color: 'text-error',
  },
}

export interface PropiedadesAvisoEnLinea {
  variante?: VarianteAviso
  titulo?: string
  children: ReactNode
  /** Acción persistente: reintentar, recargar, cambiar periodo… */
  accion?: ReactNode
  onCerrar?: () => void
  className?: string
}

/**
 * Aviso en línea (§19): estado persistente dentro del contenido, sobre el
 * bloque afectado. No flota y no se autodestruye.
 */
export function AvisoEnLinea({
  variante = 'informacion',
  titulo,
  children,
  accion,
  onCerrar,
  className,
}: PropiedadesAvisoEnLinea) {
  const estilo = ESTILOS[variante]

  return (
    <div
      role={variante === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-card border p-4', estilo.contenedor, className)}
    >
      <Icono nombre={estilo.icono} tamano="md" className={cn('mt-0.5', estilo.color)} />

      <div className="min-w-0 flex-1">
        {titulo ? <p className="text-body-sm font-semibold text-fg-strong">{titulo}</p> : null}
        <div className={cn('text-body-sm text-fg-strong', titulo && 'mt-0.5')}>{children}</div>
        {accion ? <div className="mt-2 flex flex-wrap items-center gap-2">{accion}</div> : null}
      </div>

      {onCerrar ? (
        <BotonIcono
          etiqueta="Cerrar aviso"
          icono="close"
          variante="fantasma"
          tamano="sm"
          onClick={onCerrar}
          className="-mt-1 -mr-1"
        />
      ) : null}
    </div>
  )
}
