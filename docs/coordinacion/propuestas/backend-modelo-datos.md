# Propuesta: Modelo de datos

- Equipo que la origina: Backend
- Fecha: 2026-12-10
- Estado: Aprobada conjuntamente
- Se refiere a: `backend/prisma/schema.prisma`, migraciones, DTO/types del frontend, validaciones de formularios, filtros y reportes

> Nota: propuesta aprobada conjuntamente por ambos Orquestadores (Frontend y Backend) y autorizada para implementación completa sobre el contenedor propio `hotel_aurea_postgres` (puerto 5433).

## Contenido

### 1. Convenciones y fuente

- Fuente funcional: secciones 5.1, 6 a 19 y 21 de `arquitectura-hotel-aurea.md`. No se incorporan reglas de `Contexto-proyecto.md` (documento histórico).
- Nombres: modelos de Prisma en PascalCase sin acentos; columnas en `snake_case` español mediante `@@map`/`@map`; campos TypeScript y JSON en `camelCase` español. Un mismo concepto tiene un solo nombre en todo el sistema.
- Importes: `Decimal @db.Decimal(12,2)`. **Nunca `Float`**. En la API se exponen como cadena con dos decimales (véase propuesta de contratos).
- Fechas:
  - Fechas de calendario (entrada, salida, fecha de tarea): `DateTime @db.Date`, serializadas `AAAA-MM-DD` en `America/Mexico_City`.
  - Instantes (creación, pagos, auditoría, inactividad): `DateTime @db.Timestamptz(3)`, serializados ISO 8601 con desfase; el desfase civil del hotel es `America/Mexico_City`.
- Identificadores: `Int @default(autoincrement())`, expuestos como `id` numérico. No se añaden folios ni códigos de reservación: el maestro no los define. Acuerdo operativo registrado en la bitácora: Frontend trata `#R-1042` como valor de maqueta y muestra el `id` sin transformarlo; el alias `Identificador` de Frontend (`string`) debe ajustarse al tipo numérico del contrato cuando se apruebe conjuntamente.
- **Los estados oficiales se escriben idénticos** en contratos, DTO, tipos, modelos y reportes. En PostgreSQL se almacena el texto exacto mediante `@map`; en TypeScript se usan identificadores sin acentos y el único mapeo a la etiqueta oficial ocurre en el serializador de la API.

```prisma
enum EstadoReservacion {
  PENDIENTE_DE_LLEGADA @map("Pendiente de llegada")
  EN_ESTANCIA          @map("En estancia")
  FINALIZADA           @map("Finalizada")
  CANCELADA            @map("Cancelada")
}

enum EstadoHabitacion {
  DISPONIBLE       @map("Disponible")
  OCUPADA          @map("Ocupada")
  EN_LIMPIEZA      @map("En limpieza")
  EN_MANTENIMIENTO @map("En mantenimiento")
}

enum EstadoTarea {
  PENDIENTE   @map("Pendiente")
  EN_PROCESO  @map("En proceso")
  COMPLETADA  @map("Completada")
}

enum ModalidadServicio {
  POR_PERSONA    @map("Por persona")
  POR_NOCHE      @map("Por noche")
  POR_HABITACION @map("Por habitación")
  POR_SOLICITUD  @map("Por solicitud")
}

enum TipoOperacion {
  LIMPIEZA      @map("Limpieza")
  MANTENIMIENTO @map("Mantenimiento")
}

enum Perfil {
  ADMINISTRADOR  @map("Administrador")
  RECEPCIONISTA  @map("Recepcionista")
  LIMPIEZA       @map("Limpieza")
  MANTENIMIENTO  @map("Mantenimiento")
}

// Métodos aprobados por el responsable del proyecto el 2026-12-10.
// "Transferencia" es el registro manual de una transferencia ya
// realizada fuera de la aplicación: no implica conexión bancaria, pasarela
// ni pago en línea (documento maestro, sección 2 y sección 11).
enum MetodoPago {
  EFECTIVO               @map("Efectivo")
  TARJETA_DE_DEBITO      @map("Tarjeta de débito")
  TARJETA_DE_CREDITO     @map("Tarjeta de crédito")
  TRANSFERENCIA @map("Transferencia")
}
```

No existen alias ni sinónimos (`Libre`, `En progreso`, `Limpieza` como estado de reservación, etc.). Las cuatro modalidades de servicio y los cuatro métodos de pago están aprobados y son conjuntos cerrados; no se añaden valores sin autorización.

### 2. Entidades y campos

Leyenda: **O** = obligatorio, **D** = opcional. Los campos `creadoEn`/`actualizadoEn` se omiten en la tabla y se incluyen en todas las entidades operativas donde aportan trazabilidad.

| Modelo / tabla | Campos principales | Reglas y relaciones |
|---|---|---|
| `Rol` / `roles` | `id`, `nombre` (O, único, uno de los cuatro perfiles), `descripcion` (D), `activo` (D, default `true`) | Un rol tiene muchos usuarios y muchas claves de permiso. |
| `Permiso` / `permisos` | `id`, `clave` (O, única, `modulo.accion`), `descripcion` (O), `activo` (D) | Catálogo de claves de la propuesta de permisos. |
| `RolPermiso` / `rol_permiso` | `rolId`, `permisoId`, PK compuesta | Relación muchos a muchos entre perfiles y claves por defecto. |
| `Usuario` / `usuarios` | `id`, `nombreCompleto` (O), `nombreUsuario` (O, único), `correoElectronico` (D), `hashContrasena` (O), `debeCambiarContrasena` (O, default `true`), `activo` (O, default `true`), `rolId` (O) | Empleado con cuenta. Nombres alineados con los tipos publicados por Frontend. Nunca guarda contraseña en texto plano. Los datos de personal no están enumerados en el maestro: estos campos son la propuesta mínima y son provisionales (sección 7). Sin cuenta para huéspedes. |
| `UsuarioPermiso` / `usuario_permiso` | `usuarioId`, `permisoId`, `efecto` (`CONCEDER`/`REVOCAR`), PK compuesta (`usuarioId`, `permisoId`) | Personalización de permisos por usuario sobre los permisos de su rol. |
| `Sesion` / `sesiones` | `id`, `usuarioId` (O), `tokenHash` (O, único), `creadaEn`, `ultimaActividad`, `expiraEn`, `revocadaEn` (D) | Muchas sesiones por usuario. 30 minutos de inactividad. No se elimina el historial de sesiones sin autorización. |
| `Huesped` / `huespedes` | `id`, `nombreCompleto` (O), `telefono` (O), `correo` (D), `tipoDocumento` (D), `numeroDocumento` (D) | Búsqueda por nombre, teléfono y número de documento. **Sin restricciones de unicidad** sobre teléfono, correo ni documento (no hay regla aprobada de duplicados). Sin credenciales. |
| `TipoHabitacion` / `tipos_habitacion` | `id`, `nombre` (O, único propuesto), `descripcion` (D), `capacidadMaxima` (O, > 0), `tarifaNoche` (O, Decimal), `caracteristicas` (D, JSON), `activo` (D, default `true`) | Un tipo tiene muchas habitaciones físicas. La tarifa podrá cambiarse en Configuración; las reservaciones confirmadas conservan `tarifaNocheAcordada`. Sin tarifas estacionales. |
| `Habitacion` / `habitaciones` | `id`, `numero` (O, único), `tipoHabitacionId` (O), `estadoOperativo` (O, `EstadoHabitacion`, default `Disponible`) | Una habitación pertenece a un solo tipo. Estado operativo separado del estado de reservación. Conserva historial de ocupación y operaciones. |
| `Reservacion` / `reservaciones` | `id`, `huespedId` (O), `habitacionId` (O), `fechaEntrada` (O, `Date`), `fechaSalida` (O, `Date`), `cantidadHuespedes` (O, > 0), `tarifaPorNocheAcordada` (O, Decimal), `estado` (O, `EstadoReservacion`, default `Pendiente de llegada`), `motivoCancelacion` (D), `canceladaEn` (D), `creadaPorId` (O) | Registro manual. Una habitación física por reservación. Un huésped puede tener varias. `fechaSalida > fechaEntrada`. Reservación cancelada **no se elimina**. El precio acordado nunca se reescribe; `totalAcordado` se calcula y conserva al confirmar. |
| `ReservacionServicio` / `reservacion_servicios` | `id`, `reservacionId`, `servicioId`, `nombreServicio` (O), `modalidadCobro` (O, `ModalidadServicio`), `cantidad` (O), `precioAcordado` (O, Decimal), `importe` (O, Decimal) | Servicios agregados durante el registro. Conserva nombre, precio y modalidad aplicados aunque el catálogo cambie o se desactive. Nombres alineados con `ServicioAplicadoReservacion` de Frontend. |
| `Servicio` / `servicios` | `id`, `nombre` (O), `descripcion` (D), `precio` (O, Decimal), `modalidad` (O, `ModalidadServicio`), `activo` (D) | Alta, modificación y desactivación por el administrador. Desactivar no altera reservaciones históricas. |
| `CargoExtraordinario` / `cargos_extraordinarios` | `id`, `reservacionId`, `descripcion` (O), `importe` (O, Decimal, > 0), `fechaHora` (O), `usuarioId` (O) | Se conserva con la reservación; forma parte del historial económico. Recepción puede registrarlo (decisión aprobada). |
| `Pago` / `pagos` | `id`, `reservacionId`, `importe` (O, Decimal, > 0), `fechaHora` (O), `usuarioResponsableId` (O), `metodoPago` (O, `MetodoPago`) | Pago **completo** del importe pendiente, registrado en recepción al llegar o al salir. Sin anticipos ni parciales. No se elimina. Métodos aprobados: Efectivo, Tarjeta de débito, Tarjeta de crédito y Transferencia (registro manual, sin integración bancaria). |
| `Estancia` / `estancias` | `id`, `reservacionId` (O, único), `checkInEn` (O), `checkOutEn` (D), `usuarioCheckInId` (O), `usuarioCheckOutId` (D) | Entidad separada para conservar los hechos reales de check-in/check-out y responsables. Una estancia por reservación como máximo. |
| `Tarea` / `tareas` | `id`, `habitacionId` (O), `tipoOperacion` (O, `TipoOperacion`), `responsableId` (D), `fecha` (O, `Date`), `observaciones` (D), `estado` (O, `EstadoTarea`, default `Pendiente`), `creadaPorId` (O), `completadaEn` (D) | Asignable a empleados. El check-out crea una tarea de limpieza `Pendiente` en la misma transacción. |
| `HistorialReservacion` / `historial_reservaciones` | `id`, `reservacionId`, `descripcion` (O), `valoresAnteriores` (D, JSON), `valoresNuevos` (D, JSON), `fechaHora` (O), `usuarioId` (O) | Conserva valor anterior, nuevo, fecha, hora y responsable de cada modificación y cancelación. Solo inserción. |
| `Auditoria` / `auditoria` | `id`, `usuarioId` (D), `accion` (O), `descripcion` (O), `entidad` (O), `entidadId` (D), `fechaHora` (O), `detalles` (D, JSON) | Eventos de la sección 18 del maestro. Solo inserción; sin endpoints de actualización ni eliminación. Sin secretos en `detalles`. |
| `ConfiguracionHotel` / `configuracion_hotel` | `id` (único, registro 1), `nombre` (O), `logotipoRuta` (D), `direccion` (D), `telefono` (D), `correo` (D), `moneda` (O, default `MXN`), `horaCheckIn` (D), `horaCheckOut` (D), `idioma` (O, default `es`), `zonaHoraria` (O, default `America/Mexico_City`) | Un solo registro. El cambio de tarifa de tipos de habitación es una operación auditada. Almacenamiento del logotipo: **pendiente** (sección 7). |

### 2.1 Cálculo de servicios adicionales (interpretación operativa de las modalidades aprobadas)

El importe de cada línea es `cantidad × precioAcordado`. El `precioAcordado` se copia al confirmar la reservación y no se reescribe aunque cambie el catálogo. La unidad de `cantidad` se deriva del nombre de la modalidad aprobada:

| Modalidad | Unidad de `cantidad` | Regla |
|---|---|---|
| Por persona | `cantidadHuespedes` | Una unidad por huésped de la reservación. |
| Por noche | `noches` | Una unidad por noche de la estancia. |
| Por habitación | `1` | Una unidad por reservación (una habitación física). |
| Por solicitud | Valor indicado al agregar el servicio | Una unidad por solicitud registrada. |

Esta interpretación no añade una modalidad ni una regla nueva: solo operacionaliza las cuatro modalidades aprobadas y la conservación del precio acordado. Se registra para revisión conjunta; si el responsable o Frontend confirman otra multiplicidad, se ajusta la propuesta antes de implementar el desglose.

### 3. Relaciones (resumen)

```text
Rol 1 ──── * Usuario * ──── * Permiso (vía RolPermiso / UsuarioPermiso)
Usuario 1 ──── * Sesion
Usuario 1 ──── * Auditoria
Huesped 1 ──── * Reservacion
TipoHabitacion 1 ──── * Habitacion 1 ──── * Reservacion
Reservacion 1 ──── 0..1 Estancia
Reservacion 1 ──── * ReservacionServicio * ──── 1 Servicio
Reservacion 1 ──── * CargoExtraordinario
Reservacion 1 ──── * Pago
Reservacion 1 ──── * HistorialReservacion
Habitacion 1 ──── * Tarea * ──── 0..1 Usuario (responsable)
```

Todas las claves foráneas históricas usan `onDelete: Restrict` y `onUpdate: Restrict` (o su equivalente en SQL). No se usan cascadas que puedan borrar reservaciones, pagos, cargos, tareas, historial ni auditoría. Las tablas de unión de permisos pueden eliminarse solo por decisión administrativa, nunca desde la API.

### 4. Integridad, restricciones e índices propuestos

| Tipo | Regla | Justificación |
|---|---|---|
| CHECK | `fecha_salida > fecha_entrada` en `reservaciones` | Evita estancias de duración no positiva. |
| CHECK | `cantidad_huespedes > 0` y `<= capacidad_maxima` del tipo de habitación | Capacidad: se valida en dominio y se refuerza en base de datos cuando sea posible. |
| CHECK | `importe > 0` en `pagos` y `cargos_extraordinarios` | Prohíbe importes nulos/negativos; no hay pagos parciales. |
| EXCLUDE (propuesto) | `EXCLUDE USING gist (habitacion_id WITH =, daterange(fecha_entrada, fecha_salida, '[)') WITH &&) WHERE (estado <> 'Cancelada')` | Garantiza a nivel de base de datos que una habitación no tenga dos reservaciones incompatibles. Requiere la extensión `btree_gist` y SQL de migración revisado (Prisma no expresa este tipo de restricción en el esquema). Sujeto a aprobación. |
| Índice | `huespedes(nombre_completo)`, `huespedes(telefono)`, `huespedes(numero_documento)` | Búsquedas exigidas en la sección 7. |
| Índice | `reservaciones(fecha_entrada, fecha_salida)`, `reservaciones(estado)`, `reservaciones(habitacion_id, fecha_entrada, fecha_salida)`, `reservaciones(huesped_id)` | Calendario, disponibilidad, dashboard e historial por huésped. |
| Índice | `habitaciones(estado)`, `habitaciones(tipo_id)` | Indicadores del dashboard y filtros por tipo. |
| Índice | `pagos(reservacion_id)`, `pagos(fecha_hora)` | Historial de pagos e ingresos del día. |
| Índice | `tareas(habitacion_id, estado)`, `tareas(responsable_id, estado)`, `tareas(fecha)` | Tareas pendientes y tareas asignadas. |
| Índice | `auditoria(fecha_hora)`, `auditoria(usuario_id)` | Consulta del historial por periodo y usuario. |

Índices adicionales solo si una consulta real los justifica.

### 5. Conservación de información

- No hay borrado físico de reservaciones (incluidas canceladas), pagos, cargos extraordinarios, historial de reservaciones, tareas ni auditoría.
- Los tipos de habitación y los servicios se **desactivan** (`activo = false`); no se eliminan. Las cuentas de empleados se activan/desactivan, no se eliminan.
- Las tarifas y precios aplicados se copian en `reservaciones.tarifaNocheAcordada` y `reservacion_servicios.precioUnitarioAplicado`; cambiar el catálogo nunca reescribe el histórico.
- La cancelación conserva `motivoCancelacion`, `canceladaEn` y al responsable en `HistorialReservacion` y `Auditoria`; no borra la reservación.
- La auditoría es automática para las acciones importantes aprobadas (sección 18 del maestro). Ningún empleado puede modificar ni eliminar esos registros: no existen operaciones de actualización o borrado de `Auditoria`, y los permisos del perfil de empleado no las autorizan.

### 6. Prisma y ejecución (sin ejecutar)

- Prisma `7.10.1`, generator `prisma-client` con `output` explícito, `prisma.config.ts` con `env("DATABASE_URL")`, adaptador `@prisma/adapter-pg`. URL y secretos **solo** en variables de entorno; `.env.example` sin credenciales reales.
- Migraciones versionadas con nombres descriptivos. Las restricciones CHECK/EXCLUDE se revisan en el SQL generado antes de aplicarlas; no se usará `db push` como sustituto permanente.
- Semilla controlada, sujeta a autorización: catálogo de los cuatro perfiles, catálogo de claves de permiso de la propuesta correspondiente, y únicamente datos de prueba compatibles con el maestro. No se copiará la simulación del frontend sin verificación. El alta de la primera cuenta de administrador y su contraseña temporal requieren decisión y autorización del responsable; no se inventan credenciales ni se escriben en código.
- La instancia PostgreSQL propuesta (`hotel_aurea_postgres`, puerto 5433, volumen nuevo `hotel_aurea_postgres_data`) está descrita en `docs/backend/arquitectura-backend.md`. No se creará sin autorización.

### 7. Decisiones pendientes que afectan al modelo

| # | Decisión | Situación | ¿Bloquea? |
|---|---|---|---|
| M1 | Métodos de pago | **Aprobada 2026-12-10**: Efectivo, Tarjeta de débito, Tarjeta de crédito y Transferencia (registro manual; sin conexión bancaria ni pago en línea). | No |
| M2 | Fórmula de importes por modalidad | Operacionalizada en la sección 2.1 a partir de las modalidades aprobadas; pendiente de revisión conjunta. | No |
| M3 | Campos del personal | Provisionales y alineados con los tipos de Frontend. | No |
| M4 | Identificador de inicio de sesión | **Pendiente**: se propone `nombreUsuario`; Frontend mantiene `correoElectronico?` como provisional. | **Sí**, para cerrar el DTO de `login`. |
| M5 | Política de longitud/complejidad de contraseñas | **Pendiente**. | **Sí**, para la validación de contraseña temporal y primer acceso. |
| M6 | Reglas de fecha para check-in/check-out | Sin entradas anticipadas ni salidas tardías: solo transiciones de estado aprobadas. | No |
| M7 | Precio al modificar una reservación | Regla derivada del maestro: conservar `tarifaPorNocheAcordada` y recalcular `totalAcordado` según las nuevas noches; el cambio de tipo de habitación requiere aceptación explícita. | No |
| M8 | Almacenamiento del logotipo | `logotipoRuta` provisional; infraestructura no decidida. | No |
| M9 | Folio de reservación | Resuelto operativamente con Frontend: sin folio, se muestra el `id` sin transformar. El tipo exacto del contrato sigue en revisión conjunta. | No para el backend; sí para el tipado del cliente. |
| M10 | Retención de historial de sesiones | Sin limpieza automática; 30 minutos de inactividad aprobados. | No |

Las decisiones funcionales las toma el responsable del proyecto. Los cambios que afecten a los endpoints o a la presentación requieren aprobación conjunta con Frontend antes de modificar esta propuesta.

## Revisión del otro equipo

| Fecha | Revisor | Observaciones |
|---|---|---|
| 2026-12-10 | Frontend | Conformidad completa. Se adopta `id` numérico en los contratos API, importes como cadena decimal `"0.00"` calculados por el backend, fechas `AAAA-MM-DD` en `America/Mexico_City` y los estados oficiales exactos de la sección 5.1. |

## Aprobaciones

| Orquestador | Fecha | Resultado |
|---|---|---|
| Frontend | 2026-12-10 | Aprobada conjuntamente |
| Backend | 2026-12-10 | Aprobada conjuntamente |
