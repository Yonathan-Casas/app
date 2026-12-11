/**
 * Casos de uso del módulo de Huéspedes.
 *
 * Reglas aplicadas (documento maestro, sección 7):
 * - Nombre completo y teléfono obligatorios; correo, tipo y número de
 *   documento opcionales.
 * - Los huéspedes NO son usuarios del sistema: este módulo no crea cuentas ni
 *   credenciales.
 * - No se impone unicidad de teléfono, correo ni documento (no existe regla
 *   aprobada de duplicados).
 * - Los registros no se eliminan; si el huésped tiene historial, sus
 *   reservaciones se conservan y se consultan en el detalle.
 * - No se audita: el catálogo de acciones de auditoría no contempla altas o
 *   cambios de huéspedes (sección 18 del maestro).
 */

import { Inject, Injectable } from '@nestjs/common'

import { DomainError } from '../../domain/common/domain-error.js'
import { HUESPEDES_PORT, type HuespedesPort } from './huespedes.port.js'
import type {
  DatosActualizarHuesped,
  DatosCrearHuesped,
  FiltrosHuespedes,
  HuespedDetalleDto,
  HuespedDto,
} from './huespedes.types.js'

@Injectable()
export class HuespedesService {
  constructor(@Inject(HUESPEDES_PORT) private readonly repositorio: HuespedesPort) {}

  async listar(filtros: FiltrosHuespedes): Promise<{ datos: HuespedDto[]; total: number }> {
    const resultado = await this.repositorio.listar(filtros)
    return { datos: resultado.filas, total: resultado.total }
  }

  async obtener(id: number): Promise<HuespedDetalleDto> {
    const huesped = await this.repositorio.obtener(id)
    if (!huesped) {
      throw DomainError.noEncontrado('HUESPED_NO_ENCONTRADO', 'El huésped solicitado no existe.')
    }
    return huesped
  }

  async crear(datos: DatosCrearHuesped): Promise<HuespedDto> {
    return this.repositorio.crear(this.normalizarAlta(datos))
  }

  async actualizar(id: number, datos: DatosActualizarHuesped): Promise<HuespedDto> {
    const normalizados = this.normalizarCambio(datos)
    if (Object.keys(normalizados).length === 0) {
      throw DomainError.datosInvalidos(
        'SIN_CAMBIOS',
        'La solicitud no contiene campos para actualizar.',
      )
    }
    const huesped = await this.repositorio.actualizar(id, normalizados)
    if (!huesped) {
      throw DomainError.noEncontrado('HUESPED_NO_ENCONTRADO', 'El huésped solicitado no existe.')
    }
    return huesped
  }

  /** Normaliza textos y convierte cadenas vacías opcionales en `null`. */
  private normalizarAlta(datos: DatosCrearHuesped): DatosCrearHuesped {
    return {
      nombreCompleto: datos.nombreCompleto.trim(),
      telefono: datos.telefono.trim(),
      correo: this.textoOpcional(datos.correo),
      tipoDocumento: this.textoOpcional(datos.tipoDocumento),
      numeroDocumento: this.textoOpcional(datos.numeroDocumento),
    }
  }

  private normalizarCambio(datos: DatosActualizarHuesped): DatosActualizarHuesped {
    const resultado: DatosActualizarHuesped = {}
    if (datos.nombreCompleto !== undefined) {
      resultado.nombreCompleto = datos.nombreCompleto.trim()
    }
    if (datos.telefono !== undefined) {
      resultado.telefono = datos.telefono.trim()
    }
    if (datos.correo !== undefined) {
      resultado.correo = this.textoOpcional(datos.correo)
    }
    if (datos.tipoDocumento !== undefined) {
      resultado.tipoDocumento = this.textoOpcional(datos.tipoDocumento)
    }
    if (datos.numeroDocumento !== undefined) {
      resultado.numeroDocumento = this.textoOpcional(datos.numeroDocumento)
    }
    return resultado
  }

  private textoOpcional(valor: string | null | undefined): string | null {
    if (valor === undefined || valor === null) return null
    const limpio = valor.trim()
    return limpio.length > 0 ? limpio : null
  }
}
