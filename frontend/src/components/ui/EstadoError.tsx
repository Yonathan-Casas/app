import { Boton } from './Boton'
import { Icono } from './Icono'
import { cn } from '@/utils/cn'

export interface PropiedadesEstadoError {
  titulo?: string
  descripcion?: string
  /** Solo se muestra si la operación es segura de repetir. */
  onReintentar?: () => void
  /** Identificador de la solicitud, solo si el backend lo entrega. */
  referencia?: string
  compacto?: boolean
  className?: string
}

/**
 * Estado de error (§27): lenguaje claro, sin detalles técnicos y con salida.
 * No sustituye la pantalla completa cuando el error es de una sola sección.
 */
export function EstadoError({
  titulo = 'No se pudo cargar la información',
  descripcion = 'Intenta de nuevo. Si el problema continúa, avisa a un administrador.',
  onReintentar,
  referencia,
  compacto = false,
  className,
}: PropiedadesEstadoError) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center px-4 text-center',
        compacto ? 'py-6' : 'py-12',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex items-center justify-center rounded-pill bg-error-soft text-error',
          compacto ? 'h-10 w-10' : 'h-14 w-14',
        )}
      >
        <Icono nombre="error" tamano={compacto ? 'md' : 'xl'} />
      </span>

      <h3 className="mt-4 text-h3 text-fg-strong">{titulo}</h3>

      <p className="mt-1.5 max-w-[48ch] text-body-sm text-fg-muted">{descripcion}</p>

      {onReintentar ? (
        <div className="mt-4">
          <Boton variante="secundaria" tamano="sm" iconoIzquierda="refresh" onClick={onReintentar}>
            Reintentar
          </Boton>
        </div>
      ) : null}

      {referencia ? <p className="mt-3 text-caption text-fg-muted">Referencia: {referencia}</p> : null}
    </div>
  )
}
