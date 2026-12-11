import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  AvisoEnLinea,
  BarraAccionesFormulario,
  Boton,
  CampoTexto,
  Formulario,
} from '@/components/ui'
import { ErrorApi } from '@/services/http'
import type { HuespedApi, SolicitudActualizarHuesped, SolicitudCrearHuesped } from '@/types/dto'

export interface ValoresHuesped {
  nombreCompleto: string
  telefono: string
  correo: string
  tipoDocumento: string
  numeroDocumento: string
}

const VACIOS: ValoresHuesped = {
  nombreCompleto: '',
  telefono: '',
  correo: '',
  tipoDocumento: '',
  numeroDocumento: '',
}

function valoresDesde(huesped?: HuespedApi | null): ValoresHuesped {
  if (!huesped) return VACIOS
  return {
    nombreCompleto: huesped.nombreCompleto,
    telefono: huesped.telefono,
    correo: huesped.correo ?? '',
    tipoDocumento: huesped.tipoDocumento ?? '',
    numeroDocumento: huesped.numeroDocumento ?? '',
  }
}

/** Formulario de alta y edición de huéspedes (sin credenciales de acceso). */
export function FormularioHuesped({
  huesped,
  onGuardar,
  onCancelar,
  textoAccion = 'Guardar huésped',
}: {
  huesped?: HuespedApi | null
  onGuardar: (solicitud: SolicitudCrearHuesped | SolicitudActualizarHuesped) => Promise<void>
  onCancelar: () => void
  textoAccion?: string
}) {
  const [valores, setValores] = useState<ValoresHuesped>(() => valoresDesde(huesped))
  const [errores, setErrores] = useState<Partial<Record<keyof ValoresHuesped, string>>>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo: keyof ValoresHuesped, valor: string) => {
    setValores((actual) => ({ ...actual, [campo]: valor }))
    setErrores((actual) => ({ ...actual, [campo]: undefined }))
  }

  function validar(): boolean {
    const nuevos: Partial<Record<keyof ValoresHuesped, string>> = {}
    if (valores.nombreCompleto.trim().length < 3) {
      nuevos.nombreCompleto = 'Escribe el nombre completo (mínimo 3 caracteres).'
    }
    if (valores.telefono.trim().length < 7) {
      nuevos.telefono = 'Escribe un teléfono válido.'
    }
    if (valores.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.correo.trim())) {
      nuevos.correo = 'El correo no tiene un formato válido.'
    }
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrorGeneral(null)
    if (!validar()) return

    setEnviando(true)
    try {
      await onGuardar({
        nombreCompleto: valores.nombreCompleto.trim(),
        telefono: valores.telefono.trim(),
        correo: valores.correo.trim() || null,
        tipoDocumento: valores.tipoDocumento.trim() || null,
        numeroDocumento: valores.numeroDocumento.trim() || null,
      })
    } catch (fallo) {
      setErrorGeneral(
        fallo instanceof ErrorApi ? fallo.message : 'No se pudo guardar el huésped. Inténtalo de nuevo.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Formulario
      onEnviar={manejarEnvio}
      columnas={2}
      cargando={enviando}
      errorGeneral={errorGeneral ? <AvisoEnLinea variante="error">{errorGeneral}</AvisoEnLinea> : null}
    >
      <CampoTexto
        etiqueta="Nombre completo"
        value={valores.nombreCompleto}
        onChange={(evento) => cambiar('nombreCompleto', evento.target.value)}
        error={errores.nombreCompleto}
        autoComplete="name"
        iconoIzquierda="person"
        obligatorio
        deshabilitado={enviando}
      />
      <CampoTexto
        etiqueta="Teléfono"
        value={valores.telefono}
        onChange={(evento) => cambiar('telefono', evento.target.value)}
        error={errores.telefono}
        autoComplete="tel"
        inputMode="tel"
        iconoIzquierda="call"
        obligatorio
        deshabilitado={enviando}
      />
      <CampoTexto
        etiqueta="Correo electrónico"
        type="email"
        value={valores.correo}
        onChange={(evento) => cambiar('correo', evento.target.value)}
        error={errores.correo}
        autoComplete="email"
        iconoIzquierda="mail"
        ayuda="Opcional."
        deshabilitado={enviando}
      />
      <CampoTexto
        etiqueta="Tipo de documento"
        value={valores.tipoDocumento}
        onChange={(evento) => cambiar('tipoDocumento', evento.target.value)}
        ayuda="Opcional. Por ejemplo INE o Pasaporte."
        iconoIzquierda="badge"
        deshabilitado={enviando}
      />
      <CampoTexto
        etiqueta="Número de documento"
        value={valores.numeroDocumento}
        onChange={(evento) => cambiar('numeroDocumento', evento.target.value)}
        ayuda="Opcional."
        iconoIzquierda="tag"
        deshabilitado={enviando}
      />

      <div className="sm:col-span-2">
        <BarraAccionesFormulario
          fijaEnMovil={false}
          accionPrincipal={
            <Boton tipo="submit" cargando={enviando} iconoIzquierda="check">
              {textoAccion}
            </Boton>
          }
          accionSecundaria={
            <Boton variante="secundaria" onClick={onCancelar} deshabilitado={enviando}>
              Cancelar
            </Boton>
          }
        />
      </div>
    </Formulario>
  )
}
