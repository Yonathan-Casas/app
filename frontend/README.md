# Hotel Aurea · Frontend

Aplicación web administrativa de Hotel Aurea (React + Vite + TypeScript + Tailwind CSS + React Router + Animate.css).

Sistema interno: no incluye portal público, cuentas de huéspedes, reservaciones en línea ni pasarelas de pago.

## Requisitos

- Node.js compatible con Vite 8 y TypeScript 7.
- npm.

## Instalación y ejecución

```bash
npm install
npm run dev
```

El servidor de desarrollo se publica por defecto en `http://localhost:5173`.

## Compilación y verificación

```bash
npm run build     # tsc -b && vite build
npm run preview   # sirve la compilación de producción
npm run lint      # oxlint
npx tsc -b        # comprobación de tipos
```

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/app` | Router y proveedores globales del esqueleto. |
| `src/features` | Un subdirectorio por módulo administrativo. |
| `src/components` | Componentes compartidos. `src/components/ui` pertenece a Diseño UI. |
| `src/services` | Acceso a datos. Sin contratos de API todavía. |
| `src/hooks` | Hooks reutilizables. |
| `src/types` | Tipos de dominio y estados oficiales. |
| `src/utils` | Utilidades sin lógica de negocio. |
| `src/styles` | Tokens visuales de Diseño UI. |
| `src/index.css` | Importación de Tailwind y base mínima. |

Las importaciones absolutas usan el alias `@`, que apunta a `src` (configurado en `vite.config.ts` y `tsconfig.app.json`).

## Documentación

- Arquitectura frontend, entidades, contratos, convenciones y mapa de rutas:
  `../docs/frontend/arquitectura/arquitectura-frontend.md`.
- Fuente de verdad funcional: `../arquitectura-hotel-aurea.md`.
- Coordinación con backend: `../docs/coordinacion/README.md`.

## Nota sobre el estado actual

El esqueleto solo publica una ruta provisional `/` con un marcador de posición. La navegación, la autenticación, el dashboard y los módulos se incorporan en etapas posteriores por sus agentes responsables.
