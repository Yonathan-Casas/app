import { useEffect, useId, useRef } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { BotonIcono } from './BotonIcono'
import { cn } from '@/utils/cn'

export type TamanoModal = 'sm' | 'md' | 'lg'

const ANCHOS: Record<TamanoModal, string> = {
  sm: 'md:max-w-modal-sm',
  md: 'md:max-w-modal-md',
  lg: 'md:max-w-modal-lg',
}

const SELECTOR_ENFOCABLES =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export interface PropiedadesModal {
  abierto: boolean
  onCerrar: () => void
  titulo: string
  descripcion?: string
  tamano?: TamanoModal
  /** Pie fijo del modal (botones de acción alineados a la derecha). */
  pie?: ReactNode
  /** Impide cerrar con Escape, clic en el velo o botón de cierre (p. ej. guardando). */
  bloqueado?: boolean
  /** Permite desactivar el cierre por clic en el velo si hay cambios sin guardar. */
  cerrarConOverlay?: boolean
  /** Referencia opcional al elemento que debe recibir el foco al abrir. */
  focoInicialRef?: RefObject<HTMLElement | null>
  className?: string
  children: ReactNode
}

/**
 * Ventana modal accesible (§16).
 *
 * - `role="dialog"` y `aria-modal="true"` con título y descripción asociados.
 * - Trampa de foco, cierre con `Escape` y clic en el velo, bloqueo de scroll del documento.
 * - En pantallas `< 768 px` se presenta como hoja inferior con cabecera y pie fijos.
 */
export function Modal({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  tamano = 'md',
  pie,
  bloqueado = false,
  cerrarConOverlay = true,
  focoInicialRef,
  className,
  children,
}: PropiedadesModal) {
  const idBase = useId()
  const idTitulo = `${idBase}-titulo`
  const idDescripcion = `${idBase}-descripcion`
  const refDialogo = useRef<HTMLDivElement | null>(null)
  const refFocoPrevio = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!abierto) return

    refFocoPrevio.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflowPrevio = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const temporizador = window.setTimeout(() => {
      if (focoInicialRef?.current) {
        focoInicialRef.current.focus()
        return
      }
      const contenedor = refDialogo.current
      if (!contenedor) return
      const enfocables = contenedor.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES)
      if (enfocables.length > 0) {
        enfocables[0].focus()
      } else {
        contenedor.focus()
      }
    }, 0)

    return () => {
      window.clearTimeout(temporizador)
      document.body.style.overflow = overflowPrevio
      refFocoPrevio.current?.focus()
    }
  }, [abierto, focoInicialRef])

  if (!abierto || typeof document === 'undefined') {
    return null
  }

  const manejarKeyDown = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.key === 'Escape') {
      if (!bloqueado) {
        evento.stopPropagation()
        onCerrar()
      }
      return
    }

    if (evento.key !== 'Tab') return
    const contenedor = refDialogo.current
    if (!contenedor) return

    const enfocables = Array.from(contenedor.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES))
    if (enfocables.length === 0) {
      evento.preventDefault()
      return
    }

    const primero = enfocables[0]
    const ultimo = enfocables[enfocables.length - 1]
    const activo = document.activeElement

    if (evento.shiftKey && activo === primero) {
      evento.preventDefault()
      ultimo.focus()
    } else if (!evento.shiftKey && activo === ultimo) {
      evento.preventDefault()
      primero.focus()
    }
  }

  const manejarClicOverlay = (evento: MouseEvent<HTMLDivElement>) => {
    if (evento.target !== evento.currentTarget) return
    if (!bloqueado && cerrarConOverlay) {
      onCerrar()
    }
  }

  return createPortal(
    <div
      onMouseDown={manejarClicOverlay}
      onKeyDown={manejarKeyDown}
      className="animate__animated animate__fadeIn ha-anim-overlay fixed inset-0 z-overlay flex items-end justify-center bg-overlay p-0 motion-reduce:animate-none md:items-center md:p-4"
    >
      <div
        ref={refDialogo}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={descripcion ? idDescripcion : undefined}
        tabIndex={-1}
        className={cn(
          'animate__animated animate__fadeIn ha-anim-modal relative z-modal flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-modal border border-line bg-surface shadow-e4 outline-none motion-reduce:animate-none md:max-h-[85dvh] md:rounded-modal',
          ANCHOS[tamano],
          className,
        )}
      >
        <header className="sticky top-0 z-sticky flex items-start justify-between gap-3 border-b border-line bg-surface px-4 pt-4 pb-3 lg:px-6 lg:pt-5">
          <div className="min-w-0">
            <h2 id={idTitulo} className="text-modal text-fg-strong">
              {titulo}
            </h2>
            {descripcion ? (
              <p id={idDescripcion} className="mt-1 text-body-sm text-fg-muted">
                {descripcion}
              </p>
            ) : null}
          </div>

          <BotonIcono
            etiqueta="Cerrar ventana"
            icono="close"
            variante="fantasma"
            tamano="lg"
            deshabilitado={bloqueado}
            onClick={onCerrar}
            className="-mt-1 -mr-1"
          />
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 lg:px-6 lg:py-5">{children}</div>

        {pie ? (
          <footer className="sticky bottom-0 z-sticky flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface px-4 py-3 lg:gap-3 lg:px-6">
            {pie}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
