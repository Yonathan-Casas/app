import type { FechaHoraISO, Identificador } from './comunes'

/**
 * Módulos administrativos aprobados (documento maestro, sección 5).
 * Se usan para clasificar permisos, no como rutas.
 */
export type ModuloSistema =
  | 'dashboard'
  | 'reservaciones'
  | 'huespedes'
  | 'habitaciones'
  | 'recepcion'
  | 'pagos'
  | 'limpieza'
  | 'personal'
  | 'servicios'
  | 'reportes'
  | 'configuracion'
  | 'notificaciones'
  | 'auditoria'

/**
 * Perfiles iniciales (documento maestro, sección 6).
 * Los nombres deben conservarse exactamente como están aprobados.
 */
export type RolUsuario =
  | 'Administrador'
  | 'Recepcionista'
  | 'Limpieza'
  | 'Mantenimiento'

/**
 * Permiso personalizable por el administrador (documento maestro, sección 6).
 *
 * PROVISIONAL: el catálogo de permisos y sus códigos estables se definirán en
 * el contrato de autenticación. Estos campos describen la estructura, no el
 * catálogo definitivo.
 */
export interface Permiso {
  id: Identificador
  /** Código estable del permiso; su nomenclatura está pendiente. */
  codigo: string
  descripcion: string
  modulo: ModuloSistema
}

/**
 * Usuario del sistema: empleado autorizado que inicia sesión.
 *
 * No debe confundirse con `Huesped`, que no tiene credenciales de acceso.
 */
export interface UsuarioSistema {
  id: Identificador
  nombreCompleto: string
  rol: RolUsuario
  /** Permisos personalizados por el administrador (sección 6). */
  permisos: Permiso[]
  /** El administrador puede activar o desactivar cuentas. */
  activo: boolean
  /**
   * El sistema entrega una contraseña temporal y exige establecer una
   * contraseña personal en el primer acceso (sección 6).
   */
  debeCambiarContrasena: boolean
  /**
   * PROVISIONAL: identificador de acceso. El contrato de autenticación
   * definirá si el acceso es por correo electrónico, usuario u otro medio.
   */
  correoElectronico?: string
  creadoEn?: FechaHoraISO
  actualizadoEn?: FechaHoraISO
}
