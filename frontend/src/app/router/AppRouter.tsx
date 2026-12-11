import { Navigate, Outlet, Route, Routes } from 'react-router'
import { AppShell } from '@/app/layout/AppShell'
import { PaginaAcceso } from '@/features/auth/PaginaAcceso'
import { PaginaCambiarContrasena } from '@/features/auth/PaginaCambiarContrasena'
import { RutaProtegida } from '@/features/auth/RutaProtegida'
import { PaginaAuditoria } from '@/features/auditoria/PaginaAuditoria'
import { PaginaCalendario } from '@/features/calendario/PaginaCalendario'
import { PaginaConfiguracion } from '@/features/configuracion/PaginaConfiguracion'
import { PaginaDashboard } from '@/features/dashboard/PaginaDashboard'
import { PaginaHabitaciones } from '@/features/habitaciones/PaginaHabitaciones'
import { PaginaHuespedes } from '@/features/huespedes/PaginaHuespedes'
import { PaginaHuespedDetalle } from '@/features/huespedes/PaginaHuespedDetalle'
import { PaginaLimpieza } from '@/features/tareas/PaginaLimpieza'
import { PaginaNotificaciones } from '@/features/notificaciones/PaginaNotificaciones'
import { PaginaPagos } from '@/features/pagos/PaginaPagos'
import { PaginaPersonal } from '@/features/usuarios/PaginaPersonal'
import { PaginaRecepcion } from '@/features/recepcion/PaginaRecepcion'
import { PaginaReportes } from '@/features/reportes/PaginaReportes'
import { PaginaReservaciones } from '@/features/reservaciones/PaginaReservaciones'
import { PaginaServicios } from '@/features/servicios/PaginaServicios'

/** Árbol de rutas de la aplicación administrativa. */
export function AppRouter() {
  return (
    <Routes>
      <Route path="/acceso" element={<PaginaAcceso />} />

      <Route element={<RutaProtegida />}>
        <Route path="/primer-acceso" element={<PaginaCambiarContrasena />} />

        <Route
          element={
            <AppShell>
              <Outlet />
            </AppShell>
          }
        >
          <Route index element={<PaginaDashboard />} />
          <Route path="reservaciones" element={<PaginaReservaciones />} />
          <Route path="calendario" element={<PaginaCalendario />} />
          <Route path="recepcion" element={<PaginaRecepcion />} />
          <Route path="huespedes" element={<PaginaHuespedes />} />
          <Route path="huespedes/:id" element={<PaginaHuespedDetalle />} />
          <Route path="habitaciones" element={<PaginaHabitaciones />} />
          <Route path="limpieza" element={<PaginaLimpieza />} />
          <Route path="pagos" element={<PaginaPagos />} />
          <Route path="servicios" element={<PaginaServicios />} />
          <Route path="reportes" element={<PaginaReportes />} />
          <Route path="personal" element={<PaginaPersonal />} />
          <Route path="notificaciones" element={<PaginaNotificaciones />} />
          <Route path="configuracion" element={<PaginaConfiguracion />} />
          <Route path="auditoria" element={<PaginaAuditoria />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
