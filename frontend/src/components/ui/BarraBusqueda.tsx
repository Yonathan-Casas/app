import { useId } from 'react'
import type { KeyboardEvent } from 'react'
import { Cargador } from './Cargador'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'
import type { TamanoControl } from './CampoTexto'

const TAMANOS: Record<TamanoControl, string> = {
  sm: 'h-8 text-body-sm',
  md: 'h-10 text-body',
  lg: 'h-11 text-body md:h-12',
}

const PADDING_IZQUIERDA: Record<TamanoControl, string> = {
  sm: 'pl-9',
  md: 'pl-9',
  lg: 'pl-10',
}

export interface PropiedadesBarraBusqueda {
  /** Nombre accesible del campo («Buscar huéspedes»). */
  etiqueta: string
  valor: string
  onCambio: (valor: string) => void
  marcador?: string
  /** Petición de búsqueda en curso: cargador dentro del campo y `aria-busy`. */
  buscando?: boolean
  /**
   * Mensaje cortés para lectores de pantalla, p. ej. «12 resultados».
   * Se anuncia con `aria-live="polite"` cuando cambia.
   */
  mensajeResultados?: string
  /** Se ejecuta junto al vaciado del campo (normalmente reinicia los resultados). */
  onLimpiar?: () => void
  deshabilitado?: boolean
  nombre?: string
  tamano?: TamanoControl
  className?: string
}

/**
 * Barra de búsqueda de un listado (§24).
 *
 * - Campo real con etiqueta oculta asociada (`label` + `sr-only`).
 * - Botón de limpiar visible solo con contenido; Esc vacía el campo sin cerrar
 *   el contenedor que lo aloja.
 * - Informa el estado de búsqueda con cargador y `aria-busy`; no dispara
 *   peticiones por sí misma: recibe `onCambio` ya resuelto por la página.
 */
export function BarraBusqueda({
  etiqueta,
  valor,
  onCambio,
  marcador = 'Buscar',
  buscando = false,
  mensajeResultados,
  onLimpiar,
  deshabilitado = false,
  nombre,
  tamano = 'md',
  className,
}: PropiedadesBarraBusqueda) {
  const idGenerado = useId()
  const idCampo = `${idGenerado}-busqueda`
  const hayTexto = valor.length > 0

  const limpiar = () => {
    onCambio('')
    onLimpiar?.()
  }

  const manejarTeclado = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key === 'Escape' && hayTexto) {
      evento.preventDefault()
      evento.stopPropagation()
      limpiar()
    }
  }

  return (
    <div role="search" className={cn('w-full md:max-w-search', className)}>
      <label htmlFor={idCampo} className="sr-only">
        {etiqueta}
      </label>

      <div className="relative">
        <Icono
          nombre="search"
          tamano="xs"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-muted"
        />

        <input
          id={idCampo}
          name={nombre}
          type="text"
          role="searchbox"
          inputMode="search"
          autoComplete="off"
          value={valor}
          placeholder={marcador}
          disabled={deshabilitado}
          aria-busy={buscando || undefined}
          onChange={(evento) => onCambio(evento.target.value)}
          onKeyDown={manejarTeclado}
          className={cn(
            'ha-focus-ring w-full rounded-control border border-control bg-surface text-fg-strong transition-colors duration-fast ease-standard placeholder:text-fg-muted hover:border-fg-muted focus:border-ink-800 disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken disabled:text-fg-subtle disabled:placeholder:text-fg-subtle',
            TAMANOS[tamano],
            PADDING_IZQUIERDA[tamano],
            hayTexto || buscando ? 'pr-16' : 'pr-3',
          )}
        />

        <span className="absolute inset-y-0 right-1.5 flex items-center gap-1">
          {buscando ? <Cargador tamano="xs" ariaOculto /> : null}

          {hayTexto ? (
            <button
              type="button"
              disabled={deshabilitado}
              aria-label="Limpiar búsqueda"
              onClick={limpiar}
              className="ha-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-pill text-fg-muted transition-colors duration-fast ease-standard hover:bg-sunken hover:text-fg-strong disabled:cursor-not-allowed disabled:text-fg-subtle"
            >
              <Icono nombre="close" tamano="xs" />
            </button>
          ) : null}
        </span>
      </div>

      {mensajeResultados ? (
        <p aria-live="polite" className="sr-only">
          {mensajeResultados}
        </p>
      ) : null}
    </div>
  )
}
