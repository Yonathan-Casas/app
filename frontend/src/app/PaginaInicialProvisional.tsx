/**
 * Marcador de posición temporal de la ruta `/`.
 *
 * No representa ninguna pantalla aprobada: existe solo para comprobar que el
 * esqueleto (Vite + React Router + Tailwind) arranca. Lo sustituye el agente de
 * Navegación junto con el agente de Dashboard.
 */
export function PaginaInicialProvisional() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <p className="max-w-md text-center text-sm text-neutral-500">
        Base inicial del frontend de Hotel Aurea. Las pantallas administrativas se
        incorporarán en las siguientes etapas.
      </p>
    </main>
  )
}
