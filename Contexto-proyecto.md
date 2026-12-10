AVISO DE ESTADO --- DOCUMENTO HISTÓRICO
Estado: Documento histórico; no es una fuente vigente de
requisitos.
Fecha de clasificación: 10 de diciembre de 2026.
Fuente de verdad vigente: arquitectura-hotel-aurea.md.

Este archivo conserva el contexto anterior del proyecto Hotel Aurea como
antecedente documental. Su contenido original se mantiene debajo de este
aviso para consulta histórica.
Instrucciones obligatorias para OpenCode y todos los agentes
1. Antes de realizar cualquier tarea, consultar
   arquitectura-hotel-aurea.md.
2. Utilizar exclusivamente el documento maestro vigente y las
   decisiones aprobadas por los orquestadores como fuente de requisitos
   actuales.
3. No utilizar este documento histórico para definir funcionalidades,
   reglas de negocio, roles, permisos, estados, pagos, arquitectura,
   tecnologías o criterios de aceptación.
4. Si este documento contradice el documento maestro, prevalece siempre
   arquitectura-hotel-aurea.md.
5. Si el documento maestro no define un aspecto, solicitar aclaración a
   los orquestadores. No recuperar automáticamente una regla de este
   archivo.
6. No copiar requisitos de este documento a código, contratos API,
   esquemas de base de datos ni instrucciones de agentes sin validarlos
   primero contra la fuente vigente.
7. Este archivo no autoriza cambios, instalaciones, migraciones,
   operaciones sobre bases de datos ni modificaciones de
   infraestructura.
Motivo de conservación
El contenido original puede incluir decisiones que posteriormente
cambiaron, quedaron descartadas o fueron precisadas. Se conserva para
trazabilidad y consulta del historial del proyecto, no para orientar el
desarrollo actual.
CONTENIDO HISTÓRICO ORIGINAL
El texto que sigue se conserva como fue recibido. No debe interpretarse
como especificación vigente.
CONTEXTO DEL PROYECTO --- HOTEL AUREA
1. Descripción general del proyecto
Hotel Aurea es una aplicación web de administración hotelera diseñada
para centralizar y facilitar la gestión de las actividades
administrativas y operativas de un hotel ubicado en Dolores Hidalgo,
Guanajuato.

El proyecto consiste en desarrollar un panel administrativo desde el
cual el administrador podrá consultar, registrar, modificar y supervisar
la información relacionada con el funcionamiento del establecimiento.

La aplicación busca mantener la información organizada en un solo
sistema, mejorar el control de las reservaciones, habitaciones,
huéspedes, servicios, pagos, personal y operaciones, así como reducir
errores de registro, duplicidad de información y problemas de
disponibilidad.

El sistema estará enfocado exclusivamente en la administración interna
del hotel.

No será una página pública para huéspedes ni una plataforma de
reservaciones en línea.
2. Problemática identificada
La administración de un hotel requiere coordinar diferentes actividades
que se encuentran relacionadas entre sí, como la recepción de
reservaciones, asignación de habitaciones, registro de huéspedes,
cobros, servicios adicionales, limpieza y mantenimiento.

Cuando estos procesos se realizan mediante registros manuales o
herramientas independientes, pueden presentarse problemas como:
- Información desactualizada de las reservaciones.
- Dificultad para consultar la disponibilidad real de las
  habitaciones.
- Duplicidad de registros de huéspedes.
- Errores al asignar habitaciones.
- Falta de seguimiento de las operaciones de limpieza y mantenimiento.
- Dificultad para consultar los pagos y movimientos administrativos.
- Falta de información centralizada para supervisar la operación del
  hotel.
Por esta razón, se propone desarrollar una aplicación web administrativa
que permita gestionar estas actividades desde un mismo lugar.
3. Objetivo general
Desarrollar una aplicación web de administración hotelera para Hotel
Aurea que centralice la gestión de reservaciones, huéspedes, tipos de
habitación, habitaciones individuales, servicios, pagos, personal y
operaciones.

El sistema deberá permitir al administrador consultar y actualizar la
información desde un panel único, controlar la disponibilidad de las
habitaciones según las fechas de reservación y su estado operativo, dar
seguimiento a las actividades del hotel y reducir los errores
administrativos.
4. Objetivos específicos
- Centralizar las reservaciones recibidas por diferentes canales.
- Permitir el registro manual de reservaciones solicitadas por
  teléfono o directamente en el hotel.
- Administrar los datos de los huéspedes relacionados con sus
  reservaciones.
- Separar el catálogo de tipos de habitación del inventario de
  habitaciones físicas.
- Definir las tarifas por noche de cada tipo de habitación.
- Validar la disponibilidad según fechas, capacidad y estado
  operativo.
- Administrar los servicios adicionales ofrecidos por el hotel.
- Mostrar el desglose de importes antes de confirmar una reservación.
- Registrar las entradas, salidas y pagos realizados en recepción.
- Gestionar al personal y asignar operaciones de limpieza y
  mantenimiento.
- Proporcionar un dashboard con indicadores y actividad general.
- Generar reportes administrativos y conservar un historial de
  acciones importantes.
5. Alcance de la aplicación
La primera versión de Hotel Aurea abarcará exclusivamente la
administración centralizada del hotel mediante un panel web.

El sistema incluirá:
- Acceso administrativo.
- Dashboard.
- Tipos de habitación y habitaciones individuales.
- Gestión de huéspedes.
- Administración de reservaciones.
- Recepción y estancias.
- Servicios adicionales.
- Registro de pagos realizados en recepción.
- Gestión de personal.
- Operaciones de limpieza y mantenimiento.
- Reportes.
- Auditoría.
5.1 Funcionalidades fuera del alcance
No se desarrollarán las siguientes funcionalidades:
- Portal público para huéspedes.
- Registro o creación de cuentas para huéspedes.
- Inicio de sesión de huéspedes.
- Reservaciones realizadas directamente por clientes desde la
  aplicación.
- Pasarela de pagos en línea.
- Transferencias bancarias integradas.
- Procesamiento automático de pagos.
- Sincronización automática con Booking u otras plataformas externas.
- Aplicación móvil independiente.
- Integración con proveedores externos de facturación electrónica.
- Panel independiente para el personal operativo.
Las reservaciones recibidas por otros canales podrán consultarse y
administrarse desde el panel. También podrán registrarse manualmente
cuando se reciban por teléfono o directamente en el hotel.
6. Usuarios y administración del sistema
La aplicación estará orientada al uso administrativo.
Administrador
Será el usuario autorizado para acceder al panel y gestionar la
información del hotel.

Podrá realizar las operaciones correspondientes a los módulos
disponibles, consultar indicadores, administrar reservaciones, gestionar
habitaciones, registrar pagos realizados en recepción y supervisar las
operaciones.
Huéspedes
Los huéspedes serán registros administrativos relacionados con las
reservaciones y estancias.

No tendrán cuentas de usuario, contraseñas ni acceso al panel.
Personal del hotel
El personal se registrará en el sistema para identificar responsables y
permitir la asignación y seguimiento de actividades de limpieza y
mantenimiento.

En esta primera versión no contará con un panel independiente. Su
información y operaciones serán administradas desde el panel
administrativo.
7. Módulos funcionales de la aplicación
7.1 Módulo de acceso y administración
Permitirá controlar el acceso al panel administrativo y administrar los
parámetros generales del sistema.

Funcionalidades:
- Inicio de sesión del administrador.
- Cierre de sesión.
- Validación segura de credenciales.
- Protección de rutas administrativas.
- Administración de parámetros generales.
- Registro de actividades administrativas relevantes.
El sistema no permitirá el registro público de usuarios ni la creación
de cuentas para huéspedes.
7.2 Dashboard administrativo
Será la pantalla principal después del inicio de sesión.

Su finalidad será mostrar un resumen de la operación del hotel mediante
indicadores obtenidos de los registros existentes en el sistema.

Funcionalidades:
- Resumen de habitaciones disponibles.
- Resumen de habitaciones ocupadas.
- Resumen de habitaciones en limpieza.
- Resumen de habitaciones en mantenimiento.
- Consulta de reservaciones próximas.
- Consulta de llegadas y salidas del día.
- Reservaciones nuevas, modificadas y canceladas.
- Resumen de pagos registrados en un periodo.
- Operaciones pendientes, en proceso y completadas.
- Accesos a los módulos administrativos.
Los indicadores deberán reflejar la información real almacenada en la
base de datos.
7.3 Módulo de tipos de habitación y habitaciones
Este módulo permitirá administrar por separado los tipos de habitación y
las habitaciones físicas del hotel.

Tipos de habitación

Cada tipo de habitación podrá contener:
- Nombre.
- Descripción.
- Instrucciones o información relevante.
- Capacidad máxima.
- Tarifa por noche.
- Características.
- Información sobre camas, baño y equipamiento.
Funcionalidades:
- Alta de tipos de habitación.
- Consulta.
- Modificación.
- Baja lógica.
- Administración de tarifas y características.
Habitaciones individuales

Cada habitación física tendrá:
- Identificador o número.
- Tipo de habitación al que pertenece.
- Estado operativo.
- Historial de reservaciones.
- Historial de operaciones.
Funcionalidades:
- Registro de habitaciones.
- Consulta.
- Modificación.
- Asignación a un tipo existente.
- Consulta de disponibilidad.
- Actualización del estado operativo.
Un tipo de habitación podrá relacionarse con varias habitaciones
físicas, pero cada habitación individual pertenecerá a un solo tipo.
7.4 Módulo de huéspedes
Permitirá conservar y administrar la información de los huéspedes
relacionados con las reservaciones y estancias.

Funcionalidades:
- Registro de huéspedes.
- Actualización de información.
- Búsqueda y consulta.
- Vinculación con una o varias reservaciones.
- Consulta del historial de estancias.
- Consulta de cargos relacionados.
- Validación de información para reducir registros duplicados.
Los huéspedes serán únicamente registros administrativos y no tendrán
credenciales de acceso.
7.5 Módulo de reservaciones
Permitirá consultar, registrar y administrar las reservaciones del
hotel.

El sistema contemplará dos formas de incorporación:
1. Reservaciones recibidas desde otros canales.
2. Reservaciones capturadas manualmente por el administrador cuando se
   reciban por teléfono o directamente en el hotel.
Funcionalidades:
- Consulta y búsqueda de reservaciones.
- Registro manual.
- Actualización de información.
- Modificación de reservaciones.
- Cancelación de reservaciones.
- Validación de fechas.
- Validación de capacidad.
- Validación de disponibilidad.
- Asignación de tipo de habitación.
- Asignación de habitación individual.
- Consulta del estado de la reservación.
- Consulta del historial de cambios.
Flujo administrativo de registro de reservación

El registro manual deberá seguir un flujo continuo y comprensible para
evitar que el administrador tenga que regresar repetidamente entre
módulos.

El proceso será:
1. Capturar o seleccionar los datos del huésped.
2. Indicar las fechas de entrada y salida.
3. Indicar la cantidad de personas.
4. Consultar los tipos de habitación y habitaciones que cumplen con la
   capacidad y disponibilidad.
5. Seleccionar la habitación que se asignará.
6. Agregar los servicios adicionales solicitados, cuando corresponda.
7. Mostrar el desglose de noches, tarifa aplicada, servicios, cargos y
   total.
8. Revisar la información capturada.
9. Confirmar la operación.
10. Guardar la reservación confirmada y actualizar la disponibilidad.
La información capturada durante el flujo deberá mantenerse
temporalmente hasta que el administrador confirme la operación.

No se deberá guardar una reservación incompleta como si estuviera
confirmada.

Antes de confirmar se deberá mostrar un resumen de los datos y los
importes.
7.6 Módulo de recepción y estancias
Permitirá administrar las entradas y salidas de los huéspedes y
consultar las reservaciones relacionadas con la operación diaria.

Funcionalidades:
- Consulta de llegadas.
- Consulta de salidas.
- Registro de check-in.
- Registro de check-out.
- Consulta de datos de la reservación.
- Consulta de datos del huésped.
- Actualización del estado de la estancia.
- Generación de una operación de limpieza al completar el check-out.
El check-in deberá validar que exista una reservación aplicable y una
habitación asignada.

El check-out deberá cerrar la estancia y generar la necesidad de
limpieza de la habitación.
7.7 Módulo de servicios adicionales
Permitirá administrar el catálogo de servicios que ofrece el hotel y
asociarlos con una reservación o estancia.

Algunos ejemplos de servicios son:
- Desayuno.
- Transporte.
- Estacionamiento.
- Servicio a la habitación.
- Solicitudes de productos o artículos.
Cada servicio deberá contener:
- Nombre.
- Descripción.
- Precio.
- Modalidad de cobro.
La modalidad de cobro podrá ser por persona, por noche, por habitación o
por solicitud, según la configuración del servicio.

Funcionalidades:
- Alta de servicios.
- Consulta del catálogo.
- Modificación.
- Selección de servicios durante la gestión de una reservación.
- Registro de cantidades o datos necesarios.
- Cálculo del importe según la modalidad configurada.
- Presentación de los servicios en el desglose previo a la
  confirmación.
El sistema no deberá asumir que todos los servicios se cobran de la
misma manera.
7.8 Módulo de pagos
Permitirá registrar y consultar exclusivamente los pagos realizados
presencialmente en la recepción del hotel.

Su finalidad será mantener un control administrativo de los cobros
relacionados con las reservaciones y estancias.

Funcionalidades:
- Registro de pagos realizados en recepción.
- Asociación del pago con su reservación o estancia correspondiente.
- Consulta del historial de pagos.
- Visualización del desglose de conceptos.
- Consulta de tarifas de habitación.
- Consulta del número de noches.
- Consulta de servicios adicionales.
- Consulta de descuentos o cargos aplicables.
- Visualización del total.
- Identificación de pagos pendientes, parciales o liquidados.
- Consulta de movimientos para reportes administrativos.
Regla de funcionamiento de los pagos

Todos los pagos se realizarán directamente en la recepción del hotel.

La aplicación únicamente permitirá registrar y consultar los cobros
realizados presencialmente.

No contará con pagos en línea, transferencias bancarias integradas,
pasarelas de pago ni procesamiento electrónico de cobros.

No se deberán agregar otras modalidades de pago dentro de la aplicación.
7.9 Módulo de operaciones y mantenimiento
Permitirá registrar, asignar, consultar y actualizar las tareas
relacionadas con las habitaciones.

Las operaciones podrán ser de:
- Limpieza.
- Mantenimiento.
- Inspección.
Cada operación deberá estar relacionada con una habitación y conservar
información sobre:
- Tipo de operación.
- Responsable.
- Fecha.
- Observaciones.
- Instrucciones.
- Estado.
Funcionalidades:
- Registro de operaciones.
- Asignación de operaciones a personal.
- Consulta de tareas.
- Actualización de estados.
- Seguimiento de tareas pendientes.
- Seguimiento de tareas en proceso.
- Seguimiento de tareas completadas.
- Consulta del historial de operaciones por habitación.
Regla importante de disponibilidad

Cuando se realice un check-out, el sistema deberá generar o dejar
registrada una operación de limpieza pendiente.

La habitación permanecerá fuera de disponibilidad mientras tenga una
operación de limpieza o mantenimiento que impida su uso.

Solamente podrá habilitarse nuevamente cuando la operación
correspondiente esté completada y su estado permita utilizarla.
7.10 Módulo de personal
Permitirá al administrador mantener los datos del personal que participa
en las actividades del hotel.

La información se utilizará para identificar responsables y asignar
operaciones.

Funcionalidades:
- Registro de personal.
- Consulta.
- Actualización de datos.
- Consulta de operaciones asignadas.
- Seguimiento de tareas pendientes.
- Seguimiento de tareas completadas.
El personal no contará con un panel independiente en esta primera
versión.
7.11 Módulo de reportes
Permitirá consultar información resumida de la actividad del hotel
mediante filtros por fechas y categorías.

Los reportes deberán generarse a partir de los datos registrados en los
módulos del sistema.

Funcionalidades:
- Reporte de reservaciones por periodo y estado.
- Reporte de ocupación y disponibilidad.
- Reporte de ingresos y pagos registrados.
- Reporte de servicios adicionales.
- Reporte de cancelaciones y modificaciones.
- Reporte de operaciones de limpieza y mantenimiento.
7.12 Módulo de auditoría
Permitirá conservar un registro de las acciones administrativas
relevantes.

Se deberán contemplar acciones como:
- Modificaciones de reservaciones.
- Cambios de habitación.
- Cancelaciones.
- Ajustes de tarifas.
- Registros de pagos.
- Cambios en los estados de las operaciones.
Cuando corresponda, se almacenará:
- Fecha y hora.
- Usuario que realizó la acción.
- Descripción del cambio.
- Información relacionada con la operación.
8. Reglas de negocio generales
Las siguientes reglas deberán respetarse en todos los módulos:
1. Una habitación física debe pertenecer a un tipo de habitación
   existente.
2. Un tipo de habitación podrá relacionarse con varias habitaciones
   físicas.
3. Cada tipo de habitación tendrá su propia tarifa por noche.
4. La disponibilidad deberá validarse considerando las fechas de
   reservación y el estado operativo de la habitación.
5. No se permitirán asignaciones incompatibles ni conflictos de
   disponibilidad.
6. Una reservación no estará confirmada hasta que el administrador
   complete el flujo y confirme la operación.
7. Antes de confirmar una reservación se deberá mostrar el desglose de
   importes.
8. Los servicios adicionales deberán calcularse según su modalidad de
   cobro configurada.
9. Los huéspedes serán registros administrativos y no usuarios del
   sistema.
10. El check-out deberá generar una operación de limpieza pendiente.
11. Una habitación en limpieza o mantenimiento que impida su uso no
    podrá asignarse nuevamente.
12. Una habitación solo podrá habilitarse cuando la operación
    correspondiente esté completada y su estado permita utilizarla.
13. Los pagos se realizarán presencialmente en recepción.
14. La aplicación únicamente permitirá registrar y consultar los pagos
    realizados en recepción.
15. No se deberán implementar pagos en línea ni otras modalidades de
    pago.
16. Los cambios realizados en un módulo deberán mantener la consistencia
    de la información relacionada con los demás módulos.
17. Las operaciones administrativas relevantes deberán conservar un
    historial cuando corresponda.
9. Arquitectura y tecnologías del proyecto
La aplicación seguirá una arquitectura cliente-servidor, separando las
responsabilidades del frontend, backend y base de datos.

La organización tecnológica prevista para el proyecto es la siguiente:
9.1 Frontend
- React.
- Vite.
- TypeScript.
- Tailwind CSS.
- React Router.
- Animate.css, cuando corresponda al diseño existente.
- Montserrat como tipografía de la interfaz.
- Google Fonts Icons para iconografía, cuando corresponda.
El frontend será responsable de mostrar las interfaces administrativas,
formularios, tablas, filtros, paneles, navegación y validaciones de
interacción.
9.2 Backend
- NestJS.
- TypeScript.
- Prisma ORM.
El backend será responsable de procesar las solicitudes, aplicar las
reglas de negocio, validar la información, controlar el acceso y
comunicarse con la base de datos.
9.3 Base de datos
- PostgreSQL 16.
- Docker Desktop para el entorno local.
- Prisma para la administración del esquema y las consultas.
La base de datos deberá almacenar la información de los módulos y
mantener correctamente sus relaciones y restricciones.
9.4 Herramientas de desarrollo
- Visual Studio Code.
- OpenCode como herramienta de asistencia para el desarrollo mediante
  agentes.
- Git para el control de versiones.
- Docker Desktop para el entorno local de PostgreSQL.
Importante: las tecnologías y versiones indicadas representan el
stack previsto para el proyecto. Antes de modificar o instalar
dependencias, los agentes deberán revisar la configuración y las
versiones realmente existentes.

No deberán sustituir tecnologías, crear configuraciones duplicadas ni
cambiar versiones sin autorización.
10. Organización de los agentes de inteligencia artificial
El proyecto cuenta con una carpeta agents organizada en dos grupos
principales.
10.1 Agentes de backend
Ubicación: agents/backend/

Los agentes se encuentran organizados de la siguiente manera:
- 01-orquestador-backend.md: coordina el trabajo de los agentes de
  backend y organiza su ejecución.
- 02-arquitecto-backend.md: define y desarrolla la arquitectura del
  backend.
- 03-base-datos-backend.md: diseña y administra la estructura de
  PostgreSQL mediante Prisma.
- 04-autenticacion-backend.md: desarrolla la autenticación y
  protección del acceso administrativo.
- 05-dashboard-backend.md: desarrolla los indicadores y estadísticas
  del dashboard.
- 06-crud-backend.md: desarrolla las operaciones de consulta,
  registro, modificación y eliminación lógica cuando corresponda.
- 07-integracion-backend.md: integra los módulos, servicios,
  dependencias y endpoints del backend.
- 08-despliegue-backend.md: prepara el backend para su despliegue en
  producción.
10.2 Agentes de frontend
Ubicación: agents/frontend/

Los agentes se encuentran organizados de la siguiente manera:
- 01-orquestador.md: coordina el trabajo de los agentes de frontend.
- 02-arquitecto.md: organiza la arquitectura y estructura del
  frontend.
- 03-ui.md: desarrolla la interfaz visual y sus componentes.
- 04-autenticación.md: desarrolla las pantallas y flujos de acceso
  administrativo.
- 05-dashboard.md: desarrolla la pantalla principal y sus
  indicadores.
- 06-crud.md: desarrolla las interfaces para gestionar los
  registros.
- 07-flujo de usuarios.md: organiza los procesos y recorridos dentro
  del panel administrativo.
- 08-navegacion.md: desarrolla la navegación entre módulos.
- 09-qa.md: realiza pruebas y revisiones de calidad del frontend.
- 10-integrador api.md: conecta el frontend con los endpoints del
  backend.
Cada agente deberá respetar este documento, las reglas de negocio y las
instrucciones de los demás agentes con los que necesite integrarse.

Los nombres y responsabilidades descritos sirven como referencia para
identificar los archivos existentes. Antes de ejecutar un agente, se
deberá leer su contenido completo.
11. Reglas para OpenCode y los agentes
OpenCode deberá utilizar este documento como referencia general del
proyecto.

Antes de comenzar cualquier tarea deberá:
1. Analizar la estructura actual del proyecto.
2. Leer este documento de contexto.
3. Revisar el contenido de los agentes relacionados con la tarea.
4. Identificar las tecnologías y dependencias realmente instaladas.
5. Revisar las configuraciones existentes.
6. Identificar las conexiones y servicios existentes.
7. Presentar un plan de trabajo antes de realizar cambios importantes.
Reglas de protección del proyecto
- No eliminar archivos existentes sin autorización.
- No reemplazar configuraciones existentes sin revisar sus
  dependencias.
- No crear proyectos duplicados de frontend o backend.
- No instalar dependencias sin justificar su necesidad.
- No ejecutar migraciones destructivas.
- No borrar ni reiniciar la base de datos sin autorización.
- No modificar datos existentes sin autorización.
- No cambiar la tecnología principal del proyecto.
- No inventar módulos o funcionalidades fuera del alcance.
- No desarrollar un portal público para huéspedes.
- No crear cuentas de acceso para huéspedes.
- No agregar pagos en línea ni modalidades de pago distintas al
  registro en recepción.
- No implementar integraciones externas que estén fuera del alcance.
- Mantener la coherencia entre frontend, backend y base de datos.
- Mantener las validaciones y mensajes de error consistentes.
- Documentar los cambios realizados.
- Comprobar el funcionamiento de las funcionalidades antes de
  considerarlas terminadas.
Cuando exista una duda sobre una regla de negocio o una configuración,
el agente deberá detenerse y solicitar aclaración antes de tomar una
decisión que pueda afectar el proyecto.
12. Pruebas y criterios de calidad
La aplicación deberá comprobarse mediante pruebas progresivas.
12.1 Pruebas del frontend
- Verificar que las pantallas se visualicen correctamente.
- Comprobar la navegación entre módulos.
- Revisar formularios y validaciones.
- Comprobar filtros y búsquedas.
- Verificar que los mensajes de error y confirmación sean claros.
- Comprobar que las acciones administrativas funcionen correctamente.
12.2 Pruebas del backend
- Verificar que los endpoints respondan correctamente.
- Comprobar las validaciones de datos.
- Revisar el manejo de errores.
- Verificar las reglas de negocio.
- Comprobar la protección de rutas administrativas.
12.3 Pruebas de base de datos
- Comprobar la conexión con PostgreSQL.
- Verificar las relaciones entre las tablas.
- Revisar las restricciones de integridad.
- Comprobar el registro, consulta y actualización de datos.
- Verificar que los cambios se conserven correctamente.
12.4 Pruebas funcionales
- Inicio y cierre de sesión.
- Registro y consulta de huéspedes.
- Administración de tipos de habitación.
- Administración de habitaciones individuales.
- Registro y modificación de reservaciones.
- Validación de disponibilidad.
- Registro de servicios adicionales.
- Visualización del desglose de importes.
- Registro de pagos realizados en recepción.
- Consulta del historial de pagos.
- Check-in y check-out.
- Generación de operaciones de limpieza.
- Actualización de operaciones de mantenimiento.
- Consulta de reportes.
- Registro de acciones de auditoría.
12.5 Pruebas de integración
Comprobar que frontend, backend y base de datos trabajen correctamente
en conjunto.

Verificar que los datos registrados desde las interfaces se almacenen y
consulten correctamente y que los cambios realizados en un módulo se
reflejen en los módulos relacionados.
12.6 Pruebas de despliegue
- Verificar la configuración de producción.
- Comprobar las variables de entorno.
- Verificar la conexión con la base de datos de producción.
- Ejecutar las migraciones correspondientes de forma controlada.
- Comprobar el inicio del backend.
- Comprobar la carga del frontend.
- Verificar los endpoints principales.
- Realizar pruebas funcionales en el entorno desplegado.
Ninguna funcionalidad deberá considerarse terminada únicamente porque el
código haya sido generado. Deberá comprobarse su funcionamiento.
13. Despliegue de la aplicación
El objetivo final será preparar y desplegar la aplicación para que pueda
utilizarse en un entorno de producción.

El despliegue deberá contemplar:
- Preparación del frontend.
- Preparación del backend.
- Configuración de variables de entorno.
- Configuración de la base de datos PostgreSQL.
- Aplicación controlada de migraciones.
- Configuración de la comunicación entre frontend y backend.
- Verificación de los endpoints.
- Pruebas de funcionamiento después del despliegue.
La plataforma específica de despliegue se seleccionará posteriormente.

No se deberán inventar credenciales, claves secretas ni configuraciones
de producción.
14. Documentación del desarrollo
Durante el desarrollo se deberá conservar información sobre:
- Arquitectura implementada.
- Tecnologías utilizadas.
- Responsabilidades de los agentes.
- Módulos desarrollados.
- Relaciones de la base de datos.
- Endpoints implementados.
- Reglas de negocio.
- Pruebas realizadas.
- Errores encontrados y soluciones aplicadas.
- Configuración del entorno de desarrollo.
- Procedimiento de despliegue.
Esta documentación permitirá explicar el funcionamiento de la
aplicación, justificar las decisiones técnicas y presentar el trabajo
realizado.
15. Objetivo final del proyecto
Obtener una aplicación web administrativa funcional, integrada, segura y
organizada que permita centralizar la operación de Hotel Aurea.

El sistema deberá permitir al administrador gestionar los módulos desde
un solo panel, consultar información confiable, controlar la
disponibilidad de las habitaciones, registrar reservaciones y pagos
realizados en recepción, supervisar las operaciones del hotel y
consultar reportes administrativos.

La aplicación deberá mantener coherencia entre frontend, backend y base
de datos, respetando las reglas de negocio y el alcance definido para la
primera versión.