# Arquitectura del backend · Hotel Aurea

- Fecha: 2026-12-10
- Estado: **Revisada y aprobada por el Arquitecto Backend** (implementación base autorizada y ejecutada).
- Fuente funcional: `arquitectura-hotel-aurea.md` (documento maestro, prevalece sobre cualquier otro archivo).
- Coordinación: `docs/coordinacion/README.md` y `docs/coordinacion/bitacora.md`.
- Revisión especializada: validada por el Agente Arquitecto Backend (`backend/02-arquitecto-backend`) conforme a las propuestas aprobadas conjuntamente en `docs/coordinacion/propuestas/backend-modelo-datos.md`, `docs/coordinacion/propuestas/backend-contratos-api.md` y `docs/coordinacion/propuestas/backend-permisos.md`.
- Contratos compartidos: la definición única vive en `docs/coordinacion/propuestas/backend-*.md`. Este documento solo describe decisiones internas y las referencia; no copia DTO, matrices de permisos ni formatos de error.

## 1. Diagnóstico del repositorio y del entorno

| Elemento | Situación verificada el 2026-12-10 |
|---|---|
| `backend/`, `api/` | **Actualizado 2026-12-10 por el Arquitecto Backend:** existe `backend/` con `package.json`, `package-lock.json`, `node_modules` instalados y la base de código en cuatro capas (`src/domain`, `src/application`, `src/infrastructure`, `src/presentation`, `src/config`). No existe `api/` y no se creará: el proyecto backend vive en `backend/`. |
| `frontend/` | Creado por el equipo Frontend (scaffold Vite + React 19, TypeScript `~7.0.2`, Vite 8.4). Aún sin contratos compartidos. |
| `.gitignore` raíz | No existe. Cada equipo debe ignorear `.env` dentro de su propia carpeta. |
| Node / npm | `v26.13.1` / `11.20.0`. |
| Docker | `28.5.1`. Contenedores detenidos: `guia_postgres` (mapea 5432; **prohibido**), `gifted_hertz`, `beautiful_northcutt`, `flamboyant_davinci`, `postgres_respaldo` (dueño desconocido; no usar). Imágenes locales `postgres:16-alpine` y `postgres:16`. Puerto 5433 libre. |
| Volúmenes | Todos los existentes pertenecen a otros proyectos. Hotel Aurea necesita un volumen nuevo y exclusivo. |
| Zona horaria | `America/Mexico_City` (hora central de México, UTC-6 en la fecha actual). |
| Git | `docs/` y `frontend/` están sin seguimiento (`??`). No se han realizado commits desde la Orquestación Backend. |

## 2. Versiones propuestas (pendientes de autorización)

Consultado en el registro de npm el 2026-12-10. Se proponen **versiones exactas fijadas** porque el documento maestro (sección 21) marca las versiones como decisión técnica pendiente.

| Paquete | Versión propuesta | Observación |
|---|---|---|
| `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `@nestjs/testing` | `12.6.3` | `latest` estable; requiere Node >= 20. NestJS 12 migra paquetes core a ESM. |
| `@nestjs/config` | `12.1.1` | Acepta esquemas Standard Schema (Zod) para validar variables de entorno. |
| `@nestjs/cli`, `@nestjs/schematics` | `12.0.15`, `12.0.13` | El CLI trae `typescript ~6.0.2`. |
| `typescript` | `6.0.2` | Se propone 6.x para alinear con el CLI de NestJS 12. El `latest` del registro es 7.0.2 y Frontend ya fijó `~7.0.2`; la diferencia es aceptable para los archivos de contrato (sintaxis básica) pero debe revisarse antes de compartir tipos ejecutables. |
| `prisma` (CLI) | `7.10.1` | **No usar `latest`**: actualmente apunta a `8.0.0-rc.42` (candidato de versión). |
| `@prisma/client` | `7.10.1` | Igual versión que el CLI. |
| `@prisma/adapter-pg` + `pg` | `7.10.1` + `8.23.1` | Prisma 7 requiere adaptador de driver para PostgreSQL. |
| `dotenv` | resolver versión al autorizar | Prisma 7 no carga `.env` automáticamente; se cargará de forma explícita en `prisma.config.ts`. |
| `zod` | `4.6.7` | Propuesto para DTO y validación de configuración: NestJS 12 incluye `StandardSchemaValidationPipe` y es una sola dependencia. Alternativa: `class-validator` + `class-transformer`. **Decisión pendiente.** |
| Hash de contraseñas | `node:crypto.scrypt` (integrado) | Evita dependencia nativa. Alternativas: `bcryptjs` o `argon2`. **Decisión pendiente.** |
| Pruebas | `vitest` + `@nestjs/testing` + `supertest` | Vitest es el ejecutor por defecto del starter oficial de NestJS 12. Alternativa: Jest + ts-jest. **Decisión pendiente.** |
| `cookie-parser` | `1.4.7` | Solo si se aprueba sesión opaca en cookie httpOnly. |

No se proponen paquetes de PDF, Swagger, pasarelas de pago, ORM adicionales ni bibliotecas de gráficas: la generación de PDF y el proveedor de gráficas son decisiones pendientes (documento maestro, sección 21 y sección 17).

### Instancia PostgreSQL propia (propuesta para autorización)

| Concepto | Propuesta |
|---|---|
| Contenedor | `hotel_aurea_postgres` (nombre nuevo, exclusivo) |
| Imagen | `postgres:16-alpine` (imagen local disponible; PostgreSQL 16 según el documento maestro) |
| Puerto host | `5433 -> 5432` (el 5432 está reservado por `guia_postgres`) |
| Base de datos | `hotel_aurea_db` |
| Usuario | `hotel_aurea` |
| Persistencia | Volumen nuevo y exclusivo `hotel_aurea_postgres_data` montado en `/var/lib/postgresql/data` |
| Variables | `DATABASE_URL`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `TZ=America/Mexico_City`. **La contraseña la define el responsable del proyecto; no se inventa ni se versiona.** |
| Archivos que se crearían tras autorización | `backend/.env.example` (sin valores reales), `backend/.gitignore`, `backend/package.json`, `backend/tsconfig*.json`, `backend/nest-cli.json`, `backend/prisma.config.ts`, `backend/prisma/**`, `backend/src/**`, `backend/test/**` |

**No se ha ejecutado ninguna de estas acciones.** La autorización debe cubrir expresamente: crear el proyecto, instalar las dependencias fijadas, crear el contenedor y el volumen, y aplicar migraciones.

## 3. Estructura de carpetas propuesta para `backend/`

Arquitectura limpia, cuatro capas, sin dependencias circulares:

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/            # versionadas, nombres descriptivos, sin borrados
│   └── seed.ts                # controlado; solo con autorización
├── src/
│   ├── domain/                # entidades, reglas y errores de negocio; sin NestJS ni Prisma
│   │   ├── common/
│   │   └── <modulo>/
│   ├── application/           # casos de uso y puertos (interfaces de repositorio/servicios)
│   │   ├── common/
│   │   └── <modulo>/
│   ├── infrastructure/        # adaptadores Prisma, repositorios, seguridad, configuración
│   │   ├── database/
│   │   ├── security/
│   │   └── <modulo>/
│   ├── presentation/          # controladores NestJS, DTO, guards, decoradores, filtros
│   │   ├── common/filters/
│   │   ├── auth/
│   │   └── <modulo>/
│   ├── config/
│   ├── app.module.ts
│   └── main.ts
├── test/                      # unitarias y e2e
├── .env.example
├── .gitignore
├── nest-cli.json
├── package.json
├── prisma.config.ts
└── tsconfig.json
```

Los módulos funcionales se organizan con el mismo nombre en las cuatro capas: `auth`, `usuarios`, `huespedes`, `tipos-habitacion`, `habitaciones`, `reservaciones`, `recepcion`, `pagos`, `servicios`, `cargos-extraordinarios`, `tareas`, `dashboard`, `calendario`, `notificaciones`, `reportes`, `auditoria`, `configuracion-hotel`.

## 4. Capas, inyección de dependencias y transacciones

- **Dominio:** entidades, reglas, transiciones de estado y errores de negocio. No importa NestJS, Prisma ni Express.
- **Aplicación:** casos de uso; dependen solo de puertos (interfaces) definidos aquí. Un caso de uso = una operación de negocio (por ejemplo, `RegistrarCheckOut`).
- **Infraestructura:** implementa los puertos con Prisma. Un único `PrismaService`/`PrismaModule` compartido; los repositorios convierten entre modelos de Prisma y entidades de dominio.
- **Presentación:** controladores delgados; validan la solicitud con el esquema acordado y delegan al caso de uso. Ninguna consulta directa a Prisma desde un controlador.
- **DI:** los casos de uso se registran como proveedores en su módulo; cada módulo importa solo lo necesario. El dominio no conoce el contenedor de NestJS.
- **Transacciones:** las operaciones que modifican estado y escriben auditoría lo hacen en una sola transacción (`prisma.$transaction` en el adaptador o un puerto `UnitOfWork`). Casos críticos: confirmar reservación, cancelar, check-in, check-out (cambio de reservación + habitación + tarea de limpieza + auditoría), registrar pago, cambiar tarifa y cambiar permisos.
- **Conservación histórica:** no se expone una operación genérica de borrado físico. Los catálogos se desactivan; reservaciones, pagos, cargos, historial y auditoría solo se insertan/consultan.

## 5. Correspondencia con los módulos del documento maestro

| Módulo maestro (sección 5) | Módulo backend | Estado de la propuesta |
|---|---|---|
| 1. Inicio y dashboard | `dashboard` | `GET /api/dashboard`, cinco bloques con datos reales |
| 2. Reservaciones | `reservaciones` | Alta manual, modificación, cancelación, historial, disponibilidad |
| 3. Huéspedes | `huespedes` | Sin credenciales de acceso |
| 4. Habitaciones | `habitaciones` + `tipos-habitacion` | Tipos y físicas separados |
| 5. Recepción | `recepcion` | Check-in / check-out y listados diarios |
| 6. Pagos | `pagos` | Solo completos, en recepción |
| 7. Limpieza y mantenimiento | `tareas` | Tareas asignables con estados oficiales |
| 8. Personal y usuarios | `usuarios` | Cuatro perfiles, permisos personalizables |
| 9. Servicios adicionales | `servicios` + `cargos-extraordinarios` | Catálogo y cargos historicados |
| 10. Reportes | `reportes` | Filtros por periodo; exportación PDF |
| 11. Configuración del hotel | `configuracion-hotel` | Moneda MXN, zona horaria y horarios |
| 12. Notificaciones | `notificaciones` | Derivadas de datos; sin estado leído/no leído (propuesta) |
| 13. Historial y auditoría | `auditoria` | Solo inserción |

Detalle de entidades, campos, relaciones y restricciones: `docs/coordinacion/propuestas/backend-modelo-datos.md`.
Detalle de endpoints, DTO y formato de errores: `docs/coordinacion/propuestas/backend-contratos-api.md`.
Perfiles, claves de permiso y matriz: `docs/coordinacion/propuestas/backend-permisos.md`.

## 6. Estrategia de Prisma 7.10.1

Verificada en la documentación oficial de Prisma (guía de actualización a v7 y referencia del esquema):

- `package.json` con `"type": "module"`; `tsconfig.json` con `module: ESNext`, `moduleResolution: bundler`, `target: ES2023`, `strict: true`.
- `generator client { provider = "prisma-client"; output = "../src/generated/prisma" }`. El cliente generado se ignora en Git y se regenera con `prisma generate`.
- `datasource db { provider = "postgresql" }`. La URL NO va en `schema.prisma`: se configura en `prisma.config.ts` mediante `env("DATABASE_URL")` con `dotenv/config`.
- Cliente: `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })`. Un único `PrismaService`, con cierre controlado de la conexión.
- Migraciones versionadas: revisar el SQL generado antes de aplicarlo; prohibido `db push` como sustituto permanente; sin migraciones destructivas sin autorización.
- Seed: `prisma db seed` explícito (en v7 ya no se ejecuta automáticamente tras `migrate dev`). Contenido y ejecución sujetos a autorización; sin credenciales reales en código.
- Restricciones avanzadas (por ejemplo, exclusión de solapamiento de reservaciones mediante `btree_gist`) deben escribirse en SQL de migración y revisarse contra Prisma Migrate antes de aplicarse.
- Los valores oficiales de estados se modelan con enum de Prisma y `@map` al texto exacto (p. ej. `PENDIENTE_DE_LLEGADA @map("Pendiente de llegada")`). Prisma 7 genera en TypeScript los identificadores del esquema, no los textos mapeados: la API debe exponer siempre los textos exactos mediante una única tabla de mapeo documentada en la propuesta de modelo de datos.

## 7. Manejo de errores y auditoría (mecanismo interno)

- Errores de dominio independientes de HTTP; un filtro global los traduce al sobre acordado en `backend-contratos-api.md`. Códigos de referencia: 400/401/403/404/409/500.
- Validación de entrada con un único mecanismo global esquemático (Zod propuesto), con errores por campo para los formularios.
- Un único `AuditService` (puerto de aplicación + adaptador) es invocado por los casos de uso dentro de su transacción. No se crea auditoría paralela por módulo. Eventos exigidos: sección 18 del documento maestro. La tabla de auditoría no admite actualización ni eliminación desde la API.
- Los registros no incluyen contraseñas, hashes, tokens ni secretos.

## 8. Autenticación (decisión de arquitectura)

La estrategia detallada y los endpoints están en `backend-contratos-api.md`; las claves y perfiles en `backend-permisos.md`. La arquitectura propone:

- Sesión opaca revocable persistida en `sesiones` y enviada en cookie `httpOnly`, `Secure`, `SameSite=Lax` (alternativa: JWT en cabecera `Authorization`; ambas pendientes de aprobación conjunta).
- Validación en backend en **cada** endpoint protegido: sesión vigente, usuario activo, permiso efectivo. No basta con ocultar controles en el frontend.
- Inactividad de 30 minutos con actividad deslizante registrada en `ultimaActividad`; una sesión expirada nunca se restaura automáticamente.
- Contraseña temporal generada por el administrador, con cambio obligatorio en el primer acceso y hash seguro; restablecimiento solo por el administrador, sin recuperación pública.

## 9. Pruebas

- Unitarias de reglas de dominio: solapamiento de fechas, capacidad, estados, importes completos, conservación de precio, generación de tareas.
- Integración con PostgreSQL propia: relaciones, restricciones, transacciones y auditoría en la misma operación.
- E2E de flujos: alta y confirmación de reservación, check-in/check-out, pago, asignación de tareas, login y permisos.
- Las pruebas usan datos de prueba autorizados; nunca `guia_postgres` ni otra base existente.

## 10. Propiedad de archivos (para evitar sobrescrituras)

| Agente | Rutas que crea o modifica |
|---|---|
| Orquestador Backend | `docs/backend/README.md`, `docs/backend/seguimiento.md`, `docs/backend/arquitectura-backend.md` (borrador actual) y las propuestas de `docs/coordinacion/propuestas/backend-*.md`; filas propias en `docs/coordinacion/bitacora.md`. |
| Arquitecto Backend | Revisión de `docs/backend/arquitectura-backend.md` y, tras aprobación, `backend/src/**` (estructura, convenciones, filtro, DI). |
| Base de Datos Backend | `backend/prisma/**`, `backend/src/infrastructure/database/**`, `backend/src/infrastructure/<modulo>/**` (adaptadores), `.env.example`. |
| Autenticación Backend | `backend/src/**/auth/**`, guards y decoradores compartidos de autenticación. |
| Dashboard Backend | `backend/src/**/dashboard/**`, `calendario/**`, `notificaciones/**`. |
| CRUD Backend | Casos de uso y controladores de los módulos administrativos. |
| Integración Backend | Registro de módulos en `app.module.ts`, convenciones transversales de `presentation/common/**`. |
| Despliegue Backend | Documentación de ejecución y configuración; **sin** desplegar ni tocar infraestructura sin autorización. |
| Frontend | `frontend/**`, `docs/frontend/**`, propuestas `frontend-…` y la sección «Revisión del otro equipo» de las propuestas backend. |

## 11. Estado de revisión y próximos pasos

1. **Contratos aprobados:** las tres propuestas (`backend-modelo-datos.md`, `backend-contratos-api.md` y `backend-permisos.md`) están aprobadas conjuntamente por ambos Orquestadores.
2. **Revisión especialista completada:** el Agente Arquitecto Backend (`backend/02-arquitecto-backend`) revisó y aprobó esta arquitectura, implementando la estructura base en `backend/src/` (dominio común, catálogos oficiales de estados y permisos, utilidades de fechas/moneda, puerto de auditoría, filtro global HTTP, pipe de validación Zod y configuración de NestJS).
3. **Siguientes agentes:**
   - `03-base-datos-backend`: preparación de `hotel_aurea_postgres` (puerto 5433), `schema.prisma`, migraciones, `PrismaService`, adaptador de auditoría y seed.
   - `04-autenticacion-backend`: sesiones opacas en cookie `httpOnly` (`ha_session`) + protección CSRF (`ha_csrf` / `X-CSRF-Token`), guards de sesión/permisos y gestión de usuarios/roles.
   - `05-dashboard-backend` y `06-crud-backend`: implementación de casos de uso, repositorios y controladores por módulo.
   - `07-integracion-backend` y `08-despliegue-backend`: integración de módulos, pruebas e2e y verificación final.

## 12. Implementación base entregada (Arquitecto Backend, 2026-12-10)

Verificado en el repositorio: `npm run build` en `backend/` termina con **código 0** y arranque real de `dist/main.js` en un puerto aislado responde el sobre de error acordado.

### 12.1 Archivos de configuración creados

| Archivo | Contenido |
|---|---|
| `backend/tsconfig.json` | ESM (`module`/`moduleResolution` `nodenext`, `target` ES2023, `strict`), decoradores legacy (`experimentalDecorators` + `emitDecoratorMetadata`, exigidos por NestJS), `isolatedModules`, `rootDir: "."`, `outDir: "dist"`. |
| `backend/tsconfig.build.json` | Extiende el anterior con `rootDir: "./src"`; excluye `test`, `dist` y `src/generated` como raíz de compilación. |
| `backend/nest-cli.json` | `sourceRoot: src`, `entryFile: main`, builder `tsc`, `deleteOutDir: true`, `tsConfigPath: tsconfig.build.json`. |
| `backend/.gitignore` | Ignora `node_modules/`, `dist/`, `.env` y `.env.*` (conserva `.env.example`), `src/generated/`, `coverage/`, `*.tsbuildinfo`, `*.log`. |
| `backend/.env.example` | Sin credenciales reales. Documenta `PORT`, `API_PREFIX`, `DATABASE_URL` del contenedor propio (puerto 5433), cookies `ha_session` / `ha_csrf`, cabecera `X-CSRF-Token`, inactividad de 30 minutos, `CORS_ORIGINS`, `TZ` y `LOG_LEVEL`. |

### 12.2 Código base (cuatro capas)

| Archivo | Responsabilidad |
|---|---|
| `src/domain/common/estados-oficiales.ts` | Único vocabulario cerrado: estados de habitación, reservación y tarea de la sección 5.1 del maestro, tipos de operación, modalidades de servicio, métodos de pago, perfiles y tipos de notificación, con guardias de tipo (`esEstadoHabitacion`, etc.) y la lista de estados no asignables. |
| `src/domain/common/domain-error.ts` | `DomainError` con `codigo`, `mensaje`, `tipo` y `detalles` más constructores estáticos (`datosInvalidos`, `noEncontrado`, `duplicado`, `operacionNoPermitida`, `transicionInvalida`, `disponibilidadInsuficiente`, `capacidadExcedida`, `conflictoReservacion`, `accesoNoAutorizado`, `sinPermiso`, `interno`). No conoce HTTP. |
| `src/domain/common/permisos-catalogo.ts` | Catálogo completo de claves `modulo.accion` de `backend-permisos.md` y permisos por defecto de los cuatro perfiles (con `dashboard.ver`, `calendario.ver` y `notificaciones.ver` habilitados para los cuatro, según lo aprobado). |
| `src/domain/common/fechas-moneda.ts` | Fechas de calendario `AAAA-MM-DD` en `America/Mexico_City`, noches, solapamiento de rangos, suma de días e importes como cadena decimal a 2 posiciones con aritmética entera (`BigInt`), sin punto flotante. |
| `src/application/common/audit.port.ts` | Puerto `AuditPort` + token `AUDIT_PORT` (implementado por el adaptador Prisma del agente 03). |
| `src/application/common/auditoria-eventos.ts` | Vocabulario estable de acciones y entidades auditables (sección 18) para `?accion=` y reportes de actividades. |
| `src/presentation/common/filters/domain-exception.filter.ts` | Filtro global: `DomainError`, `ZodError`, `HttpException` y errores inesperados al sobre `{ codigo, mensaje, detalles?, correlationId }`; 400/401/403/404/409/500; cabecera `X-Correlation-Id`; mensajes en español sin filtrar rutas internas ni stack. |
| `src/presentation/common/pipes/zod-validation.pipe.ts` | Validación con Zod: global (paso directo) o por esquema (`new ZodValidationPipe(esquema)` / `static schema` en el DTO); error con `detalles[{ campo, mensaje }]`. |
| `src/config/env.config.ts` | Validación de entorno con Zod y valores por defecto seguros (nunca impide arrancar); `origenesCors` para CORS. |
| `src/app.module.ts` | `ConfigModule` global; sin módulos funcionales todavía. |
| `src/main.ts` | Prefijo global `api`, `cookie-parser`, filtro y pipe globales, CORS con `credentials: true`, `enableShutdownHooks`, puerto desde `ConfigService`. |

### 12.3 Convenciones obligatorias para los siguientes agentes

1. **ESM:** `"type": "module"`; todos los imports relativos terminan en `.js`; no existe `__dirname` (usar `import.meta.dirname`).
2. **Dependencias:** los casos de uso dependen de puertos (`*.port.ts` con token `Symbol`), nunca de Prisma ni de Express. El registro es `{ provide: PUERTO, useClass: Adaptador }` en el módulo del dominio.
3. **Controladores delgados:** no consultan Prisma; validan con Zod y delegan en un caso de uso.
4. **Estados:** se importan siempre de `estados-oficiales.ts`; prohibido escribir literales sueltos o sinónimos.
5. **Importes:** se calculan con `fechas-moneda.ts` y se exponen como cadena `"1580.00"`.
6. **Borrado:** no se expone operación genérica de borrado físico; catálogos se desactivan y reservaciones, pagos y auditoría se conservan.
7. **Auditoría:** se invoca el `AuditPort` dentro de la misma operación que el cambio de negocio, usando los códigos de `auditoria-eventos.ts`.

### 12.4 Pendiente de unificación (requiere acuerdo de los Orquestadores)

| # | Tema | Situación |
|---|---|---|
| D1 | Cuarta etiqueta de `MetodoPago` | La decisión cerrada de la bitácora, el catálogo de dominio y `prisma/schema.prisma` ya usan **`Transferencia`**; solo el texto de `backend-modelo-datos.md` (M1) dice aún «Transferencia bancaria». Falta únicamente corregir esa propuesta: **no** se requiere cambio de código ni de base de datos. |
| D2 | Autoría de `application/common/audit.port.ts` | El agente 03 creó su propia versión (`EventoAuditoria`, `registrar(evento, transaccion?)`) sobre el mismo archivo que este agente había definido; se conservó la versión del adaptador para no romper su trabajo y el catálogo de eventos se movió a `auditoria-eventos.ts`. No hay conflicto funcional, pero conviene que exista una sola versión canónica. |
