/**
 * Catálogo de permisos y permisos por defecto de cada perfil.
 *
 * FUENTE ÚNICA: `docs/coordinacion/propuestas/backend-permisos.md`
 * (aprobada conjuntamente) y las decisiones funcionales cerradas en la
 * bitácora el 2026-12-10:
 * - `notificaciones.ver` se habilita para los cuatro perfiles, filtrando los
 *   avisos según las áreas autorizadas de cada rol.
 * - `dashboard.ver` y `calendario.ver` se habilitan para los cuatro perfiles.
 *
 * REGLAS:
 * - Cada clave corresponde a una operación de negocio concreta, no a una pantalla.
 * - Las claves son inmutables: no se añaden ni renombran sin aprobación y
 *   actualización del contrato compartido.
 * - El backend calcula los permisos efectivos en cada solicitud (permisos del
 *   perfil + concesiones/revocaciones del usuario). Una clave revocada deja de
 *   autorizar de inmediato aunque la sesión siga activa.
 * - Este archivo es dominio puro: no depende de NestJS, Prisma ni PostgreSQL.
 */

import { PERFILES_USUARIO, type PerfilUsuario } from './estados-oficiales.js';

/** Forma de una clave de permiso: `modulo.accion`. */
export const PATRON_CLAVE_PERMISO = /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*)+$/;

/** Catálogo completo de claves de permiso con su descripción funcional. */
export const CATALOGO_PERMISOS = [
  // Autenticación
  { clave: 'auth.sesion', descripcion: 'Consultar la sesión vigente y cerrar la sesión propia.' },
  {
    clave: 'auth.cambiarContrasena',
    descripcion: 'Cambiar la propia contraseña o completar el primer acceso.',
  },

  // Usuarios, roles y permisos
  { clave: 'usuarios.listar', descripcion: 'Consultar cuentas de empleados.' },
  { clave: 'usuarios.crear', descripcion: 'Crear cuentas de empleados.' },
  { clave: 'usuarios.actualizar', descripcion: 'Actualizar datos de una cuenta de empleado.' },
  { clave: 'usuarios.activarDesactivar', descripcion: 'Activar o desactivar cuentas de empleados.' },
  {
    clave: 'usuarios.restablecerContrasena',
    descripcion: 'Restablecer la contraseña de un empleado generando una temporal.',
  },
  { clave: 'usuarios.permisos', descripcion: 'Conceder o revocar permisos efectivos de un empleado.' },
  { clave: 'roles.listar', descripcion: 'Consultar los cuatro perfiles del sistema.' },

  // Huéspedes
  { clave: 'huespedes.listar', descripcion: 'Consultar y buscar huéspedes.' },
  { clave: 'huespedes.crear', descripcion: 'Registrar huéspedes.' },
  { clave: 'huespedes.actualizar', descripcion: 'Actualizar datos de huéspedes.' },

  // Tipos de habitación
  { clave: 'tiposHabitacion.listar', descripcion: 'Consultar tipos de habitación y tarifas.' },
  { clave: 'tiposHabitacion.crear', descripcion: 'Crear tipos de habitación.' },
  { clave: 'tiposHabitacion.actualizar', descripcion: 'Actualizar tipos de habitación.' },
  { clave: 'tiposHabitacion.desactivar', descripcion: 'Activar o desactivar tipos de habitación.' },
  { clave: 'tiposHabitacion.tarifa', descripcion: 'Modificar la tarifa por noche de un tipo de habitación.' },

  // Habitaciones físicas
  { clave: 'habitaciones.listar', descripcion: 'Consultar habitaciones, su tipo y estado operativo.' },
  { clave: 'habitaciones.crear', descripcion: 'Registrar habitaciones físicas.' },
  { clave: 'habitaciones.actualizar', descripcion: 'Actualizar datos de habitaciones físicas.' },
  { clave: 'habitaciones.cambiarEstado', descripcion: 'Cambiar el estado operativo de una habitación.' },
  {
    clave: 'habitaciones.habilitar',
    descripcion: 'Habilitar una habitación cuando las tareas bloqueantes estén completadas.',
  },

  // Reservaciones
  { clave: 'reservaciones.listar', descripcion: 'Consultar el listado de reservaciones.' },
  { clave: 'reservaciones.consultar', descripcion: 'Consultar el detalle y desglose de una reservación.' },
  { clave: 'reservaciones.crear', descripcion: 'Registrar reservaciones manualmente.' },
  { clave: 'reservaciones.modificar', descripcion: 'Modificar reservaciones conservando su historial.' },
  {
    clave: 'reservaciones.cancelar',
    descripcion: 'Cancelar reservaciones con motivo obligatorio y auditoría.',
  },
  { clave: 'reservaciones.historial', descripcion: 'Consultar el historial de cambios de una reservación.' },

  // Recepción y estancias
  { clave: 'recepcion.llegadas', descripcion: 'Consultar llegadas del día.' },
  { clave: 'recepcion.salidas', descripcion: 'Consultar salidas del día.' },
  { clave: 'recepcion.checkin', descripcion: 'Registrar el check-in de una reservación.' },
  { clave: 'recepcion.checkout', descripcion: 'Registrar el check-out y generar la tarea de limpieza.' },

  // Pagos
  { clave: 'pagos.listar', descripcion: 'Consultar pagos registrados.' },
  { clave: 'pagos.registrar', descripcion: 'Registrar el pago completo de una reservación en recepción.' },

  // Servicios adicionales
  { clave: 'servicios.listar', descripcion: 'Consultar el catálogo de servicios adicionales.' },
  { clave: 'servicios.crear', descripcion: 'Crear servicios adicionales.' },
  { clave: 'servicios.actualizar', descripcion: 'Actualizar servicios adicionales.' },
  { clave: 'servicios.desactivar', descripcion: 'Activar o desactivar servicios adicionales.' },

  // Cargos extraordinarios
  { clave: 'cargosExtraordinarios.listar', descripcion: 'Consultar cargos extraordinarios.' },
  { clave: 'cargosExtraordinarios.registrar', descripcion: 'Registrar cargos extraordinarios.' },

  // Tareas de limpieza y mantenimiento
  { clave: 'tareas.listarPropias', descripcion: 'Consultar las tareas asignadas al usuario autenticado.' },
  {
    clave: 'tareas.actualizarPropias',
    descripcion: 'Actualizar el estado de las tareas propias del tipo correspondiente al perfil.',
  },
  { clave: 'tareas.listar', descripcion: 'Consultar todas las tareas de operación.' },
  { clave: 'tareas.crear', descripcion: 'Crear tareas de limpieza o mantenimiento.' },
  { clave: 'tareas.asignar', descripcion: 'Asignar tareas a empleados.' },
  { clave: 'tareas.actualizar', descripcion: 'Actualizar cualquier tarea de operación.' },

  // Consultas transversales
  { clave: 'dashboard.ver', descripcion: 'Consultar el dashboard con datos filtrados por rol.' },
  { clave: 'calendario.ver', descripcion: 'Consultar el calendario de reservaciones y disponibilidad.' },
  { clave: 'notificaciones.ver', descripcion: 'Consultar avisos internos filtrados por rol.' },

  // Reportes: los tres permitidos a Recepción
  { clave: 'reportes.ingresos.ver', descripcion: 'Consultar el reporte de ingresos.' },
  { clave: 'reportes.ocupacion.ver', descripcion: 'Consultar el reporte de ocupación.' },
  { clave: 'reportes.reservaciones.ver', descripcion: 'Consultar el reporte de reservaciones.' },

  // Reportes: exclusivos de Administración
  { clave: 'reportes.habitaciones.ver', descripcion: 'Consultar el reporte de habitaciones.' },
  { clave: 'reportes.servicios.ver', descripcion: 'Consultar el reporte de servicios.' },
  { clave: 'reportes.actividades.ver', descripcion: 'Consultar el reporte de actividades del personal.' },
  { clave: 'reportes.exportarPdf', descripcion: 'Exportar reportes en PDF.' },

  // Auditoría y configuración
  { clave: 'auditoria.ver', descripcion: 'Consultar el historial de auditoría (solo lectura).' },
  { clave: 'configuracionHotel.ver', descripcion: 'Consultar la configuración del hotel.' },
  { clave: 'configuracionHotel.actualizar', descripcion: 'Actualizar la configuración del hotel y sus tarifas.' },
] as const;

/** Unión de todas las claves de permiso válidas. */
export type PermisoClave = (typeof CATALOGO_PERMISOS)[number]['clave'];

/** Lista plana de claves del catálogo. */
export const CLAVES_PERMISO: readonly PermisoClave[] = CATALOGO_PERMISOS.map(
  (permiso) => permiso.clave,
);

/** Descripción legible de cada clave. */
export const DESCRIPCION_PERMISO: Readonly<Record<PermisoClave, string>> = Object.freeze(
  Object.fromEntries(CATALOGO_PERMISOS.map((permiso) => [permiso.clave, permiso.descripcion])),
) as Readonly<Record<PermisoClave, string>>;

/** Verifica si un valor es una clave del catálogo. */
export function esPermisoClave(valor: unknown): valor is PermisoClave {
  return typeof valor === 'string' && (CLAVES_PERMISO as readonly string[]).includes(valor);
}

// ---------------------------------------------------------------------------
// Permisos por defecto de cada perfil (matriz de `backend-permisos.md`)
// ---------------------------------------------------------------------------

/**
 * Recepcionista: huéspedes, reservaciones, check-in, check-out, pagos,
 * cargos extraordinarios, consulta de tareas para verificar bloqueos,
 * habilitación de habitaciones cuando no queden tareas bloqueantes,
 * dashboard, calendario, notificaciones y los tres reportes permitidos.
 */
const PERMISOS_RECEPCIONISTA: readonly PermisoClave[] = [
  'auth.sesion',
  'auth.cambiarContrasena',
  'huespedes.listar',
  'huespedes.crear',
  'huespedes.actualizar',
  'tiposHabitacion.listar',
  'habitaciones.listar',
  'habitaciones.habilitar',
  'reservaciones.listar',
  'reservaciones.consultar',
  'reservaciones.crear',
  'reservaciones.modificar',
  'reservaciones.cancelar',
  'reservaciones.historial',
  'recepcion.llegadas',
  'recepcion.salidas',
  'recepcion.checkin',
  'recepcion.checkout',
  'pagos.listar',
  'pagos.registrar',
  'servicios.listar',
  'cargosExtraordinarios.listar',
  'cargosExtraordinarios.registrar',
  'tareas.listar',
  'dashboard.ver',
  'calendario.ver',
  'notificaciones.ver',
  'reportes.ingresos.ver',
  'reportes.ocupacion.ver',
  'reportes.reservaciones.ver',
];

/**
 * Limpieza: consulta y actualización de sus propias tareas de limpieza,
 * datos mínimos de la habitación asociada, dashboard, calendario y avisos.
 */
const PERMISOS_LIMPIEZA: readonly PermisoClave[] = [
  'auth.sesion',
  'auth.cambiarContrasena',
  'habitaciones.listar',
  'tareas.listarPropias',
  'tareas.actualizarPropias',
  'dashboard.ver',
  'calendario.ver',
  'notificaciones.ver',
];

/** Mantenimiento: igual que Limpieza, limitado a tareas de mantenimiento. */
const PERMISOS_MANTENIMIENTO: readonly PermisoClave[] = [
  'auth.sesion',
  'auth.cambiarContrasena',
  'habitaciones.listar',
  'tareas.listarPropias',
  'tareas.actualizarPropias',
  'dashboard.ver',
  'calendario.ver',
  'notificaciones.ver',
];

/**
 * Permisos por defecto de cada perfil. El Administrador tiene todas las claves
 * del catálogo («acceso completo», documento maestro sección 6).
 */
export const PERMISOS_POR_PERFIL: Readonly<Record<PerfilUsuario, readonly PermisoClave[]>> =
  Object.freeze({
    [PERFILES_USUARIO.ADMINISTRADOR]: CLAVES_PERMISO,
    [PERFILES_USUARIO.RECEPCIONISTA]: Object.freeze(PERMISOS_RECEPCIONISTA),
    [PERFILES_USUARIO.LIMPIEZA]: Object.freeze(PERMISOS_LIMPIEZA),
    [PERFILES_USUARIO.MANTENIMIENTO]: Object.freeze(PERMISOS_MANTENIMIENTO),
  });

/** Devuelve los permisos por defecto del perfil indicado. */
export function permisosPorDefecto(perfil: PerfilUsuario): readonly PermisoClave[] {
  return PERMISOS_POR_PERFIL[perfil];
}

/** El perfil tiene por defecto la clave indicada. */
export function perfilTienePermisoPorDefecto(perfil: PerfilUsuario, clave: PermisoClave): boolean {
  return PERMISOS_POR_PERFIL[perfil].includes(clave);
}
