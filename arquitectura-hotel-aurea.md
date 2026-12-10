ARQUITECTURA Y REGLAS MAESTRAS --- HOTEL AUREA
Versión: 1.0 --- Borrador funcional aprobado
Proyecto: Sistema web administrativo de Hotel Aurea
Idioma: Español
1. Propósito del documento
Este documento es la referencia principal para todos los agentes de
OpenCode que participen en el desarrollo de Hotel Aurea.

Su objetivo es mantener una arquitectura coherente, evitar
duplicaciones, respetar las decisiones del proyecto y coordinar el
trabajo del frontend y backend.
2. Alcance del sistema
Hotel Aurea será una aplicación web para administrar las actividades
internas del hotel.

No se desarrollará: - Portal público para huéspedes. - Registro de
cuentas de huéspedes. - Reservaciones realizadas directamente por
huéspedes. - Sincronización automática con Booking u otras
plataformas. - Aplicación móvil independiente. - Pasarelas de pago o
conexión bancaria. - Integración de facturación electrónica.

Las reservaciones serán registradas manualmente por el personal
autorizado.
3. Tecnologías del proyecto
Frontend - React. - Vite. - TypeScript. - Tailwind CSS. - React
Router. - Animate.css. - Montserrat. - Iconografía de Google Fonts.

Backend - NestJS. - TypeScript. - Prisma ORM.

Base de datos - PostgreSQL 16. - Docker Desktop.

No se deberán instalar dependencias adicionales ni cambiar versiones sin
autorización.
4. Identidad visual
La interfaz deberá respetar: - Negro. - Dorado. - Marfil. - Tipografía
Montserrat. - Diseño profesional, limpio y sencillo. - Navegación
intuitiva. - Adaptabilidad a diferentes tamaños de pantalla.

No se deberán introducir estilos visuales ajenos a la identidad
aprobada.
5. Módulos principales
1. Inicio y dashboard.
2. Reservaciones.
3. Huéspedes.
4. Habitaciones.
5. Recepción.
6. Pagos.
7. Limpieza y mantenimiento.
8. Personal y usuarios.
9. Servicios adicionales.
10. Reportes.
11. Configuración del hotel.
12. Notificaciones.
13. Historial de actividad y auditoría.
5.1 Catálogo oficial de estados
Los siguientes valores son los estados oficiales de Hotel Aurea para la
primera versión. Frontend, backend, base de datos, contratos API,
reportes y pruebas deberán utilizar exactamente estos nombres,
respetando acentos, espacios y mayúsculas.

No crear sinónimos, abreviaturas, traducciones alternativas ni estados
adicionales sin aprobación expresa y actualización de este documento.
Estados operativos de habitaciones
  Valor oficial                       Significado
  Disponible                          La habitación no tiene una
condición operativa que impida
asignarla. Su disponibilidad para
una reservación también depende de
las fechas solicitadas y de que no
exista una reservación
incompatible.

  Ocupada                             La habitación se encuentra en una
estancia activa después del
check-in.

  En limpieza                         La habitación requiere limpieza y
no puede asignarse mientras esa
condición impida su uso.
En mantenimiento                    La habitación tiene una condición
de mantenimiento que impide su uso
y asignación.
Estados de reservaciones
  Valor oficial                       Significado
  Pendiente de llegada                Reservación confirmada cuya
estancia todavía no ha comenzado
mediante check-in.

  En estancia                         El huésped realizó check-in y la
estancia está activa.

  Finalizada                          La estancia concluyó mediante el
proceso de check-out.
Cancelada                           La reservación fue cancelada; debe
conservar su historial y motivo de
cancelación.
Estados de tareas de limpieza y mantenimiento
  Valor oficial                       Significado
  Pendiente                           La tarea fue registrada y todavía
no ha comenzado.

  En proceso                          El responsable inició la tarea y
todavía no la ha completado.
Completada                          El responsable terminó la tarea.
Reglas de consistencia de estados
1. El estado de una reservación, el estado operativo de una habitación
   y el estado de una tarea son conceptos distintos. No deben
   almacenarse ni tratarse como si fueran el mismo estado.
2. Una reservación pasa a En estancia mediante el check-in autorizado
   y a Finalizada mediante el check-out.
3. Al completar el check-out, la habitación pasa a En limpieza y debe
   existir una tarea de limpieza registrada para esa habitación.
4. Una tarea completada no vuelve automáticamente disponible una
   habitación si existen otras tareas bloqueantes o si todavía se
   requiere autorización para habilitarla.
5. Una habitación en En limpieza o En mantenimiento no puede
   asignarse mientras esa condición impida su uso.
6. El estado Disponible no sustituye la validación de disponibilidad
   por fechas: el backend también debe comprobar conflictos de
   reservaciones y capacidad antes de confirmar una asignación.
7. Los cambios de estado deberán realizarse mediante operaciones
   autorizadas y conservar los registros de auditoría correspondientes.
8. Los valores oficiales deberán reflejarse de forma idéntica en DTO,
   contratos API, tipos TypeScript, modelos de datos, filtros, reportes
   y pruebas.
9. No utilizar variantes como En progreso, En proceso de limpieza,
   Libre o Completada para una reservación como sustitutos de los
   valores oficiales.
10. Cualquier necesidad de agregar, retirar o renombrar un estado
    requiere aprobación del usuario y actualización coordinada del
    documento maestro, contratos API y componentes afectados.
6. Usuarios y permisos
Existirán cuatro perfiles iniciales:
- Administrador: acceso completo.
- Recepcionista: huéspedes, reservaciones, check-in, check-out y
  pagos.
- Limpieza: consulta y actualización de tareas de limpieza asignadas.
- Mantenimiento: consulta y actualización de tareas de mantenimiento
  asignadas.
El administrador podrá crear usuarios, asignar puestos, personalizar
permisos, activar o desactivar cuentas.

Las cuentas serán creadas exclusivamente por el administrador.

El sistema proporcionará una contraseña temporal y solicitará al
empleado establecer una contraseña personal en su primer acceso.

Las contraseñas olvidadas serán restablecidas mediante el administrador.

Las sesiones finalizarán después de 30 minutos de inactividad.

Los permisos deberán validarse en el backend.
7. Huéspedes
Campos: - Nombre completo (obligatorio). - Teléfono (obligatorio). -
Correo electrónico (opcional). - Tipo de documento (opcional). - Número
de documento (opcional).

Se admitirán documentos como INE, pasaporte, identificación extranjera u
otro documento oficial.

Búsquedas: - Nombre. - Teléfono. - Número de documento.

Cada huésped tendrá un historial de reservaciones, habitaciones
ocupadas, fechas, estados y cancelaciones.

Los huéspedes no tendrán credenciales de acceso.
8. Habitaciones
Se separarán los tipos de habitación de las habitaciones físicas.

Cada tipo tendrá: - Nombre. - Descripción. - Capacidad máxima. - Tarifa
fija por noche. - Características.

Cada habitación física tendrá: - Número o identificador. - Tipo de
habitación. - Estado operativo. - Historial de ocupación y operaciones.

Estados operativos: - Disponible. - Ocupada. - En limpieza. - En
mantenimiento.

La tarifa podrá modificarse desde Configuración. Las reservaciones
confirmadas conservarán el precio acordado originalmente.

No habrá tarifas estacionales en la primera versión.
9. Reservaciones
Las reservaciones serán registradas manualmente.

Cada reservación corresponderá a una sola habitación física.

Un huésped podrá tener varias reservaciones.

El flujo será: 1. Seleccionar o registrar huésped. 2. Indicar fechas de
entrada y salida. 3. Indicar cantidad de huéspedes. 4. Consultar
disponibilidad y capacidad. 5. Seleccionar una habitación física. 6.
Agregar servicios adicionales. 7. Mostrar desglose de importes. 8.
Revisar y confirmar.

Los datos permanecerán temporales hasta confirmar la reservación.

Estados: - Pendiente de llegada. - En estancia. - Finalizada. -
Cancelada.

El administrador podrá modificar reservaciones, siempre validando
disponibilidad y capacidad.

Los cambios deberán conservar el historial anterior, nuevo, fecha, hora
y usuario responsable.

Las cancelaciones solicitarán un motivo obligatorio y conservarán fecha,
hora y responsable.

Las reservaciones canceladas no se eliminarán.
10. Recepción y estancias
El personal autorizado podrá registrar: - Check-in. - Check-out. -
Llegadas y salidas. - Estado de la estancia.

Al completar el check-out, se deberá generar una tarea de limpieza y la
habitación pasará a estado En limpieza.
11. Pagos
Solo se permitirán pagos completos realizados en recepción.

Reglas: - No se permiten anticipos. - No se permiten pagos parciales. -
No se permiten pagos en línea. - El pago podrá registrarse al llegar o
al salir el huésped. - El pago deberá corresponder al importe total
pendiente.

Se conservarán el importe, fecha, hora, usuario responsable y
reservación asociada.

Los métodos de pago específicos deberán definirse antes de
implementarlos.
12. Servicios y cargos extraordinarios
El administrador podrá crear, modificar y desactivar servicios.

Modalidades: - Por persona. - Por noche. - Por habitación. - Por
solicitud.

Los servicios podrán agregarse durante el registro de una reservación.

Los cargos extraordinarios deberán incluir descripción, importe, fecha y
usuario responsable.

Los precios aplicados deberán conservarse en la reservación.
13. Limpieza y mantenimiento
Se podrán crear tareas y asignarlas a empleados.

Cada tarea incluirá: - Habitación relacionada. - Tipo de operación. -
Responsable. - Fecha. - Observaciones. - Estado.

Estados: - Pendiente. - En proceso. - Completada.

Una habitación no podrá volver a estar disponible hasta que las
operaciones que impiden su uso hayan sido completadas y se autorice su
habilitación.
14. Dashboard
El panel principal mostrará:
1. Habitaciones disponibles, ocupadas, en limpieza y en mantenimiento.
2. Reservaciones del día.
3. Llegadas y salidas.
4. Ingresos del día.
5. Tareas pendientes.
Los indicadores deberán obtenerse de datos reales de la base de datos.
15. Calendario
Permitirá consultar reservaciones por día, semana y mes.

Deberá mostrar habitaciones, fechas, estados y disponibilidad.
16. Notificaciones
Habrá notificaciones internas para: - Llegadas del día. - Salidas
pendientes. - Habitaciones que requieren limpieza. - Mantenimiento
pendiente. - Reservaciones próximas.

Los avisos respetarán los permisos de cada puesto.
17. Reportes
Se incluirán: - Ocupación. - Reservaciones. - Ingresos. -
Habitaciones. - Servicios. - Actividades del personal.

Se podrán filtrar por día, semana, mes o periodo personalizado.

La exportación será exclusivamente PDF.
18. Auditoría
Se registrarán acciones importantes: - Creación, modificación y
cancelación de reservaciones. - Registro de pagos. - Cambios de
habitaciones. - Cambios de tarifas. - Cambios en servicios. - Creación y
finalización de tareas. - Cambios de usuarios y permisos.

Cada evento conservará usuario, fecha, hora, acción y descripción.

Los empleados no podrán modificar ni eliminar el historial de auditoría.
19. Configuración del hotel
El administrador podrá configurar: - Nombre. - Logotipo. - Dirección. -
Teléfono. - Correo electrónico. - Moneda. - Horarios de check-in y
check-out. - Servicios. - Tarifas.

Configuración regional: - Idioma: español. - Moneda: MXN. - Zona
horaria: America/Mexico_City.
20. Reglas obligatorias para los agentes de OpenCode
Todos los agentes deberán cumplir lo siguiente:
1. Este documento es la referencia funcional principal.
2. No inventar módulos, funciones, reglas de negocio ni permisos.
3. No modificar decisiones aprobadas por el usuario.
4. No implementar funciones fuera del alcance.
5. No crear cuentas ni accesos para huéspedes.
6. No implementar reservaciones automáticas o integraciones externas.
7. No implementar pagos parciales ni pasarelas de pago.
8. No alterar los precios históricos de reservaciones confirmadas.
9. No eliminar reservaciones canceladas ni registros de auditoría.
10. No permitir operaciones que generen asignaciones incompatibles de
    habitaciones.
11. No confiar exclusivamente en las validaciones del frontend: las
    reglas deberán aplicarse también en el backend.
12. No duplicar entidades, endpoints, componentes ni lógica de negocio.
13. Compartir contratos, nombres, tipos, estados y estructuras entre
    frontend y backend.
14. No instalar dependencias, cambiar versiones ni modificar
    configuraciones críticas sin autorización.
15. No modificar ni eliminar archivos o recursos de otros proyectos.
16. No utilizar contenedores Docker existentes de otros proyectos.
17. No exponer credenciales ni incluir archivos .env en Git.
18. Antes de modificar archivos existentes, revisar su contenido y
    dependencias.
19. Ejecutar las pruebas correspondientes antes de declarar una tarea
    terminada.
20. Documentar los cambios realizados y comunicar cualquier bloqueo.
Protocolo de trabajo
Antes de comenzar una tarea, cada agente deberá:
1. Leer este documento.
2. Revisar el estado actual del repositorio.
3. Identificar las dependencias de su tarea.
4. Informar qué archivos necesita crear o modificar.
5. Evitar cambios que afecten trabajo de otros agentes.
Si detecta una contradicción, requisito faltante o decisión no aprobada,
deberá detener esa parte del trabajo y solicitar autorización. No deberá
resolverla inventando una regla.
21. Decisiones técnicas pendientes
Los siguientes aspectos no deben darse por aprobados hasta revisarlos:
- Versiones exactas de NestJS, Prisma y dependencias.
- Diseño definitivo de entidades y relaciones.
- Contratos API compartidos.
- Estrategia de autenticación y sesiones.
- Método de pago específico.
- Biblioteca de gráficas.
- Configuración definitiva de agentes en OpenCode.
- Plataforma de despliegue.
Regla final: ninguna decisión técnica pendiente podrá utilizarse
como justificación para modificar los requisitos funcionales aprobados
por el usuario.