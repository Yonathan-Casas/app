import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface PropiedadesEncabezadoPagina {
  titulo: string
  descripcion?: string
  /**
   * Migas de pan construidas por la capa de navegación (normalmente enlaces de
   * React Router). Se envuelven en `<nav aria-label="Ruta de navegación">`.
   */
  migas?: ReactNode
  /** Enlace «Volver» de las páginas de detalle, ya resuelto por navegación. */
  volver?: ReactNode
  /** Acciones de la página: una primaria y hasta dos secundarias. */
  acciones?: ReactNode
  /** Identificador del `h1` para que la pantalla pueda referenciarlo. */
  tituloId?: string
  className?: string
}

/**
 * Encabezado de página (§4.3 de `02-estructura-general.md`).
 *
 * - Un solo `h1` por pantalla, truncado si excede una línea.
 * - En escritorio, título a la izquierda y acciones a la derecha; en móvil las
 *   acciones pasan a una fila propia bajo el título.
 * - No incluye lógica de rutas ni permisos: recibe migas, enlace de vuelta y
 *   acciones ya resueltos.
 */
export function EncabezadoPagina({
  titulo,
  descripcion,
  migas,
  volver,
  acciones,
  tituloId,
  className,
}: PropiedadesEncabezadoPagina) {
  return (
    <header className={cn('mb-6 lg:mb-8', className)}>
      {migas ? (
        <nav aria-label="Ruta de navegación" className="mb-2 text-caption text-fg-muted">
          {migas}
        </nav>
      ) : null}

      {volver ? <div className="mb-2">{volver}</div> : null}

      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
        <div className="min-w-0">
          <h1 id={tituloId} className="truncate text-h1 text-fg-strong">
            {titulo}
          </h1>
          {descripcion ? (
            <p className="mt-1 max-w-[68ch] text-body-sm text-fg-muted">{descripcion}</p>
          ) : null}
        </div>

        {acciones ? (
          <div className="flex flex-wrap items-center justify-end gap-2 md:shrink-0">
            {acciones}
          </div>
        ) : null}
      </div>
    </header>
  )
}
