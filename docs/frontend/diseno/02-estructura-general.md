# 02 · Estructura general de la aplicación

**Estado:** definido. Los nombres de módulos y la agrupación del menú son una **propuesta visual** para el agente de navegación; la estructura, las medidas y el comportamiento responsivo sí son vinculantes.

---

## 1. Composición

La aplicación tiene tres regiones fijas y una variable:

```
┌──────────────────────────────────────────────────────────────┐
│ [Skip link — invisible hasta recibir foco]                   │
├──────────────┬───────────────────────────────────────────────┤
│              │  ENCABEZADO  (sticky, 64 px / 56 px)          │
│  BARRA       │  menú · contexto · búsqueda · avisos · usuario│
│  LATERAL     ├───────────────────────────────────────────────┤
│  (navegación)│                                               │
│              │   CONTENIDO                                   │
│  256 px      │   ┌───────────────────────────────────────┐   │
│  / 80 px     │   │ Encabezado de página (título+acciones)│   │
│  / cajón     │   ├───────────────────────────────────────┤   │
│              │   │ Cuerpo de la página                   │   │
│              │   └───────────────────────────────────────┘   │
│              │   fondo: marfil · máx. 1440 px               │
└──────────────┴───────────────────────────────────────────────┘
```

Reglas estructurales:

1. **Un solo desplazamiento vertical:** el documento. El encabezado es `sticky`; la barra lateral es fija en escritorio. No hay paneles con desplazamiento propio salvo la zona de navegación cuando excede la altura y el cuerpo de un modal.
2. **El contenido nunca queda debajo del encabezado:** se reserva su altura con `pt-16` (o `pt-14` en móvil) o mediante el flujo del documento.
3. **La barra lateral no se superpone al contenido en escritorio:** ocupa su columna. En tableta se reduce a riel de iconos; en celular pasa a cajón.
4. **Un solo `h1` por pantalla**, dentro del encabezado de página.
5. **Ancho máximo 1440 px**, centrado. En pantallas mayores, el excedente se reparte como margen, no se estira el contenido.

---

## 2. Barra lateral (navegación principal)

### 2.1 Medidas y apariencia

| Propiedad | Valor |
|---|---|
| Fondo | `bg-inverse` (`#000000`) |
| Ancho expandido (`lg`+) | 256 px |
| Ancho riel (`md`) | 80 px |
| Ancho cajón (base) | 288 px |
| Altura | 100 % del viewport, fija |
| Borde derecho | Ninguno (el negro delimita por contraste) |
| Sombra | Ninguna; en cajón móvil, `shadow-e4` |

### 2.2 Zonas

```
┌────────────────────────────┐
│  [logo]  Hotel Aurea       │  Marca, 64 px de alto
│          Administración    │
├────────────────────────────┤
│  OPERACIÓN                 │  Etiqueta de grupo (overline)
│  ▎Inicio                   │  Ítem activo: barra dorada
│   Reservaciones            │
│   Huéspedes                │
│   Habitaciones             │
│   Recepción                │
│  ADMINISTRACIÓN            │
│   Pagos                    │
│   Limpieza y mantenimiento │
│   Servicios adicionales    │
│  SISTEMA                   │
│   Reportes                 │
│   Personal y usuarios      │
│   Configuración            │
│   Notificaciones           │
│   Historial de actividad   │
└────────────────────────────┘
```

La agrupación anterior es una **propuesta** (Operación / Administración / Sistema). Los ítems, su orden definitivo, la visibilidad por rol y las rutas los decide el agente de navegación con la arquitectura; aquí solo se fija su apariencia.

### 2.3 Ítem de navegación

| Propiedad | Valor |
|---|---|
| Alto | 44 px (`h-11`) |
| Padding | `px-3`, margen lateral `mx-2` |
| Radio | `rounded-control` (8 px) |
| Separación icono–texto | 12 px |
| Icono | 20 px, trazo consistente |
| Texto | `body-sm` (14 px), peso 500 |
| Reposo | Texto e icono `fg-inverse-muted` |
| Hover | Fondo `inverse-raised`, texto `fg-inverse` |
| Activo | Fondo `inverse-raised`, texto `fg-inverse`, icono `fg-gold`, barra dorada de 3 px (`gold-500`) al borde izquierdo del ítem, `aria-current="page"` |
| Foco | Anillo `focus-inverse` (dorado) con offset 2 px |
| Deshabilitado | Texto `fg-inverse-muted` al 60 % de opacidad **solo si** el ítem existe pero no está disponible; no se usa para ocultar módulos (para eso no se renderiza) |

**Regla:** la barra lateral no muestra módulos que el usuario no puede usar; la decisión de qué se renderiza corresponde al agente de navegación con los permisos del backend. El diseño no debe depender de ítems deshabilitados para comunicar permisos.

### 2.4 Etiqueta de grupo

`overline` (12 px, 600, mayúsculas, tracking 0.08 em), color `fg-inverse-muted`. Separación superior 24 px, inferior 8 px. No es interactiva.

### 2.5 Riel de tableta (`md`, 80 px)

- Solo iconos de 24 px, centrados, en ítems de 44 × 44 px centrados.
- Tooltip con el nombre exacto del módulo al pasar el cursor **y** al recibir foco por teclado (obligatorio: sin tooltip, un riel de iconos es inutilizable).
- El ítem activo mantiene el fondo `inverse-raised` y una barra dorada vertical de 3 px.
- El logo se reduce al símbolo (32 px).
- Las etiquetas de grupo se sustituyen por un separador de 1 px `inverse-raised` con 16 px de margen vertical.
- Si el número de módulos visibles excede la altura, la zona de navegación tiene desplazamiento propio y una máscara de degradado de 16 px arriba y abajo.

### 2.6 Cajón de celular (base, < 768 px)

| Propiedad | Valor |
|---|---|
| Ancho | 288 px, alto completo |
| Entrada | Desde la izquierda, 240 ms, `animate__slideInLeft` |
| Velo | `rgba(0,0,0,.45)`, 180 ms, `fadeIn` |
| Cierre | Botón «Cerrar» visible (44 × 44), toque en el velo, tecla Esc, selección de un destino |
| Foco | Se mueve al primer ítem al abrir; queda atrapado; al cerrar vuelve al botón de menú |
| Fondo del documento | Bloqueado (`overflow: hidden`) mientras está abierto |
| ARIA | El contenedor es un diálogo modal con etiqueta «Navegación principal»; el botón que lo abre declara `aria-expanded` y `aria-controls` |

En el cajón, los ítems vuelven a mostrar icono + texto y las etiquetas de grupo son visibles.

### 2.7 Sin colapso manual en la primera versión

La barra lateral cambia de modo por punto de quiebre, no por un control del usuario. Un botón de contraer añade estado persistente, atajos y pruebas sin resolver un problema real del personal. **Decisión:** no se incluye. Si el Orquestador lo pide, se añade después como preferencia local.

---

## 3. Encabezado

### 3.1 Medidas y apariencia

| Propiedad | Valor |
|---|---|
| Alto | 64 px (`lg`+), 56 px (`md` y base) |
| Fondo | `bg-surface` |
| Borde inferior | 1 px `line` |
| Sombra | Ninguna (el borde basta; evita ruido al desplazar) |
| Posición | `sticky top-0`, `z-header` |
| Padding | `px-4 lg:px-6` |

### 3.2 Contenido y orden

| Zona | Contenido | Visibilidad |
|---|---|---|
| Izquierda | Botón de menú (44 × 44) | Solo < 768 px |
| Izquierda | Migaja de pan: `Módulo / Sección` | ≥ 768 px |
| Izquierda | Título de la página actual, truncado | Solo < 768 px (sustituye a la migaja) |
| Centro | Búsqueda global (ancho 320–400 px) | ≥ 1024 px |
| Derecha | Botón de notificaciones con contador | Siempre |
| Derecha | Menú de usuario: avatar con iniciales + nombre y rol + indicador | Nombre ≥ 1280 px; avatar siempre |

**Reglas**

1. La migaja es navegable excepto el último nivel (página actual), que se muestra como texto y no como enlace.
2. La búsqueda global **no** se incluye hasta que exista un contrato que la respalde. En la primera versión el espacio central puede quedar vacío; el componente `SearchBar` se usa en los listados. No se inventa un buscador global.
3. El botón de notificaciones muestra un punto dorado cuando hay avisos sin leer y un contador numérico cuando son 10 o menos (`9+` a partir de 10). El contador nunca es la única señal: el botón tiene `aria-label` con el número («Notificaciones, 3 sin leer»).
4. El menú de usuario contiene, como mínimo visual: identidad (nombre, rol), «Mi cuenta» si el módulo existe y «Cerrar sesión». **El contenido definitivo y la lógica de sesión pertenecen al agente de autenticación.**
5. El encabezado **no** contiene acciones de negocio (crear, guardar, eliminar). Esas viven en el encabezado de página.

### 3.3 Estado de sesión

El aviso de expiración de sesión (30 minutos de inactividad) se muestra como `InlineAlert` de advertencia fija bajo el encabezado, con la acción disponible. **El comportamiento, el tiempo y la renovación pertenecen al agente de autenticación**; aquí solo se reserva el lugar y el estilo del aviso.

---

## 4. Área de contenido

### 4.1 Anatomía

```
<main>
  ├─ PageHeader
  │   ├─ Enlace «Volver» (opcional, solo en detalle)
  │   ├─ h1 + descripción (opcional)
  │   └─ Acciones (primaria a la derecha)
  ├─ Filtros / barra de herramientas (listados)
  ├─ Contenido (tarjetas, tabla, formulario)
  └─ Barra de acciones inferior (solo móvil en formularios)
</main>
```

### 4.2 Medidas

| Propiedad | Valor |
|---|---|
| Fondo | `bg-canvas` |
| Padding | `px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-8` |
| Ancho máximo | 1440 px, centrado (`mx-auto w-full max-w-[1440px]`) |
| Separación encabezado–contenido | 24 px (`mb-6`), 32 px en `lg` (`lg:mb-8`) |
| Separación entre secciones | 24–32 px |
| Altura mínima | `min-h-[calc(100dvh-4rem)]` para evitar saltos en páginas cortas |

### 4.3 Encabezado de página (componente `PageHeader`)

| Elemento | Especificación |
|---|---|
| Título | `h1`, `fg-strong`. Truncado con puntos suspensivos si excede una línea. |
| Descripción | `body-sm`, `fg-muted`, máximo 68 caracteres por línea. Opcional. |
| Migaja secundaria | Solo si la página es de tercer nivel y el encabezado no la muestra. |
| Acciones | Máximo **una** primaria y dos secundarias. Se alinean a la derecha en `md`+; en móvil pasan a una fila propia debajo del título, con la primaria a la derecha y ancho automático. |
| Acción primaria en móvil | Puede ser de ancho completo solo en formularios, donde vive en la barra inferior fija. |
| «Volver» | Enlace de texto con icono a la izquierda, `body-sm`, color `fg-muted`, hover `fg-strong`. Visible en todos los tamaños en páginas de detalle. |

**No se apilan acciones en un menú «más» en escritorio.** Si hay más de tres acciones, el diseño de la página está mal resuelto: se agrupan en una barra de herramientas junto al contenido, no en el encabezado.

### 4.4 Navegación secundaria (pestañas)

Se usa cuando un detalle tiene secciones hermanas (por ejemplo, resumen, historial, pagos de una reservación), **solo si el backend entrega esos conjuntos**. Especificación en `03-componentes.md` §15.

- En escritorio: pestañas horizontales bajo el encabezado de página, con filete de 1 px `line` en la base.
- En móvil: misma fila con desplazamiento horizontal, sin cortar la pestaña activa; la barra de desplazamiento se oculta visualmente pero el gesto funciona.
- La pestaña activa usa texto `fg-strong`, peso 600, y filete inferior dorado de 2 px (`gold-500`). Las inactivas usan `fg-muted`.
- **No se usan píldoras** para pestañas: compiten con los chips de filtro.

---

## 5. Comportamiento por tamaño

| Región | Celular (< 768) | Tableta (768–1023) | Computadora (≥ 1024) |
|---|---|---|---|
| Barra lateral | Cajón de 288 px, oculta | Riel de 80 px, iconos + tooltip | 256 px, iconos + texto |
| Encabezado | 56 px, menú + título + avisos + avatar | 56 px, menú + migaja + avisos + avatar | 64 px, migaja + búsqueda (si existe) + avisos + usuario |
| Contenido | 1 columna, `px-4` | 1–2 columnas, `px-6` | Hasta 12 columnas, `px-8`, máx. 1440 px |
| Encabezado de página | Título y acciones apilados | Título a la izquierda, acciones a la derecha | Igual, con más aire |
| Tablas | Lista de tarjetas | Lista de tarjetas | Tabla completa |
| Formularios | 1 columna, barra de acciones fija abajo | 1 columna, máx. 720 px | 1–2 columnas, acciones en el encabezado |
| Filtros | Botón «Filtros» + panel | Barra compacta + chips | Barra completa |
| Modales | Hoja a pantalla completa desde abajo | Centrado, 90 % de ancho máx. 560 px | Centrado, ancho según tipo |
| Notificaciones | Abajo al centro, ancho completo menos 32 px | Arriba a la derecha | Arriba a la derecha |

---

## 6. Accesibilidad estructural

1. **Enlace de salto** como primer elemento enfocable: «Saltar al contenido principal», apunta a `#contenido`. Visible al recibir foco, fondo `ink-950`, texto `fg-inverse`, aparece sobre el encabezado.
2. **Regiones semánticas:** `<nav aria-label="Navegación principal">`, `<header>`, `<main id="contenido">`, `<footer>` si existe.
3. **Un `h1` por pantalla**; los títulos no se saltan niveles.
4. **Orden de tabulación** coherente con el orden visual: salto → encabezado → navegación → contenido. En móvil: salto → encabezado (menú, avisos, usuario) → contenido; el cajón se tabula al abrirse.
5. **Foco visible siempre.** Ningún elemento interactivo se entrega sin anillo de foco.
6. **Objetivos táctiles:** mínimo 44 × 44 px en móvil para toda acción. En escritorio se admite 36 × 36 px para acciones secundarias de tabla, con separación de 8 px.
7. **No se transmite información solo por color:** el ítem activo de navegación tiene barra, fondo, color de icono y `aria-current`; los estados llevan texto.
8. **Zoom al 200 %:** la estructura no pierde contenido ni genera desplazamiento horizontal a 1280 px de ancho efectivo.
9. **Contraste de texto** según el anexo A de `01-tokens.md`.

---

## 7. Fronteras con otros agentes

| Elemento | Responsable |
|---|---|
| Estructura, medidas, estilos, estados visuales | Diseño UI (este documento) |
| Qué ítems aparecen, orden, rutas y permisos | Navegación + autenticación |
| Contenido del menú de usuario y cierre de sesión | Autenticación |
| Datos de cada bloque y su carga | Integración API / Dashboard |
| Textos legales, avisos y mensajes | Orquestador |

Ningún componente de estructura consulta permisos ni rutas por su cuenta: recibe los elementos ya resueltos y solo los presenta.
