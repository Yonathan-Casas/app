import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Alias único de importaciones absolutas: '@' apunta a 'src'.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // En desarrollo, el navegador llama a `/api` en el mismo origen y Vite
    // reenvía al backend. Así la cookie de sesión `httpOnly` y el token CSRF
    // funcionan sin CORS (contrato aprobado, decisión C10).
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
