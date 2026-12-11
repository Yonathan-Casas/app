/**
 * Punto único de importación de los tipos de dominio de Hotel Aurea.
 *
 * Uso preferido en la aplicación:
 *   import type { Reservacion, EstadoReservacion } from '@/types'
 *
 * Los contratos de solicitud y respuesta de la API viven en `@/types/dto` y se
 * exponen en el namespace `dto` para evitar colisiones de nombres:
 *   import type { dto } from '@/types'
 *   const pago: dto.PagoApi
 *
 * Estas definiciones son contratos compartidos: no se modifican sin coordinación
 * con el Orquestador Frontend y el equipo backend.
 */

export type * from './comunes'
export type * from './roles'
export type * from './huespedes'
export type * from './habitaciones'
export type * from './reservaciones'
export type * from './servicios'
export type * from './pagos'
export type * from './personal'
export type * from './tareas'
export type * from './notificaciones'
export type * from './auditoria'
export type * from './configuracion'

/**
 * Namespace de los contratos DTO de la API (`@/types/dto`).
 *
 * Se reexporta como namespace **solo de tipos** para que `Pago` (dominio) y
 * `PagoApi` (API) puedan convivir sin renombrar tipos:
 *   import type { dto } from '@/types'
 *
 * Los catálogos en tiempo de ejecución (`CLAVES_PERMISO`,
 * `METODOS_PAGO_OFICIALES`) se importan directamente de `@/types/dto` para que
 * `@/types` siga siendo un módulo sin efectos en tiempo de ejecución.
 */
import type * as contratosDto from './dto'

export type { contratosDto as dto }