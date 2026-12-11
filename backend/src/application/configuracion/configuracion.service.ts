import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { DomainError } from '../../domain/common/domain-error.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import { aInstante } from '../../infrastructure/persistence/prisma/mapeos.js'

@Injectable()
export class ConfiguracionService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async obtener(): Promise<Record<string, unknown>> {
    const fila = await this.prisma.configuracionHotel.findUnique({ where: { id: 1 } })
    if (!fila) throw DomainError.noEncontrado('CONFIGURACION_NO_ENCONTRADA', 'La configuración del hotel no existe.')
    return this.aDto(fila)
  }

  async actualizar(datos: {
    nombre?: string
    logotipoRuta?: string | null
    direccion?: string | null
    telefono?: string | null
    correo?: string | null
    horaCheckIn?: string | null
    horaCheckOut?: string | null
  }): Promise<Record<string, unknown>> {
    await this.obtener()
    for (const [campo, patron] of [['horaCheckIn', /^([01]\d|2[0-3]):[0-5]\d$/], ['horaCheckOut', /^([01]\d|2[0-3]):[0-5]\d$/]] as const) {
      const valor = datos[campo]
      if (valor !== undefined && valor !== null && !patron.test(valor)) {
        throw DomainError.datosInvalidos('HORA_INVALIDA', `La ${campo === 'horaCheckIn' ? 'hora de check-in' : 'hora de check-out'} debe tener el formato HH:MM.`)
      }
    }
    const fila = await this.prisma.configuracionHotel.update({
      where: { id: 1 },
      data: {
        ...(datos.nombre !== undefined ? { nombre: datos.nombre.trim() } : {}),
        ...(datos.logotipoRuta !== undefined ? { logotipoRuta: datos.logotipoRuta?.trim() || null } : {}),
        ...(datos.direccion !== undefined ? { direccion: datos.direccion?.trim() || null } : {}),
        ...(datos.telefono !== undefined ? { telefono: datos.telefono?.trim() || null } : {}),
        ...(datos.correo !== undefined ? { correo: datos.correo?.trim() || null } : {}),
        ...(datos.horaCheckIn !== undefined ? { horaCheckIn: datos.horaCheckIn || null } : {}),
        ...(datos.horaCheckOut !== undefined ? { horaCheckOut: datos.horaCheckOut || null } : {}),
      },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.CONFIGURACION_ACTUALIZADA,
      descripcion: 'Se actualizó la configuración del hotel.',
      entidad: ENTIDADES_AUDITADAS.CONFIGURACION_HOTEL,
      entidadId: fila.id,
      detalles: datos as Record<string, unknown>,
    })
    return this.aDto(fila)
  }

  private aDto(fila: {
    id: number
    nombre: string
    logotipoRuta: string | null
    direccion: string | null
    telefono: string | null
    correo: string | null
    moneda: string
    horaCheckIn: string | null
    horaCheckOut: string | null
    idioma: string
    zonaHoraria: string
    actualizadoEn: Date
  }): Record<string, unknown> {
    return {
      id: fila.id,
      nombre: fila.nombre,
      logotipoRuta: fila.logotipoRuta,
      logotipoUrl: fila.logotipoRuta,
      direccion: fila.direccion,
      telefono: fila.telefono,
      correo: fila.correo,
      moneda: fila.moneda,
      horaCheckIn: fila.horaCheckIn,
      horaCheckOut: fila.horaCheckOut,
      idioma: fila.idioma,
      zonaHoraria: fila.zonaHoraria,
      actualizadoEn: aInstante(fila.actualizadoEn),
    }
  }
}
