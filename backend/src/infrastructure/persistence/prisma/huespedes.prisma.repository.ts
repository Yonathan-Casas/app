import { Injectable } from '@nestjs/common'
import type { Prisma } from '../../../generated/prisma/client.js'

import type { ContextoTransaccion } from '../../../application/common/transaccion.port.js'
import type { HuespedesPort, ResultadoListaHuespedes } from '../../../application/huespedes/huespedes.port.js'
import type {
  DatosActualizarHuesped,
  DatosCrearHuesped,
  FiltrosHuespedes,
  HuespedDetalleDto,
  HuespedDto,
} from '../../../application/huespedes/huespedes.types.js'
import { PrismaService } from './prisma.service.js'
import {
  aEstadoReservacion,
  aFechaCalendarioDesdeDate,
  aImporte,
  aInstante,
} from './mapeos.js'

/** Columnas de ordenamiento permitidas en el listado de huéspedes. */
const ORDEN_PERMITIDO: Readonly<Record<string, keyof Prisma.HuespedOrderByWithRelationInput>> = {
  nombreCompleto: 'nombreCompleto',
  telefono: 'telefono',
  numeroDocumento: 'numeroDocumento',
  creadoEn: 'creadoEn',
  actualizadoEn: 'actualizadoEn',
}

@Injectable()
export class HuespedesPrismaRepository implements HuespedesPort {
  constructor(private readonly prisma: PrismaService) {}

  async listar(filtros: FiltrosHuespedes): Promise<ResultadoListaHuespedes> {
    const where: Prisma.HuespedWhereInput = {}

    if (filtros.buscar) {
      const texto = filtros.buscar
      where.OR = [
        { nombreCompleto: { contains: texto, mode: 'insensitive' } },
        { telefono: { contains: texto, mode: 'insensitive' } },
        { correo: { contains: texto, mode: 'insensitive' } },
        { numeroDocumento: { contains: texto, mode: 'insensitive' } },
      ]
    }
    if (filtros.telefono) {
      where.telefono = { contains: filtros.telefono, mode: 'insensitive' }
    }
    if (filtros.numeroDocumento) {
      where.numeroDocumento = { contains: filtros.numeroDocumento, mode: 'insensitive' }
    }

    const campoOrden = ORDEN_PERMITIDO[filtros.ordenarPor ?? ''] ?? 'nombreCompleto'
    const orderBy = { [campoOrden]: filtros.direccion } as Prisma.HuespedOrderByWithRelationInput

    const [filas, total] = await Promise.all([
      this.prisma.huesped.findMany({
        where,
        orderBy,
        skip: (filtros.pagina - 1) * filtros.porPagina,
        take: filtros.porPagina,
      }),
      this.prisma.huesped.count({ where }),
    ])

    return { filas: filas.map((fila) => this.aDto(fila)), total }
  }

  async obtener(id: number): Promise<HuespedDetalleDto | null> {
    const huesped = await this.prisma.huesped.findUnique({
      where: { id },
      include: {
        reservaciones: {
          orderBy: { fechaEntrada: 'desc' },
          include: { habitacion: { select: { numero: true } } },
        },
      },
    })
    if (!huesped) return null

    return {
      ...this.aDto(huesped),
      reservaciones: huesped.reservaciones.map((reservacion) => ({
        id: reservacion.id,
        habitacionId: reservacion.habitacionId,
        numeroHabitacion: reservacion.habitacion.numero,
        fechaEntrada: aFechaCalendarioDesdeDate(reservacion.fechaEntrada),
        fechaSalida: aFechaCalendarioDesdeDate(reservacion.fechaSalida),
        cantidadHuespedes: reservacion.cantidadHuespedes,
        estado: aEstadoReservacion(reservacion.estado),
        tarifaPorNocheAcordada: aImporte(reservacion.tarifaPorNocheAcordada),
        totalAcordado: aImporte(reservacion.totalAcordado),
        motivoCancelacion: reservacion.motivoCancelacion,
        canceladaEn: reservacion.canceladaEn ? aInstante(reservacion.canceladaEn) : null,
      })),
    }
  }

  async crear(datos: DatosCrearHuesped, tx?: ContextoTransaccion): Promise<HuespedDto> {
    const cliente = this.cliente(tx)
    const huesped = await cliente.huesped.create({
      data: {
        nombreCompleto: datos.nombreCompleto,
        telefono: datos.telefono,
        correo: datos.correo ?? null,
        tipoDocumento: datos.tipoDocumento ?? null,
        numeroDocumento: datos.numeroDocumento ?? null,
      },
    })
    return this.aDto(huesped)
  }

  async actualizar(id: number, datos: DatosActualizarHuesped): Promise<HuespedDto | null> {
    const existente = await this.prisma.huesped.findUnique({ where: { id }, select: { id: true } })
    if (!existente) return null

    const huesped = await this.prisma.huesped.update({
      where: { id },
      data: {
        ...(datos.nombreCompleto !== undefined ? { nombreCompleto: datos.nombreCompleto } : {}),
        ...(datos.telefono !== undefined ? { telefono: datos.telefono } : {}),
        ...(datos.correo !== undefined ? { correo: datos.correo } : {}),
        ...(datos.tipoDocumento !== undefined ? { tipoDocumento: datos.tipoDocumento } : {}),
        ...(datos.numeroDocumento !== undefined ? { numeroDocumento: datos.numeroDocumento } : {}),
      },
    })
    return this.aDto(huesped)
  }

  private aDto(huesped: {
    id: number
    nombreCompleto: string
    telefono: string
    correo: string | null
    tipoDocumento: string | null
    numeroDocumento: string | null
    creadoEn: Date
    actualizadoEn: Date
  }): HuespedDto {
    return {
      id: huesped.id,
      nombreCompleto: huesped.nombreCompleto,
      telefono: huesped.telefono,
      correo: huesped.correo,
      tipoDocumento: huesped.tipoDocumento,
      numeroDocumento: huesped.numeroDocumento,
      creadoEn: aInstante(huesped.creadoEn),
      actualizadoEn: aInstante(huesped.actualizadoEn),
    }
  }

  private cliente(tx?: ContextoTransaccion): Prisma.TransactionClient {
    return (tx as Prisma.TransactionClient | undefined) ??
      (this.prisma as unknown as Prisma.TransactionClient)
  }
}
