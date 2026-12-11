import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { RespuestaSesion, SolicitudLogin } from '@/types/dto'
import { authService } from '@/services/auth.service'

/**
 * Vigencia de la sesión por inactividad (decisión aprobada: 30 minutos).
 * El temporizador reinicia con actividad del usuario y, al expirar, cierra la
 * sesión en el backend y limpia el estado local.
 */
const INACTIVIDAD_MS = 30 * 60 * 1000
const COMPROBACION_MS = 30 * 1000

export interface ValorSesion {
  sesion: RespuestaSesion | null
  cargando: boolean
  autenticada: boolean
  iniciarSesion: (solicitud: SolicitudLogin) => Promise<void>
  cerrarSesion: () => Promise<void>
  recargarSesion: () => Promise<void>
  tienePermiso: (clave: string) => boolean
}

const ContextoSesion = createContext<ValorSesion | null>(null)

/** Proveedor global de sesión. La sesión vive en la cookie httpOnly del backend. */
export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<RespuestaSesion | null>(null)
  const [cargando, setCargando] = useState(true)
  const ultimaActividad = useRef(Date.now())

  const recargarSesion = useCallback(async () => {
    try {
      const actual = await authService.consultarSesion()
      setSesion(actual)
    } catch {
      setSesion(null)
    }
  }, [])

  useEffect(() => {
    let activo = true
    void (async () => {
      try {
        const actual = await authService.consultarSesion()
        if (activo) setSesion(actual)
      } catch {
        if (activo) setSesion(null)
      } finally {
        if (activo) setCargando(false)
      }
    })()
    return () => {
      activo = false
    }
  }, [])

  const iniciarSesion = useCallback(async (solicitud: SolicitudLogin) => {
    const actual = await authService.iniciarSesion(solicitud)
    ultimaActividad.current = Date.now()
    setSesion(actual)
  }, [])

  const cerrarSesion = useCallback(async () => {
    try {
      await authService.cerrarSesion()
    } catch {
      // El cierre local debe completarse aunque falle la red.
    }
    setSesion(null)
  }, [])

  const tienePermiso = useCallback(
    (clave: string): boolean => {
      if (!sesion) return false
      if (sesion.usuario.perfil === 'Administrador') return true
      return sesion.permisos.includes(clave)
    },
    [sesion],
  )

  useEffect(() => {
    if (!sesion) return
    const marcarActividad = () => {
      ultimaActividad.current = Date.now()
    }
    const eventos: ReadonlyArray<keyof WindowEventMap> = [
      'mousemove',
      'keydown',
      'click',
      'touchstart',
      'scroll',
    ]
    eventos.forEach((evento) => window.addEventListener(evento, marcarActividad, { passive: true }))

    const temporizador = window.setInterval(() => {
      if (Date.now() - ultimaActividad.current >= INACTIVIDAD_MS) {
        void cerrarSesion()
      }
    }, COMPROBACION_MS)

    return () => {
      eventos.forEach((evento) => window.removeEventListener(evento, marcarActividad))
      window.clearInterval(temporizador)
    }
  }, [sesion, cerrarSesion])

  const valor = useMemo<ValorSesion>(
    () => ({
      sesion,
      cargando,
      autenticada: sesion !== null,
      iniciarSesion,
      cerrarSesion,
      recargarSesion,
      tienePermiso,
    }),
    [sesion, cargando, iniciarSesion, cerrarSesion, recargarSesion, tienePermiso],
  )

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>
}

/** Acceso al estado de sesión y a los permisos efectivos del usuario. */
export function useSesion(): ValorSesion {
  const valor = useContext(ContextoSesion)
  if (!valor) {
    throw new Error('useSesion debe utilizarse dentro de ProveedorSesion.')
  }
  return valor
}
