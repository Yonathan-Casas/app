import { forwardRef, useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { CampoFormulario, idsDescritos } from './CampoFormulario'
import { cn } from '@/utils/cn'

export interface PropiedadesAreaTexto
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'disabled'> {
  etiqueta: string
  ayuda?: string
  error?: string
  /** Campo obligatorio: muestra el asterisco y activa `required` nativo. */
  obligatorio?: boolean
  etiquetaOculta?: boolean
  deshabilitado?: boolean
}

/**
 * Área de texto de varias líneas (§4): alto mínimo de 96 px, solo
 * redimensionado vertical y contador cuando existe `maxLength`.
 */
export const AreaTexto = forwardRef<HTMLTextAreaElement, PropiedadesAreaTexto>(function AreaTexto(
  {
    etiqueta,
    ayuda,
    error,
    etiquetaOculta = false,
    deshabilitado = false,
    obligatorio,
    maxLength,
    value,
    defaultValue,
    className,
    id,
    ...resto
  },
  ref,
) {
  const idGenerado = useId()
  const idCampo = id ?? idGenerado

  const valorActual = value !== undefined ? String(value) : String(defaultValue ?? '')
  const longitud = valorActual.length
  const excedido = maxLength !== undefined && longitud > maxLength
  const mostrarContador =
    maxLength !== undefined && (longitud >= Math.ceil(maxLength * 0.8) || Boolean(error) || excedido)

  const errorMostrado =
    error ?? (excedido && maxLength !== undefined ? `Has alcanzado el límite de ${maxLength} caracteres` : undefined)

  const descritoPor = idsDescritos(idCampo, {
    ayuda: Boolean(ayuda),
    error: Boolean(errorMostrado),
    contador: mostrarContador,
  })

  return (
    <CampoFormulario
      id={idCampo}
      etiqueta={etiqueta}
      obligatorio={obligatorio}
      ayuda={ayuda}
      error={errorMostrado}
      etiquetaOculta={etiquetaOculta}
      contador={
        mostrarContador && maxLength !== undefined
          ? { actual: longitud, maximo: maxLength, excedido }
          : undefined
      }
    >
      <textarea
        {...resto}
        ref={ref}
        id={idCampo}
        required={obligatorio}
        disabled={deshabilitado}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={errorMostrado ? true : undefined}
        aria-describedby={descritoPor}
        className={cn(
          'ha-focus-ring min-h-24 w-full resize-y rounded-control bg-surface px-3 py-2.5 text-body text-fg-strong transition-colors duration-fast ease-standard placeholder:text-fg-muted disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken disabled:text-fg-subtle disabled:placeholder:text-fg-subtle read-only:border-line read-only:bg-surface-muted',
          errorMostrado
            ? 'border-2 border-error focus:border-error'
            : 'border border-control hover:border-fg-muted focus:border-ink-800',
          className,
        )}
      />
    </CampoFormulario>
  )
})
