import type { ReactNode } from 'react'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface ContadorCampo {
  actual: number
  maximo: number
  excedido?: boolean
}

/**
 * Identificadores que un control debe referenciar en `aria-describedby`.
 * Se centraliza aquí para que todos los campos se anuncien igual.
 */
export function idsDescritos(
  id: string,
  campos: { ayuda?: boolean; error?: boolean; contador?: boolean },
): string | undefined {
  const ids: string[] = []
  if (campos.ayuda) ids.push(`${id}-ayuda`)
  if (campos.error) ids.push(`${id}-error`)
  if (campos.contador) ids.push(`${id}-contador`)
  return ids.length > 0 ? ids.join(' ') : undefined
}

export interface PropiedadesCampoFormulario {
  /** Identificador del control; la etiqueta se asocia con `htmlFor`. */
  id: string
  etiqueta: string
  obligatorio?: boolean
  ayuda?: string
  error?: string
  contador?: ContadorCampo
  /** Oculta visualmente la etiqueta sin perderla para lectores de pantalla. */
  etiquetaOculta?: boolean
  className?: string
  children: ReactNode
}

/**
 * Envoltorio de campo (§8): etiqueta, control, ayuda, error y contador.
 * Ningún campo del sistema se implementa sin pasar por esta estructura.
 */
export function CampoFormulario({
  id,
  etiqueta,
  obligatorio = false,
  ayuda,
  error,
  contador,
  etiquetaOculta = false,
  className,
  children,
}: PropiedadesCampoFormulario) {
  const hayMensajes = Boolean(ayuda || error || contador)

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className={etiquetaOculta ? 'sr-only' : 'text-label text-fg-strong'}
      >
        {etiqueta}
        {obligatorio ? (
          <span aria-hidden="true" className="ml-0.5 text-error">
            *
          </span>
        ) : null}
      </label>

      {children}

      {hayMensajes ? (
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            {ayuda ? (
              <p id={`${id}-ayuda`} className="text-caption text-fg-muted">
                {ayuda}
              </p>
            ) : null}
            {error ? (
              <p id={`${id}-error`} role="alert" className="flex items-start gap-1 text-caption text-error">
                <Icono nombre="error" tamano="sm" className="mt-px" />
                <span>{error}</span>
              </p>
            ) : null}
          </div>
          {contador ? (
            <span
              id={`${id}-contador`}
              aria-live="polite"
              className={cn(
                'shrink-0 text-caption ha-numeric',
                contador.excedido
                  ? 'text-error'
                  : contador.actual >= contador.maximo
                    ? 'text-warning'
                    : 'text-fg-muted',
              )}
            >
              {contador.actual}/{contador.maximo}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
