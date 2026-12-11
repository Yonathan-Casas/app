import { forwardRef, useEffect, useId, useRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { Icono } from './Icono'
import { idsDescritos } from './CampoFormulario'
import { cn } from '@/utils/cn'

export interface PropiedadesCasillaVerificacion
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'disabled'> {
  etiqueta?: string
  descripcion?: string
  error?: string
  indeterminada?: boolean
  deshabilitado?: boolean
}

/**
 * Casilla de verificación nativa estilizada (§7).
 *
 * El `indeterminate` se fija sobre el elemento real porque no existe como
 * atributo HTML; el estado se anuncia a través del propio control.
 */
export const CasillaVerificacion = forwardRef<HTMLInputElement, PropiedadesCasillaVerificacion>(
  function CasillaVerificacion(
    {
      etiqueta,
      descripcion,
      error,
      indeterminada = false,
      deshabilitado = false,
      className,
      id,
      ...resto
    },
    ref,
  ) {
    const idGenerado = useId()
    const idCampo = id ?? idGenerado
    const referenciaInterna = useRef<HTMLInputElement | null>(null)

    useEffect(() => {
      if (referenciaInterna.current) {
        referenciaInterna.current.indeterminate = indeterminada
      }
    }, [indeterminada])

    const asignarRef = (nodo: HTMLInputElement | null) => {
      referenciaInterna.current = nodo
      if (typeof ref === 'function') {
        ref(nodo)
      } else if (ref) {
        ;(ref as { current: HTMLInputElement | null }).current = nodo
      }
    }

    const descritoPor = idsDescritos(idCampo, {
      ayuda: Boolean(descripcion),
      error: Boolean(error),
    })

    return (
      <label
        className={cn(
          'group inline-flex items-start gap-2',
          deshabilitado ? 'cursor-not-allowed' : 'cursor-pointer',
          className,
        )}
      >
        <span className="relative mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center max-md:h-6 max-md:w-6">
          <input
            {...resto}
            ref={asignarRef}
            id={idCampo}
            type="checkbox"
            disabled={deshabilitado}
            aria-invalid={error ? true : undefined}
            aria-describedby={descritoPor}
            className={cn(
              'ha-focus-ring peer h-full w-full appearance-none rounded-xs bg-surface transition-colors duration-fast ease-standard hover:border-ink-800 checked:border-ink-950 checked:bg-ink-950 disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken',
              error ? 'border-2 border-error' : 'border border-control',
            )}
          />
          <Icono
            nombre="check"
            tamano="xs"
            className={cn(
              'pointer-events-none absolute text-fg-inverse transition-opacity duration-fast',
              indeterminada ? 'opacity-0' : 'opacity-0 peer-checked:opacity-100',
            )}
          />
          <Icono
            nombre="remove"
            tamano="xs"
            className={cn(
              'pointer-events-none absolute text-fg-inverse',
              indeterminada ? 'opacity-100' : 'hidden',
            )}
          />
        </span>

        {etiqueta || descripcion || error ? (
          <span className="min-w-0">
            {etiqueta ? <span className="block text-body text-fg-strong">{etiqueta}</span> : null}
            {descripcion ? (
              <span id={`${idCampo}-ayuda`} className="block text-caption text-fg-muted">
                {descripcion}
              </span>
            ) : null}
            {error ? (
              <span
                id={`${idCampo}-error`}
                role="alert"
                className="mt-0.5 flex items-start gap-1 text-caption text-error"
              >
                <Icono nombre="error" tamano="sm" className="mt-px" />
                <span>{error}</span>
              </span>
            ) : null}
          </span>
        ) : null}
      </label>
    )
  },
)
