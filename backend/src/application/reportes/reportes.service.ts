/**
 * Reportes operativos de Hotel Aurea.
 *
 * Todos los cálculos se hacen sobre datos reales de PostgreSQL dentro del
 * periodo resuelto (`dia`, `semana`, `mes`, `personalizado`). No se almacenan
 * resultados: cada consulta refleja el estado actual de la operación.
 */

import { Injectable } from '@nestjs/common'

import { DomainError } from '../../domain/common/domain-error.js'
import {
  ESTADOS_HABITACION_OFICIALES,
  ESTADOS_RESERVACION_OFICIALES,
  ESTADOS_TAREA_OFICIALES,
  METODOS_PAGO_OFICIALES,
} from '../../domain/common/estados-oficiales.js'
import {
  calcularNoches,
  hoyEnElHotel,
  sumarDias,
} from '../../domain/common/fechas-moneda.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import {
  aEstadoHabitacion,
  aEstadoReservacion,
  aEstadoTarea,
  aFechaCalendarioDesdeDate,
  aImporte,
  aInstante,
  aMetodoPago,
  aModalidad,
  aTipoOperacion,
} from '../../infrastructure/persistence/prisma/mapeos.js'
import type { LineaPdf } from '../../infrastructure/reportes/generador-pdf.js'

export type TipoReporte = 'ocupacion' | 'reservaciones' | 'ingresos' | 'habitaciones' | 'servicios' | 'actividades'
export type PeriodoReporte = 'dia' | 'semana' | 'mes' | 'personalizado'

export interface RangoReporte {
  tipo: TipoReporte
  periodo: PeriodoReporte
  desde: string
  hasta: string
}

export interface ReporteGenerado {
  metadatos: RangoReporte
  datos: Record<string, unknown>
  titulo: string
  lineas: LineaPdf[]
}

function comoFecha(valor: string): Date {
  return new Date(`${valor}T00:00:00Z`)
}

@Injectable()
export class ReportesService {
  constructor(private readonly prisma: PrismaService) {}

  resolverRango(tipo: TipoReporte, periodo: PeriodoReporte, desde?: string, hasta?: string): RangoReporte {
    const hoy = hoyEnElHotel()
    let inicio: string
    let fin: string

    if (periodo === 'personalizado') {
      if (!desde || !hasta) {
        throw DomainError.datosInvalidos(
          'PERIODO_PERSONALIZADO_INVALIDO',
          'Indica las fechas «desde» y «hasta» para el periodo personalizado.',
        )
      }
      if (calcularNoches(desde, hasta) < 0) {
        throw DomainError.datosInvalidos('RANGO_FECHAS_INVALIDO', 'La fecha «hasta» debe ser posterior a «desde».')
      }
      inicio = desde
      fin = hasta
    } else if (periodo === 'dia') {
      inicio = hoy
      fin = hoy
    } else if (periodo === 'semana') {
      inicio = sumarDias(hoy, -6)
      fin = hoy
    } else {
      inicio = `${hoy.slice(0, 7)}-01`
      fin = hoy
    }
    return { tipo, periodo, desde: inicio, hasta: fin }
  }

  async consultar(tipo: TipoReporte, periodo: PeriodoReporte, desde?: string, hasta?: string): Promise<ReporteGenerado> {
    const metadatos = this.resolverRango(tipo, periodo, desde, hasta)
    switch (tipo) {
      case 'ocupacion': return this.ocupacion(metadatos)
      case 'reservaciones': return this.reservaciones(metadatos)
      case 'ingresos': return this.ingresos(metadatos)
      case 'habitaciones': return this.habitaciones(metadatos)
      case 'servicios': return this.servicios(metadatos)
      case 'actividades': return this.actividades(metadatos)
    }
  }

  private async ocupacion(rango: RangoReporte): Promise<ReporteGenerado> {
    const habitaciones = await this.prisma.habitacion.count()
    const reservaciones = await this.prisma.reservacion.findMany({
      where: {
        estado: { not: 'CANCELADA' },
        fechaEntrada: { lt: comoFecha(sumarDias(rango.hasta, 1)) },
        fechaSalida: { gt: comoFecha(rango.desde) },
      },
      select: { fechaEntrada: true, fechaSalida: true },
    })

    const dias: string[] = []
    for (let fecha = rango.desde; fecha <= rango.hasta; fecha = sumarDias(fecha, 1)) dias.push(fecha)

    let totalNochesOcupadas = 0
    const desglosePorDia = dias.map((fecha) => {
      const ocupadas = reservaciones.filter((reservacion) => {
        const entrada = aFechaCalendarioDesdeDate(reservacion.fechaEntrada)
        const salida = aFechaCalendarioDesdeDate(reservacion.fechaSalida)
        return entrada <= fecha && fecha < salida
      }).length
      const disponibles = habitaciones - ocupadas
      totalNochesOcupadas += ocupadas
      return {
        fecha,
        habitacionesOcupadas: ocupadas,
        habitacionesDisponibles: Math.max(0, disponibles),
        porcentajeOcupacion: porcentaje(ocupadas, habitaciones),
      }
    })
    const nochesDisponibles = habitaciones * dias.length
    const datos = {
      ...rango,
      totalHabitaciones: habitaciones,
      nochesDisponibles,
      nochesOcupadas: totalNochesOcupadas,
      porcentajeOcupacion: porcentaje(totalNochesOcupadas, nochesDisponibles),
      desglosePorDia,
    }
    return {
      metadatos: rango,
      datos,
      titulo: 'Reporte de ocupación',
      lineas: [
        `Periodo: ${rango.desde} al ${rango.hasta}`,
        `Total de habitaciones: ${habitaciones}`,
        `Noches disponibles: ${nochesDisponibles}`,
        `Noches ocupadas: ${totalNochesOcupadas}`,
        `Porcentaje de ocupación: ${datos.porcentajeOcupacion}`,
        '',
        ...desglosePorDia.map((dia) => `${dia.fecha}: ${dia.habitacionesOcupadas} ocupadas · ${dia.porcentajeOcupacion}`),
      ],
    }
  }

  private async reservaciones(rango: RangoReporte): Promise<ReporteGenerado> {
    const filas = await this.prisma.reservacion.findMany({
      where: {
        fechaEntrada: { lt: comoFecha(sumarDias(rango.hasta, 1)) },
        fechaSalida: { gt: comoFecha(rango.desde) },
      },
      include: { huesped: true, habitacion: true },
      orderBy: { fechaEntrada: 'asc' },
    })
    const porEstado = Object.fromEntries(ESTADOS_RESERVACION_OFICIALES.map((estado) => [estado, 0])) as Record<string, number>
    const items = filas.map((fila) => {
      const estado = aEstadoReservacion(fila.estado)
      porEstado[estado] = (porEstado[estado] ?? 0) + 1
      return {
        reservacionId: fila.id,
        huespedNombre: fila.huesped.nombreCompleto,
        numeroHabitacion: fila.habitacion.numero,
        fechaEntrada: aFechaCalendarioDesdeDate(fila.fechaEntrada),
        fechaSalida: aFechaCalendarioDesdeDate(fila.fechaSalida),
        estado,
        totalAcordado: aImporte(fila.totalAcordado),
      }
    })
    const datos = { ...rango, totalReservaciones: filas.length, porEstado, items }
    return {
      metadatos: rango,
      datos,
      titulo: 'Reporte de reservaciones',
      lineas: [
        `Periodo: ${rango.desde} al ${rango.hasta}`,
        `Total de reservaciones: ${filas.length}`,
        ...ESTADOS_RESERVACION_OFICIALES.map((estado) => `${estado}: ${porEstado[estado] ?? 0}`),
        '',
        ...items.map((item) => `${item.fechaEntrada} · ${item.huespedNombre} · Hab. ${item.numeroHabitacion} · ${item.estado} · ${item.totalAcordado}`),
      ],
    }
  }

  private async ingresos(rango: RangoReporte): Promise<ReporteGenerado> {
    const filas = await this.prisma.pago.findMany({
      where: {
        fechaHora: { gte: comoFecha(rango.desde), lt: comoFecha(sumarDias(rango.hasta, 1)) },
      },
      include: { usuarioResponsable: true },
      orderBy: { fechaHora: 'asc' },
    })
    const items = filas.map((fila) => ({
      pagoId: fila.id,
      reservacionId: fila.reservacionId,
      fechaHora: aInstante(fila.fechaHora),
      metodoPago: aMetodoPago(fila.metodoPago),
      importe: aImporte(fila.importe),
      usuarioResponsable: fila.usuarioResponsable.nombreCompleto,
    }))
    const porMetodoPago = METODOS_PAGO_OFICIALES.map((metodoPago) => {
      const delMetodo = items.filter((item) => item.metodoPago === metodoPago)
      return {
        metodoPago,
        cantidadPagos: delMetodo.length,
        importeTotal: suma(delMetodo.map((item) => item.importe)),
      }
    })
    const totalIngresos = suma(items.map((item) => item.importe))
    const datos = { ...rango, totalIngresos, cantidadPagos: filas.length, porMetodoPago, items }
    return {
      metadatos: rango,
      datos,
      titulo: 'Reporte de ingresos',
      lineas: [
        `Periodo: ${rango.desde} al ${rango.hasta}`,
        `Total de ingresos: ${totalIngresos}`,
        `Cantidad de pagos: ${filas.length}`,
        ...porMetodoPago.map((metodo) => `${metodo.metodoPago}: ${metodo.importeTotal} (${metodo.cantidadPagos})`),
      ],
    }
  }

  private async habitaciones(rango: RangoReporte): Promise<ReporteGenerado> {
    const filas = await this.prisma.habitacion.findMany({
      include: {
        tipoHabitacion: true,
        reservaciones: {
          where: {
            estado: { not: 'CANCELADA' },
            fechaEntrada: { lt: comoFecha(sumarDias(rango.hasta, 1)) },
            fechaSalida: { gt: comoFecha(rango.desde) },
          },
        },
        tareas: {
          where: {
            fecha: { gte: comoFecha(rango.desde), lt: comoFecha(sumarDias(rango.hasta, 1)) },
          },
        },
      },
      orderBy: { numero: 'asc' },
    })
    const porEstado = Object.fromEntries(ESTADOS_HABITACION_OFICIALES.map((estado) => [estado, 0])) as Record<string, number>
    const items = filas.map((fila) => {
      const estado = aEstadoHabitacion(fila.estadoOperativo)
      porEstado[estado] = (porEstado[estado] ?? 0) + 1
      return {
        habitacionId: fila.id,
        numero: fila.numero,
        tipoNombre: fila.tipoHabitacion.nombre,
        estadoActual: estado,
        estanciasEnPeriodo: fila.reservaciones.length,
        tareasEnPeriodo: fila.tareas.length,
      }
    })
    const datos = { ...rango, porEstado, items }
    return {
      metadatos: rango,
      datos,
      titulo: 'Reporte de habitaciones',
      lineas: [
        `Periodo: ${rango.desde} al ${rango.hasta}`,
        `Total de habitaciones: ${filas.length}`,
        ...ESTADOS_HABITACION_OFICIALES.map((estado) => `${estado}: ${porEstado[estado] ?? 0}`),
        '',
        ...items.map((item) => `Hab. ${item.numero} · ${item.tipoNombre} · ${item.estadoActual} · ${item.estanciasEnPeriodo} estancias · ${item.tareasEnPeriodo} tareas`),
      ],
    }
  }

  private async servicios(rango: RangoReporte): Promise<ReporteGenerado> {
    const aplicados = await this.prisma.servicioAplicadoReservacion.findMany({
      where: {
        reservacion: {
          fechaEntrada: { lt: comoFecha(sumarDias(rango.hasta, 1)) },
          fechaSalida: { gt: comoFecha(rango.desde) },
        },
      },
      include: { servicio: true },
    })
    const agrupado = new Map<number, { nombre: string; modalidad: string; veces: number; unidades: number; importes: string[] }>()
    for (const aplicado of aplicados) {
      const actual = agrupado.get(aplicado.servicioId) ?? {
        nombre: aplicado.nombreServicio,
        modalidad: aModalidad(aplicado.servicio.modalidad),
        veces: 0,
        unidades: 0,
        importes: [],
      }
      actual.veces += 1
      actual.unidades += aplicado.cantidad
      actual.importes.push(aImporte(aplicado.importe))
      agrupado.set(aplicado.servicioId, actual)
    }
    const items = [...agrupado.entries()].map(([servicioId, valor]) => ({
      servicioId,
      nombre: valor.nombre,
      modalidad: valor.modalidad,
      vecesAplicado: valor.veces,
      unidadesVendidas: valor.unidades,
      importeTotal: suma(valor.importes),
    }))
    const totalIngresosServicios = suma(items.map((item) => item.importeTotal))
    const datos = { ...rango, totalIngresosServicios, items }
    return {
      metadatos: rango,
      datos,
      titulo: 'Reporte de servicios adicionales',
      lineas: [
        `Periodo: ${rango.desde} al ${rango.hasta}`,
        `Total de ingresos por servicios: ${totalIngresosServicios}`,
        '',
        ...items.map((item) => `${item.nombre} · ${item.modalidad} · ${item.vecesAplicado} aplicaciones · ${item.unidadesVendidas} unidades · ${item.importeTotal}`),
      ],
    }
  }

  private async actividades(rango: RangoReporte): Promise<ReporteGenerado> {
    const filas = await this.prisma.tarea.findMany({
      where: {
        fecha: { gte: comoFecha(rango.desde), lt: comoFecha(sumarDias(rango.hasta, 1)) },
      },
      include: { habitacion: true, responsable: true },
      orderBy: { fecha: 'asc' },
    })
    const porEstado = Object.fromEntries(ESTADOS_TAREA_OFICIALES.map((estado) => [estado, 0])) as Record<string, number>
    const items = filas.map((fila) => {
      const estado = aEstadoTarea(fila.estado)
      porEstado[estado] = (porEstado[estado] ?? 0) + 1
      return {
        tareaId: fila.id,
        habitacionNumero: fila.habitacion.numero,
        tipoOperacion: aTipoOperacion(fila.tipoOperacion),
        responsableNombre: fila.responsable?.nombreCompleto ?? null,
        fecha: aFechaCalendarioDesdeDate(fila.fecha),
        estado,
      }
    })
    const datos = { ...rango, totalTareas: filas.length, porEstado, items }
    return {
      metadatos: rango,
      datos,
      titulo: 'Reporte de actividades del personal',
      lineas: [
        `Periodo: ${rango.desde} al ${rango.hasta}`,
        `Total de tareas: ${filas.length}`,
        ...ESTADOS_TAREA_OFICIALES.map((estado) => `${estado}: ${porEstado[estado] ?? 0}`),
        '',
        ...items.map((item) => `${item.fecha} · Hab. ${item.habitacionNumero} · ${item.tipoOperacion} · ${item.responsableNombre ?? 'Sin asignar'} · ${item.estado}`),
      ],
    }
  }
}

function porcentaje(parte: number, total: number): string {
  if (total <= 0) return '0.00%'
  return `${((parte / total) * 100).toFixed(2)}%`
}

function suma(importes: readonly string[]): string {
  // Suma exacta en centavos para evitar errores de coma flotante.
  const centavos = importes.reduce((total, importe) => total + Math.round(Number(importe) * 100), 0)
  return `${Math.trunc(centavos / 100)}.${String(centavos % 100).padStart(2, '0')}`
}
