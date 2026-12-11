import type { HTMLAttributes, ReactNode, ThHTMLAttributes } from 'react'
import { Esqueleto } from './Esqueleto'
import { EstadoError } from './EstadoError'
import { EstadoVacio } from './EstadoVacio'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export type EstadoTabla = 'listo' | 'cargando' | 'vacio' | 'error'
export type DensidadTabla = 'comoda' | 'compacta'
export type AlineacionTabla = 'izquierda' | 'centro' | 'derecha'

const ALINEACIONES: Record<AlineacionTabla, string> = {
  izquierda: 'text-left',
  centro: 'text-center',
  derecha: 'text-right',
}

const ANCHOS_ESQUELETO = ['w-1/3', 'w-2/3', 'w-1/2']

export interface PropiedadesTablaDatos {
  /** Nombre del conjunto para el `<caption>` oculto y la región desplazable. */
  etiqueta: string
  /** Número de columnas; se usa para los estados de vacío y error. */
  columnas: number
  /** Contenido de `<thead>`: normalmente una `FilaTabla` con `ColumnaTabla`. */
  cabecera: ReactNode
  /** Filas de `<tbody>` cuando el estado es `listo`. */
  children?: ReactNode
  estado?: EstadoTabla
  densidad?: DensidadTabla
  filasEsqueleto?: number
  tituloVacio?: string
  descripcionVacio?: string
  accionVacio?: ReactNode
  descripcionError?: string
  onReintentar?: () => void
  className?: string
}

/**
 * Tabla de datos (§20).
 *
 * - Encabezado real, `caption` oculto y `aria-sort` en columnas ordenables.
 * - Estados de carga, vacío y error conservan el encabezado.
 * - En pantallas estrechas la tabla se desplaza horizontalmente dentro de una
 *   región enfocable; la columna de acciones puede fijarse con `fija`.
 */
export function TablaDatos({
  etiqueta,
  columnas,
  cabecera,
  children,
  estado = 'listo',
  densidad = 'comoda',
  filasEsqueleto = 6,
  tituloVacio = 'Sin registros',
  descripcionVacio,
  accionVacio,
  descripcionError,
  onReintentar,
  className,
}: PropiedadesTablaDatos) {
  const alturaFila = densidad === 'compacta' ? 'h-11' : 'h-13'
  const densidadCeldas =
    densidad === 'compacta'
      ? '[&>tr>td]:px-3 [&>tr>td]:py-2 [&>tr>th]:px-3 [&>tr>th]:py-2'
      : ''

  return (
    <div className={cn('overflow-hidden rounded-card border border-line bg-surface shadow-e1', className)}>
      <div
        role="region"
        aria-label={`Tabla: ${etiqueta}`}
        tabIndex={0}
        className="ha-focus-ring w-full overflow-x-auto"
      >
        <table className="w-full border-collapse text-left" aria-busy={estado === 'cargando' || undefined}>
          <caption className="sr-only">{etiqueta}</caption>
          <thead className="bg-surface-muted">{cabecera}</thead>

          {estado === 'listo' ? (
            <tbody className={cn('divide-y divide-line', densidadCeldas)}>{children}</tbody>
          ) : null}

          {estado === 'cargando' ? (
            <tbody className={cn('divide-y divide-line', densidadCeldas)}>
              {Array.from({ length: Math.max(1, filasEsqueleto) }).map((_valor, indice) => (
                <tr key={indice} className={alturaFila}>
                  {Array.from({ length: columnas }).map((_celda, columna) => (
                    <td key={columna} className="px-4 py-3">
                      <Esqueleto
                        forma="linea"
                        className={ANCHOS_ESQUELETO[(indice + columna) % ANCHOS_ESQUELETO.length]}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ) : null}

          {estado === 'vacio' ? (
            <tbody>
              <tr>
                <td colSpan={columnas} className="p-0">
                  <EstadoVacio
                    compacto
                    titulo={tituloVacio}
                    descripcion={descripcionVacio}
                    accion={accionVacio}
                    icono="inbox"
                  />
                </td>
              </tr>
            </tbody>
          ) : null}

          {estado === 'error' ? (
            <tbody>
              <tr>
                <td colSpan={columnas} className="p-0">
                  <EstadoError compacto descripcion={descripcionError} onReintentar={onReintentar} />
                </td>
              </tr>
            </tbody>
          ) : null}
        </table>
      </div>
    </div>
  )
}

export interface PropiedadesFilaTabla extends HTMLAttributes<HTMLTableRowElement> {
  /** Fila seleccionada: fondo de acento suave y casilla marcada por el consumidor. */
  seleccionada?: boolean
}

export function FilaTabla({ seleccionada = false, className, ...resto }: PropiedadesFilaTabla) {
  return (
    <tr
      {...resto}
      aria-selected={seleccionada || undefined}
      className={cn(
        'group transition-colors duration-fast',
        seleccionada ? 'bg-gold-100' : 'hover:bg-sunken',
        className,
      )}
    />
  )
}

export interface PropiedadesColumnaTabla extends ThHTMLAttributes<HTMLTableCellElement> {
  alineacion?: AlineacionTabla
  ordenable?: boolean
  orden?: 'asc' | 'desc' | false
  onOrdenar?: () => void
  /** Fija la columna a la derecha en tablas con desplazamiento horizontal. */
  fija?: boolean
}

export function ColumnaTabla({
  alineacion = 'izquierda',
  ordenable = false,
  orden = false,
  onOrdenar,
  fija = false,
  className,
  children,
  ...resto
}: PropiedadesColumnaTabla) {
  const ariaSort =
    ordenable && orden ? (orden === 'asc' ? 'ascending' : 'descending') : ordenable ? 'none' : undefined

  const icono = orden === 'asc' ? 'arrow_upward' : orden === 'desc' ? 'arrow_downward' : 'unfold_more'

  return (
    <th
      {...resto}
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        'h-10 border-b border-line bg-surface-muted px-4 text-overline whitespace-nowrap text-fg-muted',
        ALINEACIONES[alineacion],
        fija && 'sticky right-0 z-sticky',
        className,
      )}
    >
      {ordenable && onOrdenar ? (
        <button
          type="button"
          onClick={onOrdenar}
          className={cn(
            'ha-focus-ring flex w-full items-center gap-1 rounded-xs',
            alineacion === 'derecha' ? 'justify-end' : alineacion === 'centro' ? 'justify-center' : 'justify-start',
          )}
        >
          <span>{children}</span>
          <Icono nombre={icono} tamano="sm" />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

export interface PropiedadesCeldaTabla extends HTMLAttributes<HTMLTableCellElement> {
  alineacion?: AlineacionTabla
  /** Cifra o importe: alineación derecha y cifras tabulares. */
  numerica?: boolean
  /** Fija la celda a la derecha en tablas con desplazamiento horizontal. */
  fija?: boolean
  /** La celda identifica la fila y se emite como `<th scope="row">`. */
  cabeceraFila?: boolean
  colSpan?: number
  scope?: 'row' | 'col' | 'rowgroup' | 'colgroup'
}

export function CeldaTabla({
  alineacion = 'izquierda',
  numerica = false,
  fija = false,
  cabeceraFila = false,
  colSpan,
  scope,
  className,
  children,
  ...resto
}: PropiedadesCeldaTabla) {
  const clases = cn(
    'px-4 py-3 align-middle text-body-sm text-fg-strong',
    ALINEACIONES[alineacion],
    numerica && 'ha-numeric text-right',
    fija && 'sticky right-0 z-sticky bg-surface group-hover:bg-sunken',
    className,
  )

  if (cabeceraFila) {
    return (
      <th {...resto} scope={scope ?? 'row'} colSpan={colSpan} className={cn('font-medium', clases)}>
        {children}
      </th>
    )
  }

  return (
    <td {...resto} colSpan={colSpan} className={clases}>
      {children}
    </td>
  )
}
