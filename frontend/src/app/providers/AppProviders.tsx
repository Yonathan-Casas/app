import type { ReactNode } from 'react'
import { ProveedorSesion } from '@/features/auth/contexto-sesion'

interface AppProvidersProps {
  children: ReactNode
}

/**
 * Punto único de composición de proveedores globales.
 *
 * Monta el proveedor de sesión (cookie httpOnly + permisos efectivos) por
 * encima de toda la aplicación, incluido el enrutador.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return <ProveedorSesion>{children}</ProveedorSesion>
}
