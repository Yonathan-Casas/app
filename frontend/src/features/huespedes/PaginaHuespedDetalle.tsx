import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  Cargador,
  EncabezadoPagina,
  EstadoError,
  EstadoVacio,
  InsigniaEstado,
  Tarjeta,
} from '@/components/ui'
import { huespedesService } from '@/services/huespedes.service'
import type { HuespedDetalleApi, SolicitudActualizarHuesped } from '@/types/dto'
import { formatearFechaCalendario } from '@/utils/fechas'
import { formatearMoneda } from '@/utils/formatearMoneda'
import { useSesion } from '@/features/auth/contexto-sesion'
import { FormularioHuesped } from './FormularioHuesped'

/** Detalle de un huésped con su historial de reservaciones. */
export function PaginaHuespedDetalle() {
  const { id } = useParams<{ id: string }>()
  const identificador = Number(id)
  const { tienePermiso } = useSesion()
  const [huesped, setHuesped] = useState<HuespedDetalleApi | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [editando, setEditando] = useState(false)

  const cargar = useCallback(async () => {
    if (!Number.isFinite(identificador)) return
    setCargando(true)
    setError(false)
    try {
      setHuesped(await huespedesService.obtener(identificador))
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [identificador])

  useEffect(() => {
    void cargar()
  }, [cargar])

  async function guardar(solicitud: SolicitudActualizarHuesped) {
    if (!huesped) return
    await huespedesService.actualizar(huesped.id, solicitud)
    setEditando(false)
    await cargar()
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={huesped?.nombreCompleto ?? 'Huésped'}
        descripcion={huesped ? `Huésped #${huesped.id}` : undefined}
        volver={
          <Link to="/huespedes" className="text-body-sm font-medium text-fg-accent hover:underline">
            ← Volver a huéspedes
          </Link>
        }
      />

      {error ? (
        <EstadoError onReintentar={() => void cargar()} />
      ) : cargando || !huesped ? (
        <div className="flex justify-center py-16">
          <Cargador tamano="lg" etiqueta="Cargando el huésped" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <Tarjeta
            titulo={editando ? 'Editar datos' : 'Datos de contacto'}
            accionCabecera={
              !editando && tienePermiso('huespedes.actualizar') ? (
                <button
                  type="button"
                  onClick={() => setEditando(true)}
                  className="text-body-sm font-medium text-fg-accent hover:underline"
                >
                  Editar
                </button>
              ) : undefined
            }
          >
            {editando ? (
              <FormularioHuesped
                huesped={huesped}
                onGuardar={guardar}
                onCancelar={() => setEditando(false)}
                textoAccion="Guardar cambios"
              />
            ) : (
              <dl className="space-y-3 text-body-sm">
                <div>
                  <dt className="text-caption text-fg-muted">Teléfono</dt>
                  <dd className="font-medium">{huesped.telefono}</dd>
                </div>
                <div>
                  <dt className="text-caption text-fg-muted">Correo</dt>
                  <dd className="font-medium">{huesped.correo ?? 'No registrado'}</dd>
                </div>
                <div>
                  <dt className="text-caption text-fg-muted">Documento</dt>
                  <dd className="font-medium">
                    {huesped.numeroDocumento
                      ? `${huesped.tipoDocumento ?? 'Documento'} · ${huesped.numeroDocumento}`
                      : 'No registrado'}
                  </dd>
                </div>
              </dl>
            )}
          </Tarjeta>

          <Tarjeta titulo="Historial de reservaciones" descripcion="Las reservaciones históricas no se eliminan.">
            {huesped.reservaciones.length === 0 ? (
              <EstadoVacio
                compacto
                titulo="Sin reservaciones"
                descripcion="Este huésped aún no tiene reservaciones registradas."
                icono="event_busy"
              />
            ) : (
              <ul className="divide-y divide-line">
                {huesped.reservaciones.map((reservacion) => (
                  <li key={reservacion.id} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-body-sm font-medium">
                        Hab. {reservacion.numeroHabitacion ?? reservacion.habitacionId}
                      </p>
                      <InsigniaEstado estado={reservacion.estado} tamano="sm" />
                    </div>
                    <p className="mt-1 text-caption text-fg-muted">
                      {formatearFechaCalendario(reservacion.fechaEntrada)} →{' '}
                      {formatearFechaCalendario(reservacion.fechaSalida)} · {reservacion.cantidadHuespedes} huéspedes
                    </p>
                    <p className="text-caption text-fg-muted">
                      Tarifa {formatearMoneda(reservacion.tarifaPorNocheAcordada)} por noche · Total{' '}
                      {formatearMoneda(reservacion.totalAcordado ?? '0.00')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>
        </div>
      )}
    </div>
  )
}
