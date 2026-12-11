# Propuesta: Permisos y perfiles

- Equipo que la origina: Backend
- Fecha: 2026-12-10
- Estado: Aprobada conjuntamente
- Se refiere a: autenticación, control de acceso en endpoints backend, navegación y visibilidad de acciones en el frontend, `backend/src/**/auth/**`, `backend/src/presentation/**`, `frontend/**`

> Nota: propuesta aprobada conjuntamente por ambos Orquestadores (Frontend y Backend). Autorizada su implementación en backend y frontend. `notificaciones.ver` se habilita para los cuatro perfiles filtrando los avisos según las áreas autorizadas de cada rol (documento maestro, sección 16: «Los avisos respetarán los permisos de cada puesto»).

## Contenido

### 1. Fuente y principio rector

Los cuatro perfiles y sus facultades se toman literalmente de la sección 6 de `arquitectura-hotel-aurea.md`:

| Perfil | Definición del documento maestro |
|---|---|
| Administrador | Acceso completo. Puede crear usuarios, asignar puestos, personalizar permisos, activar o desactivar cuentas y restablecer contraseñas. |
| Recepcionista | Huéspedes, reservaciones, check-in, check-out y pagos. |
| Limpieza | Consulta y actualización de tareas de limpieza asignadas. |
| Mantenimiento | Consulta y actualización de tareas de mantenimiento asignadas. |

Reglas obligatorias: las cuentas las crea solo el administrador; los huéspedes no tienen cuentas; los permisos se validan en el backend en cada operación protegida; las sesiones caducan por 30 minutos de inactividad.

### Decisiones aprobadas por el responsable del proyecto (2026-12-10)

No se vuelven a someter a decisión:

1. Recepción puede **modificar y cancelar** reservaciones; la cancelación exige motivo y genera auditoría.
2. Recepción puede **registrar cargos adicionales** (cargos extraordinarios).
3. Limpieza y Mantenimiento pueden **completar sus tareas asignadas**; Recepción puede **habilitar habitaciones** cuando las tareas bloqueantes estén completas; la Administración conserva el control de excepciones.
4. **Todos los empleados** pueden consultar Dashboard y calendario, con información y acciones según su rol.
5. Recepción puede consultar reportes de **ingresos, ocupación y reservaciones**; los demás reportes y la exportación PDF quedan en Administración salvo acuerdo posterior (no bloqueante).
6. Solo Administración crea cuentas, asigna roles y modifica permisos.
7. La **auditoría es automática** para acciones importantes; ningún empleado puede modificar ni eliminar registros de auditoría.
8. Cierre automático de sesión a los **30 minutos de inactividad**.

Estas decisiones son funcionales y están aprobadas por el responsable; la aprobación **conjunta** de esta propuesta (Orquestadores Frontend y Backend) sigue pendiente para convertirla en contrato vigente.

### 2. Modelo de permisos propuesto

- Catálogo de **claves de permiso** por módulo, en español, con forma `modulo.accion` (p. ej. `reservaciones.crear`). Cada clave corresponde a una operación de negocio concreta, no a una pantalla.
- Cada puesto (perfil) tiene un conjunto **por defecto** de claves. El administrador puede **personalizar** los permisos efectivos de cada usuario concediendo o revocando claves sobre ese conjunto. El backend calcula los permisos efectivos en cada solicitud; una clave revocada deja de autorizar de inmediato, aunque la sesión siga activa.
- El frontend recibe el listado de claves efectivas en `GET /api/auth/session` y en la respuesta de `POST /api/auth/login` (ver propuesta de contratos). Debe usarlo solo para presentación; la decisión final siempre está en el backend (403 `SIN_PERMISO`).
- Salvaguardas técnicas **propuestas** (no reglas funcionales nuevas): impedir que un administrador se revoque a sí mismo las claves de administración de usuarios/permisos, e impedir desactivar la última cuenta de administrador activa. Quedan sujetas a aprobación.
- Una cuenta desactivada no puede iniciar sesión; las sesiones activas de una cuenta desactivada dejan de autorizar solicitudes. El restablecimiento de contraseña por el administrador genera una contraseña temporal y fuerza el cambio en el próximo acceso.

### 3. Catálogo de claves de permiso

| Clave | Operación que habilita |
|---|---|
| `auth.sesion` | Consultar la sesión vigente y cerrar sesión propia |
| `auth.cambiarContrasena` | Cambiar la propia contraseña / completar el primer acceso |
| `usuarios.listar`, `usuarios.crear`, `usuarios.actualizar`, `usuarios.activarDesactivar`, `usuarios.restablecerContrasena`, `usuarios.permisos` | Administración de cuentas de empleados y permisos |
| `roles.listar` | Consultar los cuatro perfiles |
| `huespedes.listar`, `huespedes.crear`, `huespedes.actualizar` | Gestión de huéspedes (registros administrativos, sin acceso) |
| `tiposHabitacion.listar`, `tiposHabitacion.crear`, `tiposHabitacion.actualizar`, `tiposHabitacion.desactivar`, `tiposHabitacion.tarifa` | Catálogo de tipos, características y tarifa por noche |
| `habitaciones.listar`, `habitaciones.crear`, `habitaciones.actualizar`, `habitaciones.cambiarEstado`, `habitaciones.habilitar` | Inventario de habitaciones físicas, estados operativos y habilitación |
| `reservaciones.listar`, `reservaciones.consultar`, `reservaciones.crear`, `reservaciones.modificar`, `reservaciones.cancelar`, `reservaciones.historial` | Reservaciones manuales, historial y cancelación con motivo |
| `recepcion.llegadas`, `recepcion.salidas`, `recepcion.checkin`, `recepcion.checkout` | Operación diaria de recepción |
| `pagos.listar`, `pagos.registrar` | Consulta y registro de pagos completos en recepción |
| `servicios.listar`, `servicios.crear`, `servicios.actualizar`, `servicios.desactivar` | Catálogo de servicios adicionales |
| `cargosExtraordinarios.listar`, `cargosExtraordinarios.registrar` | Cargos con descripción, importe, fecha y responsable |
| `tareas.listarPropias`, `tareas.actualizarPropias`, `tareas.listar`, `tareas.crear`, `tareas.asignar`, `tareas.actualizar` | Tareas asignadas y administración de tareas |
| `dashboard.ver`, `calendario.ver`, `notificaciones.ver` | Indicadores, calendario y avisos internos |
| `reportes.ingresos.ver`, `reportes.ocupacion.ver`, `reportes.reservaciones.ver` | Consulta de los tres reportes permitidos a Recepción |
| `reportes.habitaciones.ver`, `reportes.servicios.ver`, `reportes.actividades.ver`, `reportes.exportarPdf` | Consulta del resto de reportes y exportación PDF |
| `auditoria.ver` | Consulta del historial de auditoría |
| `configuracionHotel.ver`, `configuracionHotel.actualizar` | Configuración del hotel |

No se incluyen claves para registro público, cuentas de huéspedes, reservación automática, pagos en línea, anticipos, integraciones externas ni borrado físico: están fuera del alcance del documento maestro.

### 4. Matriz por defecto

**Leyenda:** `Sí` = se deduce directamente de la sección 6; `No` = no corresponde al perfil según esa sección; **`Pendiente`** = el documento maestro no lo define y requiere decisión del responsable del proyecto. `Admin` = Administrador; `Recepc.` = Recepcionista; `Limp.` = Limpieza; `Mant.` = Mantenimiento.

| Clave | Admin | Recepc. | Limp. | Mant. |
|---|---|---|---|---|
| `auth.sesion`, `auth.cambiarContrasena` | Sí | Sí | Sí | Sí |
| `usuarios.*`, `roles.listar` | Sí | No | No | No |
| `huespedes.listar`, `.crear`, `.actualizar` | Sí | Sí | No | No |
| `tiposHabitacion.listar` | Sí | Sí | No | No |
| `tiposHabitacion.crear`, `.actualizar`, `.desactivar`, `.tarifa` | Sí | No | No | No |
| `habitaciones.listar` | Sí | Sí | Sí (datos mínimos de su tarea) | Sí (datos mínimos de su tarea) |
| `habitaciones.crear`, `.actualizar`, `.cambiarEstado` | Sí | No | No | No |
| `habitaciones.habilitar` | Sí (excepciones) | Sí (solo con tareas bloqueantes completadas) | No | No |
| `reservaciones.listar`, `.consultar`, `.crear` | Sí | Sí | No | No |
| `reservaciones.modificar`, `.cancelar`, `.historial` | Sí | Sí (cancelación con motivo y auditoría) | No | No |
| `recepcion.llegadas`, `.salidas`, `.checkin`, `.checkout` | Sí | Sí | No | No |
| `pagos.listar`, `.registrar` | Sí | Sí | No | No |
| `servicios.listar` | Sí | Sí | No | No |
| `servicios.crear`, `.actualizar`, `.desactivar` | Sí | No | No | No |
| `cargosExtraordinarios.listar`, `.registrar` | Sí | Sí | No | No |
| `tareas.listarPropias`, `tareas.actualizarPropias` | Sí | No | Sí (limpieza) | Sí (mantenimiento) |
| `tareas.listar` | Sí | Sí (para verificar bloqueos) | No | No |
| `tareas.crear`, `.asignar`, `.actualizar` | Sí | No (creación manual pendiente, no bloqueante) | No | No |
| `dashboard.ver` | Sí | Sí | Sí | Sí |
| `calendario.ver` | Sí | Sí | Sí | Sí |
| `reportes.ingresos.ver`, `reportes.ocupacion.ver`, `reportes.reservaciones.ver` | Sí | Sí | No | No |
| `reportes.habitaciones.ver`, `reportes.servicios.ver`, `reportes.actividades.ver`, `reportes.exportarPdf` | Sí | No (exportación pendiente, no bloqueante) | No | No |
| `notificaciones.ver` | Sí | **`Pendiente`** | **`Pendiente`** | **`Pendiente`** |
| `auditoria.ver` | Sí | No | No | No |
| `configuracionHotel.ver`, `.actualizar` | Sí | No | No | No |

Notas de la matriz:

- `tareas.listarPropias` y `tareas.actualizarPropias` solo alcanzan a las tareas asignadas al usuario autenticado **y** del tipo correspondiente a su perfil; el backend filtra por responsable y tipo de operación, no solo por identificador. Para ejecutar la tarea, el perfil operativo ve el número y tipo de la habitación asociada (dato mínimo derivado de la sección 13 del maestro).
- `habitaciones.habilitar`: Recepción solo puede ejecutarla cuando ya no existan tareas bloqueantes; la Administración conserva el control de excepciones, según lo aprobado.
- Dashboard y calendario son de consulta para los cuatro perfiles; el backend filtra los datos y las acciones por rol (por ejemplo, Limpieza y Mantenimiento solo ven sus tareas; Recepción ve llegadas, salidas y disponibilidad).
- Los reportes se separan por clave: Recepción consulta ingresos, ocupación y reservaciones; Administración consulta los seis y exporta PDF.
- «Administrador: acceso completo» se implementa como todas las claves del catálogo. Las salvaguardas de la sección 2 siguen siendo propuestas técnicas no aprobadas.
- Las celdas `Pendiente` restantes son **no bloqueantes**: mientras no haya acuerdo, ese perfil no recibe la clave; ninguna función aprobada queda detenida por ellas.

### 5. Estado de las decisiones

**Aprobadas por el responsable del proyecto (2026-12-10):** P1, P2, P4, P6 y P7 para dashboard/calendario y reportes de ingresos, ocupación y reservaciones; además la creación de cuentas solo por Administración, la auditoría automática y el cierre por 30 minutos de inactividad. P3 (historial) y P8 (datos mínimos de la habitación) quedan resueltos como parte de esas aprobaciones: Recepción consulta el historial de las reservaciones que modifica o cancela, y los perfiles operativos ven el número/tipo de la habitación de sus tareas.

**Pendientes, no bloqueantes:**

| # | Tema | Valor por defecto mientras no se acuerde |
|---|---|---|
| N1 | `notificaciones.ver` por perfil | Solo Administración; los avisos de los demás perfiles se derivan de sus tareas y reservaciones sin nuevo estado leído/no leído. |
| N2 | Creación manual de tareas por Recepción | No habilitada. La tarea de limpieza del check-out se genera automáticamente; la creación manual queda en Administración. |
| N3 | Exportación PDF para Recepción | No habilitada; Recepción puede consultar sus tres reportes. Requiere además elegir biblioteca de PDF. |
| N4 | Salvaguardas al administrador (autodesactivación y revocación propia) | No aplicadas hasta aprobación técnica. |

### 6. Puntos a confirmar por el equipo Frontend

1. `GET /api/auth/session` y `POST /api/auth/login` entregarán `permisos: string[]` con las claves efectivas. ¿La navegación y los botones se derivarán exclusivamente de ese arreglo?
2. Cuando una clave se revoca durante una sesión, el backend devolverá 403 `SIN_PERMISO`. ¿El frontend ocultará la acción y mostrará un mensaje, o debe forzar una nueva consulta de sesión?
3. Las operaciones aprobadas ya no están `Pendiente`. Las cuatro celdas `Pendiente` restantes son no bloqueantes y el frontend no debe ofrecerlas. ¿Confirmado?
4. El estado `debeCambiarContrasena: true` bloquea toda operación excepto primer acceso, consulta de sesión y logout. ¿Coincide con el flujo previsto de la pantalla de acceso?
5. Confirmar que las claves `reportes.ingresos.ver`, `reportes.ocupacion.ver` y `reportes.reservaciones.ver` sustituyen al anterior `reportes.ver` para Recepción, y que Dashboard y calendario se muestran a los cuatro perfiles con datos filtrados por rol.

## Revisión del otro equipo

| Fecha | Revisor | Observaciones |
|---|---|---|
| 2026-12-10 | Frontend | Conformidad con los 5 puntos. La navegación y acciones se derivan de `permisos: string[]`, el estado `debeCambiarContrasena: true` redirige a la pantalla de primer acceso bloqueando otras rutas, y `notificaciones.ver`, `dashboard.ver` y `calendario.ver` se adaptan según los permisos efectivos de cada perfil. |

## Aprobaciones

| Orquestador | Fecha | Resultado |
|---|---|---|
| Frontend | 2026-12-10 | Aprobada conjuntamente |
| Backend | 2026-12-10 | Aprobada conjuntamente |
