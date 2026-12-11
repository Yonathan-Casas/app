import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { BotonIcono } from './BotonIcono'
import { Cargador } from './Cargador'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface OpcionMenuDesplegable {
  id: string
  etiqueta: string
  icono?: string
  /** Acción destructiva: se muestra en color `error` al final del menú. */
  peligro?: boolean
  deshabilitado?: boolean
  cargando?: boolean
  /** Dibuja un separador de 1 px (`border-line`) antes de este ítem. */
  separadorAntes?: boolean
  onSeleccionar: () => void
}

export interface PropiedadesMenuDesplegable {
  /** Nombre accesible del botón disparador cuando no se proporciona `disparador` propio. */
  etiqueta: string
  opciones: readonly OpcionMenuDesplegable[]
  /** Icono del disparador por defecto (`more_horiz` por omisión). */
  iconoDisparador?: string
  /** Render personalizado del disparador; recibe las props de accesibilidad y apertura. */
  disparador?: (props: {
    abierto: boolean
    alternar: () => void
    idMenu: string
    refDisparador: (nodo: HTMLButtonElement | null) => void
  }) => ReactNode
  alineacion?: 'izquierda' | 'derecha'
  direccion?: 'abajo' | 'arriba'
  className?: string
}

/**
 * Menú desplegable contextual (§29).
 *
 * - Accesible por teclado (Flechas, Home, End, Enter, Espacio, Escape) y clic.
 * - Cierra al hacer clic fuera o presionar `Escape` y devuelve el foco al disparador.
 */
export function MenuDesplegable({
  etiqueta,
  opciones,
  iconoDisparador = 'more_horiz',
  disparador,
  alineacion = 'derecha',
  direccion = 'abajo',
  className,
}: PropiedadesMenuDesplegable) {
  const idMenu = useId()
  const [abierto, setAbierto] = useState(false)
  const [indiceActivo, setIndiceActivo] = useState<number>(-1)
  const refContenedor = useRef<HTMLDivElement | null>(null)
  const refDisparador = useRef<HTMLButtonElement | null>(null)
  const refsItems = useRef<Array<HTMLButtonElement | null>>([])

  const opcionesVisibles = opciones.slice(0, 8)

  const buscarPrimerHabilitado = () =>
    opcionesVisibles.findIndex((opcion) => !opcion.deshabilitado && !opcion.cargando)

  const buscarUltimoHabilitado = () => {
    for (let i = opcionesVisibles.length - 1; i >= 0; i -= 1) {
      if (!opcionesVisibles[i].deshabilitado && !opcionesVisibles[i].cargando) {
        return i
      }
    }
    return -1
  }

  const cerrarMenu = (devolverFoco = true) => {
    setAbierto(false)
    setIndiceActivo(-1)
    if (devolverFoco) {
      refDisparador.current?.focus()
    }
  }

  const abrirMenu = () => {
    const primero = buscarPrimerHabilitado()
    setAbierto(true)
    setIndiceActivo(primero)
  }

  const alternar = () => {
    if (abierto) {
      cerrarMenu(true)
    } else {
      abrirMenu()
    }
  }

  useEffect(() => {
    if (!abierto) return

    const manejarPunteroFuera = (evento: MouseEvent) => {
      if (refContenedor.current && !refContenedor.current.contains(evento.target as Node)) {
        cerrarMenu(false)
      }
    }

    document.addEventListener('mousedown', manejarPunteroFuera)
    return () => {
      document.removeEventListener('mousedown', manejarPunteroFuera)
    }
  }, [abierto])

  useEffect(() => {
    if (!abierto || indiceActivo < 0) return
    refsItems.current[indiceActivo]?.focus()
  }, [abierto, indiceActivo])

  const moverFoco = (paso: 1 | -1) => {
    const total = opcionesVisibles.length
    if (total === 0) return
    let cursor = indiceActivo
    for (let intentos = 0; intentos < total; intentos += 1) {
      cursor = (cursor + paso + total) % total
      const candidato = opcionesVisibles[cursor]
      if (!candidato.deshabilitado && !candidato.cargando) {
        setIndiceActivo(cursor)
        return
      }
    }
  }

  const manejarTecladoContenedor = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (!abierto) {
      if (evento.key === 'ArrowDown' || evento.key === 'Enter' || evento.key === ' ') {
        evento.preventDefault()
        abrirMenu()
      }
      return
    }

    switch (evento.key) {
      case 'Escape':
        evento.preventDefault()
        evento.stopPropagation()
        cerrarMenu(true)
        break
      case 'ArrowDown':
        evento.preventDefault()
        moverFoco(1)
        break
      case 'ArrowUp':
        evento.preventDefault()
        moverFoco(-1)
        break
      case 'Home':
        evento.preventDefault()
        setIndiceActivo(buscarPrimerHabilitado())
        break
      case 'End':
        evento.preventDefault()
        setIndiceActivo(buscarUltimoHabilitado())
        break
      case 'Tab':
        cerrarMenu(false)
        break
      default:
        break
    }
  }

  return (
    <div
      ref={refContenedor}
      onKeyDown={manejarTecladoContenedor}
      className={cn('relative inline-block text-left', className)}
    >
      {disparador ? (
        disparador({
          abierto,
          alternar,
          idMenu,
          refDisparador: (nodo) => {
            refDisparador.current = nodo
          },
        })
      ) : (
        <BotonIcono
          ref={refDisparador}
          etiqueta={etiqueta}
          icono={iconoDisparador}
          variante="fantasma"
          tamano="sm"
          aria-haspopup="menu"
          aria-expanded={abierto}
          aria-controls={abierto ? idMenu : undefined}
          onClick={alternar}
        />
      )}

      {abierto ? (
        <div
          id={idMenu}
          role="menu"
          aria-label={etiqueta}
          className={cn(
            'animate__animated animate__fadeIn ha-anim-overlay absolute z-modal min-w-48 rounded-modal border border-line bg-surface p-1 shadow-e3 motion-reduce:animate-none',
            alineacion === 'derecha' ? 'right-0' : 'left-0',
            direccion === 'arriba' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
          )}
        >
          {opcionesVisibles.map((opcion, indice) => {
            const bloqueado = Boolean(opcion.deshabilitado || opcion.cargando)
            return (
              <div key={opcion.id}>
                {opcion.separadorAntes && indice > 0 ? (
                  <div role="separator" className="my-1 border-t border-line" />
                ) : null}
                <button
                  ref={(nodo) => {
                    refsItems.current[indice] = nodo
                  }}
                  type="button"
                  role="menuitem"
                  disabled={bloqueado}
                  aria-busy={opcion.cargando || undefined}
                  onMouseEnter={() => {
                    if (!bloqueado) setIndiceActivo(indice)
                  }}
                  onClick={() => {
                    if (bloqueado) return
                    opcion.onSeleccionar()
                    if (!opcion.cargando) {
                      cerrarMenu(true)
                    }
                  }}
                  className={cn(
                    'ha-focus-ring flex min-h-9 w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-body-sm transition-colors duration-fast ease-standard disabled:cursor-not-allowed disabled:text-fg-subtle',
                    opcion.peligro
                      ? 'text-error hover:bg-error-soft focus:bg-error-soft'
                      : 'text-fg-strong hover:bg-sunken focus:bg-sunken',
                  )}
                >
                  {opcion.cargando ? (
                    <Cargador tamano="xs" ariaOculto tono="heredado" />
                  ) : opcion.icono ? (
                    <Icono
                      nombre={opcion.icono}
                      tamano="xs"
                      className={opcion.peligro ? 'text-error' : 'text-fg-muted'}
                    />
                  ) : null}
                  <span className="truncate">{opcion.etiqueta}</span>
                </button>
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
