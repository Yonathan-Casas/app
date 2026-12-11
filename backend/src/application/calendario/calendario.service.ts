import { Injectable } from '@nestjs/common'

import { exigirRangoDeEstancia } from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import {
  aEstadoHabitacion,
  aEstadoReservacion,
  aFechaCalendarioDesdeDate,
} from '../../infrastructure/persistence/prisma/mapeos.js'

@Injectable()
export class CalendarioService {
  constructor(private readonly prisma: PrismaService) {}

  async obtener(consulta: {
    desde: string
    hasta: string
    vista: 'dia' | 'semana' | 'mes'
  }): Promise<Array<Record<string, unknown>>> {
    exigirRangoDeEstancia(consulta.desde, consulta.hasta)
    const desde = new Date(`${consulta.desde}T00:00:00Z`)
    const hasta = new Date(`${consulta.hasta}T00:00:00Z`)

    const habitaciones = await this.prisma.habitacion.findMany({
      include: {
        reservaciones: {
          where: {
            estado: { not: 'CANCELADA' },
            fechaEntrada: { lt: hasta },
            fechaSalida: { gt: desde },
          },
          orderBy: { fechaEntrada: 'asc' },
        },
      },
      orderBy: { numero: 'asc' },
    })

    const items: Array<Record<string, unknown>> = []
    for (const habitacion of habitaciones) {
      if (habitacion.reservaciones.length === 0) {
        items.push({
          reservacionId: null,
          habitacionId: habitacion.id,
          numeroHabitacion: habitacion.numero,
          fechaEntrada: consulta.desde,
          fechaSalida: consulta.hasta,
          estado: null,
          disponible: aEstadoHabitacion(habitacion.estadoOperativo) === 'Disponible',
        })
        continue
      }
      for (const reservacion of habitacion.reservaciones) {
        items.push({
          reservacionId: reservacion.id,
          habitacionId: habitacion.id,
          numeroHabitacion: habitacion.numero,
          fechaEntrada: aFechaCalendarioDesdeDate(reservacion.fechaEntrada),
          fechaSalida: aFechaCalendarioDesdeDate(reservacion.fechaSalida),
          estado: aEstadoReservacion(reservacion.estado),
          disponible: false,
        })
      }
    }
    return items
  }
}
