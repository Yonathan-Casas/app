# Arquitectura frontend · Hotel Aurea

- **Proyecto:** sistema web administrativo de Hotel Aurea.
- **Autor:** Agente Arquitecto Frontend (encargo F1-A, continuación).
- **Fecha:** 10 de diciembre de 2026.
- **Fuente de verdad:** `arquitectura-hotel-aurea.md` (raíz del repositorio). Este documento no
  redefine requisitos funcionales: los organiza técnicamente.
- **Alcance de este documento:** base técnica del frontend (estructura, tipos de dominio,
  convenciones, mapa de rutas y propiedad de archivos). Los contratos de API, los contratos de
  formularios y las reglas de datos de prueba se publican en
  `docs/frontend/arquitectura/contratos-y-formularios.md`.

## 1. Estado de los elementos publicados

| Elemento | Estado |
|---|---|
| Estructura de carpetas de `src` | Aprobado por el encargo, implementado |
| Alias `@` → `src` | Implementado y verificado |
| Tailwind CSS + fuente base Montserrat | Implementado y verificado |
| Esqueleto con `BrowserRouter` y ruta `/` provisional | Implementado y verificado |
| Estados oficiales (sección 5.1 del documento maestro) | Aprobados, publicados en tipos |
| Tipos de dominio | Publicados como **v1 provisional** (ver §6.3) |
| Mapa de rutas | **Propuesto** (no implementado; lo implementa Navegación) |
| Contratos de API (DTO) | **Publicados y aprobados** en `src/types/dto/**` (ver `contratos-y-formularios.md`) |
| Contratos de servicios (cliente HTTP) | **Propuesta** (no implementada; la implementa Integrador API) |
| Contratos de formularios | **Definidos** en `contratos-y-formularios.md` §6 |
| Datos de prueba | **Reglas publicadas; ningún dato creado** |
| Tokens visuales (color, espaciado, sombras) | **Pendiente**, responsabilidad de Diseño UI |

La skill UI-UX-Pro-Max **no está disponible** en este entorno; no se utilizó. No se instalaron
dependencias fuera del stack aprobado.

## 2. Alcance

El frontend cubre exclusivamente los trece módulos administrativos aprobados:
Inicio/Dashboard, Reservaciones, Huéspedes, Habitaciones, Recepción, Pagos, Limpieza y
mantenimiento, Personal y usuarios, Servicios adicionales, Reportes, Configuración del hotel,
Notificaciones e Historial de actividad y auditoría.

No se contempla: portal público, cuentas de huéspedes, registro público, reservaciones en línea,
sincronización con plataformas externas, aplicación móvil, pasarelas de pago ni facturación
electrónica.

## 3. Stack y versiones instaladas

Versiones exactas resueltas por `npm ls --depth=0` (10/12/2026), dentro de los rangos declarados
en `package.json`.

### 3.1 Stack aprobado incorporado en este encargo

| Paquete | Versión | Ubicación | Uso |
|---|---|---|---|
| `react-router` | 8.5.4 | dependencies | Enrutamiento (`BrowserRouter`, `Routes`, `Route`). |
| `tailwindcss` | 4.3.5 | dependencies | Utilidades CSS. |
| `@tailwindcss/vite` | 4.3.5 | dependencies | Complemento de Tailwind para Vite. |
| `animate.css` | 4.1.1 | dependencies | Animaciones por clase CSS (`animate__animated`, `animate__fadeIn`, …). |

### 3.2 Dependencias que trajo la plantilla oficial

| Paquete | Versión | Ubicación |
|---|---|---|
| `react` | 19.3.1 | dependencies |
| `react-dom` | 19.3.1 | dependencies |
| `vite` | 8.4.2 | devDependencies |
| `typescript` | 7.0.2 | devDependencies |
| `@vitejs/plugin-react` | 6.3.1 | devDependencies |
| `@types/react` | 19.3.3 | devDependencies |
| `@types/react-dom` | 19.3.0 | devDependencies |
| `@types/node` | 26.6.12 | devDependencies |
| `oxlint` | 1.97.0 | devDependencies |

**Nota sobre versiones.** `react-router` se instaló en su versión 8, que es la línea actual del
paquete y resuelve `BrowserRouter`, `Routes`, `Route` y `Navigate` desde el módulo principal (ya no
se requiere `react-router-dom`). No hubo conflictos de compatibilidad con React 19.3.1 ni con
Vite 8.4.2 y no se usaron `--force` ni `--legacy-peer-deps`. `tailwindcss` y `@tailwindcss/vite`
comparten la línea 4.3.x, que es la integración oficial con Vite.

`animate.css` se importa una sola vez en `src/main.tsx` (`import 'animate.css'`), antes de
`src/index.css`, para que los estilos base de Tailwind tengan prioridad. Las clases de animación
las aplica Diseño UI; la base no impone ninguna.

### 3.3 Configuración regional

Idioma español, moneda `MXN`, zona horaria `America/Mexico_City` (documento maestro, secciones 8.7
y 19). Se reflejan en `index.html` (`lang="es"`), en los tipos `FechaISO`, `FechaHoraISO`,
`HoraLocal`, `ImporteMXN` y `ConfiguracionHotel`.

## 4. Estructura de carpetas

```
frontend/
├─ index.html                  # lang="es", título, descripción y Google Fonts
├─ vite.config.ts              # plugins react + tailwindcss, alias @ -> src
├─ tsconfig.app.json           # paths @/* y opciones estrictas de la plantilla
├─ package.json
└─ src/
   ├─ main.tsx                 # StrictMode > BrowserRouter > AppProviders > AppRouter
   ├─ index.css                # @import "tailwindcss" + token --font-sans + base mínima
   ├─ app/                     # esqueleto de aplicación
   │  ├─ router/AppRouter.tsx  # rutas (hoy: solo `/` provisional)
   │  ├─ providers/AppProviders.tsx  # composición de proveedores globales
   │  └─ PaginaInicialProvisional.tsx
   ├─ types/                   # tipos de dominio y estados oficiales
   │  ├─ index.ts              # barrel único de tipos
   │  ├─ comunes.ts            # Identificador, fechas, hora, ImporteMXN
   │  ├─ roles.ts              # UsuarioSistema, RolUsuario, Permiso, ModuloSistema
   │  ├─ huespedes.ts
   │  ├─ habitaciones.ts
   │  ├─ reservaciones.ts
   │  ├─ servicios.ts
   │  ├─ pagos.ts
   │  ├─ personal.ts
   │  ├─ tareas.ts
   │  ├─ notificaciones.ts
   │  ├─ auditoria.ts
   │  └─ configuracion.ts
   ├─ services/                # acceso a datos (sin contratos todavía)
   ├─ hooks/                   # hooks reutilizables
   ├─ components/              # componentes compartidos
   │  └─ ui/                   # sistema de componentes de Diseño UI
   ├─ features/                # un subdirectorio por módulo administrativo
   │  ├─ auth/  dashboard/  reservaciones/  huespedes/  habitaciones/
   │  ├─ recepcion/  pagos/  limpieza/  personal/  servicios/
   │  └─ reportes/  configuracion/  notificaciones/  auditoria/
   ├─ styles/                  # tokens visuales de Diseño UI
   └─ utils/                   # utilidades sin reglas de negocio
```

Las carpetas sin contenido todavía llevan un `.gitkeep` para que la estructura quede versionada.
No se crearon capas adicionales (por ejemplo `store`, `context`, `api`, `lib`) porque no hay
requisito aprobado que las justifique; se añadirán solo si un contrato posterior las exige.

### 4.1 Reglas de dependencia entre capas

Dirección permitida (una capa solo importa de las capas a su derecha o de sus iguales con fines de
composición):

```
features ──▶ components ──▶ hooks ──▶ services ──▶ types
    └──────────▶ app (solo para composición)
    └──────────▶ utils, styles
```

- `types` no importa de ninguna otra capa. Solo contiene tipos; ningún valor en tiempo de ejecución.
- `services` contiene el acceso a datos y depende de `types`. Los componentes nunca importan
  servicios concretos de un módulo ajeno.
- `features/*` no importa archivos internos de otra feature. Lo compartido se promueve a
  `components`, `hooks`, `services` o `types`.
- `app` compone router y proveedores; no contiene reglas de negocio.
- Ningún componente importa datos simulados: cuando existan, se consumen a través de `services`.
- `styles` y `components/ui` son de Diseño UI; el resto de agentes los consume sin editarlos.

## 5. Convenciones de desarrollo

### 5.1 Nombres

| Elemento | Convención | Ejemplo |
|---|---|---|
| Carpetas de capa | `kebab-case` en inglés técnico, ya fijadas por el encargo (`app`, `types`, `services`, `hooks`, `components`, `features`, `styles`, `utils`) | `components/ui` |
| Carpetas de módulo | singular, en español, sin acentos | `features/reservaciones`, `features/limpieza` |
| Componentes y páginas | `PascalCase`, archivo `.tsx` con el mismo nombre, en español | `TarjetaHabitacion.tsx`, `PaginaReservaciones.tsx` |
| Hooks | `useAlgo.ts`, verbo en español, exporta `useAlgo` | `useSesion.ts`, `useReservaciones.ts` |
| Servicios | `entidad.service.ts`, exporta `entidadService` en `camelCase` | `reservaciones.service.ts` → `reservacionesService` |
| Utilidades | `camelCase.ts`, función con el mismo nombre | `formatearMoneda.ts` |
| Tipos e interfaces | `PascalCase`, en español, sin prefijo `I`, sin sufijo `Type` | `Reservacion`, `EstadoHabitacion` |
| Constantes | `MAYUSCULAS_CON_GUIONES` | `ESTADOS_HABITACION` |
| Uniones de estado | `Estado<Entidad>` | `EstadoReservacion` |

Los nombres de estados oficiales se escriben **exactamente** como en la sección 5.1 del documento
maestro, incluidos acentos, espacios y mayúsculas. Los identificadores de código que los representan
son cadenas literales; no se traducen ni se abrevian.

### 5.2 TypeScript

Obligatorio por la configuración vigente (`verbatimModuleSyntax`, `erasableSyntaxOnly`,
`noUnusedLocals`, `noUnusedParameters`):

- Importar tipos siempre con `import type { … } from '…'`.
- No usar `enum` de TypeScript: los estados se modelan con uniones de literales y, si se necesita
  iterar, con un arreglo `as const` paralelo.
- No dejar variables, parámetros ni exports sin usar.
- Preferir `interface` para entidades y `type` para uniones y alias.
- No usar `any`. Si un dato externo llega sin validar, se tipa como `unknown` y se valida en el
  servicio.
- Sin lógica de negocio en los tipos: los tipos describen forma, no comportamiento.

### 5.3 Importaciones

- Desde fuera del propio directorio, usar siempre el alias `@/…` (`@/types`, `@/components/ui/…`).
- Dentro del mismo directorio o de un subdirectorio inmediato, usar rutas relativas (`./`, `../`).
- No se aceptan rutas profundas tipo `../../../`; si aparecen, la pieza debe promoverse de capa.
- Los tipos de dominio se importan del barrel: `import type { Reservacion } from '@/types'`.

### 5.4 Componentes y estilos

- Un componente por archivo; funciones nombradas con `export function`, salvo `default` exigido por
  una herramienta.
- Las páginas viven en `features/<modulo>/pages` o en el archivo de ruta del módulo; los componentes
  presentacionales reutilizables, en `components/ui`.
- Tailwind es la vía de estilado. No se añaden archivos CSS por componente salvo justificación.
- Solo `src/index.css` define el token `--font-sans`. Cualquier otro token visual (color, radios,
  sombras, espaciados de marca) se declara en `src/styles` por Diseño UI.
- Las animaciones usan clases de Animate.css ya cargadas; no se instala ninguna otra librería de
  animación.

### 5.5 Estado, errores y acceso a datos

- No se define todavía una librería de estado global ni de datos: no está en el stack aprobado.
  Autenticación puede introducir contexto de React; cualquier otra solución requiere autorización.
- Los estados de interfaz obligatorios en toda consulta son: **cargando**, **vacío**, **error** y
  **con datos**. Sus nombres y contratos se fijan en la segunda parte.
- Los servicios exponen funciones asíncronas que devuelven datos tipados o lanzan un error tipado
  del dominio; los componentes no construyen URLs ni manejan `fetch` directamente.
- Los estados oficiales nunca se transforman al mostrarse ni al enviarse.

### 5.6 Accesibilidad y contenido

- Interfaz en español; textos, etiquetas y mensajes en español.
- Importes con separadores y moneda MXN; fechas en formato local de México. El formateo se hará en
  `utils` cuando se definan los contratos.
- La iconografía usa Material Symbols (Google Fonts) mediante la clase
  `.material-symbols-outlined` definida en la base. El tamaño y las variaciones son decisión de
  Diseño UI.

## 6. Entidades, tipos y estados

### 6.1 Estados oficiales (aprobados, sección 5.1)

| Ámbito | Tipo | Valores exactos |
|---|---|---|
| Habitaciones | `EstadoHabitacion` | `Disponible`, `Ocupada`, `En limpieza`, `En mantenimiento` |
| Reservaciones | `EstadoReservacion` | `Pendiente de llegada`, `En estancia`, `Finalizada`, `Cancelada` |
| Tareas | `EstadoTarea` | `Pendiente`, `En proceso`, `Completada` |

Los tres ámbitos son independientes. Ningún archivo del frontend usa otros valores; los términos
`Limpieza`, `Mantenimiento`, `En progreso`, `Libre` o similares **no** se usan como estados.

### 6.2 Entidades publicadas

| Entidad | Archivo | Campos principales | Obligatorios | Relaciones |
|---|---|---|---|---|
| `UsuarioSistema` | `types/roles.ts` | `id`, `nombreCompleto`, `rol`, `permisos`, `activo`, `debeCambiarContrasena`, `correoElectronico?`, `creadoEn?`, `actualizadoEn?` | Todos salvo los marcados con `?` | `rol` → `RolUsuario`; `permisos` → `Permiso[]` |
| `RolUsuario` | `types/roles.ts` | `Administrador`, `Recepcionista`, `Limpieza`, `Mantenimiento` | — | Referenciado por `UsuarioSistema` y `Personal` |
| `Permiso` | `types/roles.ts` | `id`, `codigo`, `descripcion`, `modulo` | Todos | `modulo` → `ModuloSistema` |
| `Huesped` | `types/huespedes.ts` | `id`, `nombreCompleto`, `telefono`, `correoElectronico?`, `tipoDocumento?`, `numeroDocumento?`, `creadoEn?`, `actualizadoEn?` | `nombreCompleto`, `telefono` | 1:N con `Reservacion` |
| `TipoHabitacion` | `types/habitaciones.ts` | `id`, `nombre`, `descripcion`, `capacidadMaxima`, `tarifaPorNoche`, `caracteristicas` | Todos | 1:N con `Habitacion` |
| `Habitacion` | `types/habitaciones.ts` | `id`, `numero`, `tipoHabitacionId`, `estadoOperativo` | Todos | N:1 `TipoHabitacion`; 1:N `Reservacion`, `Tarea` |
| `Reservacion` | `types/reservaciones.ts` | `id`, `huespedId`, `habitacionId`, `fechaEntrada`, `fechaSalida`, `cantidadHuespedes`, `estado`, `tarifaPorNocheAcordada`, `servicios`, `totalAcordado`, `cancelacion?`, `creadaEn?`, `actualizadaEn?` | Todos salvo `?` y `cancelacion` | N:1 `Huesped`, N:1 `Habitacion`, 1:N `ServicioAplicadoReservacion`, 1:N `Pago`, 1:N `CargoAdicional` |
| `ServicioAplicadoReservacion` | `types/reservaciones.ts` | `id`, `servicioId`, `nombreServicio`, `modalidadCobro`, `precioAcordado`, `cantidad`, `importe` | Todos | N:1 `Reservacion`, referencia a `ServicioAdicional` |
| `CancelacionReservacion` | `types/reservaciones.ts` | `motivo`, `fechaHora`, `usuarioId` | Todos | Parte de `Reservacion` |
| `ServicioAdicional` | `types/servicios.ts` | `id`, `nombre`, `descripcion?`, `modalidadCobro`, `precio`, `activo` | Todos salvo `descripcion` | 1:N `ServicioAplicadoReservacion` |
| `Pago` | `types/pagos.ts` | `id`, `reservacionId`, `importe`, `fechaHora`, `usuarioId`, `metodoPago?` | Todos salvo `metodoPago` (pendiente) | N:1 `Reservacion`, N:1 `UsuarioSistema` |
| `CargoAdicional` | `types/pagos.ts` | `id`, `reservacionId`, `descripcion`, `importe`, `fechaHora`, `usuarioId` | Todos | N:1 `Reservacion`, N:1 `UsuarioSistema` |
| `Personal` | `types/personal.ts` | `id`, `nombreCompleto`, `puesto`, `telefono?`, `correoElectronico?`, `activo`, `usuarioId?` | Todos salvo `?` | `puesto` → `RolUsuario`; `usuarioId?` → `UsuarioSistema` |
| `Tarea` / `TareaLimpieza` / `TareaMantenimiento` | `types/tareas.ts` | `id`, `habitacionId`, `tipoOperacion`, `responsableId?`, `fecha`, `observaciones?`, `estado` | Todos salvo `?` | N:1 `Habitacion`, N:1 `UsuarioSistema`/`Personal` como responsable |
| `Notificacion` | `types/notificaciones.ts` | `id`, `tipo`, `mensaje`, `fechaHora`, `leida`, `usuarioId?` | Todos salvo `usuarioId` | `tipo` → `TipoNotificacion`; destinatario |
| `RegistroAuditoria` | `types/auditoria.ts` | `id`, `usuarioId`, `fechaHora`, `accion`, `descripcion` | Todos | N:1 `UsuarioSistema` |
| `ConfiguracionHotel` | `types/configuracion.ts` | `nombre`, `logotipoUrl?`, `direccion`, `telefono`, `correoElectronico`, `moneda`, `idioma`, `zonaHoraria`, `horarioCheckIn`, `horarioCheckOut` | Todos salvo `logotipoUrl` | — |

**No se creó una entidad `Estancia`.** La estancia es la reservación en estado `En estancia`
(sección 10 del documento maestro). Si el backend propone separarla, será una decisión conjunta y
requerirá actualizar este documento y los contratos.

**No existe una entidad que unifique empleado y huésped.** `UsuarioSistema` tiene credenciales;
`Huesped` no las tiene ni puede tenerlas.

**Estados: no se añadieron estados adicionales** (por ejemplo, estados de pago, de notificación o
de auditoría) porque el documento maestro no los define.

### 6.3 Naturaleza y vigencia de los tipos publicados

Los tipos se publican como **v1 provisional** con dos niveles:

1. **Aprobado y estable:** nombres de entidades, campos exigidos por el documento maestro,
   obligatoriedad explícita y los tres catálogos de estados.
2. **Provisional, sujeto a contrato de API:** `ImporteMXN` (representación monetaria),
   `Identificador` (formato), `FechaHoraISO` (desplazamiento), `TipoDocumentoHuesped` (catálogo),
   `TipoNotificacion` (códigos), `Permiso.codigo`, `Personal` (campos no detallados en el documento),
   `Notificacion.mensaje/leida/usuarioId`, `Pago.metodoPago` y `UsuarioSistema.correoElectronico`.

Un cambio en cualquiera de los dos grupos se comunica al Orquestador y a los agentes consumidores
antes de aplicarse.

**Vigencia de los DTO.** Los contratos reales de solicitud y respuesta se publicaron en
`src/types/dto/**` y son la fuente para todo consumo de API. Los tipos de este apartado se conservan
para los estados oficiales y la presentación existente; sus divergencias conocidas con el DTO
(identificadores, importes y nombres de algunos campos) están documentadas en
`contratos-y-formularios.md` §2.2. Ningún agente debe usar los tipos de dominio para construir
solicitudes a la API.

### 6.4 Relaciones

```
RolUsuario 1 ── N UsuarioSistema 1 ── N RegistroAuditoria
                  │  ▲
                  │  └── N Personal (usuarioId opcional)
                  ├── N Pago
                  ├── N CargoAdicional
                  └── N Tarea (responsable)

Huesped 1 ── N Reservacion N ── 1 Habitacion N ── 1 TipoHabitacion
                  │                  └── N Tarea
                  ├── N ServicioAplicadoReservacion N ── 1 ServicioAdicional
                  ├── N Pago
                  ├── N CargoAdicional
                  └── 0..1 CancelacionReservacion (cuando el estado es Cancelada)
```

Reglas de integridad que el frontend debe respetar al construir solicitudes (la validación
definitiva es del backend):

- Una reservación usa exactamente una habitación física.
- No se asigna una habitación `En limpieza` ni `En mantenimiento` mientras esa condición impida su
  uso; `Disponible` no reemplaza la comprobación por fechas y capacidad.
- Al hacer check-out, la reservación pasa a `Finalizada`, la habitación a `En limpieza` y debe
  existir una tarea de limpieza registrada.
- Completar una tarea no habilita por sí sola la habitación: puede requerir autorización.
- La cancelación exige motivo y conserva fecha, hora y responsable.
- Las reservaciones canceladas y los registros de auditoría no se eliminan ni se editan.
- Los precios acordados de una reservación no cambian al modificarse la tarifa o el servicio.

## 7. Mapa de rutas propuesto (no implementado)

Solo existe hoy la ruta `/` con un marcador de posición. Este mapa es una **propuesta** para el
agente de Navegación. Las rutas hijas (detalle, alta, edición) las definirá cada módulo, coordinadas
con Navegación.

| Ruta | Módulo | Perfiles autorizados | Página prevista | Estado |
|---|---|---|---|---|
| `/login` | auth | Público (sin sesión) | Inicio de sesión | Propuesto |
| `/` | dashboard | Todos los usuarios autenticados (por confirmar con Autenticación) | Panel principal | Propuesto |
| `/reservaciones` | reservaciones | Administrador, Recepcionista | Listado y gestión de reservaciones | Propuesto |
| `/huespedes` | huespedes | Administrador, Recepcionista | Listado y ficha de huéspedes | Propuesto |
| `/habitaciones` | habitaciones | Administrador (gestión); Recepcionista en consulta | Listado y estado de habitaciones | Parcialmente pendiente |
| `/recepcion` | recepcion | Administrador, Recepcionista | Check-in, check-out, llegadas y salidas | Propuesto |
| `/pagos` | pagos | Administrador, Recepcionista | Registro y consulta de pagos y cargos | Propuesto |
| `/limpieza` | limpieza | Administrador; Limpieza y Mantenimiento solo sus tareas | Tareas de limpieza y mantenimiento | Pendiente: separar vistas por tipo |
| `/personal` | personal | Administrador | Personal y usuarios | Propuesto |
| `/servicios` | servicios | Administrador (gestión); consulta para Recepcionista | Servicios adicionales | Parcialmente pendiente |
| `/reportes` | reportes | Administrador (seis reportes y PDF); Recepcionista (ingresos, ocupación y reservaciones) | Reportes con filtros y exportación PDF | Propuesto |
| `/configuracion` | configuracion | Administrador | Configuración del hotel | Propuesto |
| `/notificaciones` | notificaciones | Según `notificaciones.ver` (por defecto Administrador hasta N1) | Centro de notificaciones | Propuesto |
| `/auditoria` | auditoria | Administrador | Historial de actividad | Propuesto |
| `/acceso-denegado` | transversal | Cualquier usuario autenticado | Acceso denegado | Propuesto |
| `*` (no encontrada) | transversal | Público | Página no encontrada | Propuesto |

Notas y pendientes del mapa:

- Las aprobaciones de permisos del 2026-12-10 confirman la lectura de `/habitaciones`,
  `/tipos-habitacion` y `/servicios` por Recepcionista para el flujo de reservación.
- Dashboard y calendario se muestran a los cuatro perfiles con datos filtrados por rol. Las
  notificaciones dependen de `notificaciones.ver`; mientras no se resuelva N1, solo Administración
  recibe la clave.
- El módulo 7 agrupa limpieza y mantenimiento; no está definido si la navegación los separa en dos
  entradas. Se propone una sola entrada `/limpieza` con vistas filtradas por tipo.
- `/auditoria` queda reservada al Administrador según la matriz de permisos aprobada.
- `/reportes`: Administrador consulta los seis reportes y exporta PDF; Recepcionista solo ingresos,
  ocupación y reservaciones.
- Las rutas de detalle y alta de cada módulo quedan a cargo de su agente, coordinadas con Navegación.
- `/login`, `/acceso-denegado` y la ruta no encontrada no forman parte de las trece secciones: son
  rutas transversales necesarias.

## 8. Contratos de servicios y puntos de integración con la API

Los contratos están publicados en `docs/frontend/arquitectura/contratos-y-formularios.md`:

- **DTO:** `src/types/dto/**` (aprobados). El namespace de solo tipos se importa con
  `import type { dto } from '@/types'`.
- **Base:** `/api`; en desarrollo Vite reenvía a `http://localhost:3000` (`vite.config.ts`).
- **Sesión:** cookie `httpOnly` + `credentials: 'include'` + cabecera `X-CSRF-Token` en mutaciones.
- **Errores:** sobre `{ codigo, mensaje, detalles?, correlationId? }`; el frontend traduce por
  `codigo`, nunca por el texto interno.
- **Servicios:** ubicación `src/services/`; la implementación corresponde al Integrador API. Los
  componentes y hooks no construyen URLs ni llaman a `fetch`; consumen funciones tipadas de
  servicio.
- **Datos simulados:** no se publican; cuando se requieran, solo se consumen a través de los
  servicios y se retiran al conectar el backend.

El detalle de endpoints, formularios, estados de pantalla y pendientes está en
`contratos-y-formularios.md`.

## 9. Propiedad de archivos

| Ruta | Responsable | Otros agentes |
|---|---|---|
| `frontend/package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig*.json`, `.oxlintrc.json`, `index.html`, `src/main.tsx`, `src/index.css` | Arquitecto Frontend | Solo lectura; cambios con autorización del Orquestador |
| `src/app/router/**` | Navegación (hoy provisional del Arquitecto) | Consumen rutas; no editan |
| `src/app/providers/**` | Autenticación (hoy vacío, creado por el Arquitecto) | Otros proveedores requieren coordinación |
| `src/app/PaginaInicialProvisional.tsx` | Arquitecto (temporal) | Se elimina cuando Navegación publique la ruta real |
| `src/types/**` | Arquitecto Frontend | Solo lectura; cambios coordinados |
| `src/types/dto/**` | Arquitecto Frontend | Contratos DTO compartidos; no se modifican unilateralmente |
| `src/utils/formatearMoneda.ts` | Arquitecto Frontend | Compartido; sin reglas de negocio |
| `src/utils/fechas.ts` | Arquitecto Frontend | Compartido; sin reglas de negocio |
| `src/services/**` | Integrador API | CRUD puede añadir servicios de su módulo con el mismo patrón |
| `src/hooks/**` | Compartido; el hook pertenece al agente que lo crea | Documentar autor en el archivo |
| `src/utils/**` | Compartido; revisión del Arquitecto | Sin reglas de negocio |
| `src/components/ui/**` | Diseño UI | Solo lectura para el resto |
| `src/components/**` (resto) | Diseño UI | Solo lectura para el resto |
| `src/styles/**` | Diseño UI | Solo lectura para el resto |
| `src/features/auth/**` | Autenticación | — |
| `src/features/dashboard/**` | Dashboard | — |
| `src/features/{reservaciones,huespedes,habitaciones,pagos,personal,servicios,reportes,configuracion,notificaciones,auditoria}/**` | CRUD | — |
| `src/features/recepcion/**` | Flujo de usuarios | — |
| `src/features/limpieza/**` | CRUD, con Flujo de usuarios para el ciclo check-out → tarea | — |
| `docs/frontend/arquitectura/**` | Arquitecto Frontend | Solo lectura |
| `docs/frontend/diseno/**` | Diseño UI | — |
| `docs/coordinacion/**` | Compartido frontend/backend | No se edita desde este encargo |

## 10. Reglas que deben respetar los agentes consumidores

### Diseño UI
- Publicar tokens visuales en `src/styles`; no redefinir `--font-sans` ni sustituir Montserrat.
- Mantener la paleta aprobada (negro, dorado, marfil); no introducir estilos ajenos.
- Los componentes de `components/ui` reciben datos por props tipadas desde `@/types`; no consultan
  servicios ni conocen rutas.
- Usar Animate.css ya cargado; no añadir librerías de animación.
- No editar `src/index.css` salvo el bloque de tokens acordado con el Arquitecto.

### Autenticación
- Montar el proveedor de sesión en `src/app/providers/AppProviders.tsx`.
- Usar `UsuarioSistema`, `RolUsuario` y `Permiso`; no crear tipos paralelos de usuario.
- No añadir campos de sesión a `Huesped`: los huéspedes no tienen credenciales.
- Respetar el cierre de sesión por 30 minutos de inactividad y el cambio de contraseña en el primer
  acceso; la validación definitiva es del backend.

### Dashboard
- Consumir datos a través de `src/services`; no importar datos simulados en componentes.
- Usar `EstadoHabitacion` y `EstadoReservacion` oficiales para los cinco bloques aprobados.
- No añadir indicadores fuera de los cinco aprobados (disponibles/ocupadas/en limpieza/en
  mantenimiento, reservaciones del día, llegadas y salidas, ingresos del día, tareas pendientes).

### CRUD
- No editar `src/types`; si falta un campo, solicitarlo al Arquitecto.
- No inventar estados ni transiciones; cada cambio de estado usa la operación autorizada.
- Formularios y validaciones se ajustan a los contratos de la segunda parte.
- Respetar la integridad histórica: canceladas y auditoría no se eliminan; precios acordados no se
  reescriben.

### Flujo de usuarios
- Encadenar check-in, check-out, generación de tarea de limpieza y cambio a `En limpieza` según las
  reglas de consistencia (documento maestro, sección 5.1).
- No crear una entidad de estancia; la estancia es la reservación en `En estancia`.

### Navegación
- Implementar el mapa de §7 en `src/app/router`; sustituir `PaginaInicialProvisional.tsx`.
- Proteger rutas con los perfiles de §7 y resolver los puntos marcados como pendientes antes de
  fijar permisos definitivos.
- No mover archivos de features ni editar sus páginas internas.

## 11. Pendientes y decisiones abiertas

1. Representación monetaria definitiva (`ImporteMXN`) y formato de fechas/horas del contrato de API.
2. Formato de `Identificador`.
3. Catálogo definitivo de métodos de pago (sección 11 y 21 del documento maestro).
4. Catálogo de permisos y su código estable; matriz de acceso completa por módulo y perfil.
5. Visibilidad de Dashboard, Notificaciones, Reportes y Auditoría para Limpieza y Mantenimiento.
6. Separación o no de limpieza y mantenimiento en la navegación.
7. Campos definitivos de `Personal` (el documento maestro no los detalla).
8. Campos de `Notificacion` (`mensaje`, `leida`, destinatario) y códigos de `TipoNotificacion`.
9. Catálogo de acciones auditables (`RegistroAuditoria.accion`).
10. Catálogo de tipos de documento de huésped.
11. Logotipo del producto: no se incorporó ninguno; `public/favicon.svg` se conserva tal cual.
12. Contratos de API, contratos de formularios y datos de prueba: segunda parte del encargo.

Ninguno de estos pendientes autoriza a inventar reglas: se resuelven con el Orquestador y, cuando
afecten datos compartidos, mediante una propuesta en `docs/coordinacion/propuestas/`.
