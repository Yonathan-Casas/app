import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import { CampoFormulario, idsDescritos } from './CampoFormulario'
import { Cargador } from './Cargador'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export type TamanoControl = 'sm' | 'md' | 'lg'

const TAMANOS: Record<TamanoControl, string> = {
  sm: 'h-8 text-body-sm',
  md: 'h-10 text-body',
  lg: 'h-11 text-body md:h-12',
}

const PADDING_IZQUIERDA: Record<TamanoControl, string> = {
  sm: 'pl-3',
  md: 'pl-3',
  lg: 'pl-4',
}

const PADDING_IZQUIERDA_CON_ICONO: Record<TamanoControl, string> = {
  sm: 'pl-9',
  md: 'pl-9',
  lg: 'pl-10',
}

export interface PropiedadesCampoTexto
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'disabled'> {
  etiqueta: string
  ayuda?: string
  error?: string
  tamano?: TamanoControl
  /** Nombre del icono de Material Symbols a la izquierda. */
  iconoIzquierda?: string
  /** Texto fijo a la derecha, por ejemplo `MXN`. */
  sufijo?: string
  /** Validación remota en curso: muestra un cargador de 14 px dentro del campo. */
  cargando?: boolean
  /** Campo obligatorio: muestra el asterisco y activa `required` nativo. */
  obligatorio?: boolean
  etiquetaOculta?: boolean
  deshabilitado?: boolean
  contenedorClassName?: string
}

/**
 * Campo de texto de una línea (§3).
 *
 * La etiqueta es visible por defecto, el error se asocia con
 * `aria-describedby` y el campo obligatorio usa `required` nativo.
 */
export const CampoTexto = forwardRef<HTMLInputElement, PropiedadesCampoTexto>(function CampoTexto(
  {
    etiqueta,
    ayuda,
    error,
    tamano = 'md',
    iconoIzquierda,
    sufijo,
    cargando = false,
    etiquetaOculta = false,
    deshabilitado = false,
    contenedorClassName,
    obligatorio,
    className,
    id,
    ...resto
  },
  ref,
) {
  const idGenerado = useId()
  const idCampo = id ?? idGenerado
  const descritoPor = idsDescritos(idCampo, { ayuda: Boolean(ayuda), error: Boolean(error) })

  return (
    <CampoFormulario
      id={idCampo}
      etiqueta={etiqueta}
      obligatorio={obligatorio}
      ayuda={ayuda}
      error={error}
      etiquetaOculta={etiquetaOculta}
    >
      <div className={cn('relative', contenedorClassName)}>
        {iconoIzquierda ? (
          <Icono
            nombre={iconoIzquierda}
            tamano="xs"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-muted"
          />
        ) : null}

        <input
          {...resto}
          ref={ref}
          id={idCampo}
          required={obligatorio}
          disabled={deshabilitado}
          aria-invalid={error ? true : undefined}
          aria-describedby={descritoPor}
          aria-busy={cargando || undefined}
          className={cn(
            'ha-focus-ring w-full rounded-control bg-surface text-fg-strong transition-colors duration-fast ease-standard placeholder:text-fg-muted disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken disabled:text-fg-subtle disabled:placeholder:text-fg-subtle read-only:border-line read-only:bg-surface-muted',
            error
              ? 'border-2 border-error focus:border-error'
              : 'border border-control hover:border-fg-muted focus:border-ink-800',
            TAMANOS[tamano],
            iconoIzquierda ? PADDING_IZQUIERDA_CON_ICONO[tamano] : PADDING_IZQUIERDA[tamano],
            sufijo ? 'pr-14' : cargando ? 'pr-10' : 'pr-3',
            className,
          )}
        />

        {sufijo ? (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-body-sm text-fg-muted">
            {sufijo}
          </span>
        ) : null}

        {cargando ? (
          <span className="absolute top-1/2 right-3 -translate-y-1/2">
            <Cargador tamano="xs" ariaOculto />
          </span>
        ) : null}
      </div>
    </CampoFormulario>
  )
})
