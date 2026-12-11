# 06 · Pendientes, dependencias y entrega

**Fecha:** 10 de diciembre de 2026 · **Fase:** 2, parte A (especificación).

---

## 1. Qué está definido

| Tema | Documento | Estado |
|---|---|---|
| Paleta completa con funciones y restricciones | `01-tokens.md` §2 | Definido |
| Escala tipográfica Montserrat | `01-tokens.md` §3 | Definido |
| Espaciado, radios, bordes, sombras | `01-tokens.md` §4–5 | Definido |
| Movimiento y Animate.css | `01-tokens.md` §6 | Definido |
| Puntos de quiebre y capas | `01-tokens.md` §7–8 | Definido |
| Formato de datos (presentación) | `01-tokens.md` §9 | Definido |
| Correspondencia con Tailwind | `01-tokens.md` §10 | Definido |
| Estructura: barra lateral, encabezado, contenido | `02-estructura-general.md` | Definido |
| Catálogo de 31 componentes | `03-componentes.md` | Definido |
| Once insignias de estado | `04-estados-oficiales.md` | Definido |
| Patrones de listado, formulario, detalle y Dashboard | `05-patrones-de-pagina.md` | Definido |
| Nombres de archivo y correspondencia con la arquitectura | `03-componentes.md` §0 | Definido |

### 1.1 Inventario de tokens

| Familia | Tokens |
|---|---|
| Neutros | `ink-950`, `ink-900`, `ink-800` |
| Superficies | `canvas`, `surface`, `surface-muted`, `sunken`, `inverse`, `inverse-raised`, `overlay` |
| Bordes | `line`, `line-strong`, `control` |
| Texto | `fg-strong`, `fg-muted`, `fg-subtle`, `fg-inverse`, `fg-inverse-muted`, `fg-gold`, `fg-accent` |
| Dorado | `gold-100`, `gold-200`, `gold-300`, `gold-500`, `gold-600`, `gold-700` |
| Estado | `success`, `success-soft`, `warning`, `warning-soft`, `error`, `error-soft`, `error-strong`, `info`, `info-soft` |
| Foco | `focus`, `focus-inverse` |
| Tipografía | `display`, `h1`, `h2`, `h3`, `body-lg`, `body`, `body-sm`, `label`, `overline`, `caption`, `metric`, `metric-lg` |
| Radios | `xs` (4), `sm` (6), `control` (8), `card` (12), `modal` (16), `pill` |
| Bordes (grosor) | `hairline` (1), `control` (1), `emphasis` (2) |
| Sombras | `e1`, `e2`, `e3`, `e4` |
| Movimiento | duraciones `instant` (80), `fast` (120), `base` (180), `slow` (240), `slower` (320); curvas `standard`, `decelerate`, `accelerate` |
| Estructura | `sidebar` (256), `sidebar-rail` (80), `header` (64), `header-mobile` (56), `content-max` (1440), `form-max` (720), `drawer` (288) |
| Capas | `base`, `sticky`, `header`, `sidebar`, `overlay`, `drawer`, `modal`, `toast`, `tooltip` |
| Quiebres | `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536 |

Detalle, valores y restricciones: `01-tokens.md`.

### 1.2 Inventario de componentes

| Familia | Componentes | Variantes | Estados definidos |
|---|---|---|---|
| Acciones | `Boton`, `BotonIcono` | Primario, secundario, terciario, peligro; peligro suave; solo icono | Reposo, hover, activo, foco, deshabilitado, cargando |
| Captura | `CampoTexto`, `AreaTexto`, `Selector`, `SelectorBusqueda`, `CasillaVerificacion`, `CampoFormulario` | Tamaños sm/md/lg; con icono, sufijo, contador | Reposo, hover, foco, con valor, solo lectura, deshabilitado, error, cargando, sin opciones, sin resultados |
| Formularios | `Formulario`, `BarraAccionesFormulario`, `Pasos` | Una o dos columnas; barra fija móvil; 4 pasos | Inicial, editado, guardando, guardado, error de validación, error de servidor, sin permiso; paso completado/actual/pendiente/con error |
| Contenedores | `Tarjeta`, `TarjetaIndicador` | Información, contenido, acción, resumen; neutral, estado, destacada | Normal, hover (clicables), foco, carga, vacío, error, sin dato |
| Estado | `Insignia`, `InsigniaEstado` | Neutra, éxito, advertencia, error, información, acento; 11 estados oficiales | Estático (siempre con texto) |
| Superficies | `Modal`, `DialogoConfirmacion`, `MenuDesplegable`, `Tooltip`, `Notificacion`, `AvisoEnLinea` | sm/md/lg; estándar/destructiva/bloqueante; éxito/información/advertencia/error | Abriendo, abierto, guardando, error, cerrando; cerrado, abierto, ítem activo, deshabilitado; visible, cerrado, pausado |
| Datos | `TablaDatos`, `ListaRegistros`, `Paginacion`, `Pestanas` | Cómoda/compacta; tabla/lista; números/compacta; con contador | Carga, vacío sin datos, vacío por filtros, error, sin permiso, cargando más; una sola página; activa/inactiva/deshabilitada |
| Filtros | `Chip`, `BarraBusqueda` | Inactivo, activo, activo con estado, eliminable, categoría | Reposo, hover, activo, foco, deshabilitado, eliminando; vacío, escribiendo, buscando, con resultados, sin resultados, error |
| Carga | `Cargador`, `Esqueleto`, `BarraProgreso` | 14/16/24/32 px; línea, bloque, fila, tarjeta; determinada/indeterminada | Visible, reducido (movimiento reducido), completado |
| Retroalimentación | `EstadoVacio`, `EstadoError` | Sin registros, sin resultados, sin permiso, sin datos en el periodo; bloque, página, campo, aviso | Normal, compacto, página completa |
| Iconografía y estructura | `Icono`, `ContenedorApp`, `BarraLateral`, `EncabezadoApp`, `EncabezadoPagina` | 16/20/24/40 px; expandida/riel/cajón | Activo, hover, foco; cajón abierto/cerrado |

Detalle por componente, con anatomía, accesibilidad y responsivo: `03-componentes.md`.

---

## 2. Pendiente de autorización

Nada de esta sección se aplicó al proyecto: es documentación. Cada punto requiere una decisión explícita.

### 2.1 Valores derivados de la paleta (bloqueante para implementar)

Los tokens marcados «Derivado» completan la escala aprobada. **No son colores de marca nuevos**: son pasos tonales del mismo negro, gris, beige, dorado y de los colores de estado. Se necesitan porque la paleta aprobada, por sí sola, no cumple contraste en varios puntos concretos.

| Token | Valor | Por qué se necesita | Si se rechaza |
|---|---|---|---|
| `fg-muted` | `#5F6774` | El gris aprobado `#6B7280` da 4,44:1 sobre marfil (falla AA). | Usar `#6B7280` solo sobre blanco y en texto grande; el texto secundario sobre marfil quedaría sin solución accesible. |
| `fg-accent` | `#8A6B33` | No existe un dorado aprobado que sirva como texto sobre claro. | Prohibir todo texto dorado sobre superficies claras (ya es la regla) y usar `fg-strong` para acentos textuales. |
| `gold-600` | `#A8843F` | Borde o icono con función sobre claro con 3:1. | Usar `control` (#8A8477) para bordes y `fg-accent` para iconos. |
| `control` | `#8A8477` | El beige `#E5E1D8` no puede delimitar un campo (1,30:1). | Sin alternativa accesible: los campos necesitan un borde de 3:1. |
| `sunken` | `#F1EEE7` | Tono intermedio del marfil para cabeceras, hover y bloques internos. | Usar `canvas` y `surface` sin tono intermedio; se pierde la jerarquía de superficies. |
| `surface-muted` | `#FBFAF7` | Cabecera de tabla y franjas suaves. | Usar `surface` blanco para todo; se pierde la separación visual. |
| `line-strong` | `#D9D3C7` | Separadores con más presencia y hover de tarjeta. | Usar `line`; la jerarquía de bordes se reduce. |
| `gold-100`, `gold-200`, `gold-300` | `#F6F1E7`, `#EFE6D3`, `#DCC69A` | Fondos y detalles de acento; el dorado aprobado no es utilizable como fondo suave ni como texto sobre claro. | No usar fondos dorados; el acento queda limitado a filetes sobre negro. |
| `*-soft` de estado | verde, ámbar, rojo y azul al 6 % sobre blanco | Fondos de insignias con 4,5:1. | Insignias con borde y texto sobre blanco (más ruidosas visualmente). |
| `error-strong` | `#991B1B` | Hover del botón de peligro. | Hover por opacidad, con pérdida de control de contraste. |

**Recomendación:** autorizar el conjunto completo. Sin `fg-muted` y `control` no se puede entregar una interfaz conforme a AA.

### 2.2 Decisiones de diseño que conviene confirmar

| Tema | Propuesta | Motivo | Alternativa |
|---|---|---|---|
| Barra lateral sin colapso manual | Cambia solo por punto de quiebre | Menos estado y menos pruebas, sin perder función | Botón de contraer con preferencia guardada |
| Búsqueda global ausente en v1 | Solo búsquedas por listado | No hay contrato que la respalde | Añadir cuando exista endpoint |
| Selector nativo + selector con búsqueda | Nativos por defecto; combobox solo en huésped y habitación | Accesibilidad y cero dependencias | Todo con combobox (más trabajo y riesgo) |
| Sin gráficas en el Dashboard | Cifras y barras CSS | Falta autorizar biblioteca | Añadir cuando se autorice |
| Agrupación de la reservación en 4 pasos visuales | 8 pasos funcionales agrupados | Menos carga cognitiva | Mostrar los 8 pasos |
| Sin colores nuevos de marca | Solo pasos tonales | Identidad aprobada | — |
| Sin eliminar registros desde la interfaz | Cancelar, desactivar o cerrar | Conservación histórica del proyecto | — |

### 2.3 Dependencias: estado de aprobación

| Necesidad | Estado | Alternativa con el stack actual |
|---|---|---|
| Iconografía | **Aprobada e instalada**: Google Fonts Icons (Material Symbols) | Ninguna necesaria |
| Tipografía | **Aprobada e instalada**: Montserrat | Ninguna necesaria |
| Animaciones | **Aprobada e instalada**: Animate.css 4.1.1 | Transiciones de Tailwind |
| Gráficas del Dashboard | **No aprobada** | Cifras y barras CSS |
| Gráfica de ocupación en Reportes | **No aprobada** | Tablas y barras CSS |
| Fechas | **No requerida**: `Intl.DateTimeFormat` | — |
| Formularios | **No requerida**: estado propio | — |

No se propone ninguna dependencia nueva. Si más adelante se necesita una biblioteca de gráficas, se presentará con nombre, función, motivo y alternativas.

---

## 3. Estado de las dependencias y de la arquitectura

La arquitectura frontend se publicó mientras se redactaba este documento. Estas son las dependencias que ya están resueltas y las que siguen abiertas.

### 3.1 Resuelto por la arquitectura (no requiere decisión)

| # | Elemento | Estado observado | Efecto en el sistema visual |
|---|---|---|---|
| 1 | Tailwind CSS | `tailwindcss` 4.3.5 + `@tailwindcss/vite` 4.3.5 | Los tokens se publican con `@theme` en `src/styles/tokens.css` |
| 2 | Estructura de carpetas | `components/ui`, `styles`, `features`, `types`, `utils` | Los 31 componentes van a `components/ui` con nombres en español |
| 3 | Montserrat | Declarada en `index.html` (variable 100–900) y `--font-sans` en `index.css` | No se redefine la familia; se usan pesos 400–700 |
| 4 | Material Symbols | Declarada en `index.html` y clase base en `index.css` | `Icono.tsx` solo aplica tamaño y variaciones |
| 5 | Animate.css | 4.1.1, importada una vez en `main.tsx` | Las animaciones se aplican por clase, sin dependencias nuevas |
| 6 | Tipos de estado | `EstadoHabitacion`, `EstadoReservacion`, `EstadoTarea` publicados en `@/types` | Las insignias reciben esos tipos, no cadenas sueltas |
| 7 | Estilos base | `index.css` solo contiene Tailwind, `--font-sans` y la clase de iconos | No hay estilos ajenos que neutralizar |
| 8 | Convención de nombres | Componentes `PascalCase` en español | Nombres de archivo y props en español |

### 3.2 Pendiente de coordinación con el Arquitecto

| # | Necesidad | Para qué | Sin esto… |
|---|---|---|---|
| A | Que `src/index.css` importe `src/styles/tokens.css` y `src/styles/base.css` | Publicar los tokens en el pipeline de Tailwind | Las utilidades (`bg-canvas`, `text-fg-muted`…) no existen |
| B | Confirmar el `color-scheme` del documento (`light`) | Evitar controles nativos oscuros si el sistema operativo está en modo oscuro | Selectores, casillas y fechas pueden verse fuera de la identidad |
| C | Ubicación de las utilidades de formato (moneda, fecha, hora) | Consistencia de presentación | Cada módulo formatea a su manera |
| D | Autorizar el proveedor de notificaciones ligeras (contexto de React) | Mostrar `Notificacion` desde cualquier pantalla | Cada pantalla monta su propio contenedor |
| E | Firma definitiva de las props de cada componente | Contratos de implementación | Riesgo de variantes ad hoc entre agentes |
| F | Contratos de datos de cada módulo (cuando existan) | Tipar tablas y bloques | Los componentes quedan a la espera |

**Nota sobre A:** es la única dependencia bloqueante para empezar a implementar. El resto puede avanzar en paralelo.

---

## 4. Lo que no se hizo (y por qué)

| Acción | Motivo |
|---|---|
| Crear o modificar archivos en `frontend/` | Prohibido en el encargo; el Arquitecto está configurando el proyecto en paralelo |
| Instalar dependencias | Requiere autorización |
| Definir rutas, menús definitivos o permisos | Corresponden a navegación, autenticación y arquitectura |
| Definir contratos de datos | Corresponden al Arquitecto y a la coordinación con backend |
| Definir reglas de negocio (transiciones, cálculos, validaciones) | Fuera del alcance del diseño |
| Usar estilos visuales ajenos a la identidad aprobada | No pertenecen a Hotel Aurea |
| Declarar la implementación como terminada | No existe |

---

## 5. Verificación de esta entrega

| # | Criterio del encargo | Dónde | Resultado |
|---|---|---|---|
| 1 | Cada combinación texto/fondo ≥ 4,5:1 normal y ≥ 3:1 grande | `01-tokens.md` anexo A, 50 filas | Cumplido. Las filas 13, 23, 27, 28, 49 y 50 documentan combinaciones **prohibidas** para evitar su uso. |
| 2 | Cada estado oficial con insignia y nombre exacto | `04-estados-oficiales.md` §1 | 11 de 11, con color, fondo y relación de contraste. |
| 3 | Cinco bloques del Dashboard con composición en computadora, tableta y celular | `05-patrones-de-pagina.md` §4.3–4.5 y §5 | Cumplido, con rejilla, orden y estados por bloque. |
| 4 | Cada componente indica carga, vacío y error cuando corresponde | `03-componentes.md` §32 | Matriz de 20 filas; los casos «no aplica» están justificados. |
| 5 | Sin elementos visuales ajenos a la identidad aprobada | Todo el documento | Cumplido: solo se usan los colores y la tipografía aprobados y sus pasos tonales. |
| 6 | Solo archivos dentro de `docs/frontend/diseno/` | Verificación de rutas | Cumplido. |
| 7 | Sin reglas de negocio, rutas, permisos ni contratos | Todo el documento | Cumplido; las fronteras están declaradas en `02-estructura-general.md` §7. |

### 5.1 Comprobaciones puntuales de contraste que cambiaron decisiones

| Hallazgo | Consecuencia |
|---|---|
| `#6B7280` sobre marfil = 4,44:1 | Se creó `fg-muted` y se restringió el gris aprobado a texto grande/deshabilitado/blanco |
| `#C8A96B` sobre blanco = 2,25:1 y sobre marfil = 2,06:1 | Se prohibió el dorado como texto y como borde en superficies claras; se añadió `fg-accent` y `gold-600` |
| `#E5E1D8` como borde de campo = 1,30:1 | Se creó `control` (#8A8477) para bordes de controles |
| Tintes de estado al 10 % bajaban a 4,38–4,39 | Se fijaron tintes del 6 % con 4,53–6,03 |
| `gold-700` sobre `gold-100` = 4,41 | Se prohibió acento sobre acento |

### 5.2 Lo que no pude verificar

1. **Representación visual real:** no se generó ningún prototipo ni captura para esta especificación. La implementación del sistema visual existe desde §9, pero la revisión en navegador a 360/768/1024/1440 px sigue pendiente de QA.
2. **Render de fuentes:** Montserrat y Material Symbols están declaradas en `index.html` y la clase base existe en `index.css`, pero no se comprobó el render real, el peso de descarga ni el comportamiento sin conexión.
3. **Tailwind:** 4.3.5 instalado y tokens publicados en `src/styles/tokens.css`; la compilación se verificó en §9.4. La inspección del CSS generado es parcial, no sustituye la revisión visual.
4. **Pruebas con lectores de pantalla:** los patrones descritos son los estándar, pero no se ejecutaron.
5. **Datos reales:** el Dashboard se define con datos del backend, que aún no publica contratos.

---

## 6. Riesgos identificados

| Riesgo | Impacto | Mitigación propuesta |
|---|---|---|
| El Arquitecto elige Tailwind 3 y se copian tokens como si fueran 4 | Tokens no compilan | La tabla §10.1 cubre ambas versiones; esperar su decisión antes de implementar |
| Otros agentes usan `#C8A96B` como texto | Contraste insuficiente y ruido visual | Regla explícita y documentada; revisión en QA |
| Se inventan estados al maquetar | Inconsistencia con backend y reportes | `04-estados-oficiales.md` con prohibiciones; QA debe verificar cadenas |
| Tablas de escritorio comprimidas en móvil | Datos ilegibles | Regla obligatoria: lista de registros por debajo de `lg` |
| Se añade una biblioteca de gráficas sin autorización | Dependencia no aprobada | Bloque explícito en el Dashboard y en esta sección |
| Los componentes implementan validaciones propias | Duplicación de reglas | §9.3: el diseño solo define dónde y cómo se muestra el error |

---

## 7. Checklist para la fase de implementación

1. Publicar los tokens aprobados en el tema de Tailwind.
2. Cargar Montserrat (400–700) y Material Symbols; verificar el render antes de construir pantallas.
3. Implementar las clases globales: foco, numérico, movimiento reducido, contenedor base.
4. Construir primero los átomos: Botón, Botón de icono, Campo, Área de texto, Selector, Casilla, Insignia de estado, Icono.
5. Construir los compuestos: Tarjeta, Indicador, Tabla, Lista de registros, Paginación, Chips, Búsqueda, Pestañas.
6. Construir las superficies: Modal, Confirmación, Notificación, Aviso, Menú, Tooltip.
7. Construir los estados: carga, vacío, error, sin permiso.
8. Montar la estructura: barra lateral, encabezado, contenido, cajón móvil.
9. Montar el Dashboard con los cinco bloques y sus estados por bloque.
10. Verificar contraste con los valores del anexo A, navegación por teclado, zoom al 200 % y anchos 360/768/1024/1440.
11. Revisar que no existan cadenas de estado fuera de las once oficiales.
12. Reportar hallazgos a QA sin declarar terminado lo no comprobado.

---

## 8. Coordinación

- **Estados oficiales:** confirmados por el equipo backend en `docs/coordinacion/bitacora.md` (10/12/2026). Esta especificación los usa literalmente.
- **Contratos de API:** no existen. Ningún componente depende de nombres de campo; todos reciben datos ya resueltos.
- **Roles y permisos:** no definidos conjuntamente. La interfaz solo declara que la visibilidad la resuelven navegación y autenticación.
- **Propuestas al backend:** ninguna. Este documento no requiere cambios en `docs/coordinacion/`.

---

## 9. Implementación del sistema visual (fase 3)

**Fecha:** 10 de diciembre de 2026 · **Alcance:** `frontend/src/components/ui/` y este documento. No se modificaron `src/types/**`, `vite.config.ts` ni los utilitarios de formato.

### 9.1 Estado del catálogo

Los 31 componentes de `03-componentes.md` están implementados en `src/components/ui/`, más los componentes de estructura `EncabezadoPagina` y la barra de acciones de formulario. El punto de entrada único es `src/components/ui/index.ts`; los módulos deben importar desde `@/components/ui`.

| Familia | Archivos |
|---|---|
| Acciones | `Boton`, `BotonIcono`, `Chip` |
| Captura | `CampoFormulario`, `CampoTexto`, `AreaTexto`, `Selector`, `SelectorBusqueda`, `CasillaVerificacion` |
| Formularios | `Formulario`, `BarraAccionesFormulario`, `Pasos` |
| Contenedores | `Tarjeta`, `TarjetaIndicador`, `EncabezadoPagina` |
| Estado | `Insignia`, `InsigniaEstado`, `estadosOficiales` |
| Superficies | `Modal`, `DialogoConfirmacion`, `MenuDesplegable`, `Tooltip`, `Notificacion` (+ `ProveedorNotificaciones`, `useNotificaciones`), `AvisoEnLinea` |
| Datos | `TablaDatos` (+ `FilaTabla`, `ColumnaTabla`, `CeldaTabla`), `ListaRegistros`, `Paginacion`, `Pestanas` |
| Filtros | `BarraBusqueda`, `Chip` |
| Carga | `Cargador`, `Esqueleto`, `BarraProgreso` |
| Retroalimentación | `EstadoVacio`, `EstadoError` |
| Base | `Icono` |

### 9.2 Contratos de los componentes incorporados en esta fase

| Componente | Props principales |
|---|---|
| `Pestanas` | `pestanas: { id, etiqueta, contador?, icono?, deshabilitada? }[]`, `activa`, `onCambio(id)`, `etiqueta?`, `prefijoId?` |
| `BarraBusqueda` | `etiqueta`, `valor`, `onCambio(valor)`, `marcador?`, `buscando?`, `mensajeResultados?`, `onLimpiar?`, `deshabilitado?`, `nombre?`, `tamano?`, `className?` |
| `SelectorBusqueda` | `etiqueta`, `opciones: { valor, etiqueta, descripcion?, terminosBusqueda?, deshabilitada? }[]`, `valor`, `onCambio(valor, opcion)`, `marcador?`, `ayuda?`, `error?`, `obligatorio?`, `cargando?`, `errorCarga?`, `onReintentar?`, `mensajeSinResultados?`, `tamano?` |
| `Pasos` | `pasos: { id, etiqueta, descripcion? }[]`, `actual` (base 0), `conError?: number[]`, `onIrAPaso?(indice)`, `etiqueta?` |
| `Formulario` | `children`, `onEnviar(evento)`, `columnas?: 1 \| 2`, `titulo?`, `descripcion?`, `leyendaObligatorios?`, `cargando?`, `errorGeneral?`, `etiqueta?` |
| `BarraAccionesFormulario` | `accionPrincipal`, `accionSecundaria?`, `fijaEnMovil?` (por omisión `true`), `className?` |
| `EncabezadoPagina` | `titulo`, `descripcion?`, `migas?`, `volver?`, `acciones?`, `tituloId?` |
| `ListaRegistros<T>` | `etiqueta`, `elementos: T[]`, `renderItem(elemento, indice)`, `claveItem?`, `estado?` (`listo \| cargando \| vacio \| error`), `esqueletos?`, `tituloVacio?`, `descripcionVacio?`, `accionVacio?`, `iconoVacio?`, `descripcionError?`, `onReintentar?` |

Convenciones relevantes:

- `Pestanas` usa activación automática con flechas, Home y End, y roving tabindex. Si se pasa `prefijoId`, la pestaña emite `id="{prefijo}-tab-{id}"` y `aria-controls="{prefijo}-panel-{id}"`; el panel debe ser `role="tabpanel"` con `aria-labelledby` al mismo id.
- `SelectorBusqueda` implementa el patrón `combobox` + `listbox` con `aria-activedescendant`, filtro sin distinguir mayúsculas ni acentos, cierre por Escape sin cerrar el modal que lo contenga y retorno del foco al campo.
- `Pasos` presenta cuatro columnas desde `md`; por debajo usa resumen de una línea, barra de progreso segmentada (un segmento por paso) y un panel `<details>` «Ver pasos». Los pasos completados son botones solo si se entrega `onIrAPaso`.
- `BarraAccionesFormulario` se fija al pie en `< 768 px` y respeta `env(safe-area-inset-bottom)`. La página debe reservar espacio inferior (`pb-24`).
- `EncabezadoPagina` no resuelve rutas ni permisos: recibe migas y enlace de vuelta ya construidos por navegación.

### 9.3 Ajustes a componentes preexistentes

| Componente | Ajuste | Motivo |
|---|---|---|
| `Chip` | Filtro activo pasa a `ink-950` con texto inverso; admite `estado: EstadoOficial` para el chip «activo con estado» (`success-soft` y análogos); la categoría estática usa `sunken`; el texto ya no se trunca; se añade `tamano` (`sm` 12 px / `md` 13 px) y área táctil de 44 px en móvil sin cambiar la altura visual | §23 (variantes, «nunca se truncan», objetivo táctil) |
| `BarraProgreso` | La barra indeterminada declara `aria-valuetext="Procesando"` | §25.3 |
| `Paginacion` | Con una sola página conserva el texto de rango y oculta controles (estado «una página»); controles numéricos de 36 px en escritorio y 44 px en móvil; en móvil muestra «Página X de Y» sin números; se añade el selector nativo «Por página» (10/25/50) cuando la pantalla entrega `onCambioPorPagina` y `aria-live` en el rango | §22 y accesibilidad táctil |

### 9.4 Verificación ejecutada

| Comprobación | Comando | Resultado |
|---|---|---|
| TypeScript estricto del proyecto | `npx tsc -b --noEmit` y `npx tsc -p tsconfig.app.json --noEmit` | Sin errores (exit 0) |
| Compilación completa | `npm run build` | Correcta: 96 módulos, CSS 62,78 kB, JS 257,52 kB |
| Lint del sistema visual | `npx oxlint src/components/ui` | Sin errores. Tres avisos preexistentes (`CampoFormulario`, `Notificacion`, `MenuDesplegable`), ninguno en los archivos nuevos |
| Utilidades Tailwind | Inspección del CSS compilado | `md:max-w-search`, `ring-offset-canvas`, `max-h-80`, `max-md:*` y los tokens de estado se generan |

No se añadieron dependencias. No se modificó lógica de negocio, autenticación, rutas ni contratos de datos.

### 9.5 Pendiente de esta fase

1. **Pruebas visuales en navegador:** no se ejecutaron capturas ni revisión a 360/768/1024/1440 px. Quedan para QA (`frontend/09-qa`).
2. **Pruebas con lector de pantalla y teclado real:** el patrón está implementado, pero no se validó con NVDA/VoiceOver ni con navegación física.
3. **Proveedor de notificaciones:** existe `ProveedorNotificaciones`, pero su montaje en `AppProviders` corresponde a la capa de aplicación.
4. **Selector con búsqueda:** la decisión pendiente de §6 de `03-componentes.md` queda resuelta con la implementación; falta validar su uso en reservaciones con datos reales.
5. **Contratos de datos:** `ListaRegistros` y `TablaDatos` esperan los tipos de cada módulo; no se declararon tipos de dominio nuevos.

