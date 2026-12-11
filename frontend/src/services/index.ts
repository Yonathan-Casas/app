/**
 * Punto único de consumo de los servicios de la API (`@/services`).
 *
 * Contratos: `docs/coordinacion/propuestas/backend-contratos-api.md`, aprobado
 * conjuntamente. Todos los servicios reutilizan el mismo cliente HTTP
 * (`./http`), que centraliza la sesión por cookie, el token CSRF, la URL base
 * `/api`, la serialización y el sobre de error `ErrorApi`.
 *
 * Regla de capas: los componentes y hooks consumen estos servicios; nunca
 * construyen URLs ni llaman a `fetch` directamente.
 */

export * from './http'

export { authService } from './auth.service'
export { huespedesService } from './huespedes.service'
export { habitacionesService, tiposHabitacionService } from './habitaciones.service'
export type { FiltrosTiposHabitacion } from './habitaciones.service'
export { reservacionesService } from './reservaciones.service'
export { recepcionService } from './recepcion.service'
export type { FiltrosLlegadasSalidas } from './recepcion.service'
export { pagosService } from './pagos.service'
export type { FiltrosCargosExtraordinarios } from './pagos.service'
export { serviciosService } from './servicios.service'
export { tareasService } from './tareas.service'
export type { FiltrosTareasPropias } from './tareas.service'
export { dashboardService } from './dashboard.service'
export { calendarioService } from './calendario.service'
export { notificacionesService } from './notificaciones.service'
export { reportesService } from './reportes.service'
export type { MapaReportes } from './reportes.service'
export { auditoriaService } from './auditoria.service'
export { usuariosService } from './usuarios.service'
export { configuracionService } from './configuracion.service'
