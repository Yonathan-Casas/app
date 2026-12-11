import type { HoraLocal } from './comunes'

/**
 * Configuración del hotel (documento maestro, secciones 19 y 8.7).
 *
 * Solo incluye los valores configurables. Los servicios y las tarifas se
 * administran en sus propios módulos y no se duplican aquí.
 *
 * Idioma, moneda y zona horaria son valores fijos de la configuración
 * regional aprobada; no se ofrecen como opciones libres en la interfaz.
 */
export interface ConfiguracionHotel {
  nombre: string
  /** PROVISIONAL: el documento pide «logotipo»; el formato de almacenamiento está pendiente. */
  logotipoUrl?: string
  direccion: string
  telefono: string
  correoElectronico: string
  moneda: 'MXN'
  idioma: 'es'
  zonaHoraria: 'America/Mexico_City'
  horarioCheckIn: HoraLocal
  horarioCheckOut: HoraLocal
}
