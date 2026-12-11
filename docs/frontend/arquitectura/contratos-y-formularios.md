# Contratos de API y contratos de formularios — Hotel Aurea

- **Proyecto:** sistema web administrativo de Hotel Aurea.
- **Autor:** Agente Arquitecto Frontend (`frontend/02-arquitecto`).
- **Fecha:** 10 de diciembre de 2026.
- **Estado:** contratos DTO **publicados**; contratos de formularios **definidos**; datos simulados **no publicados**.
- **Fuente de verdad funcional:** `arquitectura-hotel-aurea.md`.
- **Contratos aprobados conjuntamente:**
  - `docs/coordinacion/propuestas/backend-contratos-api.md`
  - `docs/coordinacion/propuestas/backend-modelo-datos.md`
  - `docs/coordinacion/propuestas/backend-permisos.md`
- **Documento relacionado:** `docs/frontend/arquitectura/arquitectura-frontend.md` (estructura, convenciones y propiedad de archivos).

Este documento **no redefine** reglas de negocio ni endpoints. Publica la forma en que el frontend los consume, los tipos que ya existen y los campos de cada formulario. Cuando un dato no está definido se escribe **Pendiente de definición**; no se sustituye por una suposición.

---

## 1. Estado de los contratos

| Elemento | Estado | Ubicación |
|---|---|---|
| Contratos DTO de API (18 archivos) | **Aprobados y publicados** | `frontend/src/types/dto/**` |
| Namespace `dto` de solo tipos | **Publicado y verificado** | `frontend/src/types/index.ts` |
| Utilidad de importes MXN | **Publicada** | `frontend/src/utils/formatearMoneda.ts` |
| Utilidades de fecha y hora | **Publicadas** | `frontend/src/utils/fechas.ts` |
| Proxy de desarrollo `/api` | **Implementado** | `frontend/vite.config.ts` |
| Contratos de formularios | **Definidos en este documento** | Secciones 6 |
| Cliente HTTP y servicios de módulo | **Propuesta** (no implementados) | Sección 4.4 |
| Datos simulados | **No publicados** (reglas en sección 7) | — |
| Pantallas y formularios renderizados | **No implementados** en esta entrega | Agentes consumidores |

Los DTO están alineados con las propuestas aprobadas. Las tablas de formularios describen **contratos de campos**, no pantallas construidas.

---

## 2. Decisiones aprobadas que rigen los contratos

No se reabren en esta entrega.

| Tema | Decisión vigente |
|---|---|
| Importes | Cadena decimal con dos posiciones (`"1580.00"`). El backend calcula todo importe; el frontend no recalcula totales confirmados. |
| Fechas de calendario | `AAAA-MM-DD` en `America/Mexico_City`, sin conversión a UTC. |
| Instantes | ISO 8601 con desfase, presentados en `America/Mexico_City`. |
| Moneda / idioma / zona | `MXN` / español / `America/Mexico_City`. |
| Identificadores | Entero numérico (`id`); no se transforma. |
| Folio de reservación | `R-AAAA-####` es **solo presentación**; no viaja en la API ni se persiste. |
| Sesión | Cookie `httpOnly` (`ha_session`, `SameSite=Lax`) + `credentials: 'include'`. |
| CSRF | Cookie `ha_csrf` / `csrfToken` en login-sesión y cabecera `X-CSRF-Token` en `POST`, `PATCH`, `PUT`, `DELETE`. |
| Inactividad | 30 minutos; `401 SESION_EXPIRADA` limpia el estado y vuelve al acceso. |
| Contraseña | Mínimo 8 caracteres, al menos una letra y un número. Longitud máxima pendiente. |
| Métodos de pago | `Efectivo`, `Tarjeta de débito`, `Tarjeta de crédito`, `Transferencia` (registro manual). Catálogo cerrado. |
| Pagos | Solo pagos completos en recepción; sin anticipos, parciales ni pagos en línea. |
| Borrado | No se exponen `DELETE`; catálogos se desactivan y el historial se conserva. |
| Estados | Solo los once estados oficiales de la sección 5.1 del documento maestro. |

### 2.1 Relación entre tipos de dominio y DTO

- `frontend/src/types/*.ts` contiene los **tipos de dominio** publicados en la primera etapa (estados oficiales y entidades conceptuales). Siguen siendo la referencia para literales de estado y para la UI existente.
- `frontend/src/types/dto/**` contiene los **contratos reales de la API** (campos, solicitudes, respuestas, filtros y paginación). Todo código nuevo que hable con la API debe usar estos DTO.
- El namespace `dto` se importa **solo como tipo**:
  ```ts
  import type { dto } from '@/types'

  const pago: dto.PagoApi
  ```
- Los catálogos en tiempo de ejecución se importan del barrel DTO:
  ```ts
  import { CLAVES_PERMISO, METODOS_PAGO_OFICIALES } from '@/types/dto'
  ```

### 2.2 Divergencias conocidas entre dominio y DTO

Estas diferencias son deliberadas y están documentadas. **Prevalece el DTO para la API.**

| Concepto | Tipo de dominio (etapa 1) | DTO de API (vigente) | Regla para agentes |
|---|---|---|---|
| Identificador | `Identificador = string` (provisional) | `IdentificadorApi = number` | Usar `number` en todo consumo de API. |
| Importe | `ImporteMXN = number` (provisional) | `ImporteApi = string` | No convertir a `number` para sumar ni comparar. |
| Huésped: correo | `correoElectronico` | `correo` | Mapear al leer; enviar `correo`. |
| Tipo de habitación: tarifa | `tarifaPorNoche` | `tarifaNoche` | Usar `tarifaNoche` en API. |
| Servicio: modalidad | `modalidadCobro` | `modalidad` | Usar `modalidad` en API. |
| Habitación: estado | `estadoOperativo` | `estado` (alias `estadoOperativo?`) | Normalizar a `estado`; aceptar el alias al leer. |
| Configuración: correo/horarios | `correoElectronico`, `horarioCheckIn/Out` | `correo`, `horaCheckIn/Out` | Usar los nombres del DTO. |
| Usuario resumido | — | `UsuarioResumenApi.nombre` | En listados de usuarios el campo es `nombreCompleto`; mapear explícitamente. |
| Notificaciones | `TipoNotificacion` (dominio) | `TipoNotificacionApi` | Los avisos de API usan los literales del DTO (`Llegada del día`, etc.). |
| Reservación: servicios | `servicios[]` dentro de `Reservacion` | `desglose.servicios[]` | No esperar `servicios` en `ReservacionApi`; usar el desglose. |

No se modificaron los tipos de dominio en esta entrega para no romper a los agentes que ya los consumen. Su retiro o alineación requiere coordinación del Orquestador.

---

## 3. Contratos DTO publicados

### 3.1 Archivos

| Archivo | Contenido principal | Estado | Consumidores |
|---|---|---|---|
| `dto/comunes.ts` | `IdentificadorApi`, `ImporteApi`, `FechaApi`, `InstanteApi`, `SobreErrorApi`, `DetalleErrorApi`, `PaginaApi<T>`, paginación y orden | Aprobado | Todos |
| `dto/auth.ts` | `UsuarioResumenApi`, `SolicitudLogin`, `RespuestaSesion`, `RespuestaLogin`, `SolicitudCambioContrasena` | Aprobado | Autenticación, Navegación, Integrador API |
| `dto/permisos.ts` | `CLAVES_PERMISO` (59 claves), `ClavePermiso` | Aprobado | Autenticación, Navegación, todos los módulos |
| `dto/huespedes.ts` | `HuespedApi`, `HuespedDetalleApi`, altas/cambios y `FiltrosHuespedes` | Aprobado | CRUD, Reservaciones, Recepción |
| `dto/habitaciones.ts` | Tipos y habitaciones físicas, disponibilidad, estados, historial y filtros | Aprobado | CRUD, Reservaciones, Calendario, Dashboard |
| `dto/reservaciones.ts` | `ReservacionApi`, `ReservacionDetalleApi`, `DesgloseApi`, previsualización, alta, cambio, cancelación e historial | Aprobado | CRUD, Recepción, Pagos, Reportes |
| `dto/recepcion.ts` | `EstanciaApi`, `ItemLlegadaSalidaApi`, check-in/check-out | Aprobado | Flujo de usuarios, Recepción, Dashboard |
| `dto/pagos.ts` | `PagoApi`, `CargoExtraordinarioApi`, `METODOS_PAGO_OFICIALES`, `MomentoPago`, filtros | Aprobado | CRUD, Recepción, Reportes |
| `dto/servicios.ts` | `ServicioApi`, altas y cambios | Aprobado | CRUD, Reservaciones, Reportes |
| `dto/tareas.ts` | `TareaApi`, alta, asignación, cambio de estado y filtros | Aprobado | CRUD/Limpieza, Flujo de usuarios, Dashboard |
| `dto/dashboard.ts` | `DashboardApi` (cinco bloques) y contadores | Aprobado | Dashboard |
| `dto/calendario.ts` | `CalendarioItemApi`, vistas y consulta | Aprobado | Dashboard/Calendario |
| `dto/notificaciones.ts` | `NotificacionApi`, `TipoNotificacionApi` | Aprobado | Notificaciones |
| `dto/reportes.ts` | Seis reportes, filtros, metadatos y unión discriminada | Aprobado | Reportes |
| `dto/auditoria.ts` | `AuditoriaApi`, filtros | Aprobado | Auditoría |
| `dto/usuarios.ts` | `UsuarioApi`, `RolApi`, altas, permisos, restablecimiento y filtros | Aprobado | Personal y usuarios |
| `dto/configuracion.ts` | `ConfiguracionHotelApi`, actualización parcial | Aprobado | Configuración |
| `dto/index.ts` | Barrel de tipos + catálogos de permisos y métodos de pago | Aprobado | Todos |

### 3.2 Contratos comunes

| Contrato | Estructura | Regla |
|---|---|---|
| `PaginaApi<T>` | `{ datos: T[], pagina, porPagina, total }` | `porPagina` máximo 100. |
| `ParametrosPaginacion` | `{ pagina?, porPagina? }` | Base 1; el backend aplica valores por defecto. |
| `ParametrosOrden` | `{ ordenarPor?, direccion? }` | Solo campos permitidos por el endpoint; `asc`/`desc`. |
| `SobreErrorApi` | `{ codigo, mensaje, detalles?, correlationId? }` | Todas las respuestas no exitosas. `detalles` solo en 400. |
| `DetalleErrorApi` | `{ campo, mensaje }` | `campo` se asocia al formulario cuando coincide con un nombre del DTO. |
| `SolicitudCambioActivo` | `{ activo: boolean }` | Activación/desactivación sin borrado. |
| `AjustePermiso` | `{ clave, efecto: 'CONCEDER' \| 'REVOCAR' }` | Personalización por usuario. |
| `RespuestaPermisos` | `{ permisos: string[] }` | Permisos efectivos tras un ajuste. |

### 3.3 Catálogos cerrados

- **Estados de habitación:** `Disponible`, `Ocupada`, `En limpieza`, `En mantenimiento`.
- **Estados de reservación:** `Pendiente de llegada`, `En estancia`, `Finalizada`, `Cancelada`.
- **Estados de tarea:** `Pendiente`, `En proceso`, `Completada`.
- **Modalidades de servicio:** `Por persona`, `Por noche`, `Por habitación`, `Por solicitud`.
- **Tipos de operación:** `Limpieza`, `Mantenimiento`.
- **Perfiles:** `Administrador`, `Recepcionista`, `Limpieza`, `Mantenimiento`.
- **Métodos de pago:** `Efectivo`, `Tarjeta de débito`, `Tarjeta de crédito`, `Transferencia`.
- **Claves de permiso:** `CLAVES_PERMISO` en `dto/permisos.ts`.

No se añaden valores en componentes, formularios, filtros ni datos de prueba.

---

## 4. Puntos de integración con la API

### 4.1 Base, proxy y sesión

- Base de todos los endpoints: `/api`.
- En desarrollo, Vite reenvía `/api` a `http://localhost:3000` (`changeOrigin: true`), de modo que el navegador trabaja en el mismo origen y la cookie de sesión no requiere CORS.
- Toda solicitud usa `credentials: 'include'`.
- El token CSRF se obtiene de `RespuestaSesion.csrfToken` (login o `GET /api/auth/session`) y se envía en `X-CSRF-Token` en cada mutación.
- La sesión se consulta al cargar la aplicación con `GET /api/auth/session`.

### 4.2 Respuestas y errores

| Situación | HTTP | Código / uso en frontend |
|---|---|---|
| Validación | 400 | `detalles[{ campo, mensaje }]` se muestra junto al campo; el resto en un aviso general. |
| Credenciales | 401 | `CREDENCIALES_INVALIDAS` (mismo mensaje para usuario inexistente). |
| Sesión | 401 | `SESION_NO_VALIDA`, `SESION_EXPIRADA`: limpiar estado y volver al acceso. |
| Cambio obligatorio | 401 | `CAMBIO_CONTRASENA_REQUERIDO`: redirigir a primer acceso. |
| Permiso | 403 | `SIN_PERMISO`: ocultar o deshabilitar la acción; no reintentar. |
| No encontrado | 404 | Estado de error del recurso. |
| Conflicto | 409 | Mensaje de negocio: `HABITACION_NO_DISPONIBLE`, `ESTADO_HABITACION_INCOMPATIBLE`, `PAGO_PARCIAL_NO_PERMITIDO`, transiciones de estado y duplicados. |
| Inesperado | 500 | Estado de error con `correlationId` visible para soporte. |

El frontend decide el mensaje a partir de `codigo`; no muestra el texto interno del backend como mensaje principal ni inventa códigos nuevos.

### 4.3 Inventario de endpoints por módulo

Las rutas y permisos provienen de las propuestas aprobadas. La columna «DTO» es el contrato que consume el frontend. Cuando el contrato solo fija `200` sin detallar el cuerpo, la forma indicada es la esperada; el servicio debe tolerar una respuesta sin cuerpo y recargar el recurso si es necesario.

| Módulo | Método y ruta | Permiso | DTO de solicitud / respuesta |
|---|---|---|---|
| Auth | `POST /api/auth/login` | Público | `SolicitudLogin` → `RespuestaLogin` |
| Auth | `GET /api/auth/session` | `auth.sesion` | — → `RespuestaSesion` |
| Auth | `POST /api/auth/logout` | `auth.sesion` | — → `204` |
| Auth | `POST /api/auth/primer-acceso` | `auth.cambiarContrasena` | `SolicitudCambioContrasena` → `204` |
| Auth | `POST /api/auth/cambiar-contrasena` | `auth.cambiarContrasena` | `SolicitudCambioContrasena` → `204` |
| Huéspedes | `GET /api/huespedes` | `huespedes.listar` | `FiltrosHuespedes` → `PaginaApi<HuespedApi>` |
| Huéspedes | `GET /api/huespedes/{id}` | `huespedes.listar` | — → `HuespedDetalleApi` |
| Huéspedes | `POST /api/huespedes` | `huespedes.crear` | `SolicitudCrearHuesped` → `HuespedApi` |
| Huéspedes | `PATCH /api/huespedes/{id}` | `huespedes.actualizar` | `SolicitudActualizarHuesped` → `HuespedApi` |
| Tipos de habitación | `GET /api/tipos-habitacion` | `tiposHabitacion.listar` | `?activo=` → `TipoHabitacionApi[]` |
| Tipos de habitación | `GET /api/tipos-habitacion/{id}` | `tiposHabitacion.listar` | — → `TipoHabitacionApi` |
| Tipos de habitación | `POST /api/tipos-habitacion` | `tiposHabitacion.crear` | `SolicitudCrearTipoHabitacion` → `TipoHabitacionApi` |
| Tipos de habitación | `PATCH /api/tipos-habitacion/{id}` | `tiposHabitacion.actualizar` | `SolicitudActualizarTipoHabitacion` → `TipoHabitacionApi` |
| Tipos de habitación | `PATCH /api/tipos-habitacion/{id}/tarifa` | `tiposHabitacion.tarifa` | `SolicitudCambiarTarifa` → `TipoHabitacionApi` |
| Tipos de habitación | `PATCH /api/tipos-habitacion/{id}/estado` | `tiposHabitacion.desactivar` | `SolicitudCambioActivo` → `TipoHabitacionApi` |
| Habitaciones | `GET /api/habitaciones` | `habitaciones.listar` | `FiltrosHabitaciones` → `PaginaApi<HabitacionApi>` |
| Habitaciones | `GET /api/habitaciones/{id}` | `habitaciones.listar` | — → `HabitacionDetalleApi` |
| Habitaciones | `POST /api/habitaciones` | `habitaciones.crear` | `SolicitudCrearHabitacion` → `HabitacionApi` |
| Habitaciones | `PATCH /api/habitaciones/{id}` | `habitaciones.actualizar` | `SolicitudActualizarHabitacion` → `HabitacionApi` |
| Habitaciones | `GET /api/habitaciones/disponibilidad` | `habitaciones.listar` | `ConsultaDisponibilidad` → `DisponibilidadItemApi[]` |
| Habitaciones | `PATCH /api/habitaciones/{id}/estado` | `habitaciones.cambiarEstado` | `SolicitudCambiarEstadoHabitacion` → `HabitacionApi` |
| Habitaciones | `POST /api/habitaciones/{id}/habilitar` | `habitaciones.habilitar` | `SolicitudHabilitarHabitacion` → `HabitacionApi` |
| Reservaciones | `GET /api/reservaciones` | `reservaciones.listar` | `FiltrosReservaciones` → `PaginaApi<ReservacionApi>` |
| Reservaciones | `GET /api/reservaciones/{id}` | `reservaciones.consultar` | — → `ReservacionDetalleApi` |
| Reservaciones | `GET /api/reservaciones/{id}/historial` | `reservaciones.historial` | — → `HistorialReservacionApi[]` |
| Reservaciones | `POST /api/reservaciones/previsualizar` | `reservaciones.crear` | `SolicitudPrevisualizarReservacion` → `RespuestaPrevisualizarReservacion` |
| Reservaciones | `POST /api/reservaciones` | `reservaciones.crear` | `SolicitudCrearReservacion` → `ReservacionDetalleApi` |
| Reservaciones | `PATCH /api/reservaciones/{id}` | `reservaciones.modificar` | `SolicitudModificarReservacion` → `ReservacionDetalleApi` |
| Reservaciones | `POST /api/reservaciones/{id}/cancelar` | `reservaciones.cancelar` | `SolicitudCancelarReservacion` → `ReservacionDetalleApi` |
| Reservaciones | `GET /api/reservaciones/{id}/desglose` | `reservaciones.consultar` | — → `DesgloseApi` |
| Recepción | `GET /api/recepcion/llegadas` | `recepcion.llegadas` | `?fecha=` → `ItemLlegadaSalidaApi[]` |
| Recepción | `GET /api/recepcion/salidas` | `recepcion.salidas` | `?fecha=` → `ItemLlegadaSalidaApi[]` |
| Recepción | `POST /api/recepcion/check-in` | `recepcion.checkin` | `SolicitudCheckIn` → `EstanciaApi` |
| Recepción | `POST /api/recepcion/check-out` | `recepcion.checkout` | `SolicitudCheckOut` → `EstanciaApi` |
| Pagos | `GET /api/pagos` | `pagos.listar` | `FiltrosPagos` → `PaginaApi<PagoApi>` |
| Pagos | `POST /api/pagos` | `pagos.registrar` | `SolicitudRegistrarPago` → `PagoApi` |
| Cargos | `GET /api/cargos-extraordinarios` | `cargosExtraordinarios.listar` | `?reservacionId=` → `CargoExtraordinarioApi[]` |
| Cargos | `POST /api/cargos-extraordinarios` | `cargosExtraordinarios.registrar` | `SolicitudRegistrarCargo` → `CargoExtraordinarioApi` |
| Servicios | `GET /api/servicios` | `servicios.listar` | — → `ServicioApi[]` |
| Servicios | `POST /api/servicios` | `servicios.crear` | `SolicitudCrearServicio` → `ServicioApi` |
| Servicios | `PATCH /api/servicios/{id}` | `servicios.actualizar` | `SolicitudActualizarServicio` → `ServicioApi` |
| Servicios | `PATCH /api/servicios/{id}/estado` | `servicios.desactivar` | `SolicitudCambioActivo` → `ServicioApi` |
| Tareas | `GET /api/tareas` | `tareas.listar` | `FiltrosTareas` → `PaginaApi<TareaApi>` |
| Tareas | `GET /api/tareas/mias` | `tareas.listarPropias` | `?estado=` → `TareaApi[]` |
| Tareas | `POST /api/tareas` | `tareas.crear` | `SolicitudCrearTarea` → `TareaApi` |
| Tareas | `PATCH /api/tareas/{id}/asignar` | `tareas.asignar` | `SolicitudAsignarTarea` → `TareaApi` |
| Tareas | `PATCH /api/tareas/{id}/estado` | `tareas.actualizar` / `tareas.actualizarPropias` | `SolicitudCambiarEstadoTarea` → `TareaApi` |
| Tareas | `GET /api/habitaciones/{id}/tareas` | `tareas.listar` | — → `OperacionHistorialHabitacionApi[]` |
| Dashboard | `GET /api/dashboard` | `dashboard.ver` | — → `DashboardApi` |
| Calendario | `GET /api/calendario` | `calendario.ver` | `ConsultaCalendario` → `CalendarioItemApi[]` |
| Notificaciones | `GET /api/notificaciones` | `notificaciones.ver` | — → `NotificacionApi[]` |
| Reportes | `GET /api/reportes/{tipo}` | Clave granular por tipo (ver 4.5) | `ConsultaReporte` → `RespuestaReporteApi` |
| Reportes | `POST /api/reportes/{tipo}/exportar-pdf` | `reportes.exportarPdf` | `ConsultaReporte` → `application/pdf` |
| Auditoría | `GET /api/auditoria` | `auditoria.ver` | `FiltrosAuditoria` → `PaginaApi<AuditoriaApi>` |
| Usuarios | `GET /api/usuarios` | `usuarios.listar` | `FiltrosUsuarios` → `PaginaApi<UsuarioApi>` |
| Usuarios | `GET /api/usuarios/{id}` | `usuarios.listar` | — → `UsuarioApi` |
| Usuarios | `POST /api/usuarios` | `usuarios.crear` | `SolicitudCrearUsuario` → `RespuestaCrearUsuario` |
| Usuarios | `PATCH /api/usuarios/{id}` | `usuarios.actualizar` | `SolicitudActualizarUsuario` → `UsuarioApi` |
| Usuarios | `PATCH /api/usuarios/{id}/estado` | `usuarios.activarDesactivar` | `SolicitudCambioActivo` → `UsuarioApi` |
| Usuarios | `PATCH /api/usuarios/{id}/permisos` | `usuarios.permisos` | `SolicitudAjustarPermisos` → `RespuestaPermisos` |
| Usuarios | `POST /api/usuarios/{id}/restablecer-contrasena` | `usuarios.restablecerContrasena` | — → `RespuestaRestablecerContrasena` |
| Roles | `GET /api/roles` | `roles.listar` | — → `RolApi[]` |
| Configuración | `GET /api/configuracion-hotel` | `configuracionHotel.ver` | — → `ConfiguracionHotelApi` |
| Configuración | `PATCH /api/configuracion-hotel` | `configuracionHotel.actualizar` | `SolicitudActualizarConfiguracionHotel` → `ConfiguracionHotelApi` (cuerpo esperado; confirmar con backend) |

### 4.4 Contrato propuesto de servicios (no implementado)

La capa `src/services/` está vacía. Se propone el siguiente contrato para el Integrador API; **no es código publicado**.

| Contrato | Propósito | Estructura propuesta | Responsable |
|---|---|---|---|
| `clienteHttp` | Única salida HTTP | `solicitar<T>(ruta, opciones): Promise<T>`; añade `/api`, `credentials: 'include'`, `Content-Type`, `X-CSRF-Token`, parsea JSON y lanza `ErrorApi`. | Integrador API |
| `ErrorApi` | Error uniforme | `class ErrorApi extends Error { codigo, mensaje, detalles, correlationId, estadoHttp }`. | Integrador API |
| `servicios de módulo` | Acceso por módulo | `reservaciones.service.ts`, `pagos.service.ts`, … con funciones tipadas con DTO. | Integrador API; CRUD puede añadir los de su módulo con el mismo patrón. |
| `descarga de PDF` | Exportación | `exportarReportePdf(tipo, consulta): Promise<Blob>`; no intenta parsear JSON. | Integrador API |
| `sesión` | Estado de sesión | Obtención de `RespuestaSesion`, permisos y `csrfToken`; limpieza ante 401. | Autenticación + Integrador API |

Reglas:

- Ningún componente, página o hook construye URLs ni llama a `fetch` directamente.
- Ningún componente importa datos simulados; los servicios son la única fuente.
- Los servicios no implementan reglas de negocio: envían lo aprobado y muestran lo que el backend devuelve.
- Los errores se propagan como `ErrorApi`; la traducción a mensajes de pantalla ocurre en la capa de presentación.

### 4.5 Permisos de reportes

La propuesta de permisos aprobada sustituye `reportes.ver` por claves granulares:

| Reporte | Clave |
|---|---|
| Ocupación | `reportes.ocupacion.ver` |
| Reservaciones | `reportes.reservaciones.ver` |
| Ingresos | `reportes.ingresos.ver` |
| Habitaciones | `reportes.habitaciones.ver` |
| Servicios | `reportes.servicios.ver` |
| Actividades | `reportes.actividades.ver` |
| Exportación PDF | `reportes.exportarPdf` |

La navegación debe mostrar solo los reportes permitidos; el backend sigue siendo la autoridad final.

### 4.6 Estados de pantalla

| Estado | Convención | Componentes existentes |
|---|---|---|
| Carga inicial | Esqueleto o cargador; no bloquear toda la página si solo carga un bloque. | `Esqueleto`, `Cargador` |
| Actualización | Indicador dentro del control o de la tabla; conservar datos previos. | `Cargador`, `BarraProgreso` |
| Vacío | Mensaje claro y acción permitida (crear, limpiar filtros). | `EstadoVacio` |
| Error | Mensaje comprensible + reintento; `correlationId` solo como dato secundario. | `EstadoError` |
| Sin permiso | No mostrar la acción; si se llega por URL, estado 403 sin datos. | `EstadoError` |
| Envío de formulario | Botón en estado pendiente y deshabilitado; no duplicar solicitudes. | `Boton`, `Cargador` |

No se modifican los componentes de `src/components/ui/**`; este documento solo fija su uso.

---

## 5. Utilidades publicadas

### 5.1 Importes — `src/utils/formatearMoneda.ts`

| Función | Firma | Comportamiento |
|---|---|---|
| `formatearMoneda` | `(valor: string \| number) => string` | Formatea en MXN `es-MX` con dos decimales: `$1,234.50`. Agrupa la parte entera con `Intl` y conserva los centavos como texto; no usa punto flotante. |
| `normalizarImporteDecimal` | `(valor: string \| number) => string \| null` | Devuelve la cadena `"1234.50"` que espera la API, con redondeo comercial; `null` si el valor no es decimal. |

Reglas:

- Acepta `"1234"`, `"1234.5"` y `"1234.567"` (redondea a `"1234.57"`).
- `"-1234.567"` → `-$1,234.57`; `"-0.004"` → `$0.00`.
- Un texto no reconocible se devuelve tal cual en `formatearMoneda` y `null` en `normalizarImporteDecimal`. La pantalla decide el mensaje.
- No acepta separadores de miles ni coma decimal: el contrato usa punto decimal y el campo debe normalizar antes de enviar.
- Los formularios usan `normalizarImporteDecimal` al enviar y `formatearMoneda` al mostrar; nunca `parseFloat` ni aritmética directa.

### 5.2 Fechas — `src/utils/fechas.ts`

| Función | Firma | Comportamiento |
|---|---|---|
| `ZONA_HORARIA_HOTEL` | constante | `'America/Mexico_City'`. |
| `esFechaCalendarioValida` | `(fecha: string) => boolean` | Valida `AAAA-MM-DD` y fechas reales. |
| `formatearFechaCalendario` | `(fecha: string) => string` | `10/12/2026`, sin desfase de zona. |
| `formatearFechaCalendarioLarga` | `(fecha: string) => string` | `jueves, 10 de diciembre de 2026`. |
| `formatearFechaHoraMexico` | `(instante: string \| Date) => string` | `10 dic 2026, 17:35` en zona del hotel. |
| `formatearHoraMexico` | `(instante: string \| Date) => string` | `17:35` en zona del hotel. |
| `fechaActualMexico` | `(ahora?: Date) => string` | Fecha de hoy `AAAA-MM-DD` en México. |
| `calcularNoches` | `(entrada: string, salida: string) => number` | Noches visuales; `0` si una fecha es inválida. |
| `esRangoDeFechasValido` | `(entrada: string, salida: string) => boolean` | `salida > entrada`. |
| `sumarDiasCalendario` | `(fecha: string, dias: number) => string` | Suma días sin cambiar de zona; `''` si la fecha es inválida. |

Reglas:

- Las fechas de calendario se construyen y formatean con componentes UTC y `timeZone: 'UTC'`; el día mostrado es siempre el recibido, incluso si el navegador está en otra zona.
- Los instantes se presentan en `America/Mexico_City` y en formato de 24 horas.
- `calcularNoches` es solo visual; el backend sigue calculando el desglose y las noches oficiales.
- Un texto inválido se devuelve sin alterar en los formateadores, para no ocultar datos.

---

## 6. Contratos de formularios

### 6.1 Reglas transversales

1. Solo se usan campos aprobados en los DTO. No se añaden campos «por conveniencia».
2. Todo campo obligatorio se marca visualmente y usa `required`; los opcionales no bloquean el envío.
3. Los errores 400 se asocian por `detalles[].campo` al control correspondiente; el resto se muestra en un aviso general.
4. Los conflictos 409 se muestran como mensaje de negocio; no se reintenta automáticamente.
5. Los totales confirmados no se recalculan en el frontend. El desglose y el pendiente provienen del backend.
6. Las mutaciones se bloquean mientras hay una solicitud en curso y no se envían dos veces.
7. Los formularios de edición cargan el DTO y envían solo los campos modificados (`PATCH`).
8. No existen formularios de borrado; las bajas son desactivaciones o cancelaciones con motivo.
9. No se ofrecen operaciones marcadas `Pendiente` en la matriz de permisos.
10. Los placeholders y ayudas de este documento son **propuestas visuales**; no son reglas de validación ni mensajes de error definitivos.

Formato de las tablas:

- **Obligatorio:** Sí / No / Condicional.
- **Mínimo y Máximo:** solo límites aprobados o deducidos de una regla escrita; en otro caso, **Pendiente de definición**.
- **Control:** propuesta de control compatible con `src/components/ui` (`CampoTexto`, `Selector`, `AreaTexto`, `CasillaVerificacion`, etc.).

### 6.2 Inicio de sesión

- **Endpoint:** `POST /api/auth/login` (público).
- **Solicitud / respuesta:** `SolicitudLogin` → `RespuestaLogin` (`csrfToken`, `permisos`, `debeCambiarContrasena`, `expiraEn`).
- **Consumidor:** Autenticación.
- **Estado:** contrato aprobado; pantalla no implementada.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `usuario` | Usuario | Texto | Sí | Pendiente de definición | Pendiente de definición | Acepta `nombreUsuario` o `correoElectronico` | Nombre de usuario o correo | Usa tu usuario o correo registrado. |
| `contrasena` | Contraseña | Contraseña | Sí | — | Pendiente de definición | Sin validación de política en login; solo requerido | — | — |

Notas: error `CREDENCIALES_INVALIDAS` con mensaje único; si la respuesta trae `debeCambiarContrasena: true`, redirigir al primer acceso. No se muestra si el usuario existe.

### 6.3 Primer acceso y cambio de contraseña

- **Endpoints:** `POST /api/auth/primer-acceso`, `POST /api/auth/cambiar-contrasena`.
- **Solicitud / respuesta:** `SolicitudCambioContrasena` → `204`.
- **Consumidor:** Autenticación.
- **Estado:** aprobado; pantalla no implementada.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `contrasenaActual` | Contraseña actual | Contraseña | Sí | — | Pendiente de definición | Debe ser la contraseña vigente | — | — |
| `nuevaContrasena` | Nueva contraseña | Contraseña | Sí | 8 caracteres | Pendiente de definición | Al menos una letra y un número; longitud máxima y reutilización pendientes | — | Mínimo 8 caracteres, con letra y número. |
| `confirmarNuevaContrasena` | Confirmar nueva contraseña | Contraseña | Sí | 8 caracteres | Pendiente de definición | **Solo interfaz:** debe coincidir con `nuevaContrasena` | — | Repite la nueva contraseña. |

Notas: la reutilización de contraseñas y la longitud máxima están pendientes. Al completar, `debeCambiarContrasena` pasa a `false`.

### 6.4 Huésped (alta y edición)

- **Endpoints:** `POST /api/huespedes`, `PATCH /api/huespedes/{id}`.
- **Permisos:** `huespedes.crear`, `huespedes.actualizar`.
- **Solicitud / respuesta:** `SolicitudCrearHuesped` / `SolicitudActualizarHuesped` → `HuespedApi`.
- **Consumidor:** CRUD; el flujo de reservación reutiliza los campos para `huespedNuevo`.
- **Estado:** aprobado; longitudes y formatos pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `nombreCompleto` | Nombre completo | Texto | Sí | Pendiente de definición | Pendiente de definición | Texto libre; conservar el nombre tal como se registra | Nombre y apellidos | — |
| `telefono` | Teléfono | Teléfono | Sí | Pendiente de definición | Pendiente de definición | Formato y longitud pendientes | — | — |
| `correo` | Correo electrónico | Correo | No | — | Pendiente de definición | Formato de correo; sin regla de unicidad aprobada | — | — |
| `tipoDocumento` | Tipo de documento | Selector | No | — | — | Catálogo provisional: `INE`, `Pasaporte`, `Identificación extranjera`, `Otro documento oficial` | Selecciona un tipo | — |
| `numeroDocumento` | Número de documento | Texto | No | Pendiente de definición | Pendiente de definición | Sin regla de obligatoriedad condicional ni unicidad | — | — |

Notas: no se valida duplicado en cliente porque no existe regla aprobada de unicidad. El historial de reservaciones se consulta en el detalle, no se edita.

### 6.5 Tipo de habitación

- **Endpoints:** `POST /api/tipos-habitacion`, `PATCH /api/tipos-habitacion/{id}`, `PATCH /api/tipos-habitacion/{id}/tarifa`, `PATCH /api/tipos-habitacion/{id}/estado`.
- **Permisos:** `tiposHabitacion.crear`, `.actualizar`, `.tarifa`, `.desactivar`.
- **Solicitud / respuesta:** DTO de `dto/habitaciones.ts` → `TipoHabitacionApi`.
- **Consumidor:** CRUD (Habitaciones/Configuración).
- **Estado:** aprobado; longitudes pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `nombre` | Nombre del tipo | Texto | Sí | Pendiente de definición | Pendiente de definición | Único (propuesto) | Ej. Suite | — |
| `descripcion` | Descripción | Área de texto | No | — | Pendiente de definición | Texto libre | — | — |
| `capacidadMaxima` | Capacidad máxima | Número | Sí | 1 | Pendiente de definición | Entero mayor que 0 | — | Número máximo de huéspedes. |
| `tarifaNoche` | Tarifa por noche | Número | Sí | 0.01 | Pendiente de definición | Decimal de dos posiciones en MXN; se normaliza con `normalizarImporteDecimal` | 0.00 | Se conserva en reservaciones confirmadas. |
| `caracteristicas` | Características | Lista de textos | No | — | Pendiente de definición | Una característica por elemento; sin catálogo cerrado | — | — |
| `activo` | Activo | Casilla | No | — | — | Solo en el formulario de estado; por defecto `true` | — | Desactivar no elimina ni altera reservaciones. |

La tarifa se cambia con un formulario específico (`{ tarifaNoche }`); no reescribe precios acordados.

### 6.6 Habitación física

- **Endpoints:** `POST /api/habitaciones`, `PATCH /api/habitaciones/{id}`, `PATCH /api/habitaciones/{id}/estado`, `POST /api/habitaciones/{id}/habilitar`.
- **Permisos:** `habitaciones.crear`, `.actualizar`, `.cambiarEstado`, `.habilitar`.
- **Solicitud / respuesta:** DTO de `dto/habitaciones.ts` → `HabitacionApi`.
- **Consumidor:** CRUD; Recepción usa estado/habilitar según permisos.
- **Estado:** aprobado; longitud de `numero` y regla de `motivo` pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `numero` | Número de habitación | Texto | Sí | Pendiente de definición | Pendiente de definición | Único; texto, no número | Ej. 101 | — |
| `tipoId` | Tipo de habitación | Selector | Sí | — | — | Debe existir y estar activo | Selecciona un tipo | — |
| `estado` | Estado operativo | Selector | Sí | — | — | Solo en el formulario de estado; uno de los cuatro estados oficiales | Selecciona un estado | — |
| `motivo` | Motivo | Área de texto | Condicional | Pendiente de definición | Pendiente de definición | El contrato lo acepta opcional; si se exige para algún estado está **pendiente de definición** | — | — |
| `observaciones` | Observaciones de habilitación | Área de texto | No | — | Pendiente de definición | Se envían al habilitar | — | — |

En el alta no se envía estado: el backend asigna `Disponible`. `HabitacionApi` puede traer `estadoOperativo` como alias; se normaliza a `estado`.

### 6.7 Reservación (registro)

- **Endpoints:** `POST /api/reservaciones/previsualizar` y `POST /api/reservaciones` (misma estructura).
- **Permiso:** `reservaciones.crear`.
- **Solicitud / respuesta:** `SolicitudCrearReservacion` → `ReservacionDetalleApi`; previsualización → `RespuestaPrevisualizarReservacion`.
- **Consumidor:** CRUD/Reservaciones; Recepción consulta.
- **Estado:** aprobado; reglas de fecha C5 y servicios posteriores C9 pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `modoHuesped` | Huésped | Opción (existente/nuevo) | Sí | — | — | **Solo interfaz** | — | — |
| `huespedId` | Huésped registrado | Selector con búsqueda | Condicional | — | — | Obligatorio si `modoHuesped = existente` | Busca por nombre o teléfono | — |
| `huespedNuevo` | Datos del huésped | Grupo de campos | Condicional | — | — | Obligatorio si `modoHuesped = nuevo`; mismos campos de 6.4 | — | Se registra junto con la reservación. |
| `fechaEntrada` | Fecha de entrada | Fecha | Sí | — | — | `AAAA-MM-DD`; fecha del hotel | AAAA-MM-DD | — |
| `fechaSalida` | Fecha de salida | Fecha | Sí | — | — | `AAAA-MM-DD`; debe ser posterior a la entrada | AAAA-MM-DD | Las noches se muestran con `calcularNoches`. |
| `cantidadHuespedes` | Cantidad de huéspedes | Número | Sí | 1 | Capacidad máxima del tipo seleccionado | Entero; el backend valida capacidad | — | — |
| `habitacionId` | Habitación | Selector | Sí | — | — | Solo de `GET /api/habitaciones/disponibilidad` | Selecciona una habitación | Excluye limpieza, mantenimiento y traslapes. |
| `servicios` | Servicios adicionales | Lista múltiple | No | — | — | Una línea por servicio; `cantidad` solo para `Por solicitud` | — | El importe lo calcula el backend. |
| `servicios[].cantidad` | Cantidad | Número | Condicional | Pendiente de definición | Pendiente de definición | Obligatorio solo para modalidad `Por solicitud`; en otras lo deriva el backend | — | — |
| `desglose` | Desglose | Solo lectura | — | — | — | Devuelto por previsualizar; no editable | — | Noches, tarifa, servicios, cargos, total, pagado y pendiente. |

Flujo: los datos permanecen en memoria hasta confirmar. Si `disponible = false`, se muestran los `motivos` y no se permite confirmar. No se envía un total calculado por el frontend.

### 6.8 Reservación (modificación y cancelación)

- **Endpoints:** `PATCH /api/reservaciones/{id}`, `POST /api/reservaciones/{id}/cancelar`.
- **Permisos:** `reservaciones.modificar`, `reservaciones.cancelar`.
- **Solicitud / respuesta:** `SolicitudModificarReservacion`, `SolicitudCancelarReservacion` → `ReservacionDetalleApi`.
- **Estado:** modificación aprobada con la restricción propuesta de «solo `Pendiente de llegada`»; cancelación aprobada con motivo obligatorio.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `fechaEntrada` | Nueva fecha de entrada | Fecha | No | — | — | `AAAA-MM-DD`; validar disponibilidad y capacidad | — | — |
| `fechaSalida` | Nueva fecha de salida | Fecha | No | — | — | Posterior a la entrada; validar disponibilidad | — | — |
| `cantidadHuespedes` | Cantidad de huéspedes | Número | No | 1 | Capacidad del tipo | Entero | — | — |
| `habitacionId` | Habitación | Selector | No | — | — | Debe estar disponible; el cambio de tipo requiere aceptación explícita (regla derivada M7) | — | — |
| `servicios` | Servicios | Lista múltiple | No | — | — | La política de servicios posteriores a la confirmación está pendiente (C9) | — | — |
| `motivo` | Motivo de cancelación | Área de texto | Sí | Pendiente de definición | Pendiente de definición | Obligatorio; se conserva con fecha, hora y responsable | — | Explica el motivo de la cancelación. |

No se borra la reservación. La cancelación conserva historial y auditoría.

### 6.9 Recepción: check-in y check-out

- **Endpoints:** `POST /api/recepcion/check-in`, `POST /api/recepcion/check-out`.
- **Permisos:** `recepcion.checkin`, `recepcion.checkout`.
- **Solicitud / respuesta:** `SolicitudCheckIn` / `SolicitudCheckOut` → `EstanciaApi`.
- **Consumidor:** Flujo de usuarios / Recepción.
- **Estado:** aprobado; reglas exactas de fecha C5 pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `reservacionId` | Reservación | Oculto / contexto | Sí | — | — | Se toma de la fila o del detalle; no se teclea | — | — |
| — | Confirmación | Diálogo de confirmación | — | — | — | Check-in exige estado `Pendiente de llegada`; check-out exige `En estancia` | — | El check-out genera una tarea de limpieza y deja la habitación `En limpieza`. |

No hay campos editables en estas acciones; los conflictos se muestran desde el 409.

### 6.10 Pago

- **Endpoint:** `POST /api/pagos`.
- **Permiso:** `pagos.registrar`.
- **Solicitud / respuesta:** `SolicitudRegistrarPago` → `PagoApi`.
- **Consumidor:** CRUD/Pagos y Recepción.
- **Estado:** aprobado; métodos de pago cerrados.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `reservacionId` | Reservación | Oculto / contexto | Sí | — | — | Tomado del detalle de la reservación | — | — |
| `importe` | Importe recibido | Número | Sí | 0.01 | Pendiente de definición | Decimal de dos posiciones; debe igualar el pendiente del desglose | 0.00 | El backend rechaza pagos parciales con `PAGO_PARCIAL_NO_PERMITIDO`. |
| `metodoPago` | Método de pago | Selector | Sí | — | — | Uno de `METODOS_PAGO_OFICIALES` | Selecciona un método | — |
| `momento` | Momento del pago | Opción | Sí | — | — | `alLlegar` o `alSalir` | — | — |

No se piden fecha, hora ni usuario: los asigna el backend. Solo se permite si la reservación está `En estancia` o `Finalizada` (contrato).

### 6.11 Cargo extraordinario

- **Endpoint:** `POST /api/cargos-extraordinarios`.
- **Permiso:** `cargosExtraordinarios.registrar`.
- **Solicitud / respuesta:** `SolicitudRegistrarCargo` → `CargoExtraordinarioApi`.
- **Consumidor:** CRUD/Pagos y Recepción.
- **Estado:** aprobado; longitud de `descripcion` pendiente.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `reservacionId` | Reservación | Oculto / contexto | Sí | — | — | Tomado del detalle | — | — |
| `descripcion` | Descripción | Texto / Área de texto | Sí | Pendiente de definición | Pendiente de definición | Texto libre | Describe el cargo | — |
| `importe` | Importe | Número | Sí | 0.01 | Pendiente de definición | Decimal de dos posiciones MXN; se normaliza antes de enviar | 0.00 | No es un pago recibido. |

La fecha y el usuario responsable los asigna el backend.

### 6.12 Servicio adicional

- **Endpoints:** `POST /api/servicios`, `PATCH /api/servicios/{id}`, `PATCH /api/servicios/{id}/estado`.
- **Permisos:** `servicios.crear`, `.actualizar`, `.desactivar`.
- **Solicitud / respuesta:** DTO de `dto/servicios.ts` → `ServicioApi`.
- **Consumidor:** CRUD/Servicios y Reservaciones.
- **Estado:** aprobado; longitudes pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `nombre` | Nombre del servicio | Texto | Sí | Pendiente de definición | Pendiente de definición | Texto libre | Ej. Desayuno | — |
| `descripcion` | Descripción | Área de texto | No | — | Pendiente de definición | Texto libre | — | — |
| `precio` | Precio | Número | Sí | 0.01 | Pendiente de definición | Decimal de dos posiciones MXN | 0.00 | El precio aplicado se conserva en cada reservación. |
| `modalidad` | Modalidad de cobro | Selector | Sí | — | — | `Por persona`, `Por noche`, `Por habitación`, `Por solicitud` | Selecciona una modalidad | — |
| `activo` | Activo | Casilla | No | — | — | Formulario de estado; por defecto `true` | — | Desactivar no altera reservaciones históricas. |

### 6.13 Tarea de limpieza o mantenimiento

- **Endpoints:** `POST /api/tareas`, `PATCH /api/tareas/{id}/asignar`, `PATCH /api/tareas/{id}/estado`.
- **Permisos:** `tareas.crear`, `.asignar`, `.actualizar`; los perfiles operativos usan `.actualizarPropias`.
- **Solicitud / respuesta:** DTO de `dto/tareas.ts` → `TareaApi`.
- **Consumidor:** CRUD/Limpieza; Recepción en el ciclo de check-out.
- **Estado:** aprobado; obligatoriedad de `responsableId` provisional.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `habitacionId` | Habitación | Selector | Sí | — | — | Debe existir | Selecciona una habitación | — |
| `tipoOperacion` | Tipo de operación | Selector | Sí | — | — | `Limpieza` o `Mantenimiento` | Selecciona el tipo | — |
| `responsableId` | Responsable | Selector | No (provisional) | — | — | Empleado activo; el documento maestro no fija si es obligatorio al crear | Selecciona un responsable | — |
| `fecha` | Fecha | Fecha | Sí | — | — | `AAAA-MM-DD` en zona del hotel; por defecto hoy | AAAA-MM-DD | — |
| `observaciones` | Observaciones | Área de texto | No | — | Pendiente de definición | Texto libre | — | — |
| `estado` | Estado | Selector | Sí | — | — | `Pendiente`, `En proceso`, `Completada` | Selecciona un estado | Los perfiles operativos solo cambian sus tareas. |

La tarea generada por check-out no se crea desde el formulario: la crea el backend en la misma transacción.

### 6.14 Personal y usuarios

- **Endpoints:** `POST /api/usuarios`, `PATCH /api/usuarios/{id}`, `PATCH /api/usuarios/{id}/estado`, `PATCH /api/usuarios/{id}/permisos`, `POST /api/usuarios/{id}/restablecer-contrasena`.
- **Permisos:** `usuarios.crear`, `.actualizar`, `.activarDesactivar`, `.permisos`, `.restablecerContrasena`.
- **Solicitud / respuesta:** `SolicitudCrearUsuario` → `RespuestaCrearUsuario`; `SolicitudActualizarUsuario` → `UsuarioApi`.
- **Consumidor:** CRUD/Personal.
- **Estado:** aprobado; formato de `nombreUsuario` y salvaguardas pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `nombreCompleto` | Nombre completo | Texto | Sí | Pendiente de definición | Pendiente de definición | Texto libre | Nombre y apellidos | — |
| `nombreUsuario` | Nombre de usuario | Texto | Sí | Pendiente de definición | Pendiente de definición | Único; formato pendiente | — | Se usa para iniciar sesión. |
| `correoElectronico` | Correo electrónico | Correo | No | — | Pendiente de definición | Formato de correo | — | — |
| `rol` | Perfil | Selector | Sí | — | — | `Administrador`, `Recepcionista`, `Limpieza`, `Mantenimiento` | Selecciona un perfil | — |
| `permisosAjustados` | Permisos personalizados | Lista de ajustes | No | — | — | `{ clave, efecto: CONCEDER \| REVOCAR }` | — | Se aplican sobre los permisos del rol. |
| `activo` | Activo | Casilla | No | — | — | Formulario de estado | — | Desactivar afecta sesiones vigentes. |
| `contrasenaTemporal` | Contraseña temporal | Solo lectura | — | — | — | La devuelve el alta y se muestra **una sola vez**; no se vuelve a consultar | — | Cópiala y entrégala al empleado. |

No se edita la contraseña desde el formulario de usuario; se restablece con la acción específica. Las salvaguardas para no revocar al último administrador están pendientes (N4) y no se implementan en cliente.

### 6.15 Configuración del hotel

- **Endpoint:** `PATCH /api/configuracion-hotel` (`GET` para cargar).
- **Permiso:** `configuracionHotel.actualizar`; lectura con `.ver`.
- **Solicitud / respuesta:** `SolicitudActualizarConfiguracionHotel` → `ConfiguracionHotelApi`.
- **Consumidor:** CRUD/Configuración.
- **Estado:** aprobado; almacenamiento del logotipo pendiente (C8/M8).

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `nombre` | Nombre del hotel | Texto | Sí | Pendiente de definición | Pendiente de definición | Texto libre | Hotel Aurea | — |
| `logotipoRuta` | Logotipo | Archivo / texto | No | — | — | Almacenamiento pendiente; el DTO de lectura puede incluir `logotipoUrl` | — | — |
| `direccion` | Dirección | Área de texto | No | — | Pendiente de definición | Texto libre | — | — |
| `telefono` | Teléfono | Teléfono | No | Pendiente de definición | Pendiente de definición | Formato pendiente | — | — |
| `correo` | Correo electrónico | Correo | No | — | Pendiente de definición | Formato de correo | — | — |
| `horaCheckIn` | Hora de check-in | Hora | No | — | — | `HH:mm` en zona del hotel | HH:mm | — |
| `horaCheckOut` | Hora de check-out | Hora | No | — | — | `HH:mm` en zona del hotel | HH:mm | — |
| `moneda` / `idioma` / `zonaHoraria` | Configuración regional | Solo lectura | — | — | — | Fijos: `MXN`, `es`, `America/Mexico_City` | — | No son opciones editables. |

### 6.16 Reportes: filtros y exportación

- **Endpoints:** `GET /api/reportes/{tipo}`, `POST /api/reportes/{tipo}/exportar-pdf`.
- **Permisos:** clave granular del reporte; `reportes.exportarPdf` para el PDF.
- **Solicitud:** `ConsultaReporte` (`periodo`, `desde?`, `hasta?`).
- **Consumidor:** Reportes.
- **Estado:** aprobado; reglas exactas de periodo personalizado pendientes.

| Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|
| `tipo` | Reporte | Selector | Sí | — | — | Seis tipos aprobados; define la ruta | Selecciona un reporte | — |
| `periodo` | Periodo | Selector | Sí | — | — | `dia`, `semana`, `mes`, `personalizado` | Selecciona un periodo | — |
| `desde` | Desde | Fecha | Condicional | — | — | Obligatorio si `periodo = personalizado`; `AAAA-MM-DD` | AAAA-MM-DD | — |
| `hasta` | Hasta | Fecha | Condicional | — | — | Obligatorio si `periodo = personalizado`; no anterior a `desde` (validación de interfaz) | AAAA-MM-DD | — |

La exportación descarga un PDF; no se renderiza en pantalla ni se intenta interpretar como JSON.

### 6.17 Auditoría y calendario (consulta)

- **Auditoría:** `GET /api/auditoria`; permiso `auditoria.ver`; solo lectura.
- **Calendario:** `GET /api/calendario`; permiso `calendario.ver`; consulta de reservaciones por día, semana y mes.

| Formulario | Campo | Etiqueta | Control | Obligatorio | Mínimo | Máximo | Formato o regla | Placeholder | Ayuda visible |
|---|---|---|---|---|---|---|---|---|---|
| Auditoría | `usuarioId` | Usuario | Selector | No | — | — | Empleado existente | Todos | — |
| Auditoría | `desde` | Desde | Fecha | No | — | — | `AAAA-MM-DD` | AAAA-MM-DD | — |
| Auditoría | `hasta` | Hasta | Fecha | No | — | — | `AAAA-MM-DD`; no anterior a `desde` | AAAA-MM-DD | — |
| Auditoría | `accion` | Acción | Texto | No | Pendiente de definición | Pendiente de definición | Texto libre; catálogo de acciones pendiente | — | — |
| Calendario | `vista` | Vista | Selector | Sí | — | — | `dia`, `semana`, `mes` | — | — |
| Calendario | `desde` | Desde | Fecha | Sí | — | — | `AAAA-MM-DD`; rango calculado según la vista (decisión de interfaz) | AAAA-MM-DD | — |
| Calendario | `hasta` | Hasta | Fecha | Sí | — | — | `AAAA-MM-DD`; posterior o igual a `desde` | AAAA-MM-DD | — |

No existen formularios de notificaciones ni de dashboard: son vistas de consulta. Las notificaciones no tienen estado leído/no leído en el contrato.

### 6.18 Filtros de listados

| Módulo | Campos | Reglas |
|---|---|---|
| Huéspedes | `buscar`, `telefono`, `numeroDocumento`, `pagina`, `porPagina` | Búsqueda por nombre, teléfono y documento. Sin filtro de estado. |
| Habitaciones | `tipoId`, `estado`, `buscar`, `pagina`, `porPagina` | Estado operativo oficial. |
| Reservaciones | `estado`, `desde`, `hasta`, `huespedId`, `habitacionId`, `buscar`, paginación y orden | Fechas `AAAA-MM-DD`; estados oficiales. |
| Pagos | `reservacionId`, `desde`, `hasta`, paginación | Fechas de calendario. |
| Tareas | `habitacionId`, `responsableId`, `estado`, `tipoOperacion`, `fecha`, paginación | `fecha` es fecha de calendario. |
| Usuarios | `activo`, `rol`, `buscar`, paginación | `rol` es el perfil oficial. |
| Auditoría | `usuarioId`, `desde`, `hasta`, `accion`, paginación | Solo lectura. |
| Servicios | — | Catálogo completo; el contrato no define filtros. |
| Reportes | `tipo` en ruta y `ConsultaReporte` | Ver 6.16. |

`porPagina` máximo 100. El orden solo se envía con campos permitidos por el backend.

---

## 7. Datos simulados

No se publican datos simulados en esta entrega. Cuando un agente los requiera antes de la integración:

1. Deben tiparse con los DTO de `@/types/dto`; no con tipos ad hoc.
2. Deben respetar relaciones, estados oficiales, fechas `AAAA-MM-DD` e importes `"0.00"`.
3. Deben residir en el módulo que los usa (por ejemplo `src/features/<modulo>/__mocks__/`) y estar marcados como datos de prueba.
4. Solo se consumen a través de la función de servicio del módulo; ningún componente los importa directamente.
5. Deben retirarse o desactivarse cuando el módulo se conecte al backend; no se presentan como producción.
6. No contienen datos personales reales, credenciales ni tokens.

Los servicios deben permitir sustituir la fuente (mock → API) sin cambiar las pantallas.

---

## 8. Propiedad y consumo de archivos

| Ruta | Responsable | Regla |
|---|---|---|
| `frontend/src/types/dto/**` | Arquitecto Frontend | Contratos compartidos; cambios con coordinación. Solo lectura para los demás. |
| `frontend/src/types/index.ts` | Arquitecto Frontend | Namespace `dto` de solo tipos. |
| `frontend/src/utils/formatearMoneda.ts` | Arquitecto Frontend | Compartido; sin reglas de negocio. |
| `frontend/src/utils/fechas.ts` | Arquitecto Frontend | Compartido; sin reglas de negocio. |
| `frontend/vite.config.ts` | Arquitecto Frontend | Proxy de desarrollo; cambios con autorización. |
| `frontend/src/components/ui/**` | Diseño UI | **No se modifica** desde este encargo. |
| `frontend/src/styles/**` | Diseño UI | **No se modifica** desde este encargo. |
| `frontend/src/services/**` | Integrador API | Debe implementar el contrato de 4.4. |
| `frontend/src/features/*/**` | Agente del módulo | Consume DTO y servicios; no edita contratos. |
| `docs/frontend/arquitectura/**` | Arquitecto Frontend | Documentación técnica. |

### 8.1 Elementos que necesita cada agente

| Agente | Contratos listos | Pendientes que no bloquean la estructura |
|---|---|---|
| Diseño UI | DTO para props y estados; utilidades de formato; componentes existentes. | Longitudes de campo para contadores; placeholders definitivos. |
| Autenticación | `dto/auth`, `dto/permisos`, reglas de sesión y CSRF. | Código exacto de error CSRF; política de reintento. |
| Dashboard | `dto/dashboard`, `dto/recepcion`, `dto/reservaciones`, `dto/tareas`. | Ninguno de estructura. |
| CRUD | Todos los DTO de módulo y tablas de formularios. | Longitudes, formatos y catálogo de `tipoDocumento`; C9. |
| Flujo de usuarios | `dto/recepcion`, `dto/reservaciones`, `dto/pagos`, `dto/tareas`. | Reglas exactas de fecha C5; N2. |
| Navegación | `dto/permisos`, `dto/auth`, inventario de endpoints. | `notificaciones.ver` por perfil (N1). |
| QA | DTO, estados, errores y criterios de 4.2/4.6. | Criterios de aceptación por módulo (los define QA). |
| Integrador API | Contrato de 4.4, inventario de endpoints y sobres de error. | Endpoints de configuración sin cuerpo de respuesta explícito. |

---

## 9. Discrepancias y pendientes

### 9.1 Discrepancias documentales detectadas

| # | Discrepancia | Resolución adoptada |
|---|---|---|
| D1 | El contrato de API cita `reportes.ver`; la propuesta de permisos aprobada define claves granulares. | Se usan las claves granulares de 4.5. |
| D2 | El contrato marca `Pendiente` para Recepción en `reservaciones.historial`, `cargosExtraordinarios.registrar` y `tareas.listar`; la matriz de permisos aprobada las concede. | Prevalece la matriz aprobada; se recomienda actualizar la tabla del contrato backend. |
| D3 | Los tipos de dominio usan `string`/`number` para identificadores e importes; los DTO usan `number`/`string`. | El DTO es la fuente para API; los tipos de dominio no se modifican sin coordinación. |
| D4 | El contrato mantiene C2 «métodos de pago» como pendiente. | Aprobado el 2026-12-10 y reflejado en `METODOS_PAGO_OFICIALES`. |
| D5 | El modelo de datos dice que no hay folio y se muestra el `id`; la bitácora aprobó `R-AAAA-####` solo de presentación. | El folio no viaja en DTO; si se muestra, es derivado y no persistido. |
| D6 | `Pago.metodoPago` del dominio es opcional y `string`; el DTO exige `MetodoPagoOficial`. | Usar el DTO para pagos. |
| D7 | Nombres de configuración y huésped difieren entre dominio y DTO. | Usar los nombres del DTO (sección 2.2). |
| D8 | El contrato de configuración solo fija `200` sin cuerpo; el DTO asume `ConfiguracionHotelApi`. | Confirmar con backend; el frontend puede recargar con `GET` tras el `PATCH`. |

### 9.2 Pendientes (no bloquean la arquitectura)

| # | Tema | Situación | Responsable |
|---|---|---|---|
| P1 | Longitudes máximas de todos los textos | No definidas | Orquestador / Backend |
| P2 | Formato de teléfono, documento y `nombreUsuario` | No definido | Orquestador / Backend |
| P3 | Catálogo definitivo de `tipoDocumento` | Provisional (cuatro valores del maestro) | Orquestador |
| P4 | Longitud máxima y reutilización de contraseñas | Pendiente; mínimo 8 y letra+número aprobados | Orquestador |
| P5 | `motivo` obligatorio en cambios de estado de habitación | El contrato lo acepta opcional | Orquestador |
| P6 | Reglas exactas de fecha para check-in/out, modificación y cancelación (C5) | Pendiente | Orquestador / Backend |
| P7 | Servicios después de confirmar la reservación (C9) | Pendiente | Orquestador |
| P8 | Almacenamiento del logotipo (C8/M8) | Pendiente | Orquestador / Backend |
| P9 | `notificaciones.ver` por perfil (N1) | Por defecto solo Administración | Orquestador |
| P10 | Creación manual de tareas por Recepción (N2) | Por defecto solo Administración | Orquestador |
| P11 | Exportación PDF para Recepción (N3) | No habilitada | Orquestador |
| P12 | Salvaguardas del último administrador (N4) | No aprobadas | Orquestador / Backend |
| P13 | Código de error de CSRF inválido | No definido en el contrato | Backend |
| P14 | Cuerpo de respuesta de `PATCH /api/configuracion-hotel` | No explicitado | Backend |
| P15 | Regla de derivación visual del folio `R-AAAA-####` | Solo formato aprobado | Orquestador / Diseño UI |
| P16 | Alineación o retiro de los tipos de dominio | Diferidos | Orquestador |

---

## 10. Verificación

Comprobaciones realizadas el 2026-12-10:

| Verificación | Resultado |
|---|---|
| `npx tsc -b --noEmit` antes de los cambios | Sin errores. |
| `npx tsc -b --noEmit` después de los cambios | **Sin errores** (verificación final con `npx tsc -b --force --noEmit`). Durante la ejecución apareció un error en `src/components/ui/SelectorBusqueda.tsx` (`useCallback` sin importar); Diseño UI lo corrigió en paralelo y la verificación final quedó limpia. No se editó ningún archivo de `components/ui/**`. |
| Namespace `dto` | Verificado con un archivo temporal: `import type { dto } from '@/types'` y `dto.PagoApi` compilan; el temporal se eliminó. |
| Utilidades de importe | Probadas con `1580.00`, `1234.5`, `1234.567`, `99.999`, negativos, cero y valores inválidos. Sin diferencias por punto flotante. |
| Utilidades de fecha | Probadas con `TZ=America/Los_Angeles` y `TZ=Asia/Tokyo`: la fecha de calendario no cambia de día; el instante se presenta en `America/Mexico_City`; hoy, noches y suma de días son correctos. |
| Proxy `/api` | Configurado; la verificación funcional requiere el backend en `localhost:3000`. |
| Duplicaciones | No se crearon tipos DTO nuevos ni se duplicaron utilidades existentes (`cn` se mantiene). |

### 10.1 Agentes que pueden comenzar

- **Diseño UI:** puede continuar; los contratos no cambian sus componentes y la verificación de tipos final está limpia.
- **Autenticación:** contratos de sesión, permisos y CSRF disponibles.
- **Dashboard:** DTO de los cinco bloques disponible.
- **CRUD:** DTO y tablas de formularios disponibles; las longitudes pendientes no impiden la estructura.
- **Flujo de usuarios:** DTO de recepción, reservaciones, pagos y tareas disponibles.
- **Navegación:** catálogo de permisos e inventario de endpoints disponible.
- **QA:** contratos, errores y estados disponibles.
- **Integrador API:** contrato de cliente HTTP y endpoints disponible; debe implementarlo en `src/services/`.

Los agentes no deben inventar campos, estados, métodos de pago, folios persistidos ni reglas de longitud. Cualquier dato faltante se solicita al Orquestador.
