import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import {
  AvisoEnLinea,
  BarraAccionesFormulario,
  Boton,
  CampoTexto,
} from '@/components/ui'
import { ErrorApi } from '@/services/http'
import { useSesion } from './contexto-sesion'

interface EstadoNavegacion {
  desde?: string
}

/** Pantalla pública de acceso de empleados (`/acceso`). */
export function PaginaAcceso() {
  const { autenticada, cargando, iniciarSesion } = useSesion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const [usuario, setUsuario] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const estado = ubicacion.state as EstadoNavegacion | null
  const destino = estado?.desde && estado.desde !== '/acceso' ? estado.desde : '/'

  if (!cargando && autenticada) {
    return <Navigate to={destino} replace />
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError(null)

    if (usuario.trim().length === 0 || contrasena.length === 0) {
      setError('Escribe tu usuario y tu contraseña para continuar.')
      return
    }

    setEnviando(true)
    try {
      await iniciarSesion({ usuario: usuario.trim(), contrasena })
      navegar(destino, { replace: true })
    } catch (fallo) {
      const mensaje =
        fallo instanceof ErrorApi
          ? fallo.estado === 401
            ? 'Usuario o contraseña incorrectos.'
            : fallo.message
          : 'No se pudo iniciar sesión. Revisa tu conexión e inténtalo de nuevo.'
      setError(mensaje)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-overline text-fg-accent">Hotel Aurea</p>
          <h1 className="mt-1 text-h1 text-fg-strong">Administración</h1>
          <p className="mt-2 text-body-sm text-fg-muted">
            Acceso exclusivo para personal autorizado.
          </p>
        </div>

        <form
          noValidate
          onSubmit={manejarEnvio}
          aria-busy={enviando || undefined}
          className="space-y-4 rounded-card border border-line bg-surface p-6 shadow-e2"
        >
          <CampoTexto
            etiqueta="Usuario o correo"
            value={usuario}
            onChange={(evento) => setUsuario(evento.target.value)}
            autoComplete="username"
            iconoIzquierda="person"
            obligatorio
            deshabilitado={enviando}
            autoFocus
          />

          <CampoTexto
            etiqueta="Contraseña"
            type="password"
            value={contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
            autoComplete="current-password"
            iconoIzquierda="lock"
            obligatorio
            deshabilitado={enviando}
          />

          {error ? <AvisoEnLinea variante="error">{error}</AvisoEnLinea> : null}

          <BarraAccionesFormulario
            fijaEnMovil={false}
            accionPrincipal={
              <Boton tipo="submit" cargando={enviando} anchoCompleto iconoIzquierda="login">
                Iniciar sesión
              </Boton>
            }
          />
        </form>

        <p className="mt-4 text-center text-caption text-fg-muted">
          La sesión se cierra automáticamente tras 30 minutos de inactividad.
        </p>
      </div>
    </main>
  )
}
