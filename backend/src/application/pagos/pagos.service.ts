import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { construirPagina, type Pagina } from '../common/paginacion.js'
import { DomainError } from '../../domain/common/domain-error.js'
import { ESTADOS_RESERVACION } from '../../domain/common/estados-oficiales.js'
import {
  esImportePositivo,
  normalizarImporte,
  restarImportes,
  sumarImportes,
} from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import {
  aEstadoReservacion,
  aFechaCalendarioDesdeDate,
  aImporte,
  aInstante,
  aMetodoPago,
  aMetodoPagoPrisma,
} from '../../infrastructure/persistence/prisma/mapeos.js'

@Injectable()
export class PagosService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
  ) {}

  async listar(filtros: {
    pagina: number
    porPagina: number
    reservacionId?: number
    desde?: string
    hasta?: string
  }): Promise<Pagina<Record<string, unknown>>> {
    const where: Record<string, unknown> = {}
    if (filtros.reservacionId) where.reservacionId = filtros.reservacionId
    if (filtros.desde || filtros.hasta) {
      where.fechaHora = {
        ...(filtros.desde ? { gte: new Date(`${filtros.desde}T00:00:00Z`) } : {}),
        ...(filtros.hasta ? { lte: new Date(`${filtros.hasta}T23:59:59.999Z`) } : {}),
      }
    }
    const [filas, total] = await Promise.all([
      this.prisma.pago.findMany({
        where,
        include: { usuarioResponsable: true, reservacion: true },
        orderBy: { fechaHora: 'desc' },
        skip: (filtros.pagina - 1) * filtros.porPagina,
        take: filtros.porPagina,
      }),
      this.prisma.pago.count({ where }),
    ])
    return construirPagina(
      filas.map((fila) => this.aPagoDto(fila)),
      total,
      filtros.pagina,
      filtros.porPagina,
    )
  }

  async registrar(
    solicitud: { reservacionId: number; importe: string; metodoPago: string; momento: string },
    usuarioId: number,
  ): Promise<Record<string, unknown>> {
    if (!esImportePositivo(solicitud.importe)) {
      throw DomainError.datosInvalidos('IMPORTE_INVALIDO', 'El importe debe ser mayor que cero.')
    }
    const reservacion = await this.prisma.reservacion.findUnique({
      where: { id: solicitud.reservacionId },
      include: { pagos: true, cargos: true },
    })
    if (!reservacion) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')
    if (aEstadoReservacion(reservacion.estado) === ESTADOS_RESERVACION.CANCELADA) {
      throw DomainError.operacionNoPermitida('RESERVACION_CANCELADA', 'No se pueden registrar pagos de una reservación cancelada.')
    }

    const cargos = sumarImportes(...reservacion.cargos.map((cargo) => aImporte(cargo.importe)))
    const pagado = sumarImportes(...reservacion.pagos.map((pago) => aImporte(pago.importe)))
    const total = sumarImportes(aImporte(reservacion.totalAcordado), cargos)
    const pendiente = restarImportes(total, pagado)

    if (Number(pendiente) <= 0) {
      throw DomainError.operacionNoPermitida('RESERVACION_PAGADA', 'La reservación ya está pagada en su totalidad.')
    }
    const importe = normalizarImporte(solicitud.importe)
    if (restarImportes(pendiente, importe) !== '0.00') {
      throw DomainError.operacionNoPermitida(
        'PAGO_PARCIAL_NO_PERMITIDO',
        `Solo se permiten pagos completos. El importe pendiente es ${pendiente}.`,
      )
    }

    const pago = await this.prisma.pago.create({
      data: {
        reservacionId: solicitud.reservacionId,
        importe,
        usuarioResponsableId: usuarioId,
        metodoPago: aMetodoPagoPrisma(solicitud.metodoPago as never),
      },
      include: { usuarioResponsable: true, reservacion: true },
    })

    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.PAGO_REGISTRADO,
      descripcion: `Pago de ${importe} registrado para la reservación ${reservacion.folio}.`,
      entidad: ENTIDADES_AUDITADAS.PAGO,
      entidadId: pago.id,
      detalles: { reservacionId: solicitud.reservacionId, metodoPago: solicitud.metodoPago, momento: solicitud.momento },
    })

    return { ...this.aPagoDto(pago), momento: solicitud.momento }
  }

  async listarCargos(reservacionId?: number): Promise<Array<Record<string, unknown>>> {
    const filas = await this.prisma.cargoAdicional.findMany({
      where: reservacionId ? { reservacionId } : {},
      include: { usuario: true },
      orderBy: { fechaHora: 'desc' },
    })
    return filas.map((fila) => ({
      id: fila.id,
      reservacionId: fila.reservacionId,
      descripcion: fila.descripcion,
      importe: aImporte(fila.importe),
      fechaHora: aInstante(fila.fechaHora),
      usuarioId: fila.usuarioId,
      usuarioNombre: fila.usuario.nombreCompleto,
    }))
  }

  async registrarCargo(
    solicitud: { reservacionId: number; descripcion: string; importe: string },
    usuarioId: number,
  ): Promise<Record<string, unknown>> {
    if (!esImportePositivo(solicitud.importe)) {
      throw DomainError.datosInvalidos('IMPORTE_INVALIDO', 'El importe debe ser mayor que cero.')
    }
    const reservacion = await this.prisma.reservacion.findUnique({ where: { id: solicitud.reservacionId } })
    if (!reservacion) throw DomainError.noEncontrado('RESERVACION_NO_ENCONTRADA', 'La reservación no existe.')
    if (aEstadoReservacion(reservacion.estado) === ESTADOS_RESERVACION.CANCELADA) {
      throw DomainError.operacionNoPermitida('RESERVACION_CANCELADA', 'No se pueden registrar cargos de una reservación cancelada.')
    }

    const cargo = await this.prisma.cargoAdicional.create({
      data: {
        reservacionId: solicitud.reservacionId,
        descripcion: solicitud.descripcion.trim(),
        importe: normalizarImporte(solicitud.importe),
        usuarioId,
      },
      include: { usuario: true },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.CARGO_EXTRAORDINARIO_REGISTRADO,
      descripcion: `Cargo extraordinario registrado para la reservación ${reservacion.folio}.`,
      entidad: ENTIDADES_AUDITADAS.CARGO_EXTRAORDINARIO,
      entidadId: cargo.id,
      detalles: { reservacionId: solicitud.reservacionId, importe: aImporte(cargo.importe) },
    })
    return {
      id: cargo.id,
      reservacionId: cargo.reservacionId,
      descripcion: cargo.descripcion,
      importe: aImporte(cargo.importe),
      fechaHora: aInstante(cargo.fechaHora),
      usuarioId: cargo.usuarioId,
      usuarioNombre: cargo.usuario.nombreCompleto,
    }
  }

  private aPagoDto(fila: {
    id: number
    reservacionId: number
    importe: { toString(): string }
    fechaHora: Date
    usuarioResponsableId: number
    metodoPago: Parameters<typeof aMetodoPago>[0]
    usuarioResponsable?: { nombreCompleto: string }
    reservacion?: { folio: string; fechaEntrada: Date }
  }): Record<string, unknown> {
    return {
      id: fila.id,
      reservacionId: fila.reservacionId,
      folio: fila.reservacion?.folio,
      importe: aImporte(fila.importe),
      fechaHora: aInstante(fila.fechaHora),
      usuarioResponsableId: fila.usuarioResponsableId,
      usuarioResponsableNombre: fila.usuarioResponsable?.nombreCompleto,
      metodoPago: aMetodoPago(fila.metodoPago),
      fechaReservacion: fila.reservacion ? aFechaCalendarioDesdeDate(fila.reservacion.fechaEntrada) : undefined,
    }
  }
}
