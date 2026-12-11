import { Navigate, Outlet, Route, Routes } from 'react-router'
import { AppShell } from '@/app/layout/AppShell'
import { PaginaAcceso } from '@/features/auth/PaginaAcceso'
import { PaginaCambiarContrasena } from '@/features/auth/PaginaCambiarContrasena'
import { RutaProtegida } from '@/features/auth/RutaProtegida'
import { PaginaDashboard } from '@/features/dashboard/PaginaDashboard'
import { PaginaHuespedes } from '@/features/huespedes/PaginaHuespedes'
import { PaginaHuespedDetalle } from '@/features/huespedes/PaginaHuespedDetalle'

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
          <Route path="huespedes" element={<PaginaHuespedes />} />
          <Route path="huespedes/:id" element={<PaginaHuespedDetalle />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
