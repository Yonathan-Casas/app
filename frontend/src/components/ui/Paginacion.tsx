import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface PropiedadesPaginacion {
  pagina: number
  porPagina: number
  total: number
  onCambioPagina: (pagina: number) => void
  /**
   * Si se indica, se muestra el selector nativo «Por página» (§22). El tamaño
   * de página es una preferencia de presentación: la página que lo recibe
   * decide si reinicia a la primera página.
   */
  onCambioPorPagina?: (porPagina: number) => void
  opcionesPorPagina?: readonly number[]
  /** Texto del sustantivo de los registros («reservaciones», «huéspedes»…). */
  nombreRegistros?: string
  className?: string
}

function paginasVisibles(pagina: number, totalPaginas: number): Array<number | 'separador'> {
  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_valor, indice) => indice + 1)
  }

  const resultado: Array<number | 'separador'> = [1]
  const inicio = Math.max(2, pagina - 1)
  const fin = Math.min(totalPaginas - 1, pagina + 1)

  if (inicio > 2) resultado.push('separador')
  for (let numero = inicio; numero <= fin; numero += 1) resultado.push(numero)
  if (fin < totalPaginas - 1) resultado.push('separador')
  resultado.push(totalPaginas)

  return resultado
}

const BOTON_CONTROL =
  'ha-focus-ring inline-flex h-9 min-w-9 items-center justify-center rounded-control text-fg-strong transition-colors duration-fast hover:bg-sunken disabled:cursor-not-allowed disabled:text-fg-subtle disabled:hover:bg-transparent max-md:min-h-11 max-md:min-w-11'

/**
 * Control de paginación (§22).
 *
 * - Siempre informa el rango visible; con una sola página no muestra controles.
 * - Números: máximo cinco, con elipsis, más «Anterior» y «Siguiente» de 36 px
 *   en escritorio y 44 px en móvil. En móvil los números se sustituyen por
 *   «Página X de Y».
 * - El selector «Por página» solo aparece cuando la pantalla entrega
 *   `onCambioPorPagina`.
 */
export function Paginacion({
  pagina,
  porPagina,
  total,
  onCambioPagina,
  onCambioPorPagina,
  opcionesPorPagina = [10, 25, 50],
  nombreRegistros = 'registros',
  className,
}: PropiedadesPaginacion) {
  const totalPaginas = Math.max(1, Math.ceil(total / Math.max(1, porPagina)))
  if (total <= 0) return null

  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas)
  const desde = (paginaActual - 1) * porPagina + 1
  const hasta = Math.min(total, paginaActual * porPagina)
  const items = paginasVisibles(paginaActual, totalPaginas)

  const ir = (destino: number) => {
    const limitada = Math.min(totalPaginas, Math.max(1, destino))
    if (limitada !== paginaActual) onCambioPagina(limitada)
  }

  return (
    <nav
      aria-label="Paginación"
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p aria-live="polite" className="text-caption text-fg-muted">
          Mostrando <span className="ha-numeric font-medium text-fg-strong">{desde}</span>–
          <span className="ha-numeric font-medium text-fg-strong">{hasta}</span> de{' '}
          <span className="ha-numeric font-medium text-fg-strong">{total}</span> {nombreRegistros}
        </p>

        {onCambioPorPagina ? (
          <label className="flex items-center gap-2 text-caption text-fg-muted">
            Por página
            <select
              value={porPagina}
              onChange={(evento) => onCambioPorPagina(Number(evento.target.value))}
              className="ha-focus-ring ha-numeric h-9 rounded-control border border-control bg-surface px-2 text-body-sm text-fg-strong transition-colors duration-fast hover:border-fg-muted focus:border-ink-800 max-md:h-11"
            >
              {opcionesPorPagina.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {totalPaginas > 1 ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={paginaActual === 1}
            onClick={() => ir(paginaActual - 1)}
            aria-label="Página anterior"
            className={BOTON_CONTROL}
          >
            <Icono nombre="chevron_left" tamano="sm" />
          </button>

          <p className="text-caption text-fg-muted md:hidden">
            Página <span className="ha-numeric font-medium text-fg-strong">{paginaActual}</span> de{' '}
            <span className="ha-numeric font-medium text-fg-strong">{totalPaginas}</span>
          </p>

          <div className="hidden items-center gap-1 md:flex">
            {items.map((item, indice) =>
              item === 'separador' ? (
                <span key={`separador-${indice}`} aria-hidden="true" className="px-1 text-fg-muted">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => ir(item)}
                  aria-label={`Página ${item}`}
                  aria-current={item === paginaActual ? 'page' : undefined}
                  className={cn(
                    'ha-focus-ring ha-numeric inline-flex h-9 min-w-9 items-center justify-center rounded-control px-2 text-body-sm transition-colors duration-fast',
                    item === paginaActual
                      ? 'bg-ink-950 font-semibold text-fg-inverse'
                      : 'text-fg-strong hover:bg-sunken',
                  )}
                >
                  {item}
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            disabled={paginaActual === totalPaginas}
            onClick={() => ir(paginaActual + 1)}
            aria-label="Página siguiente"
            className={BOTON_CONTROL}
          >
            <Icono nombre="chevron_right" tamano="sm" />
          </button>
        </div>
      ) : null}
    </nav>
  )
}
