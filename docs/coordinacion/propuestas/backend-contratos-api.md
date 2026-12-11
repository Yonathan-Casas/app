# Propuesta: Contratos de API

- Equipo que la origina: Backend
- Fecha: 2026-12-10
- Estado: Aprobada conjuntamente
- Se refiere a: `backend/src/presentation/**`, servicios y tipos del frontend, manejo de sesiones, errores HTTP, calendarización, reportes

> Nota: contrato aprobado conjuntamente por ambos Orquestadores (Frontend y Backend). Autorizada su implementación e integración completa.
> - **Sesión**: cookie `httpOnly` (`ha_session`, `SameSite=Lax`) + protección CSRF mediante cookie `ha_csrf` / token `csrfToken` en respuesta de sesión/login y cabecera `X-CSRF-Token` en mutaciones (`POST`, `PATCH`, `PUT`, `DELETE`).
> - **Inactividad**: 30 minutos (`ultimaActividad`).
> - **Identificador de login**: campo `usuario` (acepta `nombreUsuario` o `correoElectronico` del empleado).
> - **Política de contraseña**: mínimo 8 caracteres, al menos una letra y un número.
> - **Exportación PDF**: endpoint `POST /api/reportes/{tipo}/exportar-pdf` devuelve un documento PDF (`application/pdf`) generado en el backend sin dependencias externas no autorizadas (generador PDF nativo en TypeScript).

## Contenido

### 1. Convenciones generales

| Aspecto | Propuesta |
|---|---|
| Base | `/api` (p. ej. `GET /api/huespedes`). Prefijo acordable con Frontend; el entorno local podría servirse con proxy de Vite para evitar CORS. |
| Recursos | Sustantivos plurales en español, `kebab-case` (`/api/tipos-habitacion`, `/api/cargos-extraordinarios`). Sin verbos en la ruta excepto acciones explícitas (`check-in`, `cancelar`, `habilitar`). |
| Métodos | `GET` consulta, `POST` crea/acciona, `PATCH` modifica parcialmente. **No se exponen `DELETE`**: reservaciones, pagos, auditoría y catálogos se conservan o desactivan. |
| JSON | Nombres de campos en `camelCase` español, idénticos a los del modelo de datos. |
| Importes | Cadena decimal con dos posiciones, p. ej. `"1580.00"`. El backend calcula todos los importes; el frontend los muestra, nunca recalcula el total de una reservación confirmada. **Pendiente de aprobación conjunta**: los tipos de Frontend definen `ImporteMXN = number` con carácter provisional; ver discrepancias en la bitácora. |
| Fecha de calendario | `"AAAA-MM-DD"` en `America/Mexico_City` (entrada, salida, fecha de tarea, filtros de periodo). |
| Instante | ISO 8601 con desfase, p. ej. `"2026-12-10T17:35:00-06:00"`. |
| Paginación | `?pagina=1&porPagina=20` (máximo 100). Respuesta `{ datos, pagina, porPagina, total }`. Los listados pequeños y fijos (dashboard, catálogos) pueden devolver arreglo directo; se indica en cada endpoint. |
| Búsqueda y filtros | `?buscar=` (texto libre), más filtros por campo (`estado`, `desde`, `hasta`, `reservacionId`, etc.). Los filtros de fecha usan `AAAA-MM-DD`. |
| Ordenamiento | `?ordenarPor=<campo permitido>&direccion=asc` o `desc`. Sin ordenamiento arbitrario por columnas internas. |
| Identificadores | `id` numérico (`number`), sin transformar. Acuerdo operativo con Frontend: `#R-1042` es solo valor de maqueta; falta ajustar el alias `Identificador` de Frontend en la aprobación conjunta. |
| Seguridad | Todas las rutas excepto `POST /api/auth/login` requieren sesión vigente. El backend valida permisos y estado del usuario en cada solicitud; el frontend solo adapta la interfaz. |

**Sobre uniforme de error** (todas las respuestas no exitosas):

```json
{
  "codigo": "HABITACION_NO_DISPONIBLE",
  "mensaje": "La habitación no está disponible para las fechas solicitadas.",
  "detalles": [{ "campo": "habitacionId", "mensaje": "La habitación está en mantenimiento." }],
  "correlationId": "abc123"
}
```

`detalles` aparece en errores de validación (400). `codigo` usa `MAYUSCULAS_CON_GUION`, en español, estable y documentado; el frontend debe decidir el mensaje de usuario a partir de él, no del texto interno. HTTP: `400` datos/validación, `401` sesión ausente o inválida, `403` sin permiso, `404` no encontrado, `409` conflicto de negocio (disponibilidad, capacidad, transición de estado, duplicado), `500` error inesperado. Nunca se devuelven hashes, contraseñas, tokens ni detalles internos.

### 2. Autenticación y sesiones (decisión conjunta pendiente)

Propuesta: token de sesión **opaco** almacenado como hash en `sesiones`, enviado al navegador en una cookie `httpOnly; Secure; SameSite=Lax`; el frontend envía `credentials: 'include'` y consulta la sesión al cargar. Alternativa: JWT en cabecera `Authorization: Bearer`. **La aprobación de una u otra es necesaria antes de implementar el cliente HTTP.**

- Inactividad: 30 minutos desde la última solicitud autenticada válida (`ultimaActividad`), sin renovación automática una vez vencida. Cualquier endpoint protegido con sesión vencida responde `401 SESION_EXPIRADA`; el frontend debe limpiar el estado y mostrar el inicio de sesión.
- `debeCambiarContrasena: true` bloquea todas las operaciones excepto `GET /api/auth/session`, `POST /api/auth/primer-acceso` y `POST /api/auth/logout`. Las demás responden `401 CAMBIO_CONTRASENA_REQUERIDO`.
- Cambio de permisos, desactivación de cuenta o restablecimiento de contraseña surten efecto en la siguiente solicitud, sin esperar a que expire la sesión.
- Credenciales inválidas y usuario inexistente responden el mismo `401 CREDENCIALES_INVALIDAS` (sin enumeración de cuentas).

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| POST | `/api/auth/login` | público | `{ usuario, contrasena }` | 200 `{ usuario, permisos, debeCambiarContrasena, expiraEn }`; 400, 401 `CREDENCIALES_INVALIDAS`, 401 `CAMBIO_CONTRASENA_REQUERIDO` no aplica aquí (se reporta con el flag) |
| GET | `/api/auth/session` | `auth.sesion` | — | 200 `{ usuario, permisos, debeCambiarContrasena, expiraEn }`; 401 `SESION_NO_VALIDA` / `SESION_EXPIRADA` |
| POST | `/api/auth/logout` | `auth.sesion` | — | 204; revoca la sesión actual |
| POST | `/api/auth/primer-acceso` | `auth.cambiarContrasena` | `{ contrasenaActual, nuevaContrasena }` | 204; 400 validación, 401; marca `debeCambiarContrasena=false` |
| POST | `/api/auth/cambiar-contrasena` | `auth.cambiarContrasena` | `{ contrasenaActual, nuevaContrasena }` | 204; 400, 401 |

`permisos: string[]` contiene las claves efectivas definidas en `backend-permisos.md`. `usuario` es `UsuarioResumen` sin datos sensibles.

### 3. Catálogo de DTO (definición única)

Los campos y tipos de las entidades se definen en `backend-modelo-datos.md` y **no se repiten aquí**. Cada DTO expone esos campos, más los calculados que se indican.

| DTO | Campos propios o calculados |
|---|---|
| `UsuarioResumen` | `id`, `nombre`, `nombreUsuario`, `perfil` (etiqueta oficial), `permisos: string[]` solo en respuestas de sesión/login |
| `Huesped` | Entidad `Huesped`; `reservaciones` solo en el detalle |
| `TipoHabitacion` | Entidad `TipoHabitacion`; `tarifaNoche` como cadena decimal |
| `Habitacion` | Entidad `Habitacion` + `tipoNombre`; `estado` con etiqueta oficial exacta |
| `DisponibilidadItem` | `habitacionId`, `numero`, `tipoId`, `disponible: boolean`, `motivoNoDisponible?` |
| `Reservacion` | Entidad `Reservacion`; `huesped` y `habitacion` resumidos en el detalle; `estado` con etiqueta oficial exacta |
| `Desglose` | `noches: number`, `tarifaNocheAcordada`, `subtotalHabitacion`, `servicios[]` (`servicioId`, `nombre`, `modalidad`, `cantidad`, `precioUnitario`, `importe`), `cargosExtraordinarios[]`, `total`, `pagado`, `pendiente` |
| `HistorialReservacion` | Entidad `HistorialReservacion`; `usuario` resumido |
| `Servicio`, `CargoExtraordinario`, `Pago`, `Tarea`, `Estancia`, `Auditoria` | Entidades del modelo de datos, con importes como cadena y estados como etiqueta oficial |
| `Dashboard` | `habitacionesPorEstado` (cuatro contadores con etiquetas oficiales), `reservacionesDelDia[]`, `llegadas[]`, `salidas[]`, `ingresosDelDia` (cadena), `tareasPendientes[]` (filtradas por permisos) |
| `CalendarioItem` | `reservacionId`, `habitacionId`, `numeroHabitacion`, `fechaEntrada`, `fechaSalida`, `estado`, `disponible` |
| `Notificacion` | `tipo` (`Llegada del día`, `Salida pendiente`, `Habitación que requiere limpieza`, `Mantenimiento pendiente`, `Reservación próxima`), `titulo`, `detalle`, `fecha` |
| `ConfiguracionHotel` | Entidad `ConfiguracionHotel`; `logotipoUrl` derivado de `logotipoRuta` |

Los estados expuestos son exclusivamente los de la sección 5.1 del maestro; cualquier otro valor en una petición se rechaza con 400.

### 4. Endpoints por módulo

La columna «Permiso» referencia las claves de `backend-permisos.md`; cuando aparece `Pendiente`, la operación está bloqueada para ese perfil hasta la decisión del responsable.

#### Huéspedes

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| GET | `/api/huespedes` | `huespedes.listar` | `?buscar=&telefono=&numeroDocumento=&pagina=&porPagina=` | 200 paginado |
| GET | `/api/huespedes/{id}` | `huespedes.listar` | — | 200 `Huesped` + historial de reservaciones; 404 |
| POST | `/api/huespedes` | `huespedes.crear` | Campos obligatorios y opcionales del DTO | 201 `Huesped`; 400; 409 si se detecta duplicado según regla que se apruebe |
| PATCH | `/api/huespedes/{id}` | `huespedes.actualizar` | Campos a cambiar | 200 `Huesped`; 400, 404 |

#### Tipos de habitación y habitaciones

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| GET | `/api/tipos-habitacion` | `tiposHabitacion.listar` | `?activo=` | 200 arreglo |
| GET | `/api/tipos-habitacion/{id}` | `tiposHabitacion.listar` | — | 200; 404 |
| POST | `/api/tipos-habitacion` | `tiposHabitacion.crear` | `nombre`, `descripcion`, `capacidadMaxima`, `tarifaNoche`, `caracteristicas` | 201; 400, 409 |
| PATCH | `/api/tipos-habitacion/{id}` | `tiposHabitacion.actualizar` | Campos a cambiar | 200; 400, 404 |
| PATCH | `/api/tipos-habitacion/{id}/tarifa` | `tiposHabitacion.tarifa` | `{ tarifaNoche }` | 200; auditoría. No altera reservaciones confirmadas |
| PATCH | `/api/tipos-habitacion/{id}/estado` | `tiposHabitacion.desactivar` | `{ activo }` | 200; sin borrado físico |
| GET | `/api/habitaciones` | `habitaciones.listar` | `?tipoId=&estado=&pagina=&porPagina=` | 200 paginado |
| GET | `/api/habitaciones/{id}` | `habitaciones.listar` | — | 200 `Habitacion` + historial de ocupación y operaciones; 404 |
| POST | `/api/habitaciones` | `habitaciones.crear` | `{ numero, tipoId }` | 201; 400, 409 |
| PATCH | `/api/habitaciones/{id}` | `habitaciones.actualizar` | Campos a cambiar | 200; 400, 404 |
| GET | `/api/habitaciones/disponibilidad` | `habitaciones.listar` | `{ fechaEntrada, fechaSalida, cantidadHuespedes, tipoId? }` en query | 200 `DisponibilidadItem[]`: excluye `En limpieza`/`En mantenimiento`, aplica capacidad y solapamiento de fechas |
| PATCH | `/api/habitaciones/{id}/estado` | `habitaciones.cambiarEstado` | `{ estado, motivo? }` | 200; 400 si la transición no es válida; auditoría |
| POST | `/api/habitaciones/{id}/habilitar` | `habitaciones.habilitar` | `{ observaciones? }` | 200; 409 si quedan tareas bloqueantes; auditoría. Quién puede ejecutarlo está `Pendiente` |

#### Reservaciones

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| GET | `/api/reservaciones` | `reservaciones.listar` | `?estado=&desde=&hasta=&huespedId=&habitacionId=&buscar=&pagina=&porPagina=` | 200 paginado |
| GET | `/api/reservaciones/{id}` | `reservaciones.consultar` | — | 200 `Reservacion` + `Desglose`; 404 |
| GET | `/api/reservaciones/{id}/historial` | `reservaciones.historial` | — | 200 arreglo; `Pendiente` para Recepcionista |
| POST | `/api/reservaciones/previsualizar` | `reservaciones.crear` | `{ huespedId? , huespedNuevo?, fechaEntrada, fechaSalida, cantidadHuespedes, habitacionId, servicios[] }` | 200 `{ desglose, disponible, motivos[] }`. **No persiste nada**; soporta el desglose previo a confirmar |
| POST | `/api/reservaciones` | `reservaciones.crear` | Igual que previsualizar | 201 `Reservacion` + `Desglose`; 400 fechas/capacidad, 409 `HABITACION_NO_DISPONIBLE`, 409 `ESTADO_HABITACION_INCOMPATIBLE`; auditoría. Alta manual; estado inicial `Pendiente de llegada`; precio acordado copiado |
| PATCH | `/api/reservaciones/{id}` | `reservaciones.modificar` | Campos permitidos | 200 + historial (anterior/nuevo, fecha, hora, responsable); 400, 409. Solo sobre `Pendiente de llegada` (propuesta); `Pendiente` para Recepcionista |
| POST | `/api/reservaciones/{id}/cancelar` | `reservaciones.cancelar` | `{ motivo }` obligatorio | 200; 400 si falta motivo, 409 si el estado no permite cancelar; conserva la reservación, auditoría; `Pendiente` para Recepcionista |
| GET | `/api/reservaciones/{id}/desglose` | `reservaciones.consultar` | — | 200 `Desglose` con noches, tarifa acordada, servicios, cargos, total, pagado y pendiente |

Los servicios solo se agregan durante el registro de la reservación, según la sección 12 del maestro. Agregarlos después de confirmar está **pendiente** de decisión.

#### Recepción y estancias

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| GET | `/api/recepcion/llegadas?fecha=` | `recepcion.llegadas` | Fecha `AAAA-MM-DD` (default hoy) | 200 arreglo |
| GET | `/api/recepcion/salidas?fecha=` | `recepcion.salidas` | Fecha `AAAA-MM-DD` (default hoy) | 200 arreglo |
| POST | `/api/recepcion/check-in` | `recepcion.checkin` | `{ reservacionId }` | 200 `Estancia`; 409 si la reservación no está `Pendiente de llegada` o la habitación no es asignable; reservación → `En estancia`, habitación → `Ocupada`, auditoría |
| POST | `/api/recepcion/check-out` | `recepcion.checkout` | `{ reservacionId }` | 200 `Estancia`; 409 si no está `En estancia`; reservación → `Finalizada`, habitación → `En limpieza`, crea tarea de limpieza `Pendiente`, auditoría, todo en una transacción |

#### Pagos y cargos

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| GET | `/api/pagos` | `pagos.listar` | `?reservacionId=&desde=&hasta=&pagina=&porPagina=` | 200 paginado |
| POST | `/api/pagos` | `pagos.registrar` | `{ reservacionId, importe, metodoPago, momento: "alLlegar" o "alSalir" }` | 201 `Pago`; 409 `PAGO_PARCIAL_NO_PERMITIDO` si `importe` ≠ pendiente, 409 si la reservación no está `En estancia`/`Finalizada`, 400 si `metodoPago` no es válido; auditoría |
| GET | `/api/cargos-extraordinarios` | `cargosExtraordinarios.listar` | `?reservacionId=` | 200 arreglo |
| POST | `/api/cargos-extraordinarios` | `cargosExtraordinarios.registrar` | `{ reservacionId, descripcion, importe }` | 201; 400; fecha y responsable los asigna el backend; `Pendiente` para Recepcionista |

**Bloqueo:** `metodoPago` no puede implementarse hasta que el responsable defina los métodos (maestro, sección 11). El valor `PAGO_PARCIAL_NO_PERMITIDO` es el único rechazo por importe; no hay anticipos ni pagos en línea.

#### Servicios, tareas, dashboard y consultas

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| GET/POST | `/api/servicios` | `servicios.listar` / `servicios.crear` | `{ nombre, descripcion, precio, modalidad }` | 200 / 201 |
| PATCH | `/api/servicios/{id}` | `servicios.actualizar` | Campos a cambiar | 200; no reescribe precios aplicados |
| PATCH | `/api/servicios/{id}/estado` | `servicios.desactivar` | `{ activo }` | 200; sin borrado |
| GET | `/api/tareas` | `tareas.listar` | `?habitacionId=&responsableId=&estado=&tipoOperacion=&fecha=` | 200 paginado; `Pendiente` para Recepcionista |
| GET | `/api/tareas/mias` | `tareas.listarPropias` | `?estado=` | 200 solo tareas asignadas al usuario y de su tipo de operación |
| POST | `/api/tareas` | `tareas.crear` | `{ habitacionId, tipoOperacion, responsableId?, fecha, observaciones? }` | 201; `Pendiente` para Recepcionista |
| PATCH | `/api/tareas/{id}/asignar` | `tareas.asignar` | `{ responsableId }` | 200; `Pendiente` para Recepcionista |
| PATCH | `/api/tareas/{id}/estado` | `tareas.actualizar` o `tareas.actualizarPropias` | `{ estado }` (etiqueta oficial) | 200; 400, 409; auditoría al crear y al completar. Los perfiles operativos solo pueden cambiar sus propias tareas |
| GET | `/api/habitaciones/{id}/tareas` | `tareas.listar` | — | 200 historial de operaciones de la habitación |
| GET | `/api/dashboard` | `dashboard.ver` | — | 200 `Dashboard` (cinco bloques, datos reales del día en `America/Mexico_City`); `Pendiente` para otros perfiles |
| GET | `/api/calendario` | `calendario.ver` | `?desde=&hasta=&vista=dia`, `semana` o `mes` | 200 `CalendarioItem[]`; `Pendiente` para Recepcionista |
| GET | `/api/notificaciones` | `notificaciones.ver` | — | 200 `Notificacion[]` derivadas de datos; sin estado leído/no leído; `Pendiente` para otros perfiles |

Tareas generadas por check-out: `tipoOperacion = "Limpieza"`, `estado = "Pendiente"`, habitación `En limpieza`. La habitación no puede volver a `Disponible` sin la operación `PATCH /api/habitaciones/{id}/habilitar` una vez completadas las tareas bloqueantes.

#### Reportes, auditoría, usuarios y configuración

| Método | Ruta | Permiso | Solicitud | Respuesta / errores |
|---|---|---|---|---|
| GET | `/api/reportes/{tipo}` | `reportes.ver` | `tipo` ∈ {`ocupacion`, `reservaciones`, `ingresos`, `habitaciones`, `servicios`, `actividades`}; `?periodo=dia`, `semana`, `mes` o `personalizado`, con `desde` y `hasta` | 200 datos estructurados para construir el PDF |
| POST | `/api/reportes/{tipo}/exportar-pdf` | `reportes.exportarPdf` | Igual filtro | 200 `application/pdf`. La biblioteca de generación está pendiente de aprobación |
| GET | `/api/auditoria` | `auditoria.ver` | `?usuarioId=&desde=&hasta=&accion=&pagina=&porPagina=` | 200 paginado; solo lectura |
| GET | `/api/usuarios` | `usuarios.listar` | `?activo=&rol=&pagina=&porPagina=` | 200 paginado, sin hashes/tokens |
| GET | `/api/usuarios/{id}` | `usuarios.listar` | — | 200; 404 |
| POST | `/api/usuarios` | `usuarios.crear` | Datos del empleado + `rol` + `permisosAjustados?` | 201 `{ usuario, contrasenaTemporal }`; la contraseña se muestra **una sola vez**; `debeCambiarContrasena=true`; auditoría |
| PATCH | `/api/usuarios/{id}` | `usuarios.actualizar` | Datos del empleado | 200; auditoría |
| PATCH | `/api/usuarios/{id}/estado` | `usuarios.activarDesactivar` | `{ activo }` | 200; auditoría; afecta sesiones vigentes |
| PATCH | `/api/usuarios/{id}/permisos` | `usuarios.permisos` | `{ ajustes: [{ clave, efecto: "CONCEDER" o "REVOCAR" }] }` | 200 `{ permisos }`; auditoría; surte efecto en la siguiente solicitud |
| POST | `/api/usuarios/{id}/restablecer-contrasena` | `usuarios.restablecerContrasena` | — | 200 `{ contrasenaTemporal }`; fuerza cambio en el próximo acceso; auditoría |
| GET | `/api/roles` | `roles.listar` | — | 200 los cuatro perfiles con etiquetas oficiales |
| GET | `/api/configuracion-hotel` | `configuracionHotel.ver` | — | 200 `ConfiguracionHotel` |
| PATCH | `/api/configuracion-hotel` | `configuracionHotel.actualizar` | Campos permitidos | 200; auditoría; cambios de tarifa se registran además como eventos de tarifa |

No hay endpoints para crear cuentas de huéspedes, reservaciones automáticas, pagos en línea, pasarelas, facturación ni borrado físico.

### 5. Decisiones pendientes que afectan los contratos

| # | Tema | Bloqueo |
|---|---|---|
| C1 | Transporte de la sesión (cookie opaca frente a JWT en cabecera) | Cliente HTTP, manejo de `credentials`, CORS/proxy de desarrollo |
| C2 | Métodos de pago | Campo `metodoPago` y endpoint `POST /api/pagos` |
| C3 | Fórmula de cálculo por modalidad de servicio | `Desglose` y confirmación de reservación |
| C4 | Celdas `Pendiente` de la matriz de permisos | Visibilidad de acciones y operaciones para Recepcionista, Limpieza y Mantenimiento |
| C5 | Reglas de fecha para check-in/check-out y modificación/cancelación por estado | Validaciones de `PATCH /api/reservaciones/{id}`, `cancelar`, `check-in`, `check-out` |
| C6 | Identificador de login y política de contraseñas | DTO de `login`, `primer-acceso` y `cambiar-contrasena` |
| C7 | Biblioteca de PDF y responsable de generarlo | `POST /api/reportes/{tipo}/exportar-pdf` |
| C8 | Almacenamiento del logotipo | Campo `logotipoUrl` de configuración |
| C9 | ¿Se permiten servicios sobre reservaciones ya confirmadas/en estancia? | Reglas de `POST /api/reservaciones` y `PATCH /api/reservaciones/{id}` |
| C10 | Prefijo `/api`, proxy de Vite y orígenes permitidos | URL base y CORS del entorno de desarrollo |

### 6. Puntos que Frontend debe confirmar

1. ¿Los importes como cadena `"1234.50"` son aceptables para el renderizado y las validaciones de pantalla? (El documento maestro y la arquitectura frontend exigen evitar punto flotante.)
2. ¿Las fechas de calendario se enviarán siempre como `AAAA-MM-DD` sin conversión de zona, interpretándose en `America/Mexico_City`?
3. ¿Se adoptará el proxy de Vite para `/api` en desarrollo (misma origen, cookies sin CORS) o se configurará CORS explícito?
4. ¿La tabla de errores por `codigo` y el arreglo `detalles[{campo, mensaje}]` cubren los estados de carga, vacío y error de las pantallas?
5. ¿El flujo de reservación usará `POST /api/reservaciones/previsualizar` para el desglose y `POST /api/reservaciones` solo al confirmar, manteniendo el borrador en memoria del navegador?
6. ¿El dashboard consumirá un único `GET /api/dashboard` con los cinco bloques, o necesita endpoints separados por bloque?

## Revisión del otro equipo

| Fecha | Revisor | Observaciones |
|---|---|---|
| 2026-12-10 | Frontend | Conformidad con todos los puntos (1 a 6): importes como cadena decimal `"1234.50"`, fechas `AAAA-MM-DD` en `America/Mexico_City`, proxy `/api` en Vite hacia el backend + `credentials: 'include'`, cookie `httpOnly` + cabecera `X-CSRF-Token`, sobre uniforme de error `{ codigo, mensaje, detalles, correlationId }`, `POST /api/reservaciones/previsualizar` para el desglose temporal y `GET /api/dashboard` con los cinco bloques oficiales. |

## Aprobaciones

| Orquestador | Fecha | Resultado |
|---|---|---|
| Frontend | 2026-12-10 | Aprobada conjuntamente |
| Backend | 2026-12-10 | Aprobada conjuntamente |
