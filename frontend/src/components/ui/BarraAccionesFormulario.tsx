import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface PropiedadesBarraAccionesFormulario {
  /** Acción principal (guardar). En móvil se estira a ancho completo. */
  accionPrincipal: ReactNode
  /** Acción secundaria (cancelar). Queda debajo de la principal en móvil. */
  accionSecundaria?: ReactNode
  /**
   * `true` por omisión: en pantallas < 768 px la barra se fija al pie con
   * `sticky`, fondo de superficie y borde superior. En formularios cuyo
   * encabezado ya contiene las acciones, se pasa `false`.
   */
  fijaEnMovil?: boolean
  className?: string
}

/**
 * Barra de acciones de formulario (§10).
 *
 * - Escritorio: acciones alineadas a la derecha.
 * - Celular: barra fija al pie, respetando `env(safe-area-inset-bottom)`.
 *   El contenido de la página debe reservar espacio inferior (p. ej. `pb-24`)
 *   para no quedar oculto tras la barra.
 * - No captura el foco: los botones conservan el orden del documento.
 */
export function BarraAccionesFormulario({
  accionPrincipal,
  accionSecundaria,
  fijaEnMovil = true,
  className,
}: PropiedadesBarraAccionesFormulario) {
  return (
    <div
      className={cn(
        'flex flex-col-reverse gap-2 md:flex-row md:items-center md:justify-end md:gap-3',
        fijaEnMovil &&
          'ha-pb-area-segura max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-sticky max-md:border-t max-md:border-line max-md:bg-surface max-md:px-4 max-md:pt-3 max-md:shadow-e3',
        className,
      )}
    >
      {accionSecundaria ? <div className="md:order-1">{accionSecundaria}</div> : null}
      <div className="flex flex-col md:order-2 md:block">{accionPrincipal}</div>
    </div>
  )
}
