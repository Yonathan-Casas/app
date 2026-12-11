import type { ReactNode } from 'react'
import { Esqueleto } from './Esqueleto'
import { EstadoError } from './EstadoError'
import { EstadoVacio } from './EstadoVacio'
import { cn } from '@/utils/cn'

export type EstadoListaRegistros = 'listo' | 'cargando' | 'vacio' | 'error'

export interface PropiedadesListaRegistros<T> {
  /** Nombre del conjunto para lectores de pantalla («Reservaciones»). */
  etiqueta: string
  elementos: readonly T[]
  /**
   * Presentación de cada registro. La estructura recomendada es:
   * identificador + estado, dos o tres datos clave y acciones de al menos 44 px.
   */
  renderItem: (elemento: T, indice: number) => ReactNode
  /** Clave estable del registro; por omisión se usa el índice. */
  claveItem?: (elemento: T, indice: number) => string | number
  estado?: EstadoListaRegistros
  /** Tarjetas de esqueleto durante la carga. */
  esqueletos?: number
  tituloVacio?: string
  descripcionVacio?: string
  accionVacio?: ReactNode
  iconoVacio?: string
  descripcionError?: string
  onReintentar?: () => void
  className?: string
}

/**
 * Lista de registros (§21): la misma colección de una tabla, presentada en
 * tarjetas para pantallas estrechas.
 *
 * - Carga: esqueletos con la forma de la tarjeta.
 * - Vacío y error: reutilizan `EstadoVacio` y `EstadoError` con sus acciones.
 * - No decide qué datos mostrar: recibe la tarjeta ya resuelta por `renderItem`.
 */
export function ListaRegistros<T>({
  etiqueta,
  elementos,
  renderItem,
  claveItem,
  estado = 'listo',
  esqueletos = 4,
  tituloVacio = 'Sin registros',
  descripcionVacio,
  accionVacio,
  iconoVacio = 'inbox',
  descripcionError,
  onReintentar,
  className,
}: PropiedadesListaRegistros<T>) {
  if (estado === 'vacio') {
    return (
      <div className={cn('rounded-card border border-line bg-surface', className)}>
        <EstadoVacio
          titulo={tituloVacio}
          descripcion={descripcionVacio}
          accion={accionVacio}
          icono={iconoVacio}
        />
      </div>
    )
  }

  if (estado === 'error') {
    return (
      <div className={cn('rounded-card border border-line bg-surface', className)}>
        <EstadoError descripcion={descripcionError} onReintentar={onReintentar} />
      </div>
    )
  }

  if (estado === 'cargando') {
    const total = Math.max(1, esqueletos)
    return (
      <ul
        aria-label={etiqueta}
        aria-busy="true"
        className={cn('space-y-3', className)}
      >
        {Array.from({ length: total }).map((_valor, indice) => (
          <li
            key={indice}
            className="rounded-card border border-line bg-surface p-4 shadow-e1"
          >
            <div className="flex items-center justify-between gap-3">
              <Esqueleto forma="linea" className="w-24" />
              <Esqueleto forma="bloque" className="h-6 w-24 rounded-pill" />
            </div>
            <Esqueleto forma="linea" className="mt-3 w-3/4" />
            <Esqueleto forma="linea" className="mt-2 w-1/2" />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul aria-label={etiqueta} className={cn('space-y-3', className)}>
      {elementos.map((elemento, indice) => (
        <li key={claveItem ? claveItem(elemento, indice) : indice}>
          {renderItem(elemento, indice)}
        </li>
      ))}
    </ul>
  )
}
