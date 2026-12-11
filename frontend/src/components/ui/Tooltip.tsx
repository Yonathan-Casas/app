import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type PosicionTooltip = 'arriba' | 'abajo' | 'derecha' | 'izquierda'

const POSICIONES: Record<PosicionTooltip, string> = {
  arriba: 'bottom-full left-1/2 mb-1.5 -translate-x-1/2',
  abajo: 'top-full left-1/2 mt-1.5 -translate-x-1/2',
  derecha: 'left-full top-1/2 ml-2 -translate-y-1/2',
  izquierda: 'right-full top-1/2 mr-2 -translate-y-1/2',
}

export interface PropiedadesTooltip {
  /** Texto aclaratorio breve (máximo 240 px de ancho). */
  contenido: string
  posicion?: PosicionTooltip
  /** Retardo en milisegundos al pasar el cursor (400 ms por especificación §30). */
  retardoMs?: number
  deshabilitado?: boolean
  className?: string
  children: ReactNode
}

/**
 * Tooltip accesible (§30).
 *
 * - Aparece a los 400 ms de hover o inmediatamente al recibir foco por teclado.
 * - Desaparece al salir, perder el foco o presionar `Escape`.
 * - Asocia el texto con `aria-describedby` y `role="tooltip"`.
 */
export function Tooltip({
  contenido,
  posicion = 'arriba',
  retardoMs = 400,
  deshabilitado = false,
  className,
  children,
}: PropiedadesTooltip) {
  const idTooltip = useId()
  const [visible, setVisible] = useState(false)
  const refTemporizador = useRef<number | null>(null)

  const limpiarTemporizador = () => {
    if (refTemporizador.current !== null) {
      window.clearTimeout(refTemporizador.current)
      refTemporizador.current = null
    }
  }

  useEffect(() => {
    return () => {
      limpiarTemporizador()
    }
  }, [])

  if (deshabilitado || contenido.trim().length === 0) {
    return <>{children}</>
  }

  const iniciarHover = () => {
    limpiarTemporizador()
    refTemporizador.current = window.setTimeout(() => {
      setVisible(true)
    }, retardoMs)
  }

  const ocultar = () => {
    limpiarTemporizador()
    setVisible(false)
  }

  const manejarKeyDown = (evento: KeyboardEvent<HTMLSpanElement>) => {
    if (evento.key === 'Escape' && visible) {
      evento.stopPropagation()
      ocultar()
    }
  }

  return (
    <span
      aria-describedby={visible ? idTooltip : undefined}
      onMouseEnter={iniciarHover}
      onMouseLeave={ocultar}
      onFocus={() => {
        limpiarTemporizador()
        setVisible(true)
      }}
      onBlur={ocultar}
      onKeyDown={manejarKeyDown}
      className={cn('relative inline-flex', className)}
    >
      {children}

      {visible ? (
        <span
          id={idTooltip}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-tooltip w-max max-w-60 rounded-control bg-ink-800 px-2.5 py-1.5 text-caption text-fg-inverse shadow-e3',
            POSICIONES[posicion],
          )}
        >
          {contenido}
        </span>
      ) : null}
    </span>
  )
}
