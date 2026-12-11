import { ESTILOS_ESTADO } from './estadosOficiales'
import type { EstadoOficial, FamiliaEstado } from './estadosOficiales'
import { Insignia } from './Insignia'
import type { TamanoInsignia, VarianteInsignia } from './Insignia'
import { cn } from '@/utils/cn'

const VARIANTE_POR_FAMILIA: Record<FamiliaEstado, VarianteInsignia> = {
  exito: 'exito',
  informacion: 'informacion',
  advertencia: 'advertencia',
  error: 'error',
}

export interface PropiedadesInsigniaEstado {
  estado: EstadoOficial
  tamano?: TamanoInsignia
  punto?: boolean
  /**
   * Añade «Estado: » al nombre accesible cuando el contexto no deja claro
   * que el texto es un estado.
   */
  conContexto?: boolean
  className?: string
}

/**
 * Insignia de uno de los once estados oficiales (§14).
 *
 * El nombre visible es el valor oficial exacto y el color se deriva del
 * estado, nunca del contexto. No admite variantes libres.
 */
export function InsigniaEstado({
  estado,
  tamano = 'md',
  punto = true,
  conContexto = false,
  className,
}: PropiedadesInsigniaEstado) {
  const estilo = ESTILOS_ESTADO[estado]

  return (
    <Insignia
      variante={VARIANTE_POR_FAMILIA[estilo.familia]}
      tamano={tamano}
      punto={punto}
      etiquetaAccesible={conContexto ? `Estado: ${estado}` : undefined}
      className={cn('w-fit whitespace-normal', className)}
    >
      {estado}
    </Insignia>
  )
}
