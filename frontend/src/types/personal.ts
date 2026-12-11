import type { Identificador } from './comunes'
import type { RolUsuario } from './roles'

/**
 * Personal del hotel (documento maestro, secciones 6, 8 y 13).
 *
 * PROVISIONAL: el documento maestro describe las cuentas de acceso y los
 * puestos, pero no detalla campos propios del registro de personal. Esta
 * estructura recoge únicamente lo necesario para asignar tareas y vincular la
 * cuenta de acceso; el contrato de API debe confirmarla.
 */
export interface Personal {
  id: Identificador
  nombreCompleto: string
  puesto: RolUsuario
  telefono?: string
  correoElectronico?: string
  /** El administrador puede activar o desactivar cuentas. */
  activo: boolean
  /** Cuenta de acceso vinculada, si el empleado tiene una. */
  usuarioId?: Identificador
}
