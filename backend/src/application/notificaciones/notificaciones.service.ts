import { Injectable } from '@nestjs/common'

import { hoyEnElHotel, sumarDias } from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import { aEstadoHabitacion } from '../../infrastructure/persistence/prisma/mapeos.js'

@Injectable()
export class NotificacionesService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(): Promise<Array<Record<string, unknown>>> {
    const hoy = hoyEnElHotel()
    const dia = new Date(`${hoy}T00:00:00Z`)
    const enTresDias = new Date(`${sumarDias(hoy, 3)}T00:00:00Z`)

    const [llegadas, salidas, habitaciones, tareas, proximas] = await Promise.all([
      this.prisma.reservacion.findMany({
        where: { fechaEntrada: dia, estado: 'PENDIENTE_DE_LLEGADA' },
        include: { huesped: true, habitacion: true },
        orderBy: { id: 'asc' },
      }),
      this.prisma.reservacion.findMany({
        where: { fechaSalida: { lte: dia }, estado: 'EN_ESTANCIA' },
        include: { huesped: true, habitacion: true },
        orderBy: { id: 'asc' },
      }),
      this.prisma.habitacion.findMany({ where: { estadoOperativo: 'EN_LIMPIEZA' }, orderBy: { numero: 'asc' } }),
      this.prisma.tarea.findMany({
        where: { estado: { in: ['PENDIENTE', 'EN_PROCESO'] } },
        include: { habitacion: true },
        orderBy: { fecha: 'asc' },
        take: 20,
      }),
      this.prisma.reservacion.findMany({
        where: {
          estado: 'PENDIENTE_DE_LLEGADA',
          fechaEntrada: { gt: dia, lte: enTresDias },
        },
        include: { huesped: true, habitacion: true },
        orderBy: { fechaEntrada: 'asc' },
      }),
    ])

    const avisos: Array<Record<string, unknown>> = []
    for (const reservacion of llegadas) {
      avisos.push({
        tipo: 'Llegada del día',
        titulo: `Llegada de ${reservacion.huesped.nombreCompleto}`,
        detalle: `Habitación ${reservacion.habitacion.numero} · reservación ${reservacion.folio}.`,
        fecha: hoy,
      })
    }
    for (const reservacion of salidas) {
      avisos.push({
        tipo: 'Salida pendiente',
        titulo: `Salida pendiente de ${reservacion.huesped.nombreCompleto}`,
        detalle: `Habitación ${reservacion.habitacion.numero} · reservación ${reservacion.folio}.`,
        fecha: hoy,
      })
    }
    for (const habitacion of habitaciones) {
      avisos.push({
        tipo: 'Habitación que requiere limpieza',
        titulo: `Habitación ${habitacion.numero} en limpieza`,
        detalle: `Estado actual: ${aEstadoHabitacion(habitacion.estadoOperativo)}.`,
        fecha: hoy,
      })
    }
    for (const tarea of tareas) {
      avisos.push({
        tipo: 'Mantenimiento pendiente',
        titulo: `${tarea.tipoOperacion === 'LIMPIEZA' ? 'Limpieza' : 'Mantenimiento'} pendiente en habitación ${tarea.habitacion.numero}`,
        detalle: tarea.observaciones ?? 'Tarea sin observaciones.',
        fecha: tarea.fecha.toISOString().slice(0, 10),
      })
    }
    for (const reservacion of proximas) {
      avisos.push({
        tipo: 'Reservación próxima',
        titulo: `Próxima llegada de ${reservacion.huesped.nombreCompleto}`,
        detalle: `Habitación ${reservacion.habitacion.numero} · ${reservacion.fechaEntrada.toISOString().slice(0, 10)}.`,
        fecha: reservacion.fechaEntrada.toISOString().slice(0, 10),
      })
    }
    return avisos
  }
}
