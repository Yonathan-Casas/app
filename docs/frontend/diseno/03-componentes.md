# 03 · Catálogo de componentes

**Estado:** definido. Las propiedades (`props`) son una **propuesta de contrato de diseño**; los tipos TypeScript definitivos los fija el Arquitecto Frontend. Ningún componente contiene reglas de negocio: recibe datos ya resueltos y comunica estados visuales.

Convenciones:

- «Variante» = apariencia con significado distinto. «Tamaño» = densidad. «Estado» = situación del control.
- Los colores se citan con los tokens de `01-tokens.md`.
- Todo control interactivo usa `.ha-focus-ring`.
- Todo componente que muestra datos declara qué ocurre en carga, vacío y error (§32).

---

## 0. Nombres y ubicación

La arquitectura fija componentes en `PascalCase` **en español**, un archivo por componente, dentro de `src/components/ui/`. Los nombres de esta tabla son la propuesta de archivos; la numeración de secciones es solo para leer este documento.

| § | Componente | Archivo propuesto en `src/components/ui/` |
|---|---|---|
| 1 | Botón | `Boton.tsx` |
| 2 | Botón de icono | `BotonIcono.tsx` |
| 3 | Campo de texto | `CampoTexto.tsx` |
| 4 | Área de texto | `AreaTexto.tsx` |
| 5 | Selector | `Selector.tsx` |
| 6 | Selector con búsqueda | `SelectorBusqueda.tsx` |
| 7 | Casilla de verificación | `CasillaVerificacion.tsx` |
| 8 | Campo de formulario (envoltorio) | `CampoFormulario.tsx` |
| 9 | Formulario (composición) | `Formulario.tsx` |
| 10 | Barra de acciones de formulario | `BarraAccionesFormulario.tsx` |
| 11 | Tarjeta | `Tarjeta.tsx` |
| 12 | Tarjeta de indicador | `TarjetaIndicador.tsx` |
| 13 | Insignia | `Insignia.tsx` |
| 14 | Insignia de estado | `InsigniaEstado.tsx` |
| 15 | Pestañas | `Pestanas.tsx` |
| 16 | Modal | `Modal.tsx` |
| 17 | Confirmación de acciones | `DialogoConfirmacion.tsx` |
| 18 | Notificación | `Notificacion.tsx` (+ proveedor, si el Arquitecto lo autoriza) |
| 19 | Aviso en línea | `AvisoEnLinea.tsx` |
| 20 | Tabla de datos | `TablaDatos.tsx` |
| 21 | Lista de registros | `ListaRegistros.tsx` |
| 22 | Paginación | `Paginacion.tsx` |
| 23 | Chip | `Chip.tsx` |
| 24 | Barra de búsqueda | `BarraBusqueda.tsx` |
| 25 | Carga | `Cargador.tsx`, `Esqueleto.tsx`, `BarraProgreso.tsx` |
| 26 | Estado vacío | `EstadoVacio.tsx` |
| 27 | Estado de error | `EstadoError.tsx` |
| 28 | Icono | `Icono.tsx` |
| 29 | Menú desplegable | `MenuDesplegable.tsx` |
| 30 | Tooltip | `Tooltip.tsx` |
| 31 | Pasos | `Pasos.tsx` |

Estructura de aplicación (especificada en `02-estructura-general.md`): `ContenedorApp.tsx`, `BarraLateral.tsx`, `EncabezadoApp.tsx`, `EncabezadoPagina.tsx`, en `src/components/ui/`.

**Props:** se nombran en español (`variante`, `tamano`, `cargando`, `deshabilitado`, `anchoCompleto`, `tipo`, `etiqueta`, `ayuda`, `error`…), coherente con los tipos del proyecto. Los nombres que aparecen en cada sección son una propuesta de contrato de diseño; el Arquitecto Frontend fija la firma definitiva.

**Iconografía:** `Icono.tsx` usa la clase `.material-symbols-outlined` ya declarada en `src/index.css`; no se añade otra fuente.

---

## Índice

1. [Botón](#1-botón) · 2. [Botón de icono](#2-botón-de-icono) · 3. [Campo de texto](#3-campo-de-texto) · 4. [Área de texto](#4-área-de-texto) · 5. [Selector](#5-selector) · 6. [Selector con búsqueda](#6-selector-con-búsqueda) · 7. [Casilla de verificación](#7-casilla-de-verificación) · 8. [Campo de formulario](#8-campo-de-formulario) · 9. [Formulario](#9-formulario) · 10. [Barra de acciones de formulario](#10-barra-de-acciones-de-formulario) · 11. [Tarjeta](#11-tarjeta) · 12. [Tarjeta de indicador](#12-tarjeta-de-indicador) · 13. [Insignia](#13-insignia) · 14. [Insignia de estado](#14-insignia-de-estado) · 15. [Pestañas](#15-pestañas) · 16. [Modal](#16-modal) · 17. [Confirmación de acciones](#17-confirmación-de-acciones) · 18. [Notificación](#18-notificación) · 19. [Aviso en línea](#19-aviso-en-línea) · 20. [Tabla de datos](#20-tabla-de-datos) · 21. [Lista de registros](#21-lista-de-registros) · 22. [Paginación](#22-paginación) · 23. [Chip](#23-chip) · 24. [Barra de búsqueda](#24-barra-de-búsqueda) · 25. [Indicadores de carga](#25-indicadores-de-carga) · 26. [Estado vacío](#26-estado-vacío) · 27. [Estado de error](#27-estado-de-error) · 28. [Iconos](#28-iconos) · 29. [Menú desplegable](#29-menú-desplegable) · 30. [Tooltip](#30-tooltip) · 31. [Pasos](#31-pasos) · 32. [Matriz de cobertura](#32-matriz-de-cobertura)

---

## 1. Botón

**Función:** ejecutar una acción. Nunca navega a otra pantalla (para eso se usa un enlace).

| Variante | Apariencia | Uso |
|---|---|---|
| Primario | Fondo `ink-950`, texto `fg-inverse`, `rounded-control` | La acción principal de la pantalla o del bloque. **Una sola por pantalla.** |
| Secundario | Fondo `surface`, borde 1 px `control`, texto `fg-strong` | Acciones alternativas: cancelar, filtrar, descargar. |
| Terciario | Sin fondo ni borde, texto `fg-strong` | Acciones de baja jerarquía dentro de un bloque. |
| Peligro | Fondo `error`, texto `fg-inverse` | Acciones destructivas o de cancelación confirmada. |

**Subvariantes admitidas** (no crean familias nuevas):

- `peligro-suave`: fondo `error-soft`, texto `error`, borde 1 px `error` al 30 %. Para acciones destructivas dentro de una fila de tabla, donde el botón sólido rojo dominaría la pantalla.
- `solo-icono`: ver §2.

**Tamaños**

| Tamaño | Alto | Padding horizontal | Texto | Icono | Uso |
|---|---|---|---|---|---|
| `sm` | 32 px | 12 px | `body-sm` 14 px / 600 | 16 px | Barras de herramientas, acciones de fila en escritorio. |
| `md` | 40 px | 16 px | 14 px / 600 | 18 px | Predeterminado. |
| `lg` | 48 px | 24 px | `body-lg` 16 px / 600 | 20 px | Acción principal de formularios y pantalla de acceso. |

En < 768 px, todo botón con acción principal mide al menos 44 px de alto; `sm` solo se usa dentro de tablas cuando la fila ya mide 56 px.

**Estados**

| Estado | Primario | Secundario | Terciario | Peligro |
|---|---|---|---|---|
| Reposo | `bg-ink-950` | `bg-surface` + `border-control` | texto `fg-strong` | `bg-error` |
| Hover | `bg-ink-800` | `bg-sunken` | `bg-sunken` | `bg-error-strong` |
| Activo | `translate-y-px` | `translate-y-px` | `bg-sunken` | `translate-y-px` |
| Foco | Anillo `focus` 2 px, offset 2 px | Igual | Igual | Igual |
| Deshabilitado | `bg-sunken`, texto `fg-subtle`, sin elevación | `bg-surface`, `border-line`, texto `fg-subtle` | texto `fg-subtle` | `bg-sunken`, texto `fg-subtle` |
| Cargando | Mantiene color y ancho; spinner 16 px a la izquierda; texto conservado | Igual | Igual | Igual |

**Reglas de carga:** el botón conserva su ancho (se reserva el espacio del spinner o se fija `min-w` por contenido), permanece visible, declara `aria-busy="true"` y no vuelve a disparar la acción mientras dura. El texto no cambia a «Guardando…» salvo que la acción tarde más de 1 s; en ese caso se sustituye por «Guardando…» sin mover el layout.

**Contenido:** texto en verbo + objeto («Registrar pago», «Guardar cambios»). Máximo 24 caracteres. Prohibido «Aceptar» o «OK» como acción principal. Icono opcional a la izquierda; el icono a la derecha se reserva para desplegables.

**Propiedades (diseño):** `variante`, `tamano`, `iconoIzquierda`, `iconoDerecha`, `cargando`, `deshabilitado`, `anchoCompleto`, `tipo`.

**Accesibilidad**

- Elemento `<button>` con `type` explícito.
- El texto es el nombre accesible; si hay icono decorativo, `aria-hidden="true"`.
- `disabled` nativo. Un botón en carga sigue enfocable pero no ejecuta la acción; se anuncia con `aria-busy`.
- Objetivo táctil ≥ 44 px en móvil.
- El color por sí solo no distingue peligro: el texto lo dice («Cancelar reservación»).

**Responsivo:** en móvil, los botones de una barra de acciones se apilan a ancho completo solo cuando hay dos o más y la acción es de formulario; en el resto de casos se mantienen en línea con `flex-wrap`.

---

## 2. Botón de icono

**Función:** acción compacta sin texto visible (cerrar, menú, editar, eliminar, filtrar).

| Tamaño | Caja | Icono |
|---|---|---|
| `sm` | 32 × 32 | 18 px |
| `md` | 40 × 40 | 20 px |
| `lg` | 44 × 44 (móvil) | 24 px |

**Variantes:** `fantasma` (sin fondo, hover `sunken`), `sólido` (fondo `ink-950`, icono blanco), `peligro` (hover `error-soft`, icono `error`).

**Estados:** reposo, hover, foco, deshabilitado, cargando (spinner sustituye al icono, mismo tamaño).

**Accesibilidad:** `aria-label` obligatorio y descriptivo («Cerrar», «Opciones de la reservación»). Nunca se usa un icono sin nombre accesible. Si el botón abre un menú: `aria-haspopup="menu"`, `aria-expanded`.

---

## 3. Campo de texto

**Función:** capturar una línea de texto.

**Anatomía (orden vertical, 6 px entre partes):**

1. Etiqueta (`label`, 13 px/600, `fg-strong`). Obligatoria y visible salvo en barras de búsqueda.
2. Control.
3. Texto de ayuda (`caption`, `fg-muted`). Opcional.
4. Mensaje de validación (`caption`, `error`, con icono de 12 px). Sustituye o acompaña al texto de ayuda.

**Tamaños**

| Tamaño | Alto | Padding | Texto | Uso |
|---|---|---|---|---|
| `sm` | 32 px | `px-3` | 14 px | Filtros compactos. |
| `md` | 40 px | `px-3` | 15 px | Predeterminado. |
| `lg` | 44 px (móvil) / 48 px | `px-4` | 15 px | Formularios táctiles. |

**Estados**

| Estado | Borde | Fondo | Texto |
|---|---|---|---|
| Reposo | 1 px `control` | `surface` | `fg-strong` |
| Hover | 1 px `fg-muted` | `surface` | `fg-strong` |
| Foco | 1 px `ink-800` + anillo `focus` (2 px, offset 2) | `surface` | `fg-strong` |
| Con valor | 1 px `control` | `surface` | `fg-strong` |
| Deshabilitado | 1 px `line` | `sunken` | `fg-subtle`, cursor `not-allowed` |
| Solo lectura | 1 px `line` | `surface-muted` | `fg-strong`, sin anillo de foco de edición |
| Error | 2 px `error` | `surface` | `fg-strong` + mensaje `error` |
| Cargando (validación remota) | 1 px `control` | `surface` | Spinner de 14 px en el extremo derecho |

**Contenido:** placeholder que ejemplifica el formato, no que repite la etiqueta (`Ej. 5512345678`), color `fg-muted` (5,71:1 sobre blanco). Icono inicial opcional (búsqueda, moneda). Sufijo de texto opcional (`MXN`). Botón de limpiar solo en búsquedas y campos de texto libre largo.

**Propiedades (diseño):** `etiqueta`, `nombre`, `valor`, `marcador`, `ayuda`, `error`, `obligatorio`, `deshabilitado`, `soloLectura`, `tamano`, `iconoIzquierda`, `sufijo`, `maxLongitud`, `autocompletar`, `modoEntrada`.

**Accesibilidad**

- `<label for>` asociado. Si la etiqueta no puede mostrarse, `aria-label`.
- `aria-describedby` apunta a la ayuda y al error; `aria-invalid="true"` cuando hay error.
- El error se anuncia en un contenedor `role="alert"` o mediante `aria-live="polite"` al aparecer.
- `autocomplete` y `inputMode` correctos (teléfono, correo, importe).
- El campo obligatorio usa `required` y el asterisco visible con `aria-hidden`, más una leyenda en el formulario.

**Responsivo:** ancho completo del contenedor. En formularios de dos columnas, los campos cortos (fecha, teléfono, importe) ocupan una columna desde `md`.

---

## 4. Área de texto

**Función:** capturar texto de varias líneas (observaciones, motivos, descripciones).

| Propiedad | Valor |
|---|---|
| Alto mínimo | 96 px (3 líneas visibles) |
| Redimensionado | Solo vertical (`resize-y`); ancho fijo |
| Contador | Visible cuando existe `maxLength`; aparece al 80 % del límite y cambia a `warning` al 100 % |
| Tamaño de texto | 15 px, interlineado 1,5 |

**Estados:** los mismos que el campo de texto, más:

- `excedido`: borde `error`, contador en `error`, mensaje «Has alcanzado el límite de N caracteres». No se permite seguir escribiendo.
- Autoajuste: prohibido. El crecimiento automático desplaza los controles inferiores y desorienta.

**Accesibilidad:** igual que el campo de texto. El contador se anuncia de forma cortés y no interrumpe la escritura.

---

## 5. Selector

**Función:** elegir un valor de una lista cerrada y corta.

**Decisión de implementación:** en la primera versión se usa el `<select>` nativo estilizado. Motivos: accesibilidad resuelta por el sistema, teclado y lectores de pantalla sin trabajo adicional, cero dependencias, comportamiento móvil correcto (rueda del sistema). El desplegable de opciones no se personaliza; solo se estiliza el control cerrado.

**Apariencia del control:** idéntica al campo de texto (mismos tamaños y estados), con chevron de 16 px a 12 px del borde derecho y `padding-right` de 36 px. El texto de la opción vacía se muestra en `fg-muted` («Selecciona una opción»).

**Estados adicionales:**

- `sin opciones`: el control se deshabilita y el texto de ayuda explica por qué («No hay tipos de habitación registrados»).
- `cargando opciones`: control deshabilitado con spinner de 14 px a la derecha.

**Accesibilidad:** etiqueta asociada, `required` cuando corresponda, opción vacía con `value=""` y `disabled` si la selección es obligatoria. Nunca se usa un `div` con apariencia de selector.

**Responsivo:** ancho completo; en móvil se abre el selector nativo.

---

## 6. Selector con búsqueda

**Función:** elegir entre muchas opciones (huéspedes, habitaciones) escribiendo para filtrar.

**Cuándo se usa:** únicamente cuando la lista supera 15 elementos o el usuario conoce el valor por nombre/número. Sustituye al selector nativo en:

- Selección de huésped al registrar una reservación.
- Selección de habitación disponible.

**Anatomía:** campo de texto con icono de búsqueda + lista flotante (`shadow-e3`, `rounded-modal`, máx. 320 px de alto con desplazamiento) + opción activa resaltada + estado «sin resultados».

**Estados**

| Estado | Comportamiento |
|---|---|
| Cerrado | Muestra el valor seleccionado o el placeholder. |
| Abierto | Lista filtrada; primera opción activa; `aria-expanded="true"`. |
| Sin resultados | Mensaje «No se encontraron coincidencias» + acción secundaria si existe («Registrar huésped»), solo con permiso. |
| Cargando | Spinner en el campo; lista con 3 esqueletos de fila. |
| Error de carga | Mensaje en la lista + «Reintentar». |
| Deshabilitado | Igual que el campo de texto deshabilitado. |

**Comportamiento de teclado:** flechas mueven la opción activa, Enter selecciona, Esc cierra y devuelve el foco al campo, Tab cierra sin seleccionar. Escribir filtra; la selección se confirma con Enter.

**Accesibilidad:** patrón `combobox` con `aria-autocomplete="list"`, `aria-controls`, `aria-activedescendant`; la lista es `role="listbox"` con opciones `role="option"` y `aria-selected`. Se anuncia el número de resultados de forma cortés.

**Nota:** es el componente más costoso del catálogo. Si el Orquestador prefiere reducir alcance, la alternativa es un selector nativo con listas cortas, a costa de usabilidad en reservaciones. **Queda como decisión pendiente** (`06-pendientes-y-entrega.md`).

---

## 7. Casilla de verificación

**Función:** activar o desactivar una opción, o seleccionar filas.

| Propiedad | Valor |
|---|---|
| Caja | 20 × 20 px (24 px en móvil), `rounded-xs` (4 px) |
| Borde | 1 px `control`, 2 px `ink-800` en hover |
| Marcada | Fondo `ink-950`, marca blanca de 12 px |
| Indeterminada | Fondo `ink-950`, guion blanco |
| Etiqueta | `body` 15 px, `fg-strong`, a 8 px de la caja; el área clicable incluye la etiqueta |
| Foco | Anillo `focus` con offset 2 px sobre la caja |

**Estados:** no marcada, marcada, indeterminada, hover, foco, deshabilitada (marcada y no marcada), error (borde `error` + mensaje).

**Accesibilidad:** `<input type="checkbox">` real, no decorado. Etiqueta asociada; si no hay texto visible (selección de fila), `aria-label` que incluya el identificador de la fila («Seleccionar reservación #R-1042»). El estado indeterminado se fija con `indeterminate` y se anuncia.

**Responsivo:** en móvil, toda la fila de la etiqueta es clicable y mide al menos 44 px de alto.

---

## 8. Campo de formulario

**Función:** envoltorio que garantiza que todo campo tenga etiqueta, ayuda, error y espaciado coherentes.

**Composición:** etiqueta + control + ayuda + error, con las reglas del §3. Añade:

- `htmlFor` obligatorio.
- Marca de obligatorio a la derecha de la etiqueta: `*` en `error` con `aria-hidden` y `required` en el control.
- Mensaje de error con icono `error` de 12 px, texto `caption` `error`, y `id` referenciado por `aria-describedby`.
- Cuando el campo está en error, el icono y el texto aparecen juntos; nunca solo el borde rojo.

**Regla:** ningún campo se implementa sin pasar por este envoltorio. Es la garantía de consistencia vertical entre formularios de todos los módulos.

---

## 9. Formulario

**Función:** capturar y enviar datos de una entidad.

### 9.1 Composición

| Elemento | Especificación |
|---|---|
| Contenedor | Tarjeta `bg-surface`, borde `line`, `rounded-card`, `shadow-e1`, `p-4 lg:p-6` |
| Ancho | Máximo 720 px en una columna; hasta 960 px en dos columnas |
| Secciones | Cada bloque con `h2` (22 px) y separación de 24–32 px; separador `line` entre secciones cuando el formulario supera las 12 campos |
| Rejilla | 1 columna < 1024 px; 2 columnas desde `lg` con `gap-6`; los campos de texto largo ocupan las dos columnas |
| Orden | Coincide con el orden lógico de la tarea, no con el orden de la base de datos |
| Espaciado entre campos | `space-y-4` en móvil, `space-y-5` en escritorio |

### 9.2 Acciones

- **Escritorio:** en el `PageHeader` (derecha): primaria «Guardar cambios» y secundaria «Cancelar».
- **Móvil:** barra fija inferior (`sticky bottom-0`), fondo `surface`, borde superior `line`, `shadow-e3` invertida, con la primaria a ancho completo y «Cancelar» como terciario a la izquierda. Respeta `env(safe-area-inset-bottom)`.
- **Nunca** hay dos botones primarios en el mismo formulario.

### 9.3 Validación

1. Se valida al salir del campo (`blur`) y al enviar. **No** en cada pulsación.
2. Al enviar con errores: no se envía, se muestra el resumen si hay más de tres errores, se enfoca el primer campo inválido y se anuncia el número de errores.
3. El error se muestra junto al campo afectado. Si el backend devuelve un error de campo, se mapea al campo; si es general, se muestra en un `InlineAlert` de error sobre las acciones.
4. Los datos introducidos **nunca** se borran ante un error recuperable.
5. Las reglas de validación no se inventan: provienen de la arquitectura y del contrato. El diseño solo define **dónde** y **cómo** se muestran.

### 9.4 Estados del formulario

| Estado | Presentación |
|---|---|
| Inicial | Campos vacíos o con valores actuales; acciones habilitadas. |
| Editado sin guardar | Indicador discreto «Cambios sin guardar» junto al título; al intentar salir se pide confirmación (§17). |
| Guardando | Botón primario en carga; campos deshabilitados; no se puede enviar dos veces. |
| Guardado | Notificación de éxito y, si la página permanece, el indicador «Cambios sin guardar» desaparece. |
| Error de validación | Mensajes por campo + resumen si aplica. |
| Error del servidor | `InlineAlert` de error sobre las acciones, con «Reintentar» cuando la operación es segura de repetir. |
| Sin permiso de edición | Campos en solo lectura; no se muestra la barra de acciones. |

### 9.5 Accesibilidad

- Un `<form>` con `noValidate` (la validación se controla) y envío por teclado.
- Leyenda de campos obligatorios al inicio: «Los campos marcados con * son obligatorios».
- El resumen de errores es un enlace a cada campo.
- Los grupos de casillas usan `<fieldset>` + `<legend>`.

---

## 10. Barra de acciones de formulario

**Función:** agrupar guardar y cancelar de forma consistente.

| Contexto | Composición | Comportamiento |
|---|---|---|
| Escritorio | Contenedor `flex justify-end gap-3`, dentro del `PageHeader` | Fija al hacer scroll solo si el formulario supera 2 pantallas (`sticky top-16` en una barra propia) |
| Tableta | Igual | Igual |
| Celular | `fixed bottom-0 inset-x-0`, `p-4`, `bg-surface`, borde superior `line` | Siempre visible; el contenido reserva `pb-24` para no quedar oculto |

**Contenido:** secundaria a la izquierda, primaria a la derecha. En móvil, la primaria ocupa todo el ancho y la secundaria queda como enlace de texto debajo o a la izquierda, según el espacio.

**Accesibilidad:** la barra no captura el foco; los botones siguen el orden del documento.

---

## 11. Tarjeta

**Función:** agrupar contenido relacionado en una superficie.

| Variante | Composición | Uso |
|---|---|---|
| Información | Título (`h3`) + texto + enlace opcional | Descripciones, resúmenes de configuración. |
| Indicador | Ver §12 | Cifras del Dashboard. |
| Contenido | Título + cuerpo libre (tabla, lista, formulario corto) + pie opcional | Contenedor de tablas y listas. |
| Acción | Título + descripción + una acción | Accesos a tareas pendientes. |
| Resumen | Pares etiqueta/valor en 2–4 columnas | Ficha de una entidad. |

**Apariencia:** `bg-surface`, borde 1 px `line`, `rounded-card`, `shadow-e1`. Hover solo si la tarjeta entera es clicable: borde `line-strong` + `shadow-e2` + cursor. Si no es clicable, no reacciona al puntero.

**Anatomía:** cabecera opcional (título + acción de cabecera), cuerpo, pie opcional con borde superior `line` y fondo `surface-muted`.

**Contenido:** el título es obligatorio salvo en tarjetas de indicador y en contenedores de tabla cuyo título vive en el `PageHeader`.

**Accesibilidad:** si es clicable, es un enlace o botón con nombre accesible; no un `div` con `onClick`. El título no es un enlace duplicado.

**Estados:** normal, hover (solo clicable), foco (clicable), carga (esqueleto con la forma de la tarjeta), vacío (mensaje corto centrado), error (mensaje + reintentar).

**Responsivo:** ocupa el ancho de su columna; el padding baja a 16 px en móvil.

---

## 12. Tarjeta de indicador

**Función:** mostrar una cifra con su etiqueta en el Dashboard.

**Anatomía:**

```
┌──────────────────────────┐
│ ● Disponible        [🛏] │   etiqueta + punto de estado + icono
│ 18                       │   cifra (metric)
│ de 42 habitaciones       │   contexto (caption)
└──────────────────────────┘
```

| Elemento | Especificación |
|---|---|
| Etiqueta | `body-sm` 600, `fg-muted`; incluye el punto de estado cuando corresponde |
| Cifra | `metric`, `fg-strong`, `.ha-numeric` |
| Contexto | `caption`, `fg-muted`; opcional |
| Icono | 20 px `fg-accent` sobre `gold-100`, círculo de 36 px, decorativo |
| Punto de estado | 8 px, color de estado, con la etiqueta textual al lado (nunca solo el punto) |

**Variantes:** `neutral` (sin estado, contexto general), `estado` (con punto y familia de color), `destacada` (fondo `ink-950`, texto `fg-inverse`, cifra en blanco, icono `gold-500`; se usa como máximo una vez por pantalla).

**Estados:** normal, carga (esqueleto de etiqueta + cifra), error (texto «No disponible» + reintentar en el bloque padre), sin dato (`—` con `aria-label="Sin dato"`).

**Accesibilidad:** la cifra y la etiqueta se leen juntas: `aria-label="Habitaciones disponibles: 18 de 42"`. El punto de color es decorativo. Si la tarjeta navega, es un enlace con nombre accesible.

**Responsivo:** en móvil se muestran dos por fila; la cifra baja a 28 px; el icono desaparece por debajo de 360 px para no comprimir la etiqueta.

---

## 13. Insignia

**Función:** comunicar categoría, clasificación o estado de forma compacta.

| Variante | Fondo | Texto | Borde |
|---|---|---|---|
| Neutra | `sunken` | `fg-strong` | `line` |
| Éxito | `success-soft` | `success` | `success` al 30 % |
| Advertencia | `warning-soft` | `warning` | `warning` al 30 % |
| Error | `error-soft` | `error` | `error` al 30 % |
| Información | `info-soft` | `info` | `info` al 30 % |
| Acento | `gold-100` | `fg-strong` | `gold-200` |

**Tamaños:** `sm` 20 px de alto, texto 11 px/600, padding `px-2`, radio píldora; `md` 24 px, texto 12 px/600, `px-2.5`. Altura mínima de texto 11 px solo en insignias; nunca se usa para texto de párrafo.

**Contenido:** siempre texto. Punto de 6 px opcional a la izquierda. Icono opcional de 12 px. Máximo una línea; si el texto no cabe, la insignia crece hasta dos líneas antes que truncar el nombre del estado.

**Prohibido:** insignias sin texto, insignias que dependan solo del color, insignias como botón (para eso existe `Chip`).

**Accesibilidad:** el texto es el contenido real; el contraste está verificado en el anexo A. Si la insignia resume algo que ya está en texto (por ejemplo, una columna «Estado»), no se duplica el `aria-label`.

---

## 14. Insignia de estado

**Función:** mostrar uno de los once estados oficiales, con su nombre exacto y su color fijo.

Es una especialización de §13 que **no admite variantes libres**: recibe un estado oficial y aplica la tabla de `04-estados-oficiales.md`. Cualquier valor fuera de esa lista es un error de implementación, no una variante.

**Reglas**

1. El texto es el valor oficial, sin abreviar ni traducir.
2. El color se deriva del estado, nunca del contexto.
3. La misma combinación estado/color se usa en todos los módulos.
4. Los filtros usan los mismos colores que las insignias.
5. No se usa como botón; si debe filtrar, es un `Chip` con el texto del estado.

**Accesibilidad:** el nombre accesible es el estado («Estado: Pendiente de llegada» cuando el contexto no lo aclara). No se añade «rojo» ni descripciones cromáticas.

---

## 15. Pestañas

**Función:** alternar entre vistas hermanas de un mismo contexto.

| Propiedad | Valor |
|---|---|
| Alto | 44 px (táctil) |
| Texto | `body-sm` 600; activa `fg-strong`, inactiva `fg-muted` |
| Indicador activo | Filete inferior 2 px `gold-500` |
| Fondo | Transparente sobre el lienzo; filete base 1 px `line` en toda la fila |
| Hover | Texto `fg-strong`, fondo `sunken` con radio superior |
| Foco | Anillo `focus` interior |

**Estados:** activa, inactiva, hover, foco, deshabilitada (no se usa para secciones que no existen), con contador opcional a la derecha («Pagos (3)»).

**Comportamiento:** al cambiar de pestaña no se recarga la página; el contenido anterior se sustituye y el foco permanece en la pestaña. Si una pestaña no tiene datos, muestra su propio estado vacío.

**Accesibilidad:** `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`; flechas izquierda/derecha mueven el foco, Home/End van a los extremos; el panel tiene `role="tabpanel"` y `tabindex="0"` si contiene contenido desplazable.

**Responsivo:** fila con desplazamiento horizontal y `scrollbar` oculta; la pestaña activa se asegura visible. No se convierten en selector desplegable: ocultaría secciones.

---

## 16. Modal

**Función:** resolver una tarea acotada sin salir de la página (crear, editar, ver detalle rápido).

| Tamaño | Ancho | Uso |
|---|---|---|
| `sm` | 420 px | Confirmaciones y avisos. |
| `md` | 560 px | Formularios de 1 a 6 campos. |
| `lg` | 800 px | Formularios largos o tablas de selección. |

**Anatomía**

```
┌────────────────────────────────────────┐
│ Título                            [×]  │  cabecera (sticky)
│ Descripción opcional                   │
├────────────────────────────────────────┤
│ Contenido (scroll propio si excede)    │
├────────────────────────────────────────┤
│              [Cancelar] [Acción]       │  pie (sticky)
└────────────────────────────────────────┘
```

| Elemento | Especificación |
|---|---|
| Velo | `overlay` 45 %, sin desenfoque |
| Superficie | `bg-surface`, `rounded-modal` (16 px), `shadow-e4`, borde 1 px `line` |
| Cabecera | Título `h2` 20 px/600 + descripción `body-sm` `fg-muted`; cierre de 44 × 44 en la esquina |
| Pie | Fondo `surface`, borde superior `line`, acciones a la derecha; la destructiva nunca es la primera en el orden de tabulación |
| Desplazamiento | El cuerpo scrollea; cabecera y pie permanecen visibles |

**Estados:** abriendo, abierto, guardando (botón en carga, campos deshabilitados), error (aviso dentro del cuerpo, sin cerrar), cerrando.

**Comportamiento**

- Se abre sobre el contenido con `fadeIn` 240 ms; nunca desde la esquina.
- El foco inicial va al primer campo o al botón de cierre si no hay campos.
- El foco queda atrapado; Esc cierra salvo que haya una operación en curso.
- Al cerrar, el foco vuelve al elemento que lo abrió.
- Clic en el velo: cierra solo si no hay cambios sin guardar; si los hay, pide confirmación.
- El documento de fondo no se desplaza.

**Responsivo:** < 768 px se convierte en hoja a pantalla completa desde abajo (`slideInUp` 240 ms), con la cabecera fija, el cuerpo desplazable y el pie fijo. El botón de cierre sigue siendo visible.

**Accesibilidad:** `role="dialog"` + `aria-modal="true"`, `aria-labelledby` al título y `aria-describedby` a la descripción. Trampa de foco y bloqueo de scroll implementados sin dependencias.

---

## 17. Confirmación de acciones

**Función:** confirmar una acción con consecuencias antes de ejecutarla.

Se implementa con `Modal` tamaño `sm` y una estructura fija.

| Elemento | Contenido |
|---|---|
| Título | Pregunta directa: «¿Cancelar la reservación?» |
| Descripción | Consecuencia concreta y qué se conserva: «La reservación quedará como **Cancelada** y se conservará en el historial. No se eliminará.» |
| Registro afectado | Identificador legible: «Reservación #R-1042 · Huésped: …». |
| Motivo (si la regla lo exige) | Campo obligatorio dentro del modal; el botón primario permanece deshabilitado hasta completarlo. |
| Acciones | Secundaria «Volver»; primaria «Sí, cancelar» (peligro). |

**Variantes**

| Variante | Uso | Botón primario |
|---|---|---|
| Estándar | Confirma una acción reversible o de bajo impacto. | Primario negro. |
| Destructiva | Cancela, deshabilita o revierte algo con impacto histórico. | Peligro. |
| Bloqueante | Advierte que la acción no puede deshacerse en el flujo actual. | Peligro + texto de advertencia en `InlineAlert` dentro del modal. |

**Reglas**

1. La confirmación **no sustituye** permisos ni validaciones del backend.
2. No se elimina físicamente un registro como comportamiento predeterminado; las acciones se expresan como cancelar, desactivar o cerrar.
3. El botón de confirmación nombra la acción («Cancelar reservación»), no «Aceptar».
4. La acción destructiva nunca es la opción enfocada por defecto; el foco va a «Volver».
5. Si la operación falla, el modal permanece abierto con el error visible y el motivo conservado.

**Accesibilidad:** descripción asociada al diálogo; el texto explica la consecuencia antes de la decisión.

---

## 18. Notificación

**Función:** informar el resultado de una operación sin interrumpir.

| Variante | Icono | Borde izquierdo | Duración |
|---|---|---|---|
| Éxito | check | `success` 3 px | 4 s, se cierra sola |
| Información | info | `info` 3 px | 5 s |
| Advertencia | warning | `warning` 3 px | 8 s |
| Error | error | `error` 3 px | **No se cierra sola**; requiere acción del usuario |

**Anatomía:** icono + título (`body-sm` 600) + descripción opcional (`caption`) + acción opcional + cierre (32 px).

**Apariencia:** `bg-surface`, borde 1 px `line`, `rounded-card`, `shadow-e3`, ancho 360 px en escritorio, `calc(100vw - 32px)` en móvil, máximo 3 apiladas (las demás esperan).

**Posición:** escritorio arriba a la derecha, a 16 px del borde y debajo del encabezado; móvil abajo al centro, por encima de la barra de acciones fija.

**Estados:** entrando (`fadeInUp` 240 ms), visible, saliendo, pausada (al pasar el cursor o al recibir foco se detiene el temporizador).

**Reglas**

1. Los errores no desaparecen antes de que se puedan leer: no se autodestruyen y permanecen hasta que el usuario los cierre.
2. El texto describe qué ocurrió y sobre qué registro: «Reservación registrada» / «Se guardó la reservación de …».
3. No se usa para validaciones de campo (eso va junto al campo) ni para información permanente (eso es un `InlineAlert`).

**Accesibilidad:** contenedor `aria-live="polite"` para éxito/información y `assertive` para error; el botón de cierre tiene nombre accesible; el temporizador se pausa con hover y foco (WCAG 2.2.1).

---

## 19. Aviso en línea

**Función:** comunicar un estado persistente dentro del contenido (error de carga de una sección, aviso de sesión, información de contexto).

**Variantes:** información, éxito, advertencia, error. Misma paleta que la notificación.

**Anatomía:** icono + título opcional + descripción + acción(es) + cierre opcional. Fondo del color suave correspondiente (`info-soft`, etc.), borde 1 px del color al 30 %, `rounded-card`, padding 16 px.

**Dónde se usa:** sobre el contenido afectado, no flotando. En formularios, sobre la barra de acciones. En el Dashboard, dentro del bloque con error.

**Estados:** visible, cerrado (recordado solo durante la sesión de la pantalla), con acción en carga.

**Accesibilidad:** `role="alert"` para error y `role="status"` para el resto. El texto no depende del icono.

---

## 20. Tabla de datos

**Función:** comparar y operar sobre colecciones de registros.

### 20.1 Contenedor

Tarjeta `bg-surface`, borde `line`, `rounded-card`, `shadow-e1`, sin padding interno en el área de tabla. Cabecera de la tarjeta con título, contador y acciones; barra de filtros encima de la tabla; pie con paginación.

### 20.2 Anatomía y medidas

| Elemento | Especificación |
|---|---|
| Encabezado de columna | `overline` (12 px/600, mayúsculas), `fg-muted`, fondo `surface-muted`, borde inferior `line`, alto 40 px, `px-4`, alineado como su columna |
| Ordenable | Botón en toda la celda con icono de flecha de 12 px; `aria-sort` en el `th` |
| Fila | Alto 52 px (cómoda) o 44 px (compacta, para tablas de más de 12 filas); borde inferior `line`; hover `sunken` |
| Celda | `body-sm` 15 px, `fg-strong`; padding `px-4 py-3` |
| Columna numérica | Alineada a la derecha, `.ha-numeric`, encabezado también a la derecha |
| Columna de estado | Insignia, ancho mínimo 140 px |
| Columna de acciones | Alineada a la derecha, `sticky right-0` con fondo `surface` y sombra tenue al desplazar; acciones visibles: editar, ver, menú «…» |
| Fila seleccionable | Casilla a la izquierda; fila seleccionada con fondo `gold-100` |
| Fila total/subtotal | Fondo `sunken`, texto 600, borde superior 2 px `line-strong` |
| Densidad | Se elige por contexto, no por usuario, en la primera versión |

### 20.3 Estados

| Estado | Presentación |
|---|---|
| Carga | 5–8 filas esqueleto con la misma altura y estructura de columnas; encabezado visible desde el inicio |
| Vacío sin datos | Fila única que ocupa todas las columnas con `EmptyState` compacto («Aún no hay reservaciones registradas») + acción si hay permiso |
| Vacío por filtros | `EmptyState` con «No hay resultados para los filtros aplicados» + «Limpiar filtros» |
| Error | Fila única con `ErrorState` compacto + «Reintentar»; el encabezado permanece |
| Cargando más (paginación) | Barra de progreso fina sobre el encabezado + filas atenuadas; nunca se vacía la tabla |
| Sin permiso | No se muestra la tabla; se muestra el estado vacío de permiso, sin acciones |

### 20.4 Responsivo

| Rango | Comportamiento |
|---|---|
| ≥ 1024 px | Tabla completa |
| 768–1023 px | Tabla con columnas secundarias ocultas (se conservan identificador, estado y acción). Si aun así no cabe, se usa la lista de registros. |
| < 768 px | **Lista de registros** (§21). Excepción: reportes comparativos, donde se permite desplazamiento horizontal con la primera columna fija. |

Nunca se reduce la fuente por debajo de 14 px para que quepa una tabla. Nunca se oculta la acción principal.

### 20.5 Accesibilidad

- `<table>` real con `<caption>` oculta (`sr-only`) que nombra el conjunto.
- `scope="col"` en encabezados y `scope="row"` cuando la primera celda identifica el registro.
- `aria-sort` en la columna ordenada.
- El contador de resultados se anuncia de forma cortés al aplicar filtros.
- Las acciones de fila tienen nombre accesible con el identificador del registro.
- El desplazamiento horizontal se puede realizar con teclado (contenedor enfocable con `tabindex="0"` y `aria-label`).

---

## 21. Lista de registros

**Función:** presentar la misma colección de una tabla en pantallas estrechas, sin perder información ni acciones.

**Anatomía por registro:**

```
┌────────────────────────────────────┐
│ #R-1042                  [Estado]  │  identificador + insignia
│ Huésped · Habitación 204           │  datos clave en una línea
│ 10/12/2026 · 14:30                 │  fecha/hora en caption
├────────────────────────────────────┤
│ [Ver] [Editar]              […]    │  acciones (≥ 44 px)
└────────────────────────────────────┘
```

| Propiedad | Valor |
|---|---|
| Contenedor | Tarjeta `surface`, borde `line`, `rounded-card`, separación 12 px entre registros |
| Fila 1 | Identificador (`body` 600) a la izquierda; insignia de estado a la derecha |
| Fila 2 | Dos o tres datos clave, `body-sm` `fg-muted`, separados por `·` |
| Fila 3 | Fecha/hora o metadato secundario, `caption` `fg-muted` |
| Acciones | Máximo dos visibles; el resto en menú «…» |
| Área táctil | Toda la tarjeta es clicable solo si la acción principal es «ver»; en ese caso las acciones internas detienen la propagación |

**Reglas**

1. La lista no es una tabla disfrazada: no se muestran todas las columnas.
2. Se conservan siempre: identificador, estado, el dato que el usuario usa para reconocer el registro y las acciones.
3. El orden de los registros es el mismo que en la tabla.

**Estados:** los mismos que la tabla (carga con 4 esqueletos de tarjeta, vacío, error).

**Accesibilidad:** cada registro es un `<li>` dentro de `<ul>` con `aria-label` del conjunto; las acciones llevan el identificador en su nombre accesible.

---

## 22. Paginación

**Función:** navegar por resultados extensos.

| Elemento | Especificación |
|---|---|
| Texto de rango | «Mostrando 1–25 de 128» (`caption`, `fg-muted`), a la izquierda |
| Tamaño de página | Selector nativo 10/25/50, etiqueta «Por página» |
| Controles | «Anterior», números (máx. 5 + elipsis), «Siguiente»; 36 × 36 px en escritorio, 44 × 44 en móvil |
| Página actual | Fondo `ink-950`, texto blanco, `aria-current="page"` |
| Deshabilitado | `fg-subtle`, sin fondo, cursor no permitido |
| Foco | Anillo `focus` |

**Estados:** normal, cargando (controles deshabilitados + spinner de 16 px), una sola página (se oculta el bloque y se conserva el texto de rango), error de página (aviso + «Volver a la primera página»).

**Responsivo:** en móvil se muestran «Anterior», «Página X de Y» y «Siguiente». Los números desaparecen.

**Accesibilidad:** `<nav aria-label="Paginación">`; los botones numéricos tienen nombre accesible («Página 3»); el cambio de página mueve el foco al inicio de la tabla y lo anuncia.

---

## 23. Chip

**Función:** representar un filtro activo, una categoría o una selección rápida.

| Variante | Apariencia | Interacción |
|---|---|---|
| Filtro inactivo | Fondo `surface`, borde 1 px `control`, texto `fg-strong` | Clic activa |
| Filtro activo | Fondo `ink-950`, texto blanco, sin borde | Clic desactiva |
| Filtro activo con estado | Fondo `success-soft`, texto `success`, borde del color al 30 % | Filtro por estado oficial |
| Eliminable | Igual que activo + «×» de 16 px a la derecha | La «×» quita el filtro |
| Categoría (estático) | Fondo `sunken`, texto `fg-strong`, sin interacción | Solo lectura |

**Tamaños:** `sm` 24 px de alto, texto 12 px; `md` 32 px, texto 13 px. Radio píldora.

**Estados:** inactivo, hover (borde `fg-muted`), activo, foco, deshabilitado, eliminando (opacidad 60 % durante la petición).

**Contenido:** texto corto (máximo 24 caracteres) con el nombre del filtro y, si aplica, su valor («Estado: En limpieza»). Un chip nunca muestra solo un icono.

**Accesibilidad:** si es un filtro, es un `<button>` con `aria-pressed`. La «×» es un botón independiente con nombre accesible («Quitar filtro Estado»). Los chips activos se anuncian como grupo con `aria-label="Filtros aplicados"`.

**Responsivo:** los chips se envuelven en varias líneas; nunca se truncan. En móvil el alto mínimo interactivo es 32 px con área táctil ampliada a 44 px.

---

## 24. Barra de búsqueda

**Función:** localizar registros dentro de un listado.

| Propiedad | Valor |
|---|---|
| Contenedor | Campo de texto con icono de búsqueda 18 px a la izquierda y botón de limpiar 28 px a la derecha |
| Ancho | 320 px en escritorio, 100 % en móvil; máximo 480 px |
| Placeholder | «Buscar por nombre, teléfono o documento» según el módulo |
| Etiqueta | Visible en formularios; en barras de herramientas se usa `aria-label` («Buscar huéspedes») y un `label` oculto |
| Debounce | 300 ms si la búsqueda es en vivo; Enter si es explícita. **La decisión depende del contrato de API**, no del diseño |

**Estados:** vacío, escribiendo (sin spinner hasta que haya petición), buscando (spinner de 14 px dentro del campo + `aria-busy`), con resultados, sin resultados (mensaje bajo el campo o en el listado), error (aviso con «Reintentar»), con filtros aplicados (texto y chips conviven).

**Comportamiento:** el botón de limpiar aparece solo con contenido, devuelve el foco al campo y no recarga. Esc limpia cuando el campo tiene foco.

**Accesibilidad:** `role="searchbox"` o `type="search"` con etiqueta; los resultados se anuncian con `aria-live="polite"` («12 resultados»); el botón de limpiar tiene nombre accesible.

**Responsivo:** en móvil ocupa el ancho disponible y puede colapsar a un icono que expande el campo a pantalla completa; en ese caso el icono tiene `aria-expanded`.

---

## 25. Indicadores de carga

### 25.1 Spinner

| Tamaño | Uso |
|---|---|
| 14 px | Dentro de un campo o junto a un texto. |
| 16–18 px | Dentro de un botón. |
| 24 px | Carga de una sección pequeña. |
| 32 px | Carga de página completa (excepcional). |

Apariencia: arco de 2 px, color `fg-muted` sobre claro y `fg-inverse-muted` sobre oscuro, giro de 700 ms lineal. `aria-hidden` cuando ya existe un texto que anuncia la carga; si es el único indicador, `role="status"` con texto oculto «Cargando».

### 25.2 Esqueleto

| Forma | Uso |
|---|---|
| Línea de texto | Título o párrafo (alto 12–16 px, ancho variable 40–100 %). |
| Bloque | Tarjeta o imagen (alto según el contenido real). |
| Fila de tabla | Reproduce la altura y las columnas reales. |
| Tarjeta de indicador | Etiqueta + cifra. |

Apariencia: fondo `sunken`, radio igual al elemento real, pulso de opacidad 1 → 0,6 → 1 en 1,5 s. **El esqueleto ocupa el lugar exacto del contenido final** para evitar saltos de layout. No se usa un spinner de página completa cuando se puede usar esqueleto.

### 25.3 Barra de progreso

Para operaciones con duración conocida o perceptible (generación de PDF, carga de un archivo). Alto 4–6 px, fondo `sunken`, relleno `ink-950` (o `gold-500` sobre oscuro), radio píldora. Determinada: `role="progressbar"` con `aria-valuemin/max/now`. Indeterminada: animación de 1,2 s y `aria-valuetext="Procesando"`.

**Reglas comunes:** ningún indicador parpadea; con `prefers-reduced-motion` el spinner se sustituye por un texto «Cargando…» estático y el esqueleto deja de pulsar. Toda carga superior a 1 s debe comunicarse; por debajo, se evita el parpadeo mostrando el indicador solo si la operación supera 300 ms.

---

## 26. Estado vacío

**Función:** explicar por qué no hay contenido y qué puede hacer el usuario.

**Cuatro causas, cuatro mensajes distintos:**

| Causa | Título | Descripción | Acción |
|---|---|---|---|
| Sin registros todavía | «Aún no hay reservaciones» | «Las reservaciones que registres aparecerán aquí.» | Primaria «Registrar reservación» si hay permiso |
| Sin resultados por filtros | «No hay resultados» | «Ningún registro coincide con los filtros aplicados.» | Secundaria «Limpiar filtros» |
| Sin permiso | «No tienes acceso a esta sección» | «Consulta con un administrador si necesitas este módulo.» | Ninguna |
| Sin datos en el periodo | «Sin movimientos en el periodo» | «Prueba con otro rango de fechas.» | Secundaria «Cambiar periodo» |

**Anatomía:** icono de 40 px en círculo `gold-100` con icono `fg-accent`; título `h3`; descripción `body-sm` `fg-muted` (máx. 48 caracteres por línea); acciones. Centrado, padding vertical 48 px (32 px en móvil).

**Estados:** normal, compacto (dentro de una tabla o tarjeta, padding 24 px), a página completa (cuando toda la pantalla está vacía, se centra verticalmente).

**Accesibilidad:** el título es el encabezado del bloque; la acción es un botón real. No se usan ilustraciones que sustituyan el texto.

**Prohibido:** estados vacíos con mensajes genéricos («No hay datos»), con culpa implícita o con acciones que el usuario no puede realizar.

---

## 27. Estado de error

**Función:** explicar que algo falló y ofrecer una salida.

**Anatomía:** icono 40 px (`error` sobre `error-soft`), título «No se pudo cargar la información», descripción en lenguaje claro sin detalles técnicos, botón «Reintentar», y un texto secundario con el identificador de la solicitud **solo si el backend lo entrega** («Referencia: …»).

**Variantes:** bloque (dentro de una tarjeta o tabla), página completa (fallo que impide mostrar la pantalla), campo (mensaje de validación, §3), aviso (error de operación, §19).

**Reglas**

1. Nunca se muestran trazas, códigos internos ni nombres de tablas.
2. Se distingue «no se pudo cargar» de «no tienes permiso» y de «no existe el registro» (§26 y página de detalle).
3. «Reintentar» solo se muestra si la operación es segura de repetir.
4. El error de una sección no derriba la pantalla completa: cada bloque del Dashboard gestiona el suyo.

**Accesibilidad:** `role="alert"` en el bloque; el foco no se mueve automáticamente salvo que el error sustituya una acción que el usuario acaba de realizar.

---

## 28. Iconos

**Familia:** Google Material Symbols Outlined (iconografía de Google Fonts, aprobada en el documento maestro).

| Propiedad | Valor |
|---|---|
| Estilo | Outlined, peso 400, sin relleno, `grade 0` |
| Tamaños | 16 px (dentro de texto o insignia), 20 px (botones y navegación), 24 px (acciones destacadas y encabezados), 40 px (estados vacíos y de error) |
| Color | Hereda del texto; `fg-accent` o `gold-500` solo con función de acento |
| Trazo óptico | `font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24` |

**Reglas**

1. Un icono nunca es la única etiqueta de una acción: siempre hay texto o `aria-label`.
2. No se mezclan familias ni estilos (nada de iconos rellenos junto a outlined).
3. El icono decorativo lleva `aria-hidden="true"`; el icono que aporta información lleva texto alternativo en el elemento que lo contiene.
4. Los iconos de estado no sustituyen a la insignia textual.
5. Se elige un icono por concepto y se reutiliza en todo el sistema (el mismo icono para «habitación» en todos los módulos).

**Fallback:** si la fuente de iconos no carga, el texto de la acción debe seguir siendo comprensible. Ninguna acción crítica depende solo del icono.

**Carga:** `index.html` ya declara Material Symbols Outlined desde Google Fonts con los ejes `opsz 20–48`, `wght 100–700`, `FILL 0–1` y `GRAD -50–200`; los valores de esta especificación caben en esos ejes. La clase `.material-symbols-outlined` existe en `src/index.css`. Como la fuente llega por red, sin conexión no habrá iconos: por eso ninguna acción depende solo del icono (regla 1 de esta sección).

---

## 29. Menú desplegable

**Función:** agrupar acciones secundarias sin ocupar espacio (menú «…» de fila, menú de usuario, acciones de cabecera).

**Apariencia:** superficie `bg-surface`, borde `line`, `rounded-modal`, `shadow-e3`, padding 4 px; ítems de 36–40 px de alto, texto `body-sm`, icono 18 px opcional, radio `control`, hover `sunken`.

**Contenido:** máximo 8 ítems; separadores de 1 px `line` entre grupos; el ítem destructivo va al final, con texto `error` e icono `error`. Un ítem con confirmación abre §17.

**Estados:** cerrado, abierto, ítem activo (teclado), ítem deshabilitado (con motivo en tooltip si no es obvio), cargando (solo si el ítem dispara una carga: mantiene el menú abierto con spinner).

**Comportamiento:** abre hacia abajo; si no cabe, hacia arriba. Esc cierra y devuelve el foco al disparador. Clic fuera cierra. Flechas recorren, Enter activa, Home/End van a los extremos. En móvil se ancla al borde inferior si el menú quedaría cortado.

**Accesibilidad:** `aria-haspopup="menu"`, `aria-expanded`, `role="menu"` y `role="menuitem"`; el foco se mueve al abrir (primer ítem) y regresa al cerrar.

---

## 30. Tooltip

**Función:** aclarar una acción de solo icono o un texto truncado.

**Reglas de uso**

1. **Obligatorio** en el riel de navegación de tableta y en botones de solo icono sin texto visible.
2. **Prohibido** para información esencial: si algo solo se entiende con tooltip, el diseño está mal.
3. No se usa en móvil para información necesaria (no hay hover); el nombre accesible del control sigue existiendo.

**Apariencia:** fondo `ink-800`, texto `fg-inverse` (14,68:1), `caption` 13 px, `rounded-control`, padding 6/10 px, `shadow-e3`, máximo 240 px de ancho.

**Comportamiento:** aparece a los 400 ms de hover o al recibir foco por teclado; desaparece al salir o con Esc; nunca se puede enfocar ni contiene acciones.

**Accesibilidad:** `role="tooltip"` y `aria-describedby` desde el control; el texto del tooltip no repite el `aria-label` cuando este ya es suficiente.

---

## 31. Pasos

**Función:** mostrar el avance en un formulario largo, específicamente el registro de una reservación.

**Composición propuesta (4 pasos visuales):**

| Paso | Contenido | Corresponde a los pasos funcionales del documento maestro |
|---|---|---|
| 1. Huésped | Seleccionar o registrar huésped | 1 |
| 2. Estancia | Fechas, cantidad de huéspedes y disponibilidad | 2, 3, 4 |
| 3. Habitación y servicios | Selección de habitación y servicios adicionales | 5, 6 |
| 4. Resumen | Desglose de importes y confirmación | 7, 8 |

> La agrupación es una **propuesta visual** para reducir la carga cognitiva de ocho pantallas. No altera el orden ni las reglas del flujo aprobado. Debe confirmarla el agente de flujos de usuario antes de implementarse.

**Apariencia**

| Estado | Indicador | Texto |
|---|---|---|
| Completado | Círculo `ink-950` con check blanco | `fg-strong`; clicable para volver |
| Actual | Círculo `ink-950` con número blanco + anillo `gold-500` de 2 px | `fg-strong` 600 |
| Pendiente | Círculo `surface` con borde `control` y número `fg-muted` | `fg-muted` |
| Con error | Círculo `error-soft` con `error` y número rojo | `fg-strong` + mensaje bajo el paso |

Línea conectora de 2 px: `line` si el paso está pendiente, `ink-950` si está completado.

**Responsivo**

- ≥ 768 px: horizontal, 4 columnas iguales, etiquetas bajo el indicador.
- < 768 px: compacto de una línea («Paso 2 de 4 · Estancia») con barra de progreso de 4 segmentos y botón «Ver pasos» que abre un panel. No se muestran cuatro columnas apretadas.

**Accesibilidad:** `<ol>` con `aria-current="step"` en el actual; los pasos completados son botones con nombre accesible; el cambio de paso se anuncia de forma cortés. No se permite saltar a un paso posterior sin completar el anterior.

---

## 32. Matriz de cobertura

Requisito de verificación: «cada componente indica sus estados de carga, vacío y error cuando corresponde».

| Componente | Carga | Vacío | Error | Observación |
|---|---|---|---|---|
| Botón | Sí (§1) | N/A | N/A | El error se comunica fuera del botón. |
| Campo de texto | Sí (validación remota) | N/A | Sí | Error por campo. |
| Selector | Sí (opciones) | Sí (sin opciones) | N/A | Error del formulario en el aviso general. |
| Selector con búsqueda | Sí | Sí (sin resultados) | Sí | Lista con estados propios. |
| Casilla | N/A | N/A | Sí (error de grupo) | — |
| Formulario | Sí (guardando) | N/A | Sí (campo y general) | §9.4. |
| Tarjeta | Sí (esqueleto) | Sí | Sí | — |
| Tarjeta de indicador | Sí | Sí (sin dato) | Sí | — |
| Tabla de datos | Sí (esqueleto de filas) | Sí (dos causas) | Sí | §20.3. |
| Lista de registros | Sí | Sí | Sí | — |
| Paginación | Sí | Sí (una página) | Sí | — |
| Barra de búsqueda | Sí | Sí | Sí | — |
| Pestañas | Sí (contenido) | Sí (panel) | Sí (panel) | — |
| Modal | Sí (guardando) | N/A | Sí | No se cierra ante error. |
| Confirmación | Sí (procesando) | N/A | Sí | Conserva el motivo. |
| Notificación | N/A | N/A | Sí (variante error) | — |
| Aviso en línea | Sí (acción) | N/A | Sí | — |
| Dashboard (bloques) | Sí | Sí | Sí | §5 de `05-patrones-de-pagina.md`. |
| Pasos | Sí | N/A | Sí (paso con error) | — |
| Estado vacío / error | — | Es el propio estado | Es el propio estado | — |
