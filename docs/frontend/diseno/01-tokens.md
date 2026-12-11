# 01 · Tokens del sistema visual

**Estado:** propuesta para revisión. Los valores «Aprobado» provienen del documento maestro; los «Derivado» son pasos tonales de esa misma paleta y quedan pendientes de autorización (ver `06-pendientes-y-entrega.md`).

---

## 1. Cómo se implementan los tokens

El sistema distingue tres niveles. Esta separación evita que los componentes inventen valores y permite que el Arquitecto Frontend implemente el tema una sola vez.

### 1.1 Variables de diseño (CSS custom properties → tema de Tailwind)

Todo lo que define **identidad o semántica** vive en una variable y se expone al tema de Tailwind. Se consume **solo** mediante utilidades; ningún componente escribe un HEX.

- Colores.
- Familias y escala tipográfica.
- Radios.
- Sombras.
- Duraciones y curvas de animación.
- Puntos de quiebre.
- Capas (`z-index`).

### 1.2 Utilidades (clases)

La **composición** se resuelve con utilidades de Tailwind, sin clases CSS propias por componente:

- Espaciado, distribución, tamaños, alineación, truncado.
- Estados visuales (`hover:`, `focus-visible:`, `disabled:`, `aria-*`).
- Variantes responsivas.

### 1.3 Estilos propios (solo cuando la utilidad no alcanza)

Se admite una clase propia únicamente para:

1. El foco visible estandarizado (`.ha-focus-ring`), porque requiere `outline` + `offset` consistentes y no debe repetirse en cada componente.
2. La tipografía numérica tabular (`.ha-numeric`).
3. La rejilla base de la aplicación (`.ha-shell`), si el Arquitecto prefiere una clase a catorce utilidades.
4. La carga de la tipografía y de la iconografía.

### 1.4 Regla de valores arbitrarios

Los valores arbitrarios de Tailwind (`w-[312px]`, `text-[13px]`) están prohibidos salvo que este documento los fije explícitamente (por ejemplo, anchos de modal o de barra lateral). Cualquier valor nuevo debe incorporarse antes como token.

### 1.5 Versión de Tailwind y ubicación de los tokens

El proyecto instaló **Tailwind CSS 4.3.5** con `@tailwindcss/vite`. Por lo tanto los tokens se publican como variables en un bloque `@theme`.

| Aspecto | Decisión |
|---|---|
| Archivo de tokens | `src/styles/tokens.css` (propiedad de Diseño UI), importado desde `src/index.css` |
| Autorización necesaria | El `import` en `src/index.css` lo hace el Arquitecto Frontend, dueño de ese archivo |
| `--font-sans` | **No se declara aquí**: ya existe en `src/index.css`. Se respeta tal cual |
| Estilos propios (foco, numérico, movimiento reducido) | `src/styles/base.css`, importado igual que los tokens |
| Clases por componente | Prohibidas; solo utilidades de Tailwind sobre los tokens |

La tabla de correspondencia de la sección 10 conserva también la columna de Tailwind 3 como referencia histórica, pero la implementación vigente es la de Tailwind 4.

---

## 2. Paleta

### 2.1 Neutros y superficies

| Token | Valor | Estado | Función |
|---|---|---|---|
| `--color-ink-950` | `#000000` | Aprobado | Negro de marca. Barra lateral, botón primario, encabezados de máximo nivel. |
| `--color-ink-900` | `#171717` | Aprobado | Texto principal. |
| `--color-ink-800` | `#1F2937` | Aprobado | Gris oscuro. Superficies oscuras secundarias, hover del botón primario, anillo de foco en claro. |
| `--color-canvas` | `#F7F5F0` | Aprobado | Fondo general de la aplicación (marfil cálido). |
| `--color-surface` | `#FFFFFF` | Aprobado | Tarjetas, tablas, formularios, modales, encabezado. |
| `--color-surface-muted` | `#FBFAF7` | Derivado | Cabecera de tabla, franjas suaves, fondo de bloque informativo. Un paso más claro que el lienzo. |
| `--color-sunken` | `#F1EEE7` | Derivado | Bloques internos, hover de fila, hover de botón secundario, zona de acciones fija. |
| `--color-inverse` | `#000000` | Aprobado | Barra lateral. |
| `--color-inverse-raised` | `#1F2937` | Aprobado | Elemento de navegación activo o en hover dentro de la barra lateral. |
| `--color-overlay` | `rgba(0, 0, 0, 0.45)` | Derivado | Velo sobre el contenido cuando hay cajón móvil o modal. |
| `--color-line` | `#E5E1D8` | Aprobado | Bordes decorativos: tarjetas, separadores, cabecera de tabla. **No válido para controles.** |
| `--color-line-strong` | `#D9D3C7` | Derivado | Separadores con más presencia y borde de tarjeta en hover. |
| `--color-control` | `#8A8477` | Derivado | Borde de campos, selectores, casillas y botón secundario. Es el único borde que cumple 3:1. |

> **Por qué existe `--color-control`:** el beige `#E5E1D8` tiene 1,25:1 contra blanco. Un borde de campo con ese valor no permite identificar el control (WCAG 2.1, 1.4.11). Se necesita un paso intermedio del mismo neutro cálido. Es un valor derivado, no un color de marca nuevo.

### 2.2 Texto

| Token | Valor | Estado | Uso permitido |
|---|---|---|---|
| `--color-fg-strong` | `#171717` | Aprobado | Texto principal, títulos, cifras, celdas. |
| `--color-fg-muted` | `#5F6774` | Derivado | Texto secundario, etiquetas de ayuda, metadatos, placeholders. Cumple AA en todas las superficies claras. |
| `--color-fg-subtle` | `#6B7280` | Aprobado, uso restringido | Solo texto **grande** (≥ 18,66 px en negrita o ≥ 24 px normal), elementos deshabilitados y texto sobre `surface` blanco. **Nunca** para texto normal sobre `canvas` (4,44:1). |
| `--color-fg-inverse` | `#FFFFFF` | Aprobado | Texto sobre superficies oscuras y botones sólidos. |
| `--color-fg-inverse-muted` | `#E5E1D8` | Aprobado | Texto secundario sobre negro y gris oscuro. |
| `--color-fg-gold` | `#C8A96B` | Aprobado | Dorado como **texto solo sobre fondos oscuros** (barra lateral, superficies negras). |
| `--color-fg-accent` | `#8A6B33` | Derivado | Dorado accesible como texto o icono sobre superficies claras. Sustituye a `fg-gold` en claro. |

> **Por qué existe `--color-fg-muted`:** el gris aprobado `#6B7280` alcanza 4,44:1 sobre el marfil y no cumple AA para texto normal. `#5F6774` es el paso inmediatamente más oscuro del mismo gris: 5,24:1 sobre marfil y 5,71:1 sobre blanco. El gris aprobado se conserva para texto grande y estados deshabilitados, donde el umbral es menor o no aplica.

### 2.3 Dorado (familia de acento)

| Token | Valor | Estado | Uso |
|---|---|---|---|
| `--color-gold-100` | `#F6F1E7` | Derivado | Fondo de acento suave: icono destacado, fila seleccionada, bloque de marca. |
| `--color-gold-200` | `#EFE6D3` | Derivado | Realce de fondo en hover de elementos con acento, borde suave de acento. |
| `--color-gold-300` | `#DCC69A` | Derivado | Detalle decorativo sobre fondo oscuro (12,59:1 sobre negro). |
| `--color-gold-500` | `#C8A96B` | **Aprobado** | Acento oficial: barra activa de navegación, subrayado de pestaña activa, indicador de foco en oscuro, iconos sobre negro, filetes. |
| `--color-gold-600` | `#A8843F` | Derivado | Borde o icono con función sobre superficies claras (3,19–3,48:1). No usar como texto. |
| `--color-gold-700` | `#8A6B33` | Derivado | Texto dorado accesible sobre superficies claras (4,55–4,96:1). |

**Reglas del dorado**

1. `gold-500` nunca es color de texto sobre `canvas`, `surface`, `surface-muted`, `sunken` ni `gold-100`. Su contraste es 2,06–2,25:1, ni siquiera alcanza el 3:1 de componentes.
2. `gold-500` sí puede ser texto, icono o filete sobre `inverse` (9,34:1) y sobre `inverse-raised` (6,53:1).
3. Un relleno dorado con texto oscuro es válido (`fg-strong` sobre `gold-500` = 7,98:1), pero **no** se usa como acción principal: la acción principal es negra.
4. `gold-100` y `gold-200` son fondos, nunca texto.
5. El dorado no comunica estado. Los estados usan exclusivamente la familia de estado.

### 2.4 Estado

| Token | Valor | Estado | Significado en la interfaz |
|---|---|---|---|
| `--color-success` | `#15803D` | Aprobado | Disponible, Finalizada, Completada. Operación correcta. |
| `--color-success-soft` | `#EDF6F0` | Derivado | Fondo de insignia de éxito. |
| `--color-warning` | `#B45309` | Aprobado | Pendiente de llegada, En limpieza, Pendiente. Requiere atención o está en transición. |
| `--color-warning-soft` | `#FAF2E9` | Derivado | Fondo de insignia de advertencia. |
| `--color-error` | `#B91C1C` | Aprobado | En mantenimiento, Cancelada. Bloqueo o resultado negativo. Error de operación. |
| `--color-error-soft` | `#FAEFEF` | Derivado | Fondo de insignia de error, fondo de aviso de error. |
| `--color-error-strong` | `#991B1B` | Derivado | Hover del botón de peligro (8,31:1 con texto blanco). |
| `--color-info` | `#1D4ED8` | Aprobado | Ocupada, En estancia, En proceso. Actividad en curso. |
| `--color-info-soft` | `#EFF3FD` | Derivado | Fondo de insignia informativa. |

**Los fondos suaves son topes, no aproximaciones.** `success-soft` y `warning-soft` son los tintes máximos que conservan 4,5:1 con su texto. Cualquier oscurecimiento adicional rompe el contraste y requiere volver a verificar. No se permiten degradados ni transparencias sobre estos fondos.

**Reglas de estado**

1. Los colores de estado no se usan como decoración, marca ni énfasis de acciones.
2. Nunca se comunica un estado solo con color: siempre hay texto con el nombre oficial y, opcionalmente, un punto de color.
3. Un estado nunca cambia de color entre módulos.
4. Los colores de estado no se usan como fondo de áreas extensas de la página.

### 2.5 Interacción y foco

| Token | Valor | Uso |
|---|---|---|
| `--color-focus` | `#1F2937` | Anillo de foco sobre superficies claras (13,47:1 sobre marfil). |
| `--color-focus-inverse` | `#C8A96B` | Anillo de foco sobre superficies oscuras (9,34:1 sobre negro). |

**Implementación única del foco:**

```css
.ha-focus-ring:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
  border-radius: inherit;
}
.ha-dark .ha-focus-ring:focus-visible {
  outline-color: var(--color-focus-inverse);
}
```

No se usa `outline: none` sin sustituto. El anillo nunca se aplica sobre un borde que ya tenga el mismo color: por eso en superficies oscuras cambia a dorado.

---

## 3. Tipografía

**Familia:** `Montserrat`, declarada en `src/index.css` como `--font-sans` (con respaldo `ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`). Este documento **no la redefine**.

**Pesos disponibles:** la fuente se carga como variable 100–900 desde Google Fonts. **Pesos usados:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold). No se usa 300 ni 800+: en pantallas de administración reducen legibilidad o añaden ruido.

### 3.1 Escala

| Token | Tamaño / interlineado | Peso | Tracking | Uso |
|---|---|---|---|---|
| `display` | 36 px / 40 px (2,25 rem / 1,1) | 600 | -0,02 em | Solo marca y pantalla de acceso. No se usa en pantallas operativas. |
| `h1` | 28 px / 35 px (1,75 rem / 1,25) | 600 | -0,01 em | Título de página. Uno por pantalla. |
| `h2` | 22 px / 29 px (1,375 rem / 1,3) | 600 | -0,005 em | Título de sección o de tarjeta principal. |
| `h3` | 18 px / 25 px (1,125 rem / 1,4) | 600 | 0 | Título de tarjeta, panel o bloque del Dashboard. |
| `body-lg` | 16 px / 26 px (1 rem / 1,6) | 400 | 0 | Descripciones, texto introductorio, contenido de detalle. |
| `body` | 15 px / 23 px (0,9375 rem / 1,5) | 400 | 0 | Texto general, contenido de formularios. |
| `body-sm` | 14 px / 20 px (0,875 rem / 1,45) | 400 | 0 | Celdas de tabla, metadatos, ayudas. |
| `label` | 13 px / 17 px (0,8125 rem / 1,3) | 600 | 0,01 em | Etiqueta de campo, pestaña, texto de botón mediano. |
| `overline` | 12 px / 16 px (0,75 rem / 1,3) | 600 | 0,08 em | Encabezado de tabla, título de grupo de navegación. Mayúsculas. |
| `caption` | 12 px / 17 px (0,75 rem / 1,4) | 400 | 0 | Texto de ayuda, validación, nota al pie. |
| `metric` | 32 px / 34 px (2 rem / 1,05) | 600 | -0,02 em | Cifra de tarjeta de indicador. Cifras tabulares. |
| `metric-lg` | 40 px / 42 px (2,5 rem / 1,05) | 600 | -0,02 em | Cifra principal del bloque de ingresos. |

### 3.2 Reglas de composición tipográfica

1. **Máximo tres niveles por pantalla.** Normalmente `h1` + `h2`/`h3` + `body`. Si aparece un cuarto, se revisa la jerarquía antes de añadirlo.
2. **No se usa `display` dentro del área de contenido.**
3. **Números tabulares obligatorios** en tablas, importes, cantidades, fechas y métricas: `.ha-numeric { font-variant-numeric: tabular-nums; }`.
4. **Importes:** peso 600, cifras tabulares, alineados a la derecha en tablas. El símbolo y los decimales no se separan del número.
5. **Texto en mayúsculas** solo en `overline`. Nada de mayúsculas en párrafos, botones ni insignias.
6. **Longitud de línea:** 60–75 caracteres en textos de detalle (`max-w-[68ch]`); las descripciones largas no cruzan toda la pantalla.
7. **No se justifica el texto.** Alineación a la izquierda.
8. **Cortes:** los títulos pueden truncarse con puntos suspensivos solo si el valor completo está disponible en `title` o tooltip. Los datos críticos (importes, fechas, estados, números de habitación) nunca se truncan.

### 3.3 Ajustes por tamaño de pantalla

| Token | Computadora | Tableta | Celular |
|---|---|---|---|
| `display` | 36 px | 32 px | 28 px |
| `h1` | 28 px | 26 px | 24 px |
| `h2` | 22 px | 20 px | 19 px |
| `h3` | 18 px | 18 px | 17 px |
| `body` | 15 px | 15 px | 15 px |
| `metric` | 32 px | 30 px | 28 px |
| `metric-lg` | 40 px | 36 px | 32 px |

Ningún texto de contenido baja de 12 px; ninguna ayuda o validación baja de 12 px.

---

## 4. Espaciado

Base de 4 px (escala por defecto de Tailwind). No se crean pasos intermedios.

| Token | Valor | Equivalente Tailwind | Uso típico |
|---|---|---|---|
| `space-0.5` | 2 px | `0.5` | Separación entre punto de estado y texto. |
| `space-1` | 4 px | `1` | Separación icono–texto compacta. |
| `space-2` | 8 px | `2` | Gap dentro de una fila de insignias, separación etiqueta–ayuda. |
| `space-3` | 12 px | `3` | Gap entre campos relacionados, padding de celda compacta. |
| `space-4` | 16 px | `4` | Padding de tarjeta en celular, gap de rejilla móvil. |
| `space-5` | 20 px | `5` | Padding de tarjeta de indicador. |
| `space-6` | 24 px | `6` | Padding de tarjeta en escritorio, gap de rejilla de escritorio. |
| `space-8` | 32 px | `8` | Separación entre secciones de una página. |
| `space-10` | 40 px | `10` | Separación entre bloques mayores del Dashboard. |
| `space-12` | 48 px | `12` | Aire superior de encabezados de página excepcionales. |
| `space-16` | 64 px | `16` | Pantallas de acceso y estados vacíos a página completa. |

### 4.1 Recetas de espaciado (obligatorias)

| Contexto | Receta |
|---|---|
| Márgenes laterales del contenido | `px-4 md:px-6 lg:px-8` |
| Padding vertical del contenido | `py-5 md:py-6 lg:py-8` |
| Padding de tarjeta | `p-4 lg:p-6` |
| Padding de tarjeta de indicador | `p-4 lg:p-5` |
| Gap entre tarjetas de una rejilla | `gap-4 lg:gap-6` |
| Separación entre secciones de formulario | `space-y-6 lg:space-y-8` |
| Separación entre campos | `space-y-4` (móvil) / `space-y-5` (escritorio) |
| Gap de botones en una barra de acciones | `gap-2 lg:gap-3` |
| Padding de celda de tabla | `px-4 py-3` (cómoda) / `px-3 py-2` (compacta) |
| Gap icono–texto en botón | `gap-2` |
| Separación entre encabezado de página y contenido | `mb-6 lg:mb-8` |

---

## 5. Radios, bordes y sombras

### 5.1 Radios

| Token | Valor | Uso |
|---|---|---|
| `--radius-xs` | 4 px | Casilla de verificación, marca de selección. |
| `--radius-sm` | 6 px | Etiquetas pequeñas, bloques internos, celdas de código. |
| `--radius-control` | 8 px | Botones, campos, selectores, chips rectangulares, pestañas. |
| `--radius-card` | 12 px | Tarjetas, contenedores de tabla, paneles. |
| `--radius-modal` | 16 px | Modales, cajón móvil, menús flotantes. |
| `--radius-pill` | 9999 px | Insignias, chips de filtro, avatares, barras de progreso. |

Un mismo elemento no mezcla radios: si una tarjeta tiene radio 12, sus hijos internos no superan 8 salvo que sean píldoras.

### 5.2 Bordes

| Token | Valor | Uso |
|---|---|---|
| `--border-hairline` | 1 px | Bordes de tarjeta, separadores, cabecera de tabla. |
| `--border-control` | 1 px | Bordes de campos y controles. |
| `--border-emphasis` | 2 px | Filete de pestaña activa, barra de navegación activa, borde de campo con error. |

### 5.3 Sombras

Las sombras son cálidas (tinte `rgba(23,23,23, …)`), nunca negras puras, para no ensuciar el marfil.

| Token | Valor | Uso |
|---|---|---|
| `--shadow-e1` | `0 1px 2px rgba(23,23,23,.06), 0 1px 1px rgba(23,23,23,.04)` | Tarjeta en reposo, encabezado fijo. |
| `--shadow-e2` | `0 2px 4px rgba(23,23,23,.06), 0 4px 12px -2px rgba(23,23,23,.08)` | Tarjeta en hover, fila elevada. |
| `--shadow-e3` | `0 8px 24px -6px rgba(23,23,23,.16)` | Menú desplegable, tooltip, panel flotante. |
| `--shadow-e4` | `0 24px 48px -12px rgba(23,23,23,.28)` | Modal y cajón móvil. |

**Reglas:** una tarjeta usa borde **o** sombra, no ambas con la misma intensidad. En reposo: borde `line` y `shadow-e1`. En hover: borde `line-strong` y `shadow-e2`. Los elementos flotantes usan `shadow-e3`/`e4` y no llevan borde. No hay sombras internas decorativas.

---

## 6. Movimiento

### 6.1 Duraciones

| Token | Valor | Uso |
|---|---|---|
| `--duration-instant` | 80 ms | Cambio de color de texto o icono. |
| `--duration-fast` | 120 ms | Hover, foco, casilla, chip. |
| `--duration-base` | 180 ms | Menú, tooltip, pestaña, acordeón. |
| `--duration-slow` | 240 ms | Modal, cajón, notificación, aparición de contenido. |
| `--duration-slower` | 320 ms | Transición de página o de barra lateral. |

### 6.2 Curvas

| Token | Valor | Uso |
|---|---|---|
| `--ease-standard` | `cubic-bezier(.2, 0, 0, 1)` | Predeterminada para cambios de estado. |
| `--ease-decelerate` | `cubic-bezier(.05, .7, .1, 1)` | Entradas (modal, cajón, notificación). |
| `--ease-accelerate` | `cubic-bezier(.3, 0, .8, .15)` | Salidas (cierre, descarte). |

No se usan rebotes, elásticos ni rotaciones decorativas.

### 6.3 Qué se anima y qué no

| Se anima | No se anima |
|---|---|
| Color, fondo, borde y sombra de controles. | Ancho, alto, `top`, `left` de elementos de contenido. |
| `opacity` y `transform` de elementos flotantes. | Posición de filas de tabla al filtrar. |
| Aparición de modal, cajón, menú y notificación. | Cambio de datos en el Dashboard (aparece sin animación). |
| Esqueleto de carga (pulso de opacidad). | Desplazamiento de la página al cargar. |

### 6.4 Animate.css

Se usa **solo para entradas y salidas** de superficies flotantes y para la aparición de bloques de contenido. Las transiciones de estado de los controles se resuelven con `transition-colors`/`transition-shadow` de Tailwind.

| Caso | Clase | Duración |
|---|---|---|
| Modal | `animate__animated animate__fadeIn` + `animate__faster` | 240 ms |
| Cajón móvil | `animate__animated animate__slideInLeft` (entrada), `slideOutLeft` (salida) | 240 ms |
| Velo del cajón | `animate__animated animate__fadeIn` | 180 ms |
| Notificación | `animate__animated animate__fadeInUp` (entrada), `fadeOutRight` (salida) | 240 ms |
| Contenido que sustituye a un esqueleto | `animate__animated animate__fadeIn` | 180 ms |
| Estado vacío | `animate__animated animate__fadeIn` | 240 ms |
| Menú desplegable | `animate__animated animate__fadeIn` + `animate__faster` | 180 ms |

La duración se ajusta con la variable de Animate.css (`--animate-duration: 240ms`) para no crear clases propias.

**Movimiento reducido (obligatorio):**

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}
```

Además, los componentes que usan Animate.css añaden `motion-reduce:animate-none`. El esqueleto de carga mantiene su función (estado visible) aunque no pulse.

### 6.5 Reglas de uso

1. Ninguna animación puede retrasar la disponibilidad de un control.
2. La animación de entrada de un modal no supera 240 ms; la de una página, 320 ms.
3. Una notificación no se anima al actualizarse, solo al entrar y salir.
4. El foco visible nunca se anima.

---

## 7. Puntos de quiebre

Se usan los valores por defecto de Tailwind; no se añaden puntos intermedios.

| Token | Valor | Rango de diseño | Nombre de trabajo |
|---|---|---|---|
| `sm` | 640 px | 640–767 | Celular grande |
| `md` | 768 px | 768–1023 | Tableta |
| `lg` | 1024 px | 1024–1279 | Computadora pequeña |
| `xl` | 1280 px | 1280–1535 | Computadora |
| `2xl` | 1536 px | ≥ 1536 | Computadora amplia |

**Regla de oro:** el diseño se define primero para 360 px de ancho y se amplía. No se diseña en escritorio y se «comprime».

**Anchos de referencia probados:** 360, 390, 768, 834, 1024, 1280, 1440, 1920 px.

---

## 8. Tokens de estructura

| Token | Valor | Uso |
|---|---|---|
| `--layout-sidebar` | 256 px | Barra lateral expandida (`lg` y superior). |
| `--layout-sidebar-rail` | 80 px | Barra lateral en modo icono (`md`). |
| `--layout-header` | 64 px | Encabezado en escritorio. |
| `--layout-header-mobile` | 56 px | Encabezado en celular y tableta vertical. |
| `--layout-content-max` | 1440 px | Ancho máximo del área de contenido. |
| `--layout-form-max` | 720 px | Ancho máximo de un formulario de una columna. |
| `--layout-drawer` | 288 px | Cajón de navegación en celular. |

### 8.1 Capas

| Token | Valor | Elemento |
|---|---|---|
| `z-base` | 0 | Contenido. |
| `z-sticky` | 10 | Cabecera de tabla fija, barra de acciones. |
| `z-header` | 30 | Encabezado de la aplicación. |
| `z-sidebar` | 40 | Barra lateral en escritorio. |
| `z-overlay` | 50 | Velo de modal o cajón. |
| `z-drawer` | 55 | Cajón de navegación móvil. |
| `z-modal` | 60 | Modal. |
| `z-toast` | 70 | Notificaciones. |
| `z-tooltip` | 80 | Tooltip. |

Ningún componente define un `z-index` fuera de esta escala.

---

## 9. Formato de datos (presentación)

El sistema visual fija **cómo se ve** un valor, no cómo se calcula. El cálculo y la transformación pertenecen a la capa de datos.

| Dato | Formato | Ejemplo |
|---|---|---|
| Moneda | MXN, separador de miles, dos decimales, símbolo antepuesto | `$1,250.00` |
| Fecha | Día/mes/año con dos dígitos | `10/12/2026` |
| Fecha larga | Día de mes de año | `10 de diciembre de 2026` |
| Hora | 24 h con dos dígitos | `14:30` |
| Fecha y hora | Fecha + hora, separadas por `·` | `10/12/2026 · 14:30` |
| Porcentaje | Entero o un decimal, símbolo pegado | `78%`, `78.5%` |
| Cantidad | Entero sin separador hasta 9999; con separador desde 10000 | `18`, `12,480` |
| Identificador | Tal como lo entrega el backend, sin reformatear | `#R-1042` (ejemplo de forma; el formato real lo fija el contrato) |
| Estado | Nombre oficial exacto, sin abreviar | `Pendiente de llegada` |

Reglas:

1. Nada de `null` visible: un dato ausente muestra `—` (guion largo) con `aria-label="Sin dato"`.
2. Los importes siempre llevan dos decimales, incluso `$0.00`.
3. Los ceros a la izquierda de fechas y horas se conservan.
4. No se abrevia `MXN` a `$` en reportes donde la moneda deba ser explícita; en pantallas operativas se usa `$`.
5. La zona horaria de presentación es `America/Mexico_City`; el componente no convierte zonas por su cuenta.
6. Las cifras de tabla usan `.ha-numeric`; los importes se alinean a la derecha con el encabezado también a la derecha.

---

## 10. Correspondencia con Tailwind

### 10.1 Variables → clases

| Variable (v4 `@theme`) | Clave v3 | Clases generadas |
|---|---|---|
| `--color-ink-950` | `colors.ink[950]` | `bg-ink-950`, `text-ink-950`, `border-ink-950` |
| `--color-ink-900` | `colors.ink[900]` | `text-ink-900` |
| `--color-ink-800` | `colors.ink[800]` | `bg-ink-800`, `border-ink-800` |
| `--color-canvas` | `colors.canvas` | `bg-canvas` |
| `--color-surface` | `colors.surface` | `bg-surface` |
| `--color-surface-muted` | `colors.surfaceMuted` | `bg-surface-muted` |
| `--color-sunken` | `colors.sunken` | `bg-sunken` |
| `--color-inverse` | `colors.inverse` | `bg-inverse` |
| `--color-inverse-raised` | `colors.inverseRaised` | `bg-inverse-raised` |
| `--color-line` | `colors.line` | `border-line`, `divide-line` |
| `--color-line-strong` | `colors.lineStrong` | `border-line-strong` |
| `--color-control` | `colors.control` | `border-control` |
| `--color-fg-strong` | `colors.fg.strong` | `text-fg-strong` |
| `--color-fg-muted` | `colors.fg.muted` | `text-fg-muted` |
| `--color-fg-subtle` | `colors.fg.subtle` | `text-fg-subtle` |
| `--color-fg-inverse` | `colors.fg.inverse` | `text-fg-inverse` |
| `--color-fg-inverse-muted` | `colors.fg.inverseMuted` | `text-fg-inverse-muted` |
| `--color-fg-gold` | `colors.fg.gold` | `text-fg-gold` |
| `--color-fg-accent` | `colors.fg.accent` | `text-fg-accent` |
| `--color-gold-100…700` | `colors.gold[100…700]` | `bg-gold-100`, `border-gold-600`, `text-gold-700` |
| `--color-success` / `-soft` | `colors.success` / `successSoft` | `text-success`, `bg-success-soft` |
| `--color-warning` / `-soft` | `colors.warning` / `warningSoft` | `text-warning`, `bg-warning-soft` |
| `--color-error` / `-soft` / `-strong` | `colors.error` / `errorSoft` / `errorStrong` | `text-error`, `bg-error-soft`, `bg-error-strong` |
| `--color-info` / `-soft` | `colors.info` / `infoSoft` | `text-info`, `bg-info-soft` |
| `--color-focus` | `colors.focus` | `outline-focus` |
| `--color-focus-inverse` | `colors.focusInverse` | `outline-focus-inverse` |
| `--font-sans` | Ya definido en `src/index.css` | `font-sans` | No se redefine; se usa el existente |
| `--text-h1` … `--text-caption` | `fontSize.h1` … `caption` | `text-h1`, `text-body-sm`, `text-metric` |
| `--radius-control` | `borderRadius.control` | `rounded-control` |
| `--radius-card` | `borderRadius.card` | `rounded-card` |
| `--radius-modal` | `borderRadius.modal` | `rounded-modal` |
| `--shadow-e1…e4` | `boxShadow.e1…e4` | `shadow-e1` … `shadow-e4` |
| `--duration-fast` | `transitionDuration.fast` | `duration-fast` |
| `--ease-standard` | `transitionTimingFunction.standard` | `ease-standard` |
| `--breakpoint-sm…2xl` | `screens.sm…2xl` | `sm:`, `md:`, `lg:`, `xl:`, `2xl:` |

### 10.2 Bloque de referencia (Tailwind 4)

Contenido previsto para `src/styles/tokens.css`. **No incluye `--font-sans`**, que ya vive en `src/index.css`. No se crea en esta fase documental.

```css
@theme {
  --color-ink-950: #000000;
  --color-ink-900: #171717;
  --color-ink-800: #1F2937;
  --color-canvas: #F7F5F0;
  --color-surface: #FFFFFF;
  --color-surface-muted: #FBFAF7;
  --color-sunken: #F1EEE7;
  --color-inverse: #000000;
  --color-inverse-raised: #1F2937;
  --color-line: #E5E1D8;
  --color-line-strong: #D9D3C7;
  --color-control: #8A8477;
  --color-fg-strong: #171717;
  --color-fg-muted: #5F6774;
  --color-fg-subtle: #6B7280;
  --color-fg-inverse: #FFFFFF;
  --color-fg-inverse-muted: #E5E1D8;
  --color-fg-gold: #C8A96B;
  --color-fg-accent: #8A6B33;
  --color-gold-100: #F6F1E7;
  --color-gold-200: #EFE6D3;
  --color-gold-300: #DCC69A;
  --color-gold-500: #C8A96B;
  --color-gold-600: #A8843F;
  --color-gold-700: #8A6B33;
  --color-success: #15803D;
  --color-success-soft: #EDF6F0;
  --color-warning: #B45309;
  --color-warning-soft: #FAF2E9;
  --color-error: #B91C1C;
  --color-error-soft: #FAEFEF;
  --color-error-strong: #991B1B;
  --color-info: #1D4ED8;
  --color-info-soft: #EFF3FD;
  --color-focus: #1F2937;
  --color-focus-inverse: #C8A96B;

  --text-h1: 1.75rem;
  --text-h1--line-height: 1.25;
  --text-metric: 2rem;
  --text-metric--line-height: 1.05;

  --radius-control: 8px;
  --radius-card: 12px;
  --radius-modal: 16px;
  --radius-pill: 9999px;

  --shadow-e1: 0 1px 2px rgba(23,23,23,.06), 0 1px 1px rgba(23,23,23,.04);
  --shadow-e2: 0 2px 4px rgba(23,23,23,.06), 0 4px 12px -2px rgba(23,23,23,.08);
  --shadow-e3: 0 8px 24px -6px rgba(23,23,23,.16);
  --shadow-e4: 0 24px 48px -12px rgba(23,23,23,.28);

  --ease-standard: cubic-bezier(.2, 0, 0, 1);
  --ease-decelerate: cubic-bezier(.05, .7, .1, 1);
  --ease-accelerate: cubic-bezier(.3, 0, .8, .15);
}
```

> Este bloque es la referencia de implementación de `src/styles/tokens.css`; la entrega de esta fase es documental y el archivo aún no existe. La tabla §10.1 incluye además la correspondencia con Tailwind 3 por si el proyecto cambiara de línea, pero la instalación vigente es Tailwind 4.3.5.

---

## Anexo A · Matriz de contraste verificada

Cálculos WCAG 2.1 con luminancia relativa; valores redondeados a dos decimales. **Normal:** ≥ 4,5:1. **Grande (≥ 18,66 px negrita o ≥ 24 px):** ≥ 3:1. **Componente/UI:** ≥ 3:1.

| # | Primer plano | Fondo | Relación | Requisito | ¿Cumple? | Uso |
|---|---|---|---|---|---|---|
| 1 | `fg-strong` `#171717` | `canvas` `#F7F5F0` | 16,45 | 4,5 | Sí | Texto principal |
| 2 | `fg-strong` `#171717` | `surface` `#FFFFFF` | 17,93 | 4,5 | Sí | Texto en tarjetas |
| 3 | `fg-strong` `#171717` | `surface-muted` `#FBFAF7` | 17,18 | 4,5 | Sí | Cabecera de tabla |
| 4 | `fg-strong` `#171717` | `sunken` `#F1EEE7` | 15,47 | 4,5 | Sí | Texto en bloques internos |
| 5 | `fg-strong` `#171717` | `gold-100` `#F6F1E7` | 15,93 | 4,5 | Sí | Texto sobre acento suave |
| 6 | `fg-strong` `#171717` | `gold-500` `#C8A96B` | 7,98 | 4,5 | Sí | Relleno dorado con texto oscuro (uso excepcional) |
| 7 | `fg-muted` `#5F6774` | `canvas` `#F7F5F0` | 5,24 | 4,5 | Sí | Texto secundario |
| 8 | `fg-muted` `#5F6774` | `surface` `#FFFFFF` | 5,71 | 4,5 | Sí | Ayudas en tarjeta |
| 9 | `fg-muted` `#5F6774` | `surface-muted` `#FBFAF7` | 5,47 | 4,5 | Sí | Metadatos |
| 10 | `fg-muted` `#5F6774` | `sunken` `#F1EEE7` | 4,93 | 4,5 | Sí | Ayuda en bloque interno |
| 11 | `fg-muted` `#5F6774` | `gold-100` `#F6F1E7` | 5,07 | 4,5 | Sí | Ayuda sobre acento suave |
| 12 | `fg-subtle` `#6B7280` | `surface` `#FFFFFF` | 4,83 | 4,5 | Sí | Solo blanco |
| 13 | `fg-subtle` `#6B7280` | `canvas` `#F7F5F0` | 4,44 | 4,5 | **No** | **Prohibido en texto normal** |
| 14 | `fg-inverse` `#FFFFFF` | `inverse` `#000000` | 21,00 | 4,5 | Sí | Texto de barra lateral |
| 15 | `fg-inverse` `#FFFFFF` | `inverse-raised` `#1F2937` | 14,68 | 4,5 | Sí | Ítem activo |
| 16 | `fg-inverse-muted` `#E5E1D8` | `inverse` `#000000` | 16,09 | 4,5 | Sí | Texto secundario en barra lateral |
| 17 | `fg-inverse-muted` `#E5E1D8` | `inverse-raised` `#1F2937` | 11,25 | 4,5 | Sí | Texto secundario en ítem activo |
| 18 | `fg-gold` `#C8A96B` | `inverse` `#000000` | 9,34 | 4,5 | Sí | Acento en oscuro |
| 19 | `fg-gold` `#C8A96B` | `inverse-raised` `#1F2937` | 6,53 | 4,5 | Sí | Acento en ítem activo |
| 20 | `gold-300` `#DCC69A` | `inverse` `#000000` | 12,59 | 4,5 | Sí | Detalle decorativo en oscuro |
| 21 | `fg-accent` `#8A6B33` | `canvas` `#F7F5F0` | 4,55 | 4,5 | Sí | Texto dorado accesible en claro |
| 22 | `fg-accent` `#8A6B33` | `surface` `#FFFFFF` | 4,96 | 4,5 | Sí | Enlace/acento en tarjeta |
| 23 | `fg-accent` `#8A6B33` | `gold-100` `#F6F1E7` | 4,41 | 4,5 | **No** | Prohibido: no usar acento sobre acento |
| 24 | `gold-600` `#A8843F` | `surface` `#FFFFFF` | 3,48 | 3,0 (UI) | Sí | Borde/icono con función |
| 25 | `gold-600` `#A8843F` | `canvas` `#F7F5F0` | 3,19 | 3,0 (UI) | Sí | Borde/icono con función |
| 26 | `gold-600` `#A8843F` | `sunken` `#F1EEE7` | 3,00 | 3,0 (UI) | Sí (límite) | Solo borde/icono |
| 27 | `gold-500` `#C8A96B` | `surface` `#FFFFFF` | 2,25 | 3,0 (UI) | **No** | Prohibido como UI y como texto |
| 28 | `gold-500` `#C8A96B` | `canvas` `#F7F5F0` | 2,06 | 3,0 (UI) | **No** | Prohibido |
| 29 | `control` `#8A8477` | `surface` `#FFFFFF` | 3,72 | 3,0 (UI) | Sí | Borde de campo |
| 30 | `control` `#8A8477` | `canvas` `#F7F5F0` | 3,41 | 3,0 (UI) | Sí | Borde de campo |
| 31 | `control` `#8A8477` | `gold-100` `#F6F1E7` | 3,30 | 3,0 (UI) | Sí | Borde sobre acento suave |
| 32 | `focus` `#1F2937` | `canvas` `#F7F5F0` | 13,47 | 3,0 (UI) | Sí | Anillo de foco |
| 33 | `focus` `#1F2937` | `surface` `#FFFFFF` | 14,68 | 3,0 (UI) | Sí | Anillo de foco |
| 34 | `focus-inverse` `#C8A96B` | `inverse` `#000000` | 9,34 | 3,0 (UI) | Sí | Foco en oscuro |
| 35 | `focus-inverse` `#C8A96B` | `inverse-raised` `#1F2937` | 6,53 | 3,0 (UI) | Sí | Foco en ítem activo |
| 36 | `fg-inverse` `#FFFFFF` | `success` `#15803D` | 5,02 | 4,5 | Sí | Botón sólido de éxito (si se usa) |
| 37 | `fg-inverse` `#FFFFFF` | `warning` `#B45309` | 5,02 | 4,5 | Sí | Botón sólido de advertencia (si se usa) |
| 38 | `fg-inverse` `#FFFFFF` | `error` `#B91C1C` | 6,47 | 4,5 | Sí | Botón de peligro |
| 39 | `fg-inverse` `#FFFFFF` | `error-strong` `#991B1B` | 8,31 | 4,5 | Sí | Hover de peligro |
| 40 | `fg-inverse` `#FFFFFF` | `info` `#1D4ED8` | 6,70 | 4,5 | Sí | Acción informativa |
| 41 | `success` `#15803D` | `success-soft` `#EDF6F0` | 4,55 | 4,5 | Sí | Insignia Disponible/Completada |
| 42 | `warning` `#B45309` | `warning-soft` `#FAF2E9` | 4,53 | 4,5 | Sí | Insignia Pendiente de llegada/En limpieza |
| 43 | `error` `#B91C1C` | `error-soft` `#FAEFEF` | 5,75 | 4,5 | Sí | Insignia En mantenimiento/Cancelada |
| 44 | `info` `#1D4ED8` | `info-soft` `#EFF3FD` | 6,03 | 4,5 | Sí | Insignia Ocupada/En estancia/En proceso |
| 45 | `fg-strong` `#171717` | `success-soft` | 16,26 | 4,5 | Sí | Texto neutro sobre fondo de estado |
| 46 | `fg-strong` `#171717` | `warning-soft` | 16,17 | 4,5 | Sí | Texto neutro sobre fondo de estado |
| 47 | `fg-strong` `#171717` | `error-soft` | 15,93 | 4,5 | Sí | Texto neutro sobre fondo de estado |
| 48 | `fg-strong` `#171717` | `info-soft` | 16,14 | 4,5 | Sí | Texto neutro sobre fondo de estado |
| 49 | `line` `#E5E1D8` | `surface` `#FFFFFF` | 1,30 | 3,0 (UI) | **No** | Solo separador decorativo |
| 50 | `fg-subtle` `#6B7280` | `sunken` `#F1EEE7` | 4,17 | 4,5 | **No** | Prohibido |

**Conclusión del anexo:** todas las combinaciones usadas por los componentes de este sistema cumplen su umbral. Las filas 13, 23, 27, 28, 49 y 50 documentan combinaciones **prohibidas**; su función es evitar que otro agente las introduzca por costumbre.
