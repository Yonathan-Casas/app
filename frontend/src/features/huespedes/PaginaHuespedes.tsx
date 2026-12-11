import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  BarraBusqueda,
  Boton,
  EncabezadoPagina,
  ListaRegistros,
  Modal,
  Paginacion,
} from '@/components/ui'
import { huespedesService } from '@/services/huespedes.service'
import type { HuespedApi, SolicitudActualizarHuesped, SolicitudCrearHuesped } from '@/types/dto'
import { useSesion } from '@/features/auth/contexto-sesion'
import { FormularioHuesped } from './FormularioHuesped'

const POR_PAGINA = 10

/** Listado de huéspedes con búsqueda, alta y edición. */
export function PaginaHuespedes() {
  const { tienePermiso } = useSesion()
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [datos, setDatos] = useState<HuespedApi[]>([])
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [enEdicion, setEnEdicion] = useState<HuespedApi | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const respuesta = await huespedesService.listar({
        pagina,
        porPagina: POR_PAGINA,
        buscar: busqueda.trim() || undefined,
        ordenarPor: 'nombreCompleto',
        direccion: 'asc',
      })
      setDatos(respuesta.datos)
      setTotal(respuesta.total)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [pagina, busqueda])

  useEffect(() => {
    const temporizador = window.setTimeout(() => void cargar(), 300)
    return () => window.clearTimeout(temporizador)
  }, [cargar])

  const puedeCrear = tienePermiso('huespedes.crear')
  const puedeEditar = tienePermiso('huespedes.actualizar')

  function abrirAlta() {
    setEnEdicion(null)
    setModalAbierto(true)
  }

  function abrirEdicion(huesped: HuespedApi) {
    setEnEdicion(huesped)
    setModalAbierto(true)
  }

  async function guardar(solicitud: SolicitudCrearHuesped | SolicitudActualizarHuesped) {
    if (enEdicion) {
      await huespedesService.actualizar(enEdicion.id, solicitud as SolicitudActualizarHuesped)
    } else {
      await huespedesService.crear(solicitud as SolicitudCrearHuesped)
    }
    setModalAbierto(false)
    await cargar()
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Huéspedes"
        descripcion="Registros administrativos de huéspedes. No tienen credenciales de acceso."
        acciones={
          puedeCrear ? (
            <Boton iconoIzquierda="person_add" onClick={abrirAlta}>
              Nuevo huésped
            </Boton>
          ) : undefined
        }
      />

      <BarraBusqueda
        etiqueta="Buscar huéspedes"
        valor={busqueda}
        onCambio={(valor) => {
          setBusqueda(valor)
          setPagina(1)
        }}
        marcador="Buscar por nombre, teléfono o documento"
        mensajeResultados={`${total} huéspedes encontrados`}
        buscando={cargando}
      />

      <ListaRegistros
        etiqueta="Huéspedes"
        elementos={datos}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        claveItem={(huesped) => huesped.id}
        tituloVacio={busqueda ? 'Sin coincidencias' : 'Aún no hay huéspedes'}
        descripcionVacio={
          busqueda
            ? 'Prueba con otro nombre, teléfono o número de documento.'
            : 'Registra al primer huésped para poder crear reservaciones.'
        }
        accionVacio={
          puedeCrear && !busqueda ? (
            <Boton iconoIzquierda="person_add" onClick={abrirAlta}>
              Registrar huésped
            </Boton>
          ) : undefined
        }
        onReintentar={() => void cargar()}
        renderItem={(huesped) => (
          <article className="rounded-card border border-line bg-surface p-4 shadow-e1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-body font-semibold text-fg-strong">{huesped.nombreCompleto}</h2>
                <p className="mt-1 text-body-sm text-fg-muted">{huesped.telefono}</p>
                {huesped.correo ? <p className="truncate text-body-sm text-fg-muted">{huesped.correo}</p> : null}
                {huesped.numeroDocumento ? (
                  <p className="text-caption text-fg-muted">
                    {huesped.tipoDocumento ?? 'Documento'} · {huesped.numeroDocumento}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/huespedes/${huesped.id}`}
                  className="ha-focus-ring inline-flex h-9 items-center rounded-control border border-control bg-surface px-3 text-body-sm hover:bg-sunken"
                >
                  Ver detalle
                </Link>
                {puedeEditar ? (
                  <Boton variante="terciaria" tamano="sm" iconoIzquierda="edit" onClick={() => abrirEdicion(huesped)}>
                    Editar
                  </Boton>
                ) : null}
              </div>
            </div>
          </article>
        )}
      />

      <Paginacion
        pagina={pagina}
        porPagina={POR_PAGINA}
        total={total}
        onCambioPagina={setPagina}
        nombreRegistros="huéspedes"
      />

      <Modal
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        titulo={enEdicion ? 'Editar huésped' : 'Nuevo huésped'}
        descripcion="Los huéspedes no son usuarios del sistema y no reciben contraseña."
        tamano="lg"
      >
        <FormularioHuesped
          huesped={enEdicion}
          onGuardar={guardar}
          onCancelar={() => setModalAbierto(false)}
          textoAccion={enEdicion ? 'Guardar cambios' : 'Registrar huésped'}
        />
      </Modal>
    </div>
  )
}
