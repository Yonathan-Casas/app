/**
 * Identidad mínima del usuario autenticado que reciben los casos de uso.
 *
 * La resolución de la sesión corresponde al módulo de Autenticación; este
 * contrato solo describe lo que los módulos administrativos necesitan para
 * registrar autoría y aplicar reglas por perfil (por ejemplo, tareas propias).
 */
import type { PerfilUsuario } from '../../domain/common/estados-oficiales.js'

export interface ActorAutenticado {
  /** Identificador del empleado autenticado. */
  readonly usuarioId: number
  /** Perfil oficial del empleado, cuando la sesión lo expone. */
  readonly perfil?: PerfilUsuario
}
