/**
 * Servicio de Configuración del hotel (`/api/configuracion-hotel`).
 *
 * Fuente: `backend-contratos-api.md`, sección 4. El logotipo es una URL de
 * texto (`logotipoRuta`); no se suben binarios en esta versión. Los cambios de
 * tarifa se registran además como eventos de tarifa en el backend.
 */

import type {
  ConfiguracionHotelApi,
  SolicitudActualizarConfiguracionHotel,
} from '@/types/dto'
import { clienteHttp } from './http'

export const configuracionService = {
  /** `GET /api/configuracion-hotel` (`configuracionHotel.ver`). */
  obtener(): Promise<ConfiguracionHotelApi> {
    return clienteHttp.get<ConfiguracionHotelApi>('/configuracion-hotel')
  },

  /** `PATCH /api/configuracion-hotel` (`configuracionHotel.actualizar`). */
  actualizar(solicitud: SolicitudActualizarConfiguracionHotel): Promise<ConfiguracionHotelApi> {
    return clienteHttp.patch<ConfiguracionHotelApi>('/configuracion-hotel', solicitud)
  },
}
