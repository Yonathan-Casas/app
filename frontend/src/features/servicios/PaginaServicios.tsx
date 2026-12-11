import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  EncabezadoPagina,
  Insignia,
  Modal,
  Selector,
  TablaDatos,
  FilaTabla,
  ColumnaTabla,
  CeldaTabla,
  AreaTexto,
} from '@/components/ui'
import { serviciosService } from '@/services'
import type { ModalidadCobro } from '@/types'
import type { ServicioApi } from '@/types/dto'
import { formatearMoneda } from '@/utils/formatearMoneda'
import { useSesion } from '@/features/auth/contexto-sesion'

const MODALIDADES: Array<{ valor: ModalidadCobro; etiqueta: string }> = [
  { valor: 'Por persona', etiqueta: 'Por persona' },
  { valor: 'Por noche', etiqueta: 'Por noche' },
  { valor: 'Por habitación', etiqueta: 'Por habitación' },
  { valor: 'Por solicitud', etiqueta: 'Por solicitud' },
]

type Formulario = { nombre: string; descripcion: string; precio: string; modalidad: ModalidadCobro }
const VACIO: Formulario = { nombre: '', descripcion: '', precio: '0.00', modalidad: 'Por persona' }

/** Catálogo de servicios adicionales. Nunca se eliminan: se desactivan. */
export function PaginaServicios() {
  const { tienePermiso } = useSesion()
  const [datos, setDatos] = useState<ServicioApi[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [modal, setModal] = useState(false)
  const [enEdicion, setEnEdicion] = useState<ServicioApi | null>(null)
  const [formulario, setFormulario] = useState<Formulario>(VACIO)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      setDatos(await serviciosService.listar())
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { void cargar() }, [cargar])

  function abrir(servicio?: ServicioApi) {
    setEnEdicion(servicio ?? null)
    setFormulario(servicio
      ? { nombre: servicio.nombre, descripcion: servicio.descripcion ?? '', precio: servicio.precio, modalidad: servicio.modalidad }
      : VACIO)
    setAviso('')
    setModal(true)
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault()
    setGuardando(true)
    setAviso('')
    try {
      const cuerpo = {
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim() || null,
        precio: formulario.precio,
        modalidad: formulario.modalidad,
      }
      if (enEdicion) await serviciosService.actualizar(enEdicion.id, cuerpo)
      else await serviciosService.crear(cuerpo)
      setModal(false)
      await cargar()
    } catch {
      setAviso('No se pudo guardar el servicio. Revise el precio y el nombre.')
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarEstado(servicio: ServicioApi) {
    try {
      await serviciosService.cambiarEstado(servicio.id, { activo: !servicio.activo })
      await cargar()
    } catch {
      setError(true)
    }
  }

  const puedeEditar = tienePermiso('servicios.actualizar')
  const puedeCrear = tienePermiso('servicios.crear')
  const puedeDesactivar = tienePermiso('servicios.desactivar')

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Servicios adicionales"
        descripcion="Catálogo de cargos opcionales. Al desactivarlos, las reservaciones anteriores conservan su precio acordado."
        acciones={puedeCrear ? <Boton iconoIzquierda="add" onClick={() => abrir()}>Nuevo servicio</Boton> : undefined}
      />
      {error ? <AvisoEnLinea variante="error" titulo="No se pudo cargar el catálogo" onCerrar={() => setError(false)}>Intente nuevamente.</AvisoEnLinea> : null}
      <TablaDatos
        etiqueta="Servicios adicionales"
        columnas={5}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        tituloVacio="Sin servicios registrados"
        descripcionVacio="Cree el primer servicio adicional del catálogo."
        onReintentar={() => void cargar()}
        cabecera={
          <FilaTabla>
            <ColumnaTabla>Nombre</ColumnaTabla>
            <ColumnaTabla>Modalidad</ColumnaTabla>
            <ColumnaTabla alineacion="derecha">Precio</ColumnaTabla>
            <ColumnaTabla>Estado</ColumnaTabla>
            <ColumnaTabla>Acciones</ColumnaTabla>
          </FilaTabla>
        }
      >
        {datos.map((servicio) => (
          <FilaTabla key={servicio.id}>
            <CeldaTabla cabeceraFila>
              <p className="font-semibold">{servicio.nombre}</p>
              {servicio.descripcion ? <p className="text-caption text-fg-muted">{servicio.descripcion}</p> : null}
            </CeldaTabla>
            <CeldaTabla>{servicio.modalidad}</CeldaTabla>
            <CeldaTabla numerica>{formatearMoneda(servicio.precio)}</CeldaTabla>
            <CeldaTabla>
              <Insignia variante={servicio.activo ? 'exito' : 'neutra'}>{servicio.activo ? 'Activo' : 'Desactivado'}</Insignia>
            </CeldaTabla>
            <CeldaTabla>
              <div className="flex flex-wrap gap-2">
                {puedeEditar ? <Boton tamano="sm" variante="secundaria" onClick={() => abrir(servicio)}>Editar</Boton> : null}
                {puedeDesactivar ? (
                  <Boton tamano="sm" variante="terciaria" onClick={() => void cambiarEstado(servicio)}>
                    {servicio.activo ? 'Desactivar' : 'Activar'}
                  </Boton>
                ) : null}
              </div>
            </CeldaTabla>
          </FilaTabla>
        ))}
      </TablaDatos>
      <Modal
        abierto={modal}
        onCerrar={() => setModal(false)}
        titulo={enEdicion ? 'Editar servicio' : 'Nuevo servicio'}
        descripcion="El precio se expressa con dos decimales y la modalidad determina cómo se calcula el cargo."
        pie={
          <>
            <Boton variante="secundaria" onClick={() => setModal(false)}>Cancelar</Boton>
            <Boton tipo="submit" form="formulario-servicio" cargando={guardando}>Guardar</Boton>
          </>
        }
      >
        <form id="formulario-servicio" onSubmit={(evento) => void guardar(evento)} className="space-y-4">
          <CampoTexto etiqueta="Nombre" obligatorio value={formulario.nombre} onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })} />
          <AreaTexto etiqueta="Descripción" value={formulario.descripcion} onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <CampoTexto etiqueta="Precio" obligatorio inputMode="decimal" placeholder="350.00" value={formulario.precio} onChange={(evento) => setFormulario({ ...formulario, precio: evento.target.value })} />
            <Selector
              etiqueta="Modalidad"
              opciones={MODALIDADES}
              value={formulario.modalidad}
              onChange={(evento) => setFormulario({ ...formulario, modalidad: evento.target.value as ModalidadCobro })}
            />
          </div>
          {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
        </form>
      </Modal>
    </div>
  )
}
