import { useId } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface PropiedadesFormulario {
  children: ReactNode
  onEnviar: (evento: FormEvent<HTMLFormElement>) => void
  /** Una columna por omisión; dos columnas desde `lg` sin campos partidos. */
  columnas?: 1 | 2
  titulo?: string
  descripcion?: string
  /** Muestra la leyenda de campos obligatorios sobre la rejilla. */
  leyendaObligatorios?: boolean
  /** Operación en curso: el formulario declara `aria-busy` y se evita el doble envío. */
  cargando?: boolean
  /** Error general que no pertenece a un campo; se coloca bajo la rejilla. */
  errorGeneral?: ReactNode
  /** Nombre accesible cuando no hay título visible. */
  etiqueta?: string
  className?: string
  /** Clases adicionales de la rejilla de campos (p. ej. un ancho máximo). */
  classNameRejilla?: string
}

/**
 * Formulario de entidad (§9).
 *
 * - Contenedor de tarjeta con una o dos columnas; en pantallas estrechas
 *   siempre es de una columna.
 * - `noValidate`: la validación la controla la pantalla; aquí solo se define
 *   dónde y cómo se muestran los mensajes.
 * - No gestiona el estado de los campos ni las reglas de negocio: recibe los
 *   controles ya compuestos (`CampoTexto`, `AreaTexto`, `Selector`…).
 */
export function Formulario({
  children,
  onEnviar,
  columnas = 1,
  titulo,
  descripcion,
  leyendaObligatorios = false,
  cargando = false,
  errorGeneral,
  etiqueta,
  className,
  classNameRejilla,
}: PropiedadesFormulario) {
  const idBase = useId()
  const idTitulo = `${idBase}-titulo`

  return (
    <form
      noValidate
      aria-labelledby={titulo ? idTitulo : undefined}
      aria-label={titulo ? undefined : etiqueta}
      aria-busy={cargando || undefined}
      onSubmit={(evento) => {
        if (cargando) {
          evento.preventDefault()
          return
        }
        onEnviar(evento)
      }}
      className={cn(
        'w-full rounded-card border border-line bg-surface p-4 shadow-e1 lg:p-6',
        columnas === 2 ? 'max-w-[960px]' : 'max-w-[720px]',
        className,
      )}
    >
      {titulo ? (
        <header className="mb-4 lg:mb-6">
          <h2 id={idTitulo} className="text-h2 text-fg-strong">
            {titulo}
          </h2>
          {descripcion ? (
            <p className="mt-1 max-w-[68ch] text-body-sm text-fg-muted">{descripcion}</p>
          ) : null}
        </header>
      ) : null}

      {leyendaObligatorios ? (
        <p className="mb-4 text-caption text-fg-muted">
          Los campos marcados con{' '}
          <span aria-hidden="true" className="text-error">
            *
          </span>{' '}
          son obligatorios.
        </p>
      ) : null}

      <div
        className={cn(
          'grid gap-4 lg:gap-5',
          columnas === 2 && 'lg:grid-cols-2 lg:gap-6',
          classNameRejilla,
        )}
      >
        {children}
      </div>

      {errorGeneral ? <div className="mt-4 lg:mt-5">{errorGeneral}</div> : null}
    </form>
  )
}
