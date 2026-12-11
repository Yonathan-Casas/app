import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  CeldaTabla,
  ColumnaTabla,
  EncabezadoPagina,
  FilaTabla,
  Insignia,
  Modal,
  Paginacion,
  Selector,
  TablaDatos,
} from '@/components/ui'
import { pagosService } from '@/services'
import type {
  CargoExtraordinarioApi,
  MetodoPagoOficial,
  MomentoPago,
  PagoApi,
} from '@/types/dto'
import { formatearMoneda, normalizarImporteDecimal } from '@/utils/formatearMoneda'
import { useSesion } from '@/features/auth/contexto-sesion'

const POR_PAGINA = 15
const METODOS: Array<{ valor: MetodoPagoOficial; etiqueta: string }> = [
  { valor: 'Efectivo', etiqueta: 'Efectivo' },
  { valor: 'Tarjeta de débito', etiqueta: 'Tarjeta de débito' },
  { valor: 'Tarjeta de crédito', etiqueta: 'Tarjeta de crédito' },
  { valor: 'Transferencia', etiqueta: 'Transferencia' },
]

type FormaPago = { reservacionId: string; importe: string; metodoPago: MetodoPagoOficial; momento: MomentoPago }
type FormaCargo = { reservacionId: string; descripcion: string; importe: string }
const PAGO_VACIO: FormaPago = { reservacionId: '', importe: '', metodoPago: 'Efectivo', momento: 'alLlegar' }
const CARGO_VACIO: FormaCargo = { reservacionId: '', descripcion: '', importe: '' }

/** Pagos completos y cargos extraordinarios en recepción. */
export function PaginaPagos() {
  const { tienePermiso } = useSesion()
  const [pestana, setPestana] = useState<'pagos' | 'cargos'>('pagos')
  const [pagos, setPagos] = useState<PagoApi[]>([])
  const [cargos, setCargos] = useState<CargoExtraordinarioApi[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [modal, setModal] = useState<'pago' | 'cargo' | null>(null)
  const [formaPago, setFormaPago] = useState<FormaPago>(PAGO_VACIO)
  const [formaCargo, setFormaCargo] = useState<FormaCargo>(CARGO_VACIO)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const [respuesta, listaCargos] = await Promise.all([
        pagosService.listar({ pagina, porPagina: POR_PAGINA, ordenarPor: 'fechaHora', direccion: 'desc' }),
        pagosService.listarCargos(),
      ])
      setPagos(respuesta.datos)
      setTotal(respuesta.total)
      setCargos(listaCargos)
    } catch {
      setError(true)
    } finally {
      setCargando(false)
    }
  }, [pagina])

  useEffect(() => { void cargar() }, [cargar])

  async function guardarPago(evento: FormEvent) {
    evento.preventDefault()
    const importe = normalizarImporteDecimal(formaPago.importe)
    if (!importe) { setAviso('Indique un importe válido con dos decimales.'); return }
    setGuardando(true)
    setAviso('')
    try {
      await pagosService.registrar({
        reservacionId: Number(formaPago.reservacionId),
        importe,
        metodoPago: formaPago.metodoPago,
        momento: formaPago.momento,
      })
      setModal(null)
      await cargar()
    } catch {
      setAviso('No se pudo registrar el pago. Solo se aceptan pagos completos del importe pendiente.')
    } finally {
      setGuardando(false)
    }
  }

  async function guardarCargo(evento: FormEvent) {
    evento.preventDefault()
    const importe = normalizarImporteDecimal(formaCargo.importe)
    if (!importe) { setAviso('Indique un importe válido con dos decimales.'); return }
    setGuardando(true)
    setAviso('')
    try {
      await pagosService.registrarCargo({
        reservacionId: Number(formaCargo.reservacionId),
        descripcion: formaCargo.descripcion.trim(),
        importe,
      })
      setModal(null)
      await cargar()
    } catch {
      setAviso('No se pudo registrar el cargo. Verifique la reservación y el importe.')
    } finally {
      setGuardando(false)
    }
  }

  const acciones = (
    <div className="flex flex-wrap gap-2">
      {tienePermiso('cargosExtraordinarios.registrar') ? (
        <Boton variante="secundaria" iconoIzquierda="add_circle" onClick={() => { setFormaCargo(CARGO_VACIO); setAviso(''); setModal('cargo') }}>
          Registrar cargo
        </Boton>
      ) : null}
      {tienePermiso('pagos.registrar') ? (
        <Boton iconoIzquierda="payments" onClick={() => { setFormaPago(PAGO_VACIO); setAviso(''); setModal('pago') }}>
          Registrar pago
        </Boton>
      ) : null}
    </div>
  )

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Pagos y cargos"
        descripcion="Los pagos son completos y se registran en recepción. Los cargos extraordinarios no constituyen pagos."
        acciones={acciones}
      />
      {error ? <AvisoEnLinea variante="error" titulo="No se pudo cargar la información" onCerrar={() => setError(false)}>Intente nuevamente.</AvisoEnLinea> : null}
      <div className="flex gap-2 border-b border-line">
        {(['pagos', 'cargos'] as const).map((valor) => (
          <button
            key={valor}
            type="button"
            onClick={() => setPestana(valor)}
            className={`ha-focus-ring -mb-px border-b-2 px-4 py-2 text-body-sm font-medium capitalize ${pestana === valor ? 'border-ink-950 text-fg-strong' : 'border-transparent text-fg-muted hover:text-fg-strong'}`}
          >
            {valor} {valor === 'pagos' ? `(${total})` : `(${cargos.length})`}
          </button>
        ))}
      </div>
      {pestana === 'pagos' ? (
        <>
          <TablaDatos
            etiqueta="Pagos registrados"
            columnas={6}
            estado={error ? 'error' : cargando ? 'cargando' : pagos.length === 0 ? 'vacio' : 'listo'}
            tituloVacio="Sin pagos registrados"
            descripcionVacio="Los pagos se capturan al llegar o al salir del hotel."
            onReintentar={() => void cargar()}
            cabecera={
              <FilaTabla>
                <ColumnaTabla>Fecha</ColumnaTabla>
                <ColumnaTabla>Reservación</ColumnaTabla>
                <ColumnaTabla>Método</ColumnaTabla>
                <ColumnaTabla>Responsable</ColumnaTabla>
                <ColumnaTabla alineacion="derecha">Importe</ColumnaTabla>
                <ColumnaTabla>Momento</ColumnaTabla>
              </FilaTabla>
            }
          >
            {pagos.map((pago) => (
              <FilaTabla key={pago.id}>
                <CeldaTabla className="whitespace-nowrap text-caption">{new Date(pago.fechaHora).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</CeldaTabla>
                <CeldaTabla>#{pago.reservacionId}</CeldaTabla>
                <CeldaTabla>{pago.metodoPago}</CeldaTabla>
                <CeldaTabla>{pago.usuarioResponsableNombre ?? '—'}</CeldaTabla>
                <CeldaTabla numerica>{formatearMoneda(pago.importe)}</CeldaTabla>
                <CeldaTabla><Insignia variante="neutra">{pago.momento ?? 'alLlegar'}</Insignia></CeldaTabla>
              </FilaTabla>
            ))}
          </TablaDatos>
          <Paginacion pagina={pagina} porPagina={POR_PAGINA} total={total} onCambioPagina={setPagina} nombreRegistros="pagos" />
        </>
      ) : (
        <TablaDatos
          etiqueta="Cargos extraordinarios"
          columnas={5}
          estado={error ? 'error' : cargando ? 'cargando' : cargos.length === 0 ? 'vacio' : 'listo'}
          tituloVacio="Sin cargos registrados"
          descripcionVacio="Registre un cargo cuando la estadía generate conceptos adicionales."
          onReintentar={() => void cargar()}
          cabecera={
            <FilaTabla>
              <ColumnaTabla>Fecha</ColumnaTabla>
              <ColumnaTabla>Reservación</ColumnaTabla>
              <ColumnaTabla>Descripción</ColumnaTabla>
              <ColumnaTabla>Responsable</ColumnaTabla>
              <ColumnaTabla alineacion="derecha">Importe</ColumnaTabla>
            </FilaTabla>
          }
        >
          {cargos.map((cargo) => (
            <FilaTabla key={cargo.id}>
              <CeldaTabla className="whitespace-nowrap text-caption">{new Date(cargo.fechaHora).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</CeldaTabla>
              <CeldaTabla>#{cargo.reservacionId}</CeldaTabla>
              <CeldaTabla>{cargo.descripcion}</CeldaTabla>
              <CeldaTabla>{cargo.usuarioNombre ?? '—'}</CeldaTabla>
              <CeldaTabla numerica>{formatearMoneda(cargo.importe)}</CeldaTabla>
            </FilaTabla>
          ))}
        </TablaDatos>
      )}

      <Modal
        abierto={modal === 'pago'}
        onCerrar={() => setModal(null)}
        titulo="Registrar pago completo"
        descripcion="El importe debe coincidir exactamente con el pendiente de la reservación; no se permiten anticipos ni pagos parciales."
        pie={<><Boton variante="secundaria" onClick={() => setModal(null)}>Cancelar</Boton><Boton tipo="submit" form="forma-pago" cargando={guardando}>Registrar</Boton></>}
      >
        <form id="forma-pago" onSubmit={(evento) => void guardarPago(evento)} className="space-y-4">
          <CampoTexto etiqueta="ID de reservación" obligatorio inputMode="numeric" value={formaPago.reservacionId} onChange={(evento) => setFormaPago({ ...formaPago, reservacionId: evento.target.value })} />
          <CampoTexto etiqueta="Importe" obligatorio inputMode="decimal" placeholder="2500.00" value={formaPago.importe} onChange={(evento) => setFormaPago({ ...formaPago, importe: evento.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Selector etiqueta="Método de pago" opciones={METODOS} value={formaPago.metodoPago} onChange={(evento) => setFormaPago({ ...formaPago, metodoPago: evento.target.value as MetodoPagoOficial })} />
            <Selector etiqueta="Momento" opciones={[{ valor: 'alLlegar', etiqueta: 'Al llegar' }, { valor: 'alSalir', etiqueta: 'Al salir' }]} value={formaPago.momento} onChange={(evento) => setFormaPago({ ...formaPago, momento: evento.target.value as MomentoPago })} />
          </div>
          {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
        </form>
      </Modal>

      <Modal
        abierto={modal === 'cargo'}
        onCerrar={() => setModal(null)}
        titulo="Registrar cargo extraordinario"
        descripcion="Un cargo aumenta el total de la reservación pero no se considera un pago."
        pie={<><Boton variante="secundaria" onClick={() => setModal(null)}>Cancelar</Boton><Boton tipo="submit" form="forma-cargo" cargando={guardando}>Registrar</Boton></>}
      >
        <form id="forma-cargo" onSubmit={(evento) => void guardarCargo(evento)} className="space-y-4">
          <CampoTexto etiqueta="ID de reservación" obligatorio inputMode="numeric" value={formaCargo.reservacionId} onChange={(evento) => setFormaCargo({ ...formaCargo, reservacionId: evento.target.value })} />
          <CampoTexto etiqueta="Descripción" obligatorio value={formaCargo.descripcion} onChange={(evento) => setFormaCargo({ ...formaCargo, descripcion: evento.target.value })} />
          <CampoTexto etiqueta="Importe" obligatorio inputMode="decimal" placeholder="150.00" value={formaCargo.importe} onChange={(evento) => setFormaCargo({ ...formaCargo, importe: evento.target.value })} />
          {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
        </form>
      </Modal>
    </div>
  )
}
