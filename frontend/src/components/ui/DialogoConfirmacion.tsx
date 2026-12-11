import { useRef } from 'react'
import type { ReactNode } from 'react'
import { AvisoEnLinea } from './AvisoEnLinea'
import { Boton } from './Boton'
import { Modal } from './Modal'

export type VarianteConfirmacion = 'estandar' | 'destructiva' | 'bloqueante'

export interface PropiedadesDialogoConfirmacion {
  abierto: boolean
  onCerrar: () => void
  onConfirmar: () => void
  titulo: string
  descripcion: string
  /** Identificador legible del registro afectado (p. ej. «Reservación #R-1042 · Huésped: …»). */
  registroAfectado?: string
  variante?: VarianteConfirmacion
  /** Texto descriptivo de la acción principal (verbo + objeto, nunca «Aceptar»). */
  textoConfirmar: string
  textoCancelar?: string
  /** Texto para el aviso en línea en la variante `bloqueante`. */
  advertenciaBloqueante?: string
  /** Mensaje de error si la operación falló; el diálogo permanece abierto. */
  error?: string
  cargando?: boolean
  /** Deshabilita la acción principal (p. ej. cuando falta completar el motivo obligatorio). */
  confirmarDeshabilitado?: boolean
  /** Contenido adicional como el campo de motivo obligatorio en cancelaciones. */
  children?: ReactNode
}

/**
 * Confirmación de acciones (§17) basada en `Modal` tamaño `sm`.
 *
 * - Explica la acción y el registro afectado antes de confirmar.
 * - En variantes `destructiva` y `bloqueante`, el foco inicial recae en el
 *   botón secundario («Volver») para evitar confirmaciones accidentales.
 * - Respeta las reglas de conservación histórica: nunca presenta la eliminación
 *   física como acción predeterminada.
 */
export function DialogoConfirmacion({
  abierto,
  onCerrar,
  onConfirmar,
  titulo,
  descripcion,
  registroAfectado,
  variante = 'estandar',
  textoConfirmar,
  textoCancelar = 'Volver',
  advertenciaBloqueante = 'Esta acción registrará el cambio en el historial y no podrá revertirse desde este flujo.',
  error,
  cargando = false,
  confirmarDeshabilitado = false,
  children,
}: PropiedadesDialogoConfirmacion) {
  const refBotonCancelar = useRef<HTMLButtonElement | null>(null)
  const esPeligro = variante === 'destructiva' || variante === 'bloqueante'

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={titulo}
      descripcion={descripcion}
      tamano="sm"
      bloqueado={cargando}
      focoInicialRef={esPeligro ? refBotonCancelar : undefined}
      pie={
        <>
          <Boton
            ref={refBotonCancelar}
            variante="secundaria"
            deshabilitado={cargando}
            onClick={onCerrar}
          >
            {textoCancelar}
          </Boton>
          <Boton
            variante={esPeligro ? 'peligro' : 'primaria'}
            cargando={cargando}
            deshabilitado={confirmarDeshabilitado}
            onClick={onConfirmar}
          >
            {textoConfirmar}
          </Boton>
        </>
      }
    >
      <div className="space-y-4">
        {registroAfectado ? (
          <div className="rounded-control border border-line bg-sunken px-3 py-2.5 text-body-sm font-medium text-fg-strong">
            {registroAfectado}
          </div>
        ) : null}

        {variante === 'bloqueante' ? (
          <AvisoEnLinea variante="advertencia">{advertenciaBloqueante}</AvisoEnLinea>
        ) : null}

        {children}

        {error ? <AvisoEnLinea variante="error">{error}</AvisoEnLinea> : null}
      </div>
    </Modal>
  )
}
