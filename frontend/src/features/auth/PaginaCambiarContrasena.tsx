import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import {
  AvisoEnLinea,
  BarraAccionesFormulario,
  Boton,
  CampoTexto,
  EncabezadoPagina,
} from '@/components/ui'
import { authService } from '@/services/auth.service'
import { ErrorApi } from '@/services/http'
import { useSesion } from './contexto-sesion'

const MINIMO = 8

function validarContrasena(valor: string): string | null {
  if (valor.length < MINIMO) return `La contraseña debe tener al menos ${MINIMO} caracteres.`
  if (!/[A-Za-z]/.test(valor)) return 'La contraseña debe incluir al menos una letra.'
  if (!/[0-9]/.test(valor)) return 'La contraseña debe incluir al menos un número.'
  return null
}

/**
 * Pantalla de primer acceso y cambio de contraseña.
 *
 * Durante el primer acceso (`debeCambiarContrasena = true`) el resto de rutas
 * queda bloqueado por `RutaProtegida` hasta completar este formulario.
 */
export function PaginaCambiarContrasena() {
  const { sesion, recargarSesion } = useSesion()
  const navegar = useNavigate()
  const esPrimerAcceso = sesion?.debeCambiarContrasena === true

  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)

    const errorPolitica = validarContrasena(nueva)
    if (errorPolitica) {
      setError(errorPolitica)
      return
    }
    if (nueva !== confirmacion) {
      setError('La confirmación no coincide con la nueva contraseña.')
      return
    }
    if (actual.length === 0) {
      setError('Escribe tu contraseña actual.')
      return
    }

    setEnviando(true)
    try {
      await authService.cambiarContrasena({ contrasenaActual: actual, nuevaContrasena: nueva })
      await recargarSesion()
      navegar('/', { replace: true })
    } catch (fallo) {
      setError(
        fallo instanceof ErrorApi
          ? fallo.message
          : 'No se pudo cambiar la contraseña. Inténtalo de nuevo.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="min-h-dvh bg-canvas px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        <EncabezadoPagina
          titulo={esPrimerAcceso ? 'Establece tu contraseña personal' : 'Cambiar contraseña'}
          descripcion={
            esPrimerAcceso
              ? 'Por seguridad, debes reemplazar la contraseña temporal antes de continuar.'
              : 'Actualiza la contraseña de tu cuenta.'
          }
        />

        <form
          noValidate
          onSubmit={manejarEnvio}
          aria-busy={enviando || undefined}
          className="space-y-4 rounded-card border border-line bg-surface p-6 shadow-e2"
        >
          <CampoTexto
            etiqueta={esPrimerAcceso ? 'Contraseña temporal' : 'Contraseña actual'}
            type="password"
            value={actual}
            onChange={(evento) => setActual(evento.target.value)}
            autoComplete="current-password"
            iconoIzquierda="lock"
            obligatorio
            deshabilitado={enviando}
          />
          <CampoTexto
            etiqueta="Nueva contraseña"
            type="password"
            value={nueva}
            onChange={(evento) => setNueva(evento.target.value)}
            autoComplete="new-password"
            ayuda={`Mínimo ${MINIMO} caracteres, con al menos una letra y un número.`}
            iconoIzquierda="key"
            obligatorio
            deshabilitado={enviando}
          />
          <CampoTexto
            etiqueta="Confirmar nueva contraseña"
            type="password"
            value={confirmacion}
            onChange={(evento) => setConfirmacion(evento.target.value)}
            autoComplete="new-password"
            iconoIzquierda="key"
            obligatorio
            deshabilitado={enviando}
          />

          {error ? <AvisoEnLinea variante="error">{error}</AvisoEnLinea> : null}

          <BarraAccionesFormulario
            fijaEnMovil={false}
            accionPrincipal={
              <Boton tipo="submit" cargando={enviando} iconoIzquierda="check">
                Guardar contraseña
              </Boton>
            }
          />
        </form>
      </div>
    </main>
  )
}
