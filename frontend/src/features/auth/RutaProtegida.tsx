import { Navigate, Outlet, useLocation } from 'react-router'
import { Cargador } from '@/components/ui'
import { useSesion } from './contexto-sesion'

/**
 * Protección de rutas privadas.
 *
 * - Mientras se comprueba la sesión muestra un cargador de pantalla completa.
 * - Sin sesión redirige a `/acceso` conservando el destino solicitado.
 * - Con cambio de contraseña pendiente fuerza `/primer-acceso`.
 */
export function RutaProtegida() {
  const { cargando, autenticada, sesion } = useSesion()
  const ubicacion = useLocation()

  if (cargando) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas">
        <Cargador tamano="lg" etiqueta="Comprobando la sesión" />
      </div>
    )
  }

  if (!autenticada) {
    return <Navigate to="/acceso" replace state={{ desde: ubicacion.pathname }} />
  }

  if (sesion?.debeCambiarContrasena && ubicacion.pathname !== '/primer-acceso') {
    return <Navigate to="/primer-acceso" replace />
  }

  return <Outlet />
}
