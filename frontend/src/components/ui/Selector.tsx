import { forwardRef, useId } from 'react'
import type { SelectHTMLAttributes } from 'react'
import { CampoFormulario, idsDescritos } from './CampoFormulario'
import type { TamanoControl } from './CampoTexto'
import { Cargador } from './Cargador'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface OpcionSelector {
  valor: string
  etiqueta: string
  deshabilitada?: boolean
}

const TAMANOS: Record<TamanoControl, string> = {
  sm: 'h-8 pl-3 text-body-sm',
  md: 'h-10 pl-3 text-body',
  lg: 'h-11 pl-4 text-body md:h-12',
}

export interface PropiedadesSelector
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'children' | 'disabled'> {
  etiqueta: string
  opciones: readonly OpcionSelector[]
  placeholder?: string
  ayuda?: string
  error?: string
  tamano?: TamanoControl
  /** Carga de opciones: deshabilita el control y muestra un cargador. */
  cargando?: boolean
  /** Campo obligatorio: muestra el asterisco y activa `required` nativo. */
  obligatorio?: boolean
  etiquetaOculta?: boolean
  deshabilitado?: boolean
}

/**
 * Selector nativo estilizado (§5). Se conserva el `<select>` del sistema para
 * que teclado, lectores de pantalla y móvil funcionen sin trabajo adicional.
 */
export const Selector = forwardRef<HTMLSelectElement, PropiedadesSelector>(function Selector(
  {
    etiqueta,
    opciones,
    placeholder,
    ayuda,
    error,
    tamano = 'md',
    cargando = false,
    etiquetaOculta = false,
    deshabilitado = false,
    obligatorio,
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
  const sinOpciones = opciones.length === 0
  const bloqueado = deshabilitado || cargando || sinOpciones

  const valorActual = value !== undefined ? String(value) : String(defaultValue ?? '')
  const vacio = valorActual === ''

  const textoVacio = placeholder ?? 'Selecciona una opción'
  const mostrarVacio = placeholder !== undefined || obligatorio === true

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
      <div className="relative">
        <select
          {...resto}
          ref={ref}
          id={idCampo}
          required={obligatorio}
          disabled={bloqueado}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={descritoPor}
          aria-busy={cargando || undefined}
          className={cn(
            'ha-focus-ring w-full appearance-none rounded-control bg-surface pr-9 text-fg-strong transition-colors duration-fast ease-standard disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken disabled:text-fg-subtle read-only:border-line read-only:bg-surface-muted',
            error
              ? 'border-2 border-error focus:border-error'
              : 'border border-control hover:border-fg-muted focus:border-ink-800',
            TAMANOS[tamano],
            vacio ? 'text-fg-muted' : 'text-fg-strong',
            className,
          )}
        >
          {mostrarVacio ? (
            <option value="" disabled={obligatorio === true}>
              {textoVacio}
            </option>
          ) : null}
          {opciones.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor} disabled={opcion.deshabilitada}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>

        {cargando ? (
          <span className="absolute top-1/2 right-3 -translate-y-1/2">
            <Cargador tamano="xs" ariaOculto />
          </span>
        ) : (
          <Icono
            nombre="expand_more"
            tamano="sm"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-fg-muted"
          />
        )}
      </div>
    </CampoFormulario>
  )
})
