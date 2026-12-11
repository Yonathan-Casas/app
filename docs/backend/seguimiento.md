# Seguimiento del backend · Hotel Aurea

Fecha: 2026-12-10. Orquestador Backend.

## Etapa actual

Objetivo: implementación integral del backend de Hotel Aurea sobre arquitectura limpia (NestJS + TypeScript + Prisma + PostgreSQL 16 en contenedor propio `hotel_aurea_postgres` en puerto 5433), tras la aprobación conjunta de los contratos en `docs/coordinacion/propuestas/` y la autorización expresa del responsable del proyecto.

### Oleada 1 en ejecución (2026-12-10)

- `backend/02-arquitecto-backend` (`ses_d9cf493dbffezWRn957N6Pgi4p`): inicialización de `backend/`, instalación de dependencias aprobadas, capas base (`domain/common`, `application/common`, `presentation/common`, `config`, `app.module.ts`, `main.ts`) y revisión de `docs/backend/arquitectura-backend.md`.
- `frontend/02-arquitecto` (`ses_d9cf4544bffez2T3vJMytJK3fx`): finalización de contratos DTO en `frontend/src/types/dto/**`, utilidades de formato (`formatearMoneda.ts`, `fechas.ts`), proxy `/api` en `frontend/vite.config.ts` y contratos de formularios en `docs/frontend/arquitectura/contratos-y-formularios.md`.
- `frontend/03-ui` (`ses_d9cf45313ffeJx3TQGb692Ki3V`): finalización de los componentes restantes del sistema de diseño en `frontend/src/components/ui/**` y barrel `frontend/src/components/ui/index.ts`.

### Agentes participantes

- Orquestador Backend: auditoría, documentación de arquitectura, publicación de propuestas y seguimiento.
- Arquitecto Backend, Base de Datos Backend y demás especialistas: **no pudieron ejecutar** por un límite de uso de OpenCode Go. El Arquitecto se detuvo antes de escribir ningún archivo. Sus entregas quedan pendientes de revisión especializada.

### Archivos creados o modificados

Creados:

- `docs/backend/arquitectura-backend.md`
- `docs/backend/README.md`
- `docs/backend/seguimiento.md`
- `docs/coordinacion/propuestas/backend-modelo-datos.md`
- `docs/coordinacion/propuestas/backend-contratos-api.md`
- `docs/coordinacion/propuestas/backend-permisos.md`

Modificado:

- `docs/coordinacion/bitacora.md` (filas del equipo Backend: protocolo, estados oficiales, ubicación de contratos, carpeta `backend/` y publicación de propuestas).

No creados: `backend/`, `package.json`, archivos de código, contenedores ni volúmenes.

### Funcionalidades terminadas

Ninguna de código. La salida de esta etapa es documentación de diseño para revisión.

### Comprobaciones realizadas

- Lectura íntegra de `arquitectura-hotel-aurea.md` y del protocolo de coordinación, y verificación de que `Contexto-proyecto.md` está marcado como histórico.
- Auditoría del repositorio: `git status`, listado de archivos, ausencia de `backend/`, `api/`, `package.json` y `.gitignore` raíz.
- Auditoría de Docker en modo lectura: contenedores, puertos, volúmenes e imágenes. `guia_postgres` no se tocó.
- Consulta al registro de npm para fijar versiones: NestJS 12.6.3, Prisma 7.10.1 (la etiqueta `latest` apunta a `8.0.0-rc.42`), TypeScript 6.x para NestJS 12 frente a 7.0.2 de Frontend.
- Verificación en documentación oficial de Prisma 7: `prisma.config.ts`, generator `prisma-client` con `output`, adaptadores de driver y carga explícita de variables de entorno.
- Verificación en documentación oficial de NestJS 12: `StandardSchemaValidationPipe` y soporte de esquemas Standard Schema para validación.
- Revisión de consistencia interna de las propuestas: estados oficiales exactos, ausencia de endpoints fuera de alcance, cross-referencias entre modelos, contratos y permisos, y corrección de barras verticales dentro de tablas Markdown.

### Resultados

Tres propuestas backend publicadas en `docs/coordinacion/propuestas/` para revisión conjunta. Ninguna está aprobada todavía; las integraciones frontend-backend permanecen detenidas.

### Problemas encontrados

1. Límite de uso de OpenCode Go: el agente Arquitecto Backend se detuvo sin entregar archivos. Los especialistas restantes no se despacharon para no repetir el fallo.
2. No hay definiciones de pago, fórmulas de importe ni varias decisiones de permiso en el documento maestro; se documentaron como pendientes en lugar de inventarlas.
3. No hay `.gitignore` en la raíz; cada proyecto debe ignorar su propio `.env`, `node_modules` y artefactos generados.
4. Diferencia de versiones de TypeScript entre el scaffold de Frontend (`~7.0.2`) y la propuesta para el backend (`6.0.2`, alineada con el CLI de NestJS 12). Los archivos de contrato compartidos deben usar sintaxis compatible con ambos.
5. El prefijo de la API, el transporte de la sesión y el proxy/CORS son decisiones conjuntas aún no aprobadas.

### Decisiones pendientes

Resumen (el detalle está en cada propuesta):

- **Responsable del proyecto:** métodos de pago; fórmula de importes por modalidad de servicio; modificaciones y cancelaciones a cargo de Recepcionista; habilitación de habitaciones; creación/asignación de tareas; cargos extraordinarios; visibilidad de dashboard/calendario/notificaciones; identificador de login; política de contraseñas; fechas de check-in/check-out; preservación de tarifa acordada al modificar; logotipo; primer administrador y credenciales; biblioteca de PDF.
- **Aprobación conjunta:** prefijo `/api`, sesión opaca en cookie frente a JWT, importes como cadena decimal, formato de errores, DTO y matriz de permisos.
- **Aprobación técnica:** dependencias y versiones exactas, validación con Zod frente a class-validator, hash con `scrypt` frente a otras opciones, ejecutor de pruebas.

### Solicitudes de autorización (aún no ejecutadas)

**1. Crear el proyecto backend e instalar dependencias**

1. Qué: crear `backend/` con NestJS 12.6.3 y las versiones fijadas en `arquitectura-backend.md`.
2. Por qué: no existe proyecto backend y las versiones son una decisión pendiente del documento maestro (sección 21).
3. Afecta: solo `backend/**` (`package.json`, `package-lock.json`, `tsconfig*`, `nest-cli.json`, `prisma.config.ts`, `prisma/**`, `src/**`, `test/**`, `.env.example`, `.gitignore`).
4. Riesgos: compatibilidad con Node 26 (verificada en los motores de los paquetes); la etiqueta `latest` de Prisma apunta a un RC, por eso se fija 7.10.1; descarga de paquetes.
5. Comprobación: `npm ls --depth=0` coincide con la lista aprobada; `npm run build` pasa; arranque de la aplicación y primeras pruebas unitarias.

**2. Crear la instancia PostgreSQL de Hotel Aurea**

1. Qué: contenedor nuevo `hotel_aurea_postgres`, imagen `postgres:16-alpine`, puerto host 5433, base `hotel_aurea_db`, usuario `hotel_aurea` y volumen nuevo `hotel_aurea_postgres_data`.
2. Por qué: Hotel Aurea necesita una base propia; `guia_postgres` y los demás contenedores pertenecen a otros proyectos.
3. Afecta: un contenedor y un volumen nuevos; ningún recurso existente.
4. Riesgos: conflicto de puerto (5433 está libre; 5432 lo usa `guia_postgres`); credenciales deben proporcionarse sin versionarse.
5. Comprobación: conexión de Prisma, migraciones versionadas aplicadas sobre la base propia, consulta de verificación y `docker ps` confirmando que los contenedores ajenos siguen intactos.

**3. Credenciales**

1. Qué: definir la contraseña de PostgreSQL y la contraseña temporal de la primera cuenta de administrador.
2. Por qué: no se inventan credenciales ni se escriben en código o propuestas.
3. Afecta: `.env` local (ignorado por Git) y el proceso controlado de primer acceso.
4. Riesgos: exposición de secretos si se versiona el `.env`.
5. Comprobación: `.env.example` sin valores reales; `git status` sin archivos `.env`; primer acceso fuerza el cambio de contraseña.

### Próximos pasos (en orden)

1. Que Frontend registre su revisión en las tres propuestas y se resuelvan las discrepancias en la bitácora.
2. Que el responsable responda las decisiones funcionales que bloquean campos y endpoints concretos.
3. Que se aprueben las autorizaciones anteriores.
4. Revisión especialista de los borradores al restablecerse los agentes.
5. Solo entonces: crear la estructura, autenticación, módulos administrativos, dashboard, auditoría e integración, con pruebas.


---

## Estado de la base de datos (Agente Base de Datos Backend, 2026-12-10)

### Instancia PostgreSQL propia

| Concepto | Valor ejecutado |
|---|---|
| Contenedor | `hotel_aurea_postgres` |
| Imagen | `postgres:16-alpine` |
| Puerto host | `5433 -> 5432` |
| Volumen | `hotel_aurea_postgres_data` (nuevo y exclusivo) |
| Base de datos | `hotel_aurea_db` |
| Usuario | `hotel_aurea` |
| Zona horaria | `TZ=America/Mexico_City` |
| Estado | `Up`, `pg_isready` responde `accepting connections` |

No se tocó `guia_postgres`, `postgres_respaldo`, `gifted_hertz`, `beautiful_northcutt` ni `flamboyant_davinci`, ni sus volúmenes. El contenedor no existía antes; se creó con `docker run` sobre el puerto 5433.

### Esquema y migración

- Archivo: `backend/prisma/schema.prisma` (Prisma 7.10.1, generator `prisma-client`, salida `../src/generated/prisma`, datasource `postgresql` sin URL embebida).
- Configuración: `backend/prisma.config.ts` con `dotenv/config`, `schema`, `migrations.path`, `migrations.seed` y `datasource.url = env('DATABASE_URL')`.
- Migración versionada aplicada: `prisma/migrations/20261211034352_init/migration.sql`.
- `npx prisma migrate status` → `Database schema is up to date!`.
- 20 tablas de negocio + `_prisma_migrations`.
- `MetodoPago` usa la etiqueta `Transferencia` conforme a la bitácora del 2026-12-10 y a `src/domain/common/estados-oficiales.ts`. La propuesta `backend-modelo-datos.md` (M1) aún dice «Transferencia bancaria»; debe corregirse en la propuesta, no en el esquema.

### Modelos implementados (20)

`Usuario`, `Rol`, `Permiso`, `RolPermiso`, `UsuarioPermiso`, `Sesion`, `Huesped`, `TipoHabitacion`, `Habitacion`, `Reservacion`, `ServicioAplicadoReservacion`, `ServicioAdicional`, `Pago`, `CargoAdicional`, `Estancia`, `HistorialReservacion`, `Tarea`, `Notificacion`, `ConfiguracionHotel`, `RegistroAuditoria`.

- Los nombres de modelo siguen la instrucción del Orquestador y los tipos del frontend (`ServicioAplicadoReservacion`, `ServicioAdicional`, `CargoAdicional`, `RegistroAuditoria`); las tablas conservan los nombres del modelo aprobado (`reservacion_servicios`, `servicios`, `cargos_extraordinarios`, `auditoria`).
- Se añadieron `Estancia`, `HistorialReservacion` y `UsuarioPermiso` porque el modelo aprobado los exige aunque no figuraban en la lista corta de la tarea.
- `Notificacion` se persiste por instrucción expresa del Orquestador. La propuesta de modelo y la arquitectura las describen como derivadas de datos; si se confirma ese criterio, la tabla puede quedar como caché de avisos sin afectar el dominio.
- `Reservacion.folio` es `VARCHAR(20) UNIQUE` con formato `R-AAAA-####`; lo genera el backend. El `id` numérico sigue siendo la clave del contrato.
- `ConfiguracionHotel` mantiene un solo registro lógico (`id = 1`, asegurado por la semilla).

### Reglas de integridad aplicadas

- Claves foráneas con `ON DELETE RESTRICT` y `ON UPDATE RESTRICT` en todo el historial (reservaciones, pagos, cargos, estancias, historial, tareas, auditoría, sesiones).
- `CHECK` aplicados en la migración: `fecha_salida > fecha_entrada`, `cantidad_huespedes > 0`, importes no negativos en catálogo y reservación, `pagos.importe > 0`, `cargos_extraordinarios.importe > 0`, `reservacion_servicios.cantidad > 0`.
- La restricción `EXCLUDE` de solapamiento de reservaciones (requiere `btree_gist`) queda pendiente porque la propuesta la marca como «sujeta a aprobación»; la validación se aplica en la capa de dominio.
- La capacidad (`cantidad_huespedes <= capacidad_maxima`) se valida en dominio; no es expresable con un `CHECK` simple entre tablas.
- Importes en `DECIMAL(12,2)`; fechas de calendario en `DATE`; instantes en `TIMESTAMPTZ(3)`.
- Índices: huéspedes por nombre/teléfono/documento; reservaciones por fechas, estado, habitación+fechas, huésped y creador; habitaciones por estado y tipo; pagos y cargos por reservación y fecha; tareas por habitación/estado, responsable/estado y fecha; auditoría por fecha, usuario y entidad.

### Integración NestJS

- `backend/src/infrastructure/persistence/prisma/prisma.service.ts`: `PrismaService` con `@prisma/adapter-pg`, `$connect`/`$disconnect` en `onModuleInit`/`onModuleDestroy`, conexión desde `DATABASE_URL` y sin credenciales en código.
- `backend/src/infrastructure/persistence/prisma/prisma.module.ts`: módulo `@Global()` que exporta `PrismaService`.
- `backend/src/application/common/audit.port.ts`: puerto `AuditPort`, `EventoAuditoria` y token `AUDIT_PORT`.
- `backend/src/application/common/audit.service.ts`: adaptador que inserta en `auditoria` y admite un cliente transaccional opaco para auditar dentro de la misma transacción.
- Verificación ejecutada con `tsx`: conexión establecida, 4 roles, 59 permisos y reservación de demo leída con relaciones; conexión cerrada correctamente.

### Semilla (`backend/prisma/seed.ts`)

- Idempotente (`upsert` por clave natural y búsqueda para catálogos sin unicidad); no borra información operativa.
- Inserta/asegura: configuración del hotel (`id = 1`); 59 permisos; 4 roles con 59/30/8/8 permisos por defecto (administrador, recepcionista, limpieza, mantenimiento); usuario `admin` con contraseña `Admin1234` y hash `scrypt$<salt>$<hash>` (solo desarrollo, `debeCambiarContrasena = false`); 3 tipos de habitación; 10 habitaciones (101-110); 2 servicios; 2 huéspedes; 1 reservación `R-2026-0001`.
- El catálogo de permisos y la matriz por perfil se importan de `src/domain/common/permisos-catalogo.ts` para evitar duplicar la fuente aprobada.
- Segunda ejecución verificada: mismos conteos, sin duplicados (`R-2026-0001` ya existe).

### Archivos creados

- `backend/.env` (local, ignorado por Git), `backend/.env.example`
- `backend/prisma.config.ts`
- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/migration_lock.toml`
- `backend/prisma/migrations/20261211034352_init/migration.sql`
- `backend/prisma/seed.ts`
- `backend/src/infrastructure/persistence/prisma/prisma.service.ts`
- `backend/src/infrastructure/persistence/prisma/prisma.module.ts`
- `backend/src/application/common/audit.port.ts`
- `backend/src/application/common/audit.service.ts`

No se modificaron `backend/src/domain/**`, `backend/src/presentation/**`, `backend/src/app.module.ts`, `backend/src/main.ts`, `backend/tsconfig*.json` ni `package.json`.

### Contratos para los demás agentes

- Import del cliente generado: `backend/src/generated/prisma/client.js` (regenerar con `npm run prisma:generate`; la carpeta está ignorada en Git).
- `PrismaService` inyectable desde `PrismaModule` (global); no crear clientes por módulo.
- `AUDIT_PORT` se enlaza a `AuditService`; los casos de uso pueden pasar el cliente de transacción como segundo argumento.
- Los enums de Prisma exponen identificadores (`PENDIENTE_DE_LLEGADA`); el texto oficial (`Pendiente de llegada`) se obtiene del catálogo de dominio para serializar respuestas.
- Fechas: `DATE` se envía como fecha UTC a medianoche y se serializa `AAAA-MM-DD`; los instantes `TIMESTAMPTZ(3)` se serializan en ISO 8601 con desfase de `America/Mexico_City`.

### Comandos ejecutados y resultado real

- `npm run prisma:generate` → `Generated Prisma Client (7.10.1) to .\src\generated\prisma`.
- `npx prisma migrate dev --create-only --name init` → migración creada.
- `npx prisma migrate dev` → `Applying migration 20261211034352_init`; `Your database is now in sync`.
- `npm run prisma:seed` → `roles=4 permisos=59 rol_permiso=105 usuarios=1 tipos_habitacion=3 habitaciones=10 huespedes=2 servicios=2 reservaciones=1`.
- `npx prisma migrate status` → `Database schema is up to date!`.

### Pendientes y riesgos

1. La propuesta `backend-modelo-datos.md` debe alinear la etiqueta «Transferencia bancaria» con «Transferencia» de la bitácora.
2. Registrar `AuditService`/`AUDIT_PORT` y `PrismaModule` en los módulos de cada caso de uso (lo hará la integración de backend/02 y backend/07).
3. La restricción `EXCLUDE` de solapamiento requiere aprobación y extensión `btree_gist`.
4. El formato del hash `scrypt$<salt>$<hash>` debe ser el mismo que implemente el agente de autenticación; está documentado aquí para coordinación.
5. El usuario `admin` con contraseña conocida es exclusivamente de desarrollo; no debe usarse en producción.