import type { ButtonHTMLAttributes } from 'react'
import { ESTILOS_ESTADO } from './estadosOficiales'
import type { EstadoOficial } from './estadosOficiales'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export type TamanoChip = 'sm' | 'md'

const TAMANOS: Record<TamanoChip, { caja: string; texto: string }> = {
  sm: { caja: 'min-h-6', texto: 'text-badge' },
  md: { caja: 'min-h-8', texto: 'text-label' },
}

/** Área táctil de 44 px sin alterar la altura visual del chip. */
const AREA_TACTIL =
  'relative max-md:after:absolute max-md:after:inset-x-0 max-md:after:top-1/2 max-md:after:h-11 max-md:after:-translate-y-1/2 max-md:after:content-[""]'

export interface PropiedadesChip
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'disabled'> {
  /** Texto del filtro o categoría (máximo recomendado: 24 caracteres). */
  children: string
  /** Estado de selección del chip (usado como filtro activo). */
  seleccionado?: boolean
  /**
   * Estado oficial que colorea el filtro activo (fondo suave y texto del
   * estado). Si se omite, el filtro activo usa `ink-950`.
   */
  estado?: EstadoOficial
  /** Permite eliminarlo mostrando una ×; exige `onEliminar`. */
  eliminable?: boolean
  onEliminar?: () => void
  deshabilitado?: boolean
  tamano?: TamanoChip
}

/**
 * Chip de filtro o categoría (§23).
 *
 * - Filtro activo: fondo `ink-950` y texto inverso; si recibe `estado`, usa la
 *   pareja suave del estado oficial. Inactivo: superficie con borde de control.
 *   La categoría estática usa `sunken` y no es interactiva.
 * - Se renderiza como botón real con `aria-pressed` cuando filtra; la × es un
 *   botón independiente con nombre accesible.
 * - El texto no se trunca: el chip puede ocupar dos líneas y los chips se
 *   envuelven en varias filas.
 */
export function Chip({
  children,
  seleccionado = false,
  estado,
  eliminable = false,
  onEliminar,
  deshabilitado = false,
  tamano = 'md',
  className,
  onClick,
  ...resto
}: PropiedadesChip) {
  const talla = TAMANOS[tamano]
  const esInteractivo = Boolean(onClick) || eliminable
  const estiloEstado = seleccionado && estado ? ESTILOS_ESTADO[estado] : null

  if (!esInteractivo) {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-pill border border-line bg-sunken px-2.5',
          talla.caja,
          talla.texto,
          className,
        )}
      >
        <span className="text-fg-strong">{children}</span>
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-pill border transition-colors duration-fast ease-standard',
        estiloEstado
          ? cn(estiloEstado.fondo, estiloEstado.borde)
          : seleccionado
            ? 'border-ink-950 bg-ink-950'
            : 'border-control bg-surface',
        !deshabilitado &&
          (seleccionado
            ? estiloEstado
              ? 'hover:brightness-95'
              : 'hover:bg-ink-800'
            : 'hover:border-fg-muted'),
        deshabilitado && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <button
        {...resto}
        type="button"
        disabled={deshabilitado}
        aria-pressed={onClick ? seleccionado : undefined}
        onClick={onClick}
        className={cn(
          'ha-focus-ring inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-left transition-colors duration-fast ease-standard disabled:cursor-not-allowed',
          AREA_TACTIL,
          talla.caja,
          talla.texto,
          estiloEstado
            ? estiloEstado.texto
            : seleccionado
              ? 'text-fg-inverse'
              : 'text-fg-strong',
          eliminable && 'pr-1',
        )}
      >
        {children}
      </button>

      {eliminable && onEliminar ? (
        <button
          type="button"
          disabled={deshabilitado}
          aria-label={`Quitar filtro ${children}`}
          onClick={onEliminar}
          className={cn(
            'ha-focus-ring mr-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-pill transition-colors duration-fast ease-standard disabled:cursor-not-allowed',
            AREA_TACTIL,
            seleccionado
              ? estiloEstado
                ? cn(estiloEstado.texto, 'hover:brightness-90')
                : 'text-fg-inverse-muted hover:bg-ink-800 hover:text-fg-inverse'
              : 'text-fg-muted hover:bg-sunken hover:text-fg-strong',
          )}
        >
          <Icono nombre="close" tamano="xs" />
        </button>
      ) : null}
    </span>
  )
}
