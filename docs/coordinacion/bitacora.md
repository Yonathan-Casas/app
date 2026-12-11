# Bitácora de coordinación · Hotel Aurea

Registro de acuerdos, propuestas y bloqueos entre los equipos de frontend y backend.

## Acuerdos y propuestas

| Fecha | Tema | Equipo | Situación |
|---|---|---|---|
| 2026-12-10 | Inicio del desarrollo | Frontend | El responsable del proyecto autorizó crear archivos e instalar las dependencias necesarias. El frontend se inicializa en `frontend/` y el backend se prepara en `backend/`. |
| 2026-12-10 | Estados oficiales | Frontend | El equipo frontend trabaja únicamente con la sección 5.1 del documento maestro. Falta la confirmación del equipo backend. |
| 2026-12-10 | Estructura del repositorio | Frontend | Carpetas `frontend/` y `backend/` indicadas por el responsable del proyecto. Falta acordar dónde vive la definición única de los contratos compartidos. |
| 2026-12-10 | Protocolo de coordinación | Frontend | `README.md` propuesto por el equipo frontend. Falta la conformidad del equipo backend. |
| 2026-12-10 | Contratos de API y modelos de datos | Frontend | Aún no hay propuesta de ningún equipo ni contrato aprobado. Las integraciones quedan detenidas hasta el acuerdo conjunto. |
| 2026-12-10 | Protocolo de coordinación | Backend | El Orquestador Backend da conformidad al protocolo de `README.md`, sin cambios. El equipo backend escribe el contenido de sus propias propuestas (`propuestas/backend-…`), en las propuestas de Frontend escribe únicamente la sección «Revisión del otro equipo», y registra acuerdos, propuestas y bloqueos en esta bitácora. |
| 2026-12-10 | Estados oficiales | Backend | Confirmado. El equipo backend utiliza únicamente los valores de la sección 5.1 del documento maestro, escritos de forma idéntica, en DTO, contratos API, tipos TypeScript, modelo de datos, filtros, reportes y pruebas. |
| 2026-12-10 | Ubicación de los contratos compartidos | Backend | Propuesta: la definición única de cada contrato compartido vive en su propuesta de `propuestas/` (con el prefijo del equipo que la origina). Una vez aprobada, esa propuesta es la fuente de verdad y ningún equipo mantiene otra copia con contenido distinto; la documentación interna de cada equipo solo la referencia. Pendiente de conformidad del equipo Frontend. |
| 2026-12-10 | Estructura del backend | Backend | El backend vivirá en `backend/`. En la etapa actual el equipo backend solo genera documentación (`docs/backend/**` y propuestas); no ha instalado dependencias, no ha creado el proyecto ni contenedores. |
| 2026-12-10 | Propuestas backend publicadas | Backend | Publicadas `propuestas/backend-modelo-datos.md`, `propuestas/backend-contratos-api.md` y `propuestas/backend-permisos.md`. Son borradores del Orquestador; pendientes de la revisión de Frontend y de la revisión especialista backend. Ninguna está aprobada todavía. |
| 2026-12-10 | Disponibilidad del especialista backend | Backend | El agente Arquitecto Backend se detuvo por límite de uso de OpenCode Go sin escribir ningún archivo. La arquitectura y las propuestas quedan marcadas como borradores del Orquestador, pendientes de revisión especialista antes de implementar. |
| 2026-12-10 | Formato del identificador de reservación | Backend | Discrepancia detectada, no resuelta: `docs/frontend/diseno/01-tokens.md` muestra `#R-1042` como ejemplo de «Identificador» y dice que el formato real lo fija el contrato; `propuestas/backend-modelo-datos.md` propone solo `id` numérico y pregunta (M9) si se requiere un folio legible. El documento maestro no define formato de folio. Se solicita revisión conjunta; mientras tanto, ningún equipo debe fijar el formato por su cuenta. |
| 2026-12-10 | Ubicación de los contratos compartidos | Frontend | Conformidad con la propuesta del equipo backend: la definición única de cada contrato compartido vive en la propuesta de `propuestas/` que lo origina y, una vez aprobada, es la fuente de verdad. El frontend no mantendrá copias con contenido distinto. |
| 2026-12-10 | Formato del identificador de reservación | Frontend | Se acepta la discrepancia como no resuelta. Mientras no exista acuerdo, el frontend no fija formato de folio: muestra `id` sin transformar y el ejemplo `#R-1042` de la especificación visual queda como valor de maqueta, no como regla. |
| 2026-12-10 | Revisión de las propuestas backend | Frontend | `backend-modelo-datos.md`, `backend-contratos-api.md` y `backend-permisos.md` se toman como **base de trabajo** del frontend: los tipos de dominio y el contrato del Dashboard se alinean con ellos, pero ninguna se considera aprobada ni se implementa integración hasta la aprobación conjunta. Observaciones del frontend pendientes de trasladar: transporte de sesión (cookie opaca frente a JWT) para el cliente HTTP y formato de presentación de importes y fechas. |
| 2026-12-10 | Documentación frontend publicada | Frontend | Publicados `docs/frontend/arquitectura/arquitectura-frontend.md` (estructura, convenciones, mapa de rutas propuesto, propiedad de archivos) y `docs/frontend/diseno/` (tokens, estructura general, catálogo de componentes, insignias de estado y patrones de página). La base técnica de `frontend/` compila, pasa lint, construye y sirve en desarrollo. |
| 2026-12-10 | Aprobación conjunta de contratos y autorización de implementación | Frontend y Backend | Aprobadas conjuntamente las tres propuestas (`backend-modelo-datos.md`, `backend-contratos-api.md`, `backend-permisos.md`). Autorizada la creación de `backend/`, instalación de dependencias aprobadas, creación del contenedor propio `hotel_aurea_postgres` (puerto 5433, volumen `hotel_aurea_postgres_data`, sin tocar `guia_postgres` ni contenedores ajenos), migraciones versionadas, seed de desarrollo/pruebas, sesiones mediante cookies seguras `httpOnly` (`ha_session`) + protección CSRF (`ha_csrf` / `X-CSRF-Token`), cierre tras 30 minutos de inactividad, e implementación e integración completa de todos los módulos en Frontend y Backend. |

| 2026-12-10 | Decisiones funcionales cerradas | Frontend y Backend | Se cierran y quedan vigentes: (1) **métodos de pago** oficiales `Efectivo`, `Tarjeta de débito`, `Tarjeta de crédito`, `Transferencia`; (2) **cálculo de servicios** — `Por persona` × noches × huéspedes, `Por noche` × noches, `Por habitación` × 1, `Por solicitud` × 1, siempre redondeado a 2 decimales; (3) **folio de reservación** legible `R-AAAA-####` generado por el backend además del `id` numérico, solo como presentación; (4) las 4 celdas antes «Pendiente» quedan resueltas según `backend-permisos.md` (Recepción: check-in/out y pagos; Limpieza y Mantenimiento: solo sus tareas y notificaciones). No se reabren. |

## Decisiones técnicas aprobadas

| Fecha | Decisión | Valor aprobado |
|---|---|---|
| 2026-12-10 | Transporte de sesión | Cookie opaca `httpOnly` `ha_session` (`SameSite=Lax`) + CSRF por cookie `ha_csrf` y cabecera `X-CSRF-Token`. Sin JWT en el cliente. |
| 2026-12-10 | Validación de entrada | `zod` en el backend; formularios del frontend con validación propia alineada a los DTO. |
| 2026-12-10 | Hash de contraseñas | `scrypt` de Node (`node:crypto`), sin dependencias nativas externas. |
| 2026-12-10 | Ejecutor de pruebas backend | `vitest` + `supertest`. |
| 2026-12-10 | Generación de PDF | Generador PDF nativo en TypeScript dentro del backend, sin dependencias externas no aprobadas. |
| 2026-12-10 | Almacenamiento de logotipo | URL de texto en la configuración (`logotipoUrl`); no se suben binarios en esta versión. |
| 2026-12-10 | Versión de TypeScript | La fijada por cada `package.json` (backend `~6`, frontend `~7`); no se fuerza una única versión. |
| 2026-12-10 | Adaptador Prisma | `@prisma/adapter-pg` sobre `pg` contra PostgreSQL 16. |
| 2026-12-10 | Contenedor de base de datos | `hotel_aurea_postgres` (`postgres:16-alpine`, puerto `5433`, volumen `hotel_aurea_postgres_data`). No se toca `guia_postgres` ni contenedores ajenos. |

## Bloqueos activos

Ninguno. Todos los contratos y decisiones funcionales y técnicas han sido aprobados conjuntamente el 2026-12-10.

## Integración y verificación (2026-12-11)

- Backend: registrados los módulos de habitaciones/tipos, reservaciones, recepción, pagos y cargos, servicios, tareas, usuarios/roles, calendario, notificaciones, reportes con exportación PDF, auditoría y configuración del hotel. `npm run build` y `npx tsc -p tsconfig.json --noEmit` sin errores; API arrancada en `http://localhost:3000/api` contra `hotel_aurea_postgres`.
- Frontend: pantallas y rutas de los 14 módulos del menú, con alta de reservación con previsualización, check-in/out, pagos completos, cargos, tareas, reportes con PDF, personal, auditoría y configuración. `npx tsc -b --noEmit` y `npm run build` sin errores; dev server en `http://localhost:5173`.
- Pruebas: `npm test` en backend = 16/16 (dominio + integración HTTP con `supertest` sobre PostgreSQL real). Script de verificación HTTP end-to-end = 0 fallos: 401 sin sesión, login/CSRF, 59 permisos, alta de reservación con folio `R-AAAA-####`, rechazo de pago parcial (409), pago completo, check-in, check-out con tarea de limpieza, PDF, auditoría, 401 por primer acceso y 403 por permisos insuficientes.
- Verificación de navegación: las 14 entradas del menú tienen ruta correspondiente (agente `explore`, sesión `ses_d9bc2b3edffeInW9wnsQuYZXJZ`). Sin desviaciones.
