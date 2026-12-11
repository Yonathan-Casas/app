# 04 · Estados oficiales e insignias

**Fuente:** sección 5.1 del documento maestro. Los once valores son los únicos válidos en interfaz, filtros, columnas, reportes y pruebas. Se escriben **exactamente** como aparecen aquí, con acentos, espacios y mayúsculas.

**Regla de oro:** si un estado no está en esta página, no existe. La interfaz no crea sinónimos, abreviaturas ni traducciones alternativas.

---

## 1. Las once insignias

Especificación común: insignia de 24 px de alto, texto 12 px/600, punto de 6 px a la izquierda, borde de 1 px del color del texto al 30 %, radio píldora, `padding-x` 10 px. El texto y el fondo tienen contraste verificado (anexo A de `01-tokens.md`).

### 1.1 Habitaciones (estado operativo)

| # | Nombre exacto | Color | Fondo | Contraste | Punto | Icono sugerido (decorativo) |
|---|---|---|---|---|---|---|
| 1 | **Disponible** | `success` `#15803D` | `success-soft` `#EDF6F0` | 4,55:1 | `success` | `check_circle` |
| 2 | **Ocupada** | `info` `#1D4ED8` | `info-soft` `#EFF3FD` | 6,03:1 | `info` | `person` |
| 3 | **En limpieza** | `warning` `#B45309` | `warning-soft` `#FAF2E9` | 4,53:1 | `warning` | `cleaning_services` |
| 4 | **En mantenimiento** | `error` `#B91C1C` | `error-soft` `#FAEFEF` | 5,75:1 | `error` | `build` |

### 1.2 Reservaciones

| # | Nombre exacto | Color | Fondo | Contraste | Punto | Icono sugerido (decorativo) |
|---|---|---|---|---|---|---|
| 5 | **Pendiente de llegada** | `warning` `#B45309` | `warning-soft` `#FAF2E9` | 4,53:1 | `warning` | `schedule` |
| 6 | **En estancia** | `info` `#1D4ED8` | `info-soft` `#EFF3FD` | 6,03:1 | `info` | `hotel` |
| 7 | **Finalizada** | `success` `#15803D` | `success-soft` `#EDF6F0` | 4,55:1 | `success` | `task_alt` |
| 8 | **Cancelada** | `error` `#B91C1C` | `error-soft` `#FAEFEF` | 5,75:1 | `error` | `cancel` |

### 1.3 Tareas de limpieza y mantenimiento

| # | Nombre exacto | Color | Fondo | Contraste | Punto | Icono sugerido (decorativo) |
|---|---|---|---|---|---|---|
| 9 | **Pendiente** | `warning` `#B45309` | `warning-soft` `#FAF2E9` | 4,53:1 | `warning` | `pending` |
| 10 | **En proceso** | `info` `#1D4ED8` | `info-soft` `#EFF3FD` | 6,03:1 | `info` | `autorenew` |
| 11 | **Completada** | `success` `#15803D` | `success-soft` `#EDF6F0` | 4,55:1 | `success` | `done_all` |

> Los iconos son **decorativos**. Nunca sustituyen el texto ni son la única señal del estado. La insignia sin icono es válida; la insignia sin texto no lo es.

---

## 2. Lógica cromática (una sola para todo el sistema)

| Familia | Significado | Estados que la usan |
|---|---|---|
| Éxito (verde) | Disponible o concluido correctamente | Disponible, Finalizada, Completada |
| Información (azul) | Actividad en curso o vigente | Ocupada, En estancia, En proceso |
| Advertencia (ámbar) | Pendiente, en transición o requiere atención | Pendiente de llegada, En limpieza, Pendiente |
| Error (rojo) | Impide el uso o el resultado es negativo | En mantenimiento, Cancelada |

Esta correspondencia es fija. Un mismo estado **no** cambia de color entre módulos, y un mismo color **no** se usa para un significado distinto.

**Lo que el color no hace:**

- No sustituye el texto.
- No se usa como fondo de secciones completas.
- No se usa para decorar encabezados ni tarjetas sin estado.
- No se usa en botones salvo en la variante de peligro.

---

## 3. Cómo se presenta cada estado según el contexto

| Contexto | Presentación |
|---|---|
| Tabla | Insignia completa en la columna «Estado», ancho mínimo 140 px, sin truncar el texto. |
| Lista de registros (móvil) | Insignia en la esquina superior derecha del registro. |
| Filtro | `Chip` con el nombre exacto; cuando está activo, usa el color del estado (fondo suave, texto del color, borde al 30 %). No usa el chip negro genérico, para que el filtro active/desactive de forma coherente con la insignia. |
| Tarjeta de indicador (Dashboard) | Punto de color + etiqueta con el nombre exacto + cifra. |
| Detalle de una entidad | Insignia junto al título `h1`, tamaño `md`. |
| Encabezado de sección de una tarea | Insignia + fecha si aplica. |
| Reportes | Misma insignia en la tabla; en el PDF, texto del estado en el color correspondiente sobre blanco, con el punto omitido si la impresión lo pierde. |
| Notificaciones y avisos | No se usa la insignia; el aviso usa su propia variante (éxito, error, etc.). El nombre del estado se menciona en el texto cuando es relevante. |

---

## 4. Prohibiciones explícitas

| Prohibido en interfaz | Motivo | Correcto |
|---|---|---|
| `Limpieza` | No es un estado oficial | `En limpieza` |
| `Mantenimiento` | No es un estado oficial | `En mantenimiento` |
| `En progreso` | Sinónimo no aprobado | `En proceso` |
| `Libre` | Sinónimo no aprobado | `Disponible` |
| `Activa` / `Activo` | No existe para reservaciones ni habitaciones | `En estancia` / `Ocupada` según corresponda |
| `Completada` para una reservación | «Completada» pertenece a tareas | `Finalizada` |
| `Finalizada` para una tarea | Pertenece a reservaciones | `Completada` |
| `Cancelado` / `Cancelada` para una habitación | Las habitaciones no se cancelan | Usar su estado operativo |
| `Pendiente` para una reservación | Pertenece a tareas | `Pendiente de llegada` |
| `No disponible` | No es un estado; es una conclusión de disponibilidad por fechas | Mostrar el estado operativo y la validación de fechas por separado |
| `En espera`, `Bloqueada`, `Sucia`, `Fuera de servicio` | No aprobados | El estado oficial que corresponda |
| Abreviaturas (`Pend. llegada`, `Mant.`) | Rompen la identidad del estado | Nombre completo |

**Mayúsculas:** los estados se escriben con mayúscula inicial y minúsculas en el resto, tal como figuran en la lista. No se escriben en mayúsculas sostenidas ni en minúsculas.

---

## 5. Estados en filtros y contadores

1. **Filtros:** cada estado aparece una sola vez en su filtro, con el nombre exacto. Nunca se agrupan dos estados en una opción («En limpieza o mantenimiento») salvo que el backend lo exponga como filtro propio; en ese caso la opción se rotula con los dos nombres completos y no se representa con una sola insignia.
2. **Contadores del Dashboard:** cada contador de habitaciones usa el nombre exacto del estado y su punto. La suma de los cuatro contadores es el total de habitaciones; el diseño no calcula esa suma, solo la presenta cuando el backend la entrega.
3. **Estados sin registros:** el contador muestra `0`, no se oculta. El filtro correspondiente sigue disponible y, al aplicarlo, muestra el estado vacío por filtros.
4. **Orden:** el orden de los estados en filtros y contadores es el de esta página (1→4, 5→8, 9→11). No se ordena alfabéticamente.

---

## 6. Relación entre estados (solo para presentación)

La interfaz puede mostrar relaciones ya resueltas por el backend, por ejemplo «Habitación 204 · En limpieza» junto a «Tarea de limpieza · Pendiente». **No** infiere transiciones, no habilita acciones por estado y no calcula disponibilidad. Cualquier regla de transición pertenece al backend y a los contratos.

Cuando dos estados de dominios distintos aparecen juntos, cada uno conserva su propia insignia y su propio color; no se combinan en una sola insignia.

---

## 7. Verificación

| Comprobación | Resultado |
|---|---|
| ¿Existen las once insignias con nombre exacto? | Sí: 4 habitaciones + 4 reservaciones + 3 tareas. |
| ¿Cada una tiene color, fondo y contraste registrados? | Sí, §1. |
| ¿Los colores coinciden con el catálogo de estado aprobado? | Sí: verde, ámbar, rojo, azul del documento de identidad. |
| ¿Se evita depender solo del color? | Sí: texto obligatorio + punto + icono opcional. |
| ¿Se documentaron los sinónimos prohibidos? | Sí, §4. |
| ¿Se respeta el significado distinto de cada dominio? | Sí: §2 y §6. |
