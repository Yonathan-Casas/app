# 05 · Patrones de página

**Estado:** definido. Los patrones fijan la composición; los datos, permisos y reglas provienen de la arquitectura y de los contratos.

Patrones incluidos: **A)** listado con filtros, **B)** formulario, **C)** detalle, **D)** Dashboard. Al final, **E)** referencia visual de la pantalla de acceso.

---

## 1. Patrón A · Listado con filtros

Aplica a Reservaciones, Huéspedes, Habitaciones, Pagos, Tareas, Servicios, Personal, Notificaciones e Historial.

### 1.1 Composición en computadora (≥ 1024 px)

```
┌─────────────────────────────────────────────────────────────────────┐
│ Reservaciones                                    [Exportar] [Nueva] │  PageHeader
│ 128 reservaciones registradas                                        │
├─────────────────────────────────────────────────────────────────────┤
│ [🔍 Buscar…]  [Estado ▾] [Fechas ▾] [Habitación ▾]      [Filtros]   │  Toolbar
│ Filtros: [Estado: En estancia ×] [10/12/2026 ×]        Limpiar      │  Chips
├─────────────────────────────────────────────────────────────────────┤
│ Huésped        Habitación   Entrada      Estado            Acciones │  Tabla
│ ─────────────────────────────────────────────────────────────────── │
│ A. Ramírez     204          10/12 · 14:00  [En estancia]     …      │
│ …                                                                   │
├─────────────────────────────────────────────────────────────────────┤
│ Mostrando 1–25 de 128          [10/25/50]   ‹ 1 2 3 … 6 ›          │  Paginación
└─────────────────────────────────────────────────────────────────────┘
```

| Zona | Especificación |
|---|---|
| `PageHeader` | Título (`h1`) + contador como descripción. Acciones: una primaria («Nueva reservación»), hasta dos secundarias. |
| Barra de herramientas | Búsqueda a la izquierda (320 px), filtros a la derecha. Alto 40 px de controles, `gap-2`, `flex-wrap`. |
| Chips de filtros | Solo cuando hay filtros activos. Fila propia debajo de la barra, `gap-2`, con «Limpiar» al final como enlace. |
| Tabla | Contenedor `Card`, encabezado fijo al desplazar dentro de la página si la tabla supera el viewport. |
| Paginación | Pie de la tarjeta, separado por borde `line`. |

**Reglas**

1. El contador de resultados se actualiza con los filtros y se anuncia (`aria-live="polite"`).
2. Los filtros no se aplican solos si requieren una petición costosa: se aplican al cambiar el control o al pulsar «Aplicar» en el panel móvil. **La decisión depende del contrato de API.**
3. Máximo cuatro filtros visibles en la barra; el resto dentro de «Filtros».
4. La acción primaria desaparece si el usuario no tiene permiso de creación (decisión del agente de navegación/autenticación).
5. Los filtros activos se reflejan en la URL solo si el Arquitecto lo define; el diseño no lo exige.

### 1.2 Tableta (768–1023 px)

- La barra de herramientas mantiene búsqueda y **tres** filtros; el resto pasa a «Filtros».
- La tabla reduce columnas secundarias (por ejemplo, correo o documento) y conserva identificador, nombre, estado y acciones.
- Si quedan menos de cuatro columnas útiles, se usa la **lista de registros** completa en lugar de una tabla mutilada.
- La paginación conserva números si caben; si no, «Página X de Y».

### 1.3 Celular (< 768 px)

```
┌──────────────────────────────────┐
│ Reservaciones            [Nueva] │
│ 128 registros                    │
├──────────────────────────────────┤
│ [🔍 Buscar…]                     │
│ [Filtros (2)]      [Ordenar ▾]   │
├──────────────────────────────────┤
│ ┌──────────────────────────────┐ │
│ │ #R-1042          [En estancia]│ │
│ │ A. Ramírez · Hab. 204         │ │
│ │ 10/12/2026 · 14:00            │ │
│ │ [Ver]                     […] │ │
│ └──────────────────────────────┘ │
│ ┌──────────────────────────────┐ │
│ │ …                            │ │
└──────────────────────────────────┘
```

- Búsqueda a ancho completo.
- «Filtros» abre una hoja inferior con los filtros, «Limpiar» y «Aplicar». El botón muestra el número de filtros activos y tiene `aria-expanded`.
- La lista usa `Lista de registros` (§21 de `03-componentes.md`).
- La paginación se reduce a «Anterior · Página 1 de 6 · Siguiente».
- La acción primaria se mantiene en el encabezado, con altura de 44 px. No flota.

### 1.4 Estados de la página

| Estado | Presentación |
|---|---|
| Cargando | Esqueleto de tabla (5–8 filas) o de lista (4 tarjetas). Encabezado y barra de herramientas visibles y deshabilitados. |
| Sin registros | `EmptyState` «Aún no hay …» + acción primaria si hay permiso. |
| Sin resultados | `EmptyState` «No hay resultados» + «Limpiar filtros». |
| Error | `ErrorState` dentro del contenedor de la tabla, con «Reintentar». La barra de filtros permanece. |
| Sin permiso | `EmptyState` de permiso, sin acciones ni contador. |
| Cargando página 2+ | Barra fina de progreso + filas atenuadas; no se vacía la tabla. |

---

## 2. Patrón B · Formulario

Aplica a alta y edición de cualquier entidad, y al registro de reservaciones.

### 2.1 Composición (escritorio)

```
┌──────────────────────────────────────────────────────────────┐
│ ‹ Volver                                                     │
│ Nueva reservación                          [Cancelar] [Guardar]│
├──────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ 1. Huésped                                               │ │
│ │ [Selector con búsqueda                              ]    │ │
│ │ Texto de ayuda                                           │ │
│ ├──────────────────────────────────────────────────────────┤ │
│ │ 2. Estancia                                              │ │
│ │ [Entrada]        [Salida]                                │ │
│ │ [Huéspedes]      [Disponibilidad: resultado]             │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

| Zona | Especificación |
|---|---|
| Navegación | «Volver» en la parte superior, antes del título. |
| Título | «Nueva reservación» / «Editar reservación». |
| Acciones | En el `PageHeader`, a la derecha (escritorio y tableta). |
| Contenido | Secciones en tarjetas separadas 24–32 px, con `h2` por sección y numeración solo en flujos con pasos. |
| Ancho | Máximo 720 px por columna; dos columnas desde `lg`; el conjunto no supera 960 px. |
| Barra móvil | Fija al pie con «Guardar» a ancho completo y «Cancelar» como enlace. |

### 2.2 Flujo con pasos (reservaciones)

El registro de reservaciones usa el componente `Pasos` (§31 de `03-componentes.md`) con cuatro pasos visuales:

1. Huésped.
2. Estancia (fechas, cantidad de huéspedes, consulta de disponibilidad).
3. Habitación y servicios adicionales.
4. Resumen y confirmación.

Reglas visuales:

- El paso actual se resalta con el indicador negro y anillo dorado; los completados muestran check y son navegables.
- **No** se avanza si el paso actual tiene errores de validación; el botón «Continuar» permanece visible y, al pulsarlo, enfoca el primer error.
- El resumen final muestra el desglose de importes tal como lo entrega el backend, con una fila por concepto y el total destacado (peso 600, `metric`).
- «Confirmar reservación» es la única acción primaria del paso 4; «Volver» es secundaria.
- Los datos no se pierden al retroceder de paso.
- En móvil, el indicador se compacta («Paso 2 de 4 · Estancia») con barra de progreso de cuatro segmentos.

> La agrupación de ocho pasos funcionales en cuatro pasos visuales debe confirmarla el agente de flujos de usuario.

### 2.3 Estados

Los definidos en §9.4 de `03-componentes.md`: inicial, editado, guardando, guardado, error de validación, error del servidor, sin permiso de edición.

### 2.4 Reglas de maquetación

1. Los campos relacionados se agrupan; los campos dependientes se muestran solo cuando el anterior tiene valor (sin dejar huecos vacíos).
2. Un campo deshabilitado por dependencia explica por qué con texto de ayuda, no solo con el color.
3. Los campos de importe muestran la moneda como sufijo fijo `MXN` y alineación a la derecha.
4. Las fechas usan el mismo formato en todo el sistema (§9 de `01-tokens.md`).
5. Ningún formulario supera los 20 campos en una pantalla; si los supera, se divide en secciones o pasos.
6. El botón de guardar nunca está deshabilitado por un formulario aún no tocado: se valida al enviar y se informa.

---

## 3. Patrón C · Detalle

Aplica a huésped, reservación, habitación, tarea, usuario, pago y evento de auditoría.

### 3.1 Composición

```
┌───────────────────────────────────────────────────────────────────┐
│ ‹ Volver                                                          │
│ Reservación #R-1042   [En estancia]        [Cancelar] [Editar]    │
│ Registrada el 02/12/2026 · Última actualización 09/12/2026         │
├───────────────────────────────────────────────────────────────────┤
│ ┌─ Resumen ─────────────────────────────────────────────────────┐ │
│ │ Huésped        Habitación      Entrada        Salida          │ │
│ │ A. Ramírez     204             10/12 · 15:00  13/12 · 12:00   │ │
│ └───────────────────────────────────────────────────────────────┘ │
├───────────────────────────────────────────────────────────────────┤
│ [Resumen] [Pagos] [Servicios] [Historial]                         │
├───────────────────────────────────────────────────────────────────┤
│ Tabla o contenido de la pestaña activa                            │
└───────────────────────────────────────────────────────────────────┘
```

| Zona | Especificación |
|---|---|
| Identificador | Formato exacto que entregue el backend; nunca reformateado. |
| Insignia de estado | Junto al título, tamaño `md`. |
| Acciones | Hasta dos visibles (una primaria, una secundaria); el resto en menú «…». |
| Metadatos | `caption` `fg-muted`: fecha de creación y última actualización si el backend las entrega. |
| Resumen | Tarjeta con pares etiqueta/valor en 2 columnas (móvil) o 4 (escritorio). |
| Pestañas | Solo si hay secciones hermanas con datos propios. |
| Relacionados | Tablas o listas con el patrón A en versión compacta. |

### 3.2 Variante de consulta (auditoría e historial)

- Sin acciones de edición ni eliminación en ningún tamaño.
- Sin selección de filas.
- Columnas: usuario, fecha y hora, acción, descripción. La descripción puede ocupar varias líneas y se muestra completa (sin truncar) o con expansión controlada.
- Filtros por fecha y usuario, con el mismo patrón A.
- Exportación a PDF si el módulo lo contempla; no hay edición.
- El detalle de un evento, si existe, es un modal de solo lectura.

### 3.3 Estados

| Estado | Presentación |
|---|---|
| Cargando | Esqueleto de encabezado, resumen y tabla. |
| No encontrado | `EmptyState` «No se encontró el registro» + «Volver al listado». Sin detalles técnicos. |
| Sin permiso | `EmptyState` de permiso, sin datos. |
| Error | `ErrorState` con «Reintentar». |
| Registro modificado en otra sesión | `InlineAlert` de advertencia con la acción de recargar, si el contrato informa de versiones. |

---

## 4. Patrón D · Dashboard

Pantalla de inicio. Muestra los cinco bloques de la sección 14 del documento maestro, con datos reales, respetando los permisos del perfil.

### 4.1 Rejilla

```
base  : grid-cols-1          gap-4
md    : grid-cols-2          gap-5
lg    : grid-cols-12         gap-6
```

| Bloque | base | md | lg |
|---|---|---|---|
| B1 · Estado de las habitaciones | `col-span-1` | `col-span-2` | `col-span-12` |
| B2 · Reservaciones del día | `col-span-1` | `col-span-2` | `col-span-7` |
| B3 · Llegadas y salidas | `col-span-1` | `col-span-1` | `col-span-5` |
| B4 · Ingresos del día | `col-span-1` | `col-span-1` | `col-span-4` |
| B5 · Tareas pendientes | `col-span-1` | `col-span-2` | `col-span-8` |

El orden del documento (B1 → B5) se conserva en todos los tamaños. No se reordena por tamaño: un usuario que cambia de dispositivo debe encontrar los bloques en el mismo lugar relativo.

### 4.2 Encabezado del Dashboard

- Título `h1`: «Inicio».
- Descripción: fecha del día en formato largo («Miércoles, 10 de diciembre de 2026»).
- Acciones: «Actualizar» (secundaria, con icono) y, si el usuario tiene permiso, «Registrar reservación» (primaria).
- Texto de frescura: «Actualizado a las 14:32» en `caption` `fg-muted`, junto a las acciones. Se actualiza con cada carga exitosa.

### 4.3 Computadora (≥ 1024 px)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Inicio                                        Actualizado 14:32  [⟳]   │
│ Miércoles, 10 de diciembre de 2026                    [Registrar res.]  │
├─────────────────────────────────────────────────────────────────────────┤
│ B1 ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐                  │
│    │Disponible│ │ Ocupada  │ │En limpieza│ │En manten.│                  │
│    │   18     │ │   20     │ │    3     │ │    1     │                  │
│    └──────────┘ └──────────┘ └──────────┘ └──────────┘                  │
├──────────────────────────────────────────────┬──────────────────────────┤
│ B2 Reservaciones del día           Ver todas │ B3 Llegadas y salidas    │
│ ┌──────────────────────────────────────────┐ │ ┌──────────┐ ┌─────────┐ │
│ │ Huésped  Hab.  Estado        Entrada     │ │ │Llegadas 6│ │Salidas 4│ │
│ │ …                                        │ │ │ lista    │ │ lista   │ │
│ └──────────────────────────────────────────┘ │ └──────────┘ └─────────┘ │
├──────────────────────────┬──────────────────────────────────────────────┤
│ B4 Ingresos del día      │ B5 Tareas pendientes                         │
│ $12,450.00               │ ┌──────────────────────────────────────────┐ │
│ 8 pagos registrados      │ │ Hab.  Tipo      Estado     Responsable   │ │
│                          │ │ …                                        │ │
└──────────────────────────┴──────────────────────────────────────────────┘
```

### 4.4 Tableta (768–1023 px)

```
┌───────────────────────────────────────────────┐
│ Inicio                     Actualizado 14:32 │
│ Miércoles, 10 de diciembre de 2026    [⟳]     │
├───────────────────────────────────────────────┤
│ B1  ┌────────────┐ ┌────────────┐             │
│     │ Disponible │ │  Ocupada   │             │
│     └────────────┘ └────────────┘             │
│     ┌────────────┐ ┌────────────┐             │
│     │ En limpieza│ │En mantenim.│             │
│     └────────────┘ └────────────┘             │
├───────────────────────────────────────────────┤
│ B2  Reservaciones del día (lista de tarjetas) │
├───────────────────────┬───────────────────────┤
│ B3 Llegadas y salidas │ B4 Ingresos del día   │
│ (dos listas apiladas) │ $12,450.00            │
├───────────────────────┴───────────────────────┤
│ B5 Tareas pendientes (lista compacta)         │
└───────────────────────────────────────────────┘
```

### 4.5 Celular (< 768 px)

```
┌───────────────────────────────┐
│ Inicio              [⟳]       │
│ Miércoles, 10 de diciembre    │
├───────────────────────────────┤
│ B1 ┌───────────┐ ┌───────────┐│
│    │Disponible │ │ Ocupada   ││
│    │    18     │ │    20     ││
│    └───────────┘ └───────────┘│
│    ┌───────────┐ ┌───────────┐│
│    │En limpieza│ │En manten. ││
│    │     3     │ │     1     ││
│    └───────────┘ └───────────┘│
├───────────────────────────────┤
│ B2 Reservaciones del día      │
│ (lista de tarjetas)    Ver ↑  │
├───────────────────────────────┤
│ B3 Llegadas y salidas         │
│ ┌─ Llegadas (6) ────────────┐ │
│ └───────────────────────────┘ │
│ ┌─ Salidas (4) ─────────────┐ │
│ └───────────────────────────┘ │
├───────────────────────────────┤
│ B4 Ingresos del día           │
│ $12,450.00 · 8 pagos          │
├───────────────────────────────┤
│ B5 Tareas pendientes          │
│ (lista de tarjetas)    Ver ↑  │
└───────────────────────────────┘
```

---

## 5. Composición de los cinco bloques

### B1 · Estado de las habitaciones

| Elemento | Especificación |
|---|---|
| Composición | Cuatro `Tarjetas de indicador` en rejilla: 4 columnas en `lg`, 2 × 2 en `md` y base. |
| Contenido por tarjeta | Punto de estado + nombre exacto del estado + cifra + «de N habitaciones» como contexto. |
| Orden | Disponible, Ocupada, En limpieza, En mantenimiento (orden oficial). |
| Barra de distribución | Opcional, bajo las cuatro tarjetas: barra de 8 px, cuatro segmentos en el orden anterior, con separación de 2 px y `aria-hidden`. Cada segmento no comunica nada por sí solo: la información está en las tarjetas. Solo se muestra si el backend entrega el total. |
| Enlace | Cada tarjeta navega al listado de habitaciones con el filtro de estado aplicado, si el usuario tiene acceso. |
| Estados | Carga: cuatro esqueletos con la forma de la tarjeta. Error: una sola tarjeta que ocupa la fila con `ErrorState` compacto y «Reintentar». Sin dato: `—`. |
| Responsivo | `lg`: 4 en fila, cifra 32 px. `md`: 2 × 2, cifra 30 px. Base: 2 × 2, cifra 28 px, icono oculto por debajo de 360 px; etiqueta en una línea con truncado **no permitido** (se permite dos líneas). |

**Prohibido:** gráficas circulares (no hay biblioteca autorizada), porcentajes inventados, sumas calculadas en el componente si el backend no las entrega.

### B2 · Reservaciones del día

| Elemento | Especificación |
|---|---|
| Contenedor | `Card` de contenido, título `h3` «Reservaciones del día», contador junto al título, enlace «Ver todas» a la derecha. |
| Computadora | Tabla compacta de 4 columnas: Huésped, Habitación, Estado, Entrada. Sin paginación: máximo 8 filas visibles y el enlace «Ver todas» para el resto. Si hay más de 8, se indica «y N más» en el pie. La definición de «del día» la entrega el contrato. |
| Tableta | Lista de tarjetas de 3 líneas: huésped + habitación, estado, hora. Máximo 6. |
| Celular | Lista de tarjetas, máximo 4, con «Ver todas» en la cabecera. |
| Vacío | «No hay reservaciones para hoy» + descripción breve. Sin acción si no hay permiso. |
| Carga | 4 filas esqueleto (o 3 tarjetas). |
| Error | `ErrorState` compacto con «Reintentar» dentro de la tarjeta. |
| Accesibilidad | El contador del título forma parte del nombre accesible de la tarjeta. La tabla mantiene encabezados reales. |

### B3 · Llegadas y salidas

| Elemento | Especificación |
|---|---|
| Composición | Dos subpaneles hermanos dentro de una `Card`: «Llegadas» y «Salidas», cada uno con contador y lista. |
| Computadora | Dos columnas iguales dentro de la tarjeta; cada lista con máximo 6 registros, con hora, huésped y habitación. La acción disponible en cada registro la define el permiso del usuario (por ejemplo, abrir la reservación). |
| Tableta | Las dos listas se apilan dentro de la tarjeta, separadas por un divisor `line`. |
| Celular | Igual que tableta, con encabezados «Llegadas (6)» y «Salidas (4)». No se usan pestañas: ocultar una de las dos listas escondería trabajo pendiente. |
| Vacío | Por lista: «Sin llegadas pendientes» / «Sin salidas pendientes». |
| Carga | Esqueleto de dos listas de 3 elementos. |
| Error | Afecta solo a la lista que falla; la otra sigue visible. |
| Nota | La pantalla **no** ejecuta check-in ni check-out desde el Dashboard: muestra y enlaza. Las acciones de recepción viven en su módulo. |

### B4 · Ingresos del día

| Elemento | Especificación |
|---|---|
| Composición | `Card` con la cifra principal en `metric-lg`, moneda MXN, y una línea secundaria con el número de pagos registrados. |
| Computadora | Tarjeta de 4 columnas; cifra 40 px; contexto «8 pagos registrados»; sin desglose por método. |
| Tableta | Igual, cifra 36 px, en la misma fila que B3. |
| Celular | Tarjeta de ancho completo, cifra 32 px, contexto en la misma línea si cabe; si no, debajo. |
| Vacío | `$0.00` + «Sin pagos registrados hoy». No se usa estado vacío gráfico. |
| Carga | Esqueleto de una cifra y una línea. |
| Error | «No disponible» + «Reintentar». |
| Prohibido | Desglose por método de pago (los métodos aún no están definidos), comparativas contra ayer/mes, proyecciones, gráficas. Cualquier cifra derivada debe venir del backend. |

### B5 · Tareas pendientes

| Elemento | Especificación |
|---|---|
| Contenedor | `Card` de contenido, título «Tareas pendientes», contador, enlace «Ver todas». |
| Filtro interno | Segmentos «Todas / Limpieza / Mantenimiento» como `Tabs` compactas, solo si el backend permite filtrar. Si no, una lista única ordenada por fecha. |
| Computadora | Tabla de 5 columnas: Habitación, Tipo, Estado, Responsable, Fecha. Máximo 8 filas. Estados posibles: `Pendiente`, `En proceso`, `Completada` (el bloque muestra pendientes; si aparece `Completada`, es por criterio del backend y se muestra con su insignia). |
| Tableta | Lista compacta de 2 líneas por tarea; máximo 6. |
| Celular | Lista de tarjetas con habitación, tipo, estado y responsable; máximo 4 + «Ver todas». |
| Vacío | «No hay tareas pendientes» + descripción «Las tareas asignadas aparecerán aquí». |
| Carga | 4 filas esqueleto. |
| Error | `ErrorState` compacto con «Reintentar». |
| Accesibilidad | La insignia de estado es textual; la fecha usa el formato del sistema. |

**Nota de permisos:** los perfiles de Limpieza y Mantenimiento ven este bloque con sus tareas; si el backend no autoriza un bloque, no se renderiza (no se muestra vacío ni bloqueado).

---

## 6. Reglas transversales del Dashboard

1. **Cada bloque falla por separado.** Un error en B4 no impide ver B1, B2, B3 ni B5.
2. **Cada bloque carga por separado**, con su propio esqueleto. No hay pantalla de carga única.
3. **«Actualizar»** recarga todos los bloques visibles y deshabilita el botón mientras dura, con spinner. El texto «Actualizado a las…» se actualiza al terminar.
4. **Sin gráficas** hasta que se autorice una biblioteca (decisión técnica pendiente del documento maestro). Se admiten barras de distribución construidas con CSS cuando no aportan datos nuevos.
5. **Sin cifras calculadas en el frontend** salvo proporciones de presentación de una barra decorativa.
6. **Sin datos ficticios.** En desarrollo, los estados vacíos y de error deben poder probarse con datos reales o con el contrato.
7. **No se muestran bloques sin permiso.** La decisión la toma el agente de navegación/autenticación; el diseño define que un bloque ausente no deja huecos: la rejilla se recoloca.

---

## 7. Patrón E · Pantalla de acceso (referencia visual)

No forma parte del alcance funcional de este documento (pertenece al agente de autenticación), pero el sistema visual fija su apariencia para que no se invente:

- Fondo `canvas` a pantalla completa.
- Tarjeta centrada de 400 px, `bg-surface`, `rounded-modal`, `shadow-e4`, padding 32 px (24 px en móvil).
- Bloque de marca: monograma o logo de 40 px + «Hotel Aurea» en `h2` + «Administración» en `caption` `fg-muted`.
- Título `h1` «Iniciar sesión» y descripción breve.
- Campos de correo/usuario y contraseña con etiquetas visibles; botón primario de ancho completo (`lg`).
- Aviso de error en `InlineAlert` sobre el botón, sin detallar si el usuario existe.
- Sin registro público, sin «crear cuenta», sin inicio de sesión social.
- En móvil, la tarjeta ocupa el ancho disponible menos 32 px y se centra verticalmente; el botón mide 48 px.

Las reglas de bloqueo, recuperación y sesión no se definen aquí.
