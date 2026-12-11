# Sistema visual de Hotel Aurea · Especificación

- **Agente responsable:** Diseño UI (frontend/03-ui).
- **Fase:** 2 — Diseño visual y sistema de componentes, parte A (especificación).
- **Fecha:** 10 de diciembre de 2026.
- **Versión:** 1.0 — propuesta para revisión del Orquestador Frontend.
- **Fuente de verdad:** `C:\app\arquitectura-hotel-aurea.md`.
- **Arquitectura de referencia:** `C:\app\docs\frontend\arquitectura\arquitectura-frontend.md` (revisada al preparar este documento; fija la estructura de carpetas, la propiedad de archivos y la convención de nombres).
- **Alcance de esta entrega:** documentación. **No se creó ni modificó ningún archivo de `C:\app\frontend`.**

## 1. Qué contiene esta carpeta

| Archivo | Contenido |
|---|---|
| `README.md` | Este índice, convenciones y resumen de verificación. |
| `01-tokens.md` | Paleta, tipografía, espaciado, radios, bordes, sombras, animaciones, puntos de quiebre. Correspondencia con Tailwind. |
| `02-estructura-general.md` | Patrón de aplicación: barra lateral, encabezado, contenido y comportamiento responsivo. |
| `03-componentes.md` | Catálogo de componentes con variantes, tamaños, estados, contenido, accesibilidad y comportamiento responsivo. |
| `04-estados-oficiales.md` | Las once insignias de estado con su nombre exacto y su regla cromática. |
| `05-patrones-de-pagina.md` | Patrones de listado, formulario, detalle y Dashboard (con los cinco bloques). |
| `06-pendientes-y-entrega.md` | Decisiones pendientes, autorizaciones necesarias, dependencias del Arquitecto Frontend y verificación final. |

## 2. Convenciones de lectura

1. Los valores marcados como **Aprobado** provienen de la identidad visual del documento maestro o de las instrucciones del agente.
2. Los valores marcados como **Derivado** son pasos tonales de la paleta aprobada, necesarios para cumplir contraste o para completar la escala. **Requieren autorización** (ver `06-pendientes-y-entrega.md`). Mientras no se autoricen, la alternativa indicada en cada caso es la única válida.
3. Cada token aparece con su nombre, su valor y la clase utilitaria que produce en Tailwind.
4. «Contraste» se refiere siempre a la relación WCAG 2.1 calculada con luminancia relativa; los valores están redondeados a dos decimales.
5. Los estados oficiales se citan **literalmente**, con acentos, espacios y mayúsculas, tal como los fija la sección 5.1 del documento maestro.
6. **Alineación con la arquitectura:** los tokens se publican en `src/styles/` (propiedad de Diseño UI) sobre Tailwind 4 con `@theme`; los componentes viven en `src/components/ui/` y se nombran en español con `PascalCase` (`Boton.tsx`, `CampoTexto.tsx`). La correspondencia completa está en `03-componentes.md` §0.
7. **`--font-sans` no se redefine:** ya está declarado en `src/index.css`, que pertenece al Arquitecto Frontend. Montserrat se usa desde ahí.

## 3. Principios de diseño

1. **El trabajo primero.** La interfaz existe para que recepción, limpieza, mantenimiento y administración resuelvan tareas rápido. Ningún recurso decorativo puede competir con un dato o una acción.
2. **Un solo acento.** El dorado identifica, no decora en masa: barras de acento, indicadores, iconos de contexto y detalles de marca. Nunca es color de texto sobre superficies claras (ver la justificación de contraste en `01-tokens.md`).
3. **Jerarquía por peso y espacio, no por color.** El negro y sus grises construyen la jerarquía; los colores de estado solo comunican estado.
4. **Un estado, un nombre.** La interfaz no crea sinónimos de los estados oficiales.
5. **Densidad controlada.** Las tablas y listados usan la densidad necesaria para comparar datos; los formularios respiran. No se fuerza la misma densidad en todos los contextos.
6. **Accesibilidad comprobada.** Cada combinación de texto y fondo de este documento tiene su relación de contraste registrada en `01-tokens.md`, anexo A.
7. **Movimiento discreto.** Las animaciones confirman cambios; nunca retrasan una acción ni son la única señal de un cambio de estado.

## 4. Resumen de verificación de esta entrega

| Requisito de verificación | Estado | Dónde se comprueba |
|---|---|---|
| Toda combinación texto/fondo ≥ 4,5:1 (normal) y ≥ 3:1 (grande) | Cumplido, con una excepción documentada y restringida (`fg-subtle`) | `01-tokens.md`, anexo A |
| Cada estado oficial tiene insignia con su nombre exacto | Cumplido: 11 de 11 | `04-estados-oficiales.md` |
| Los cinco bloques del Dashboard tienen composición en computadora, tableta y celular | Cumplido | `05-patrones-de-pagina.md`, §5 |
| Cada componente indica carga, vacío y error cuando corresponde | Cumplido, con matriz de cobertura | `03-componentes.md`, §32 |
| Sin elementos visuales ajenos a la identidad aprobada | Cumplido: solo negro, dorado, marfil, neutros derivados y colores de estado aprobados | Todo el documento |

**Lo que no está verificado:** la implementación (no existe todavía); el render real de Montserrat y Material Symbols (están declaradas en `index.html`, sin prueba visual); la compilación de los tokens (Tailwind 4.3.5 está instalado, pero `src/styles` aún no los publica); y el comportamiento con datos reales (no hay contratos de API). Todo ello se detalla en `06-pendientes-y-entrega.md`.
