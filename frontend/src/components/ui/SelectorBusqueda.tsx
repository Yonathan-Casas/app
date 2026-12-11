import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { CampoFormulario, idsDescritos } from './CampoFormulario'
import { Cargador } from './Cargador'
import { Esqueleto } from './Esqueleto'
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

export interface OpcionSelectorBusqueda {
  valor: string
  etiqueta: string
  /** Línea secundaria visible dentro de la opción (documento, habitación…). */
  descripcion?: string
  /** Términos adicionales que participan en el filtro sin mostrarse. */
  terminosBusqueda?: readonly string[]
  deshabilitada?: boolean
}

export interface PropiedadesSelectorBusqueda {
  etiqueta: string
  opciones: readonly OpcionSelectorBusqueda[]
  valor: string | null
  onCambio: (valor: string | null, opcion: OpcionSelectorBusqueda | null) => void
  marcador?: string
  ayuda?: string
  error?: string
  obligatorio?: boolean
  etiquetaOculta?: boolean
  deshabilitado?: boolean
  /** Carga de opciones: cargador en el campo y esqueletos en la lista. */
  cargando?: boolean
  /** Error al cargar las opciones; se muestra dentro de la lista. */
  errorCarga?: string
  /** Solo se muestra si la consulta es segura de repetir. */
  onReintentar?: () => void
  mensajeSinResultados?: string
  tamano?: TamanoControl
  className?: string
}

function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/**
 * Selector con búsqueda (§6): patrón `combobox` sobre una lista filtrada.
 *
 * - Flechas recorren opciones, Enter selecciona, Esc cierra y devuelve el foco
 *   al campo, Tab cierra sin seleccionar.
 * - `aria-activedescendant` señala la opción activa; la lista es `listbox`.
 * - El filtro es de presentación: trabaja sobre las opciones ya recibidas, sin
 *   consultar servicios ni alterar los valores originales.
 */
export function SelectorBusqueda({
  etiqueta,
  opciones,
  valor,
  onCambio,
  marcador,
  ayuda,
  error,
  obligatorio,
  etiquetaOculta = false,
  deshabilitado = false,
  cargando = false,
  errorCarga,
  onReintentar,
  mensajeSinResultados = 'No se encontraron coincidencias',
  tamano = 'md',
  className,
}: PropiedadesSelectorBusqueda) {
  const idBase = useId()
  const idCampo = `${idBase}-campo`
  const idLista = `${idBase}-lista`
  const descritoPor = idsDescritos(idCampo, { ayuda: Boolean(ayuda), error: Boolean(error) })

  const refContenedor = useRef<HTMLDivElement | null>(null)
  const refCampo = useRef<HTMLInputElement | null>(null)
  const refsOpciones = useRef<Array<HTMLButtonElement | null>>([])

  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState(
    () => opciones.find((opcion) => opcion.valor === valor)?.etiqueta ?? '',
  )
  const [filtrando, setFiltrando] = useState(false)
  const [indiceActivo, setIndiceActivo] = useState(-1)

  const seleccionada = opciones.find((opcion) => opcion.valor === valor) ?? null
  const valorMostrado = abierto ? texto : (seleccionada?.etiqueta ?? '')

  const cerrarLista = useCallback(() => {
    setAbierto(false)
    setIndiceActivo(-1)
    setFiltrando(false)
  }, [])

  useEffect(() => {
    if (!abierto) return

    const manejarPunteroFuera = (evento: MouseEvent) => {
      if (refContenedor.current && !refContenedor.current.contains(evento.target as Node)) {
        cerrarLista()
      }
    }

    document.addEventListener('mousedown', manejarPunteroFuera)
    return () => {
      document.removeEventListener('mousedown', manejarPunteroFuera)
    }
  }, [abierto, cerrarLista])

  useEffect(() => {
    if (!abierto || indiceActivo < 0) return
    refsOpciones.current[indiceActivo]?.scrollIntoView({ block: 'nearest' })
  }, [abierto, indiceActivo])

  const consulta = normalizarTexto(texto.trim())
  const opcionesFiltradas =
    filtrando && consulta.length > 0
      ? opciones.filter((opcion) => {
          const contenido = [
            opcion.etiqueta,
            opcion.descripcion ?? '',
            ...(opcion.terminosBusqueda ?? []),
          ].join(' ')
          return normalizarTexto(contenido).includes(consulta)
        })
      : opciones

  const abrirLista = () => {
    if (deshabilitado || cargando || abierto) return
    setAbierto(true)
    setTexto(seleccionada?.etiqueta ?? '')
    setFiltrando(false)
    setIndiceActivo(-1)
  }

  const seleccionar = (opcion: OpcionSelectorBusqueda) => {
    if (opcion.deshabilitada) return
    onCambio(opcion.valor, opcion)
    setTexto(opcion.etiqueta)
    setFiltrando(false)
    setAbierto(false)
    setIndiceActivo(-1)
    refCampo.current?.focus()
  }

  const buscarHabilitada = (desde: number, paso: 1 | -1): number => {
    const total = opcionesFiltradas.length
    if (total === 0) return -1
    let cursor = desde
    for (let intentos = 0; intentos < total; intentos += 1) {
      cursor = cursor < 0 ? (paso > 0 ? 0 : total - 1) : (cursor + paso + total) % total
      if (!opcionesFiltradas[cursor].deshabilitada) return cursor
    }
    return -1
  }

  const mover = (paso: 1 | -1) => {
    const destino = buscarHabilitada(indiceActivo, paso)
    if (destino >= 0) setIndiceActivo(destino)
  }

  const manejarCambio = (evento: ChangeEvent<HTMLInputElement>) => {
    setTexto(evento.target.value)
    setFiltrando(true)
    setAbierto(true)
    setIndiceActivo(-1)
  }

  const limpiar = () => {
    onCambio(null, null)
    setFiltrando(true)
    setAbierto(true)
    setIndiceActivo(-1)
    // El foco vuelve al campo; el texto se fija después para que el `onFocus`
    // no lo reemplace por la etiqueta de la selección anterior.
    refCampo.current?.focus()
    setTexto('')
  }

  const manejarTeclado = (evento: KeyboardEvent<HTMLInputElement>) => {
    switch (evento.key) {
      case 'ArrowDown':
        evento.preventDefault()
        if (abierto) {
          mover(1)
        } else {
          abrirLista()
          setIndiceActivo(buscarHabilitada(-1, 1))
        }
        break
      case 'ArrowUp':
        evento.preventDefault()
        if (abierto) {
          mover(-1)
        } else {
          abrirLista()
          setIndiceActivo(buscarHabilitada(0, -1))
        }
        break
      case 'Enter': {
        if (!abierto) break
        const opcion = opcionesFiltradas[indiceActivo] ?? (opcionesFiltradas.length === 1 ? opcionesFiltradas[0] : undefined)
        if (!opcion) break
        evento.preventDefault()
        seleccionar(opcion)
        break
      }
      case 'Escape':
        if (!abierto) break
        evento.preventDefault()
        evento.stopPropagation()
        cerrarLista()
        refCampo.current?.focus()
        break
      case 'Home':
        if (!abierto) break
        evento.preventDefault()
        setIndiceActivo(buscarHabilitada(-1, 1))
        break
      case 'End':
        if (!abierto) break
        evento.preventDefault()
        setIndiceActivo(buscarHabilitada(0, -1))
        break
      case 'Tab':
        if (abierto) cerrarLista()
        break
      default:
        break
    }
  }

  const hayTexto = valorMostrado.length > 0

  return (
    <CampoFormulario
      id={idCampo}
      etiqueta={etiqueta}
      obligatorio={obligatorio}
      ayuda={ayuda}
      error={error}
      etiquetaOculta={etiquetaOculta}
      className={className}
    >
      <div ref={refContenedor} className="relative">
        <Icono
          nombre="search"
          tamano="xs"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-muted"
        />

        <input
          ref={refCampo}
          id={idCampo}
          type="text"
          role="combobox"
          autoComplete="off"
          value={valorMostrado}
          placeholder={marcador}
          disabled={deshabilitado}
          required={obligatorio}
          aria-expanded={abierto}
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-activedescendant={
            abierto && indiceActivo >= 0 ? `${idBase}-opcion-${indiceActivo}` : undefined
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={descritoPor}
          aria-busy={cargando || undefined}
          onChange={manejarCambio}
          onKeyDown={manejarTeclado}
          onFocus={abrirLista}
          onClick={() => {
            if (!abierto) abrirLista()
          }}
          className={cn(
            'ha-focus-ring w-full rounded-control border bg-surface text-fg-strong transition-colors duration-fast ease-standard placeholder:text-fg-muted disabled:cursor-not-allowed disabled:border-line disabled:bg-sunken disabled:text-fg-subtle',
            error
              ? 'border-2 border-error focus:border-error'
              : 'border-control hover:border-fg-muted focus:border-ink-800',
            TAMANOS[tamano],
            PADDING_IZQUIERDA[tamano],
            'pr-16',
          )}
        />

        <span className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
          {cargando ? <Cargador tamano="xs" ariaOculto /> : null}

          {hayTexto && !deshabilitado ? (
            <button
              type="button"
              aria-label="Limpiar selección"
              onClick={limpiar}
              className="ha-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-pill text-fg-muted transition-colors duration-fast ease-standard hover:bg-sunken hover:text-fg-strong"
            >
              <Icono nombre="close" tamano="xs" />
            </button>
          ) : null}

          <Icono
            nombre={abierto ? 'expand_less' : 'expand_more'}
            tamano="sm"
            className="pointer-events-none text-fg-muted"
          />
        </span>

        {abierto ? (
          <div
            id={idLista}
            role="listbox"
            aria-label={etiqueta}
            className="animate__animated animate__fadeIn ha-anim-overlay absolute z-modal mt-1.5 max-h-80 w-full overflow-y-auto rounded-modal border border-line bg-surface p-1 shadow-e3 motion-reduce:animate-none"
          >
            {cargando ? (
              <div className="space-y-1 p-2">
                {Array.from({ length: 3 }).map((_valor, indice) => (
                  <Esqueleto key={indice} className="w-full" />
                ))}
              </div>
            ) : errorCarga ? (
              <div className="space-y-2 px-3 py-2.5">
                <p className="text-body-sm text-error">{errorCarga}</p>
                {onReintentar ? (
                  <button
                    type="button"
                    onClick={onReintentar}
                    className="ha-focus-ring inline-flex items-center gap-1 rounded-control text-body-sm font-semibold text-fg-strong hover:text-fg-accent"
                  >
                    <Icono nombre="refresh" tamano="sm" />
                    Reintentar
                  </button>
                ) : null}
              </div>
            ) : opcionesFiltradas.length === 0 ? (
              <p className="px-3 py-2.5 text-body-sm text-fg-muted">{mensajeSinResultados}</p>
            ) : (
              opcionesFiltradas.map((opcion, indice) => (
                <button
                  key={opcion.valor}
                  ref={(nodo) => {
                    refsOpciones.current[indice] = nodo
                  }}
                  id={`${idBase}-opcion-${indice}`}
                  type="button"
                  role="option"
                  aria-selected={opcion.valor === valor}
                  disabled={opcion.deshabilitada}
                  onMouseEnter={() => {
                    if (!opcion.deshabilitada) setIndiceActivo(indice)
                  }}
                  onClick={() => seleccionar(opcion)}
                  className={cn(
                    'flex w-full flex-col items-start gap-0.5 rounded-control px-3 py-2 text-left text-body-sm transition-colors duration-fast ease-standard',
                    indice === indiceActivo ? 'bg-sunken text-fg-strong' : 'text-fg-strong hover:bg-sunken',
                    opcion.deshabilitada && 'cursor-not-allowed text-fg-subtle hover:bg-transparent',
                  )}
                >
                  <span className="w-full truncate">{opcion.etiqueta}</span>
                  {opcion.descripcion ? (
                    <span className="w-full truncate text-caption text-fg-muted">{opcion.descripcion}</span>
                  ) : null}
                </button>
              ))
            )}
          </div>
        ) : null}
      </div>
    </CampoFormulario>
  )
}
