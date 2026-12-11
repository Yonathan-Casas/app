import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  Cargador,
  EncabezadoPagina,
  EstadoError,
  EstadoVacio,
  InsigniaEstado,
  Tarjeta,
  TarjetaIndicador,
} from '@/components/ui'
import { dashboardService } from '@/services/dashboard.service'
import type { DashboardApi } from '@/types/dto'
import { formatearFechaCalendario } from '@/utils/fechas'
import { formatearMoneda } from '@/utils/formatearMoneda'

/** Pantalla principal: los cinco bloques aprobados con datos reales del día. */
export function PaginaDashboard() {
  const [datos, setDatos] = useState<DashboardApi | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      setDatos(await dashboardService.obtener())
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Dashboard"
        descripcion="Resumen operativo del día en America/Mexico_City."
        acciones={
          <button
            type="button"
            onClick={() => void cargar()}
            className="ha-focus-ring inline-flex h-10 items-center gap-2 rounded-control border border-control bg-surface px-4 text-body-sm hover:bg-sunken"
          >
            Actualizar
          </button>
        }
      />

      {error ? (
        <EstadoError onReintentar={() => void cargar()} />
      ) : cargando && !datos ? (
        <div className="flex justify-center py-16">
          <Cargador tamano="lg" etiqueta="Cargando el dashboard" />
        </div>
      ) : datos ? (
        <>
          <section aria-label="Estado de las habitaciones" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TarjetaIndicador
              etiqueta="Disponibles"
              valor={datos.habitacionesPorEstado.Disponible}
              icono="check_circle"
              estado="Disponible"
            />
            <TarjetaIndicador
              etiqueta="Ocupadas"
              valor={datos.habitacionesPorEstado.Ocupada}
              icono="person"
              estado="Ocupada"
            />
            <TarjetaIndicador
              etiqueta="En limpieza"
              valor={datos.habitacionesPorEstado['En limpieza']}
              icono="cleaning_services"
              estado="En limpieza"
            />
            <TarjetaIndicador
              etiqueta="En mantenimiento"
              valor={datos.habitacionesPorEstado['En mantenimiento']}
              icono="build"
              estado="En mantenimiento"
            />
          </section>

          <section aria-label="Ingresos del día" className="grid gap-4 lg:grid-cols-3">
            <TarjetaIndicador
              etiqueta="Ingresos registrados hoy"
              valor={formatearMoneda(datos.ingresosDelDia)}
              contexto="Pagos completos registrados en recepción"
              icono="payments"
              destacada
              className="lg:col-span-1"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              <TarjetaIndicador
                etiqueta="Llegadas previstas"
                valor={datos.llegadas.length}
                contexto="Reservaciones con entrada hoy"
                icono="login"
              />
              <TarjetaIndicador
                etiqueta="Salidas previstas"
                valor={datos.salidas.length}
                contexto="Reservaciones con salida hoy"
                icono="logout"
              />
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <Tarjeta
              titulo="Reservaciones del día"
              descripcion="Entradas, salidas y estancias vigentes hoy."
              accionCabecera={
                <Link to="/reservaciones" className="text-body-sm font-medium text-fg-accent hover:underline">
                  Ver todas
                </Link>
              }
            >
              {datos.reservacionesDelDia.length === 0 ? (
                <EstadoVacio
                  compacto
                  titulo="Sin movimientos hoy"
                  descripcion="No hay reservaciones con entrada, salida o estancia vigente para esta fecha."
                  icono="event_busy"
                />
              ) : (
                <ul className="divide-y divide-line">
                  {datos.reservacionesDelDia.map((reservacion) => (
                    <li key={reservacion.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-body-sm font-medium">
                          {reservacion.huesped?.nombreCompleto ?? `Reservación #${reservacion.id}`}
                        </p>
                        <p className="text-caption text-fg-muted">
                          Hab. {reservacion.habitacion?.numero ?? reservacion.habitacionId} ·{' '}
                          {formatearFechaCalendario(reservacion.fechaEntrada)} → {formatearFechaCalendario(reservacion.fechaSalida)}
                        </p>
                      </div>
                      <InsigniaEstado estado={reservacion.estado} tamano="sm" />
                    </li>
                  ))}
                </ul>
              )}
            </Tarjeta>

            <Tarjeta titulo="Tareas pendientes" descripcion="Limpieza y mantenimiento según tus permisos.">
              {datos.tareasPendientes.length === 0 ? (
                <EstadoVacio
                  compacto
                  titulo="Sin tareas pendientes"
                  descripcion="No hay tareas de limpieza o mantenimiento abiertas."
                  icono="task_alt"
                />
              ) : (
                <ul className="divide-y divide-line">
                  {datos.tareasPendientes.map((tarea) => (
                    <li key={tarea.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-body-sm font-medium">
                          {tarea.tipoOperacion} · Hab. {tarea.numeroHabitacion ?? tarea.habitacionId}
                        </p>
                        <p className="text-caption text-fg-muted">
                          {tarea.responsableNombre ?? 'Sin responsable'} · {formatearFechaCalendario(tarea.fecha)}
                        </p>
                      </div>
                      <InsigniaEstado estado={tarea.estado} tamano="sm" />
                    </li>
                  ))}
                </ul>
              )}
            </Tarjeta>

            <Tarjeta titulo="Llegadas de hoy" descripcion="Reservaciones pendientes de check-in.">
              {datos.llegadas.length === 0 ? (
                <EstadoVacio compacto titulo="Sin llegadas" icono="login" />
              ) : (
                <ul className="divide-y divide-line">
                  {datos.llegadas.map((llegada) => (
                    <li key={llegada.reservacionId} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-body-sm font-medium">{llegada.huesped.nombreCompleto}</p>
                        <p className="text-caption text-fg-muted">
                          Hab. {llegada.habitacion.numero} · {llegada.cantidadHuespedes} huéspedes
                        </p>
                      </div>
                      <InsigniaEstado estado={llegada.estadoReservacion} tamano="sm" />
                    </li>
                  ))}
                </ul>
              )}
            </Tarjeta>

            <Tarjeta titulo="Salidas de hoy" descripcion="Reservaciones en estancia que terminan hoy.">
              {datos.salidas.length === 0 ? (
                <EstadoVacio compacto titulo="Sin salidas" icono="logout" />
              ) : (
                <ul className="divide-y divide-line">
                  {datos.salidas.map((salida) => (
                    <li key={salida.reservacionId} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-body-sm font-medium">{salida.huesped.nombreCompleto}</p>
                        <p className="text-caption text-fg-muted">
                          Hab. {salida.habitacion.numero} · {salida.cantidadHuespedes} huéspedes
                        </p>
                      </div>
                      <InsigniaEstado estado={salida.estadoReservacion} tamano="sm" />
                    </li>
                  ))}
                </ul>
              )}
            </Tarjeta>
          </div>
        </>
      ) : null}
    </div>
  )
}
