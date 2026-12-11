import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Boton, Icono } from '@/components/ui'
import { useSesion } from '@/features/auth/contexto-sesion'
import { cn } from '@/utils/cn'

interface ElementoNavegacion {
  ruta: string
  etiqueta: string
  icono: string
  /** Cualquiera de estas claves habilita el elemento. */
  permisos: readonly string[]
}

const NAVEGACION: readonly ElementoNavegacion[] = [
  { ruta: '/', etiqueta: 'Dashboard', icono: 'dashboard', permisos: ['dashboard.ver'] },
  { ruta: '/reservaciones', etiqueta: 'Reservaciones', icono: 'event_available', permisos: ['reservaciones.listar'] },
  { ruta: '/calendario', etiqueta: 'Calendario', icono: 'calendar_month', permisos: ['calendario.ver'] },
  { ruta: '/recepcion', etiqueta: 'Recepción', icono: 'concierge', permisos: ['recepcion.llegadas', 'recepcion.salidas'] },
  { ruta: '/huespedes', etiqueta: 'Huéspedes', icono: 'groups', permisos: ['huespedes.listar'] },
  { ruta: '/habitaciones', etiqueta: 'Habitaciones', icono: 'king_bed', permisos: ['habitaciones.listar', 'tiposHabitacion.listar'] },
  { ruta: '/limpieza', etiqueta: 'Limpieza y mantenimiento', icono: 'cleaning_services', permisos: ['tareas.listar', 'tareas.listarPropias'] },
  { ruta: '/pagos', etiqueta: 'Pagos', icono: 'payments', permisos: ['pagos.listar'] },
  { ruta: '/servicios', etiqueta: 'Servicios', icono: 'room_service', permisos: ['servicios.listar'] },
  { ruta: '/reportes', etiqueta: 'Reportes', icono: 'analytics', permisos: ['reportes.ingresos.ver', 'reportes.ocupacion.ver', 'reportes.reservaciones.ver', 'reportes.habitaciones.ver', 'reportes.servicios.ver', 'reportes.actividades.ver'] },
  { ruta: '/personal', etiqueta: 'Personal', icono: 'badge', permisos: ['usuarios.listar'] },
  { ruta: '/notificaciones', etiqueta: 'Notificaciones', icono: 'notifications', permisos: ['notificaciones.ver'] },
  { ruta: '/configuracion', etiqueta: 'Configuración', icono: 'settings', permisos: ['configuracionHotel.ver'] },
  { ruta: '/auditoria', etiqueta: 'Auditoría', icono: 'history', permisos: ['auditoria.ver'] },
]

export function AppShell({ children }: { children: ReactNode }) {
  const { sesion, cerrarSesion, tienePermiso } = useSesion()
  const ubicacion = useLocation()
  const [menuAbierto, setMenuAbierto] = useState(false)

  useEffect(() => {
    setMenuAbierto(false)
  }, [ubicacion.pathname])

  const visibles = NAVEGACION.filter((elemento) =>
    elemento.permisos.some((clave) => tienePermiso(clave)),
  )

  async function salir() {
    await cerrarSesion()
  }

  return (
    <div className="min-h-dvh bg-canvas text-fg-strong">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-ink-950 focus:px-4 focus:py-2 focus:text-fg-inverse"
      >
        Ir al contenido
      </a>

      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 lg:px-6">
        <button
          type="button"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto((valor) => !valor)}
          className="ha-focus-ring inline-flex h-10 w-10 items-center justify-center rounded-control text-fg-strong hover:bg-sunken lg:hidden"
        >
          <Icono nombre={menuAbierto ? 'close' : 'menu'} />
        </button>

        <div className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-control bg-ink-950 text-fg-inverse">
            <Icono nombre="hotel" tamano="sm" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-body font-semibold">Hotel Aurea</p>
            <p className="truncate text-caption text-fg-muted">Administración</p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-body-sm font-medium">{sesion?.usuario.nombre}</p>
            <p className="text-caption text-fg-muted">{sesion?.usuario.perfil}</p>
          </div>
          <Boton variante="secundaria" tamano="sm" iconoIzquierda="logout" onClick={() => void salir()}>
            Salir
          </Boton>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1600px]">
        <aside
          className={cn(
            'fixed inset-y-16 left-0 z-20 w-64 overflow-y-auto border-r border-line bg-surface px-3 py-4 transition-transform duration-200 lg:static lg:block lg:translate-x-0',
            menuAbierto ? 'translate-x-0' : '-translate-x-full',
          )}
          aria-label="Navegación principal"
        >
          <nav>
            <ul className="space-y-1">
              {visibles.map((elemento) => (
                <li key={elemento.ruta}>
                  <NavLink
                    to={elemento.ruta}
                    end={elemento.ruta === '/'}
                    className={({ isActive }) =>
                      cn(
                        'ha-focus-ring flex min-h-10 items-center gap-3 rounded-control px-3 text-body-sm transition-colors duration-fast',
                        isActive
                          ? 'bg-ink-950 font-semibold text-fg-inverse'
                          : 'text-fg-strong hover:bg-sunken',
                      )
                    }
                  >
                    <Icono nombre={elemento.icono} tamano="sm" />
                    <span className="truncate">{elemento.etiqueta}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {menuAbierto ? (
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMenuAbierto(false)}
            className="fixed inset-0 z-10 bg-ink-950/40 lg:hidden"
          />
        ) : null}

        <main id="contenido-principal" className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
