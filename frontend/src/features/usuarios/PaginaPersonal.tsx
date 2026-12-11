import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  BarraBusqueda,
  Boton,
  CampoTexto,
  CeldaTabla,
  ColumnaTabla,
  DialogoConfirmacion,
  EncabezadoPagina,
  FilaTabla,
  Insignia,
  Modal,
  Paginacion,
  Selector,
  TablaDatos,
} from '@/components/ui'
import { usuariosService } from '@/services'
import type { RolUsuario } from '@/types'
import type { AjustePermiso, UsuarioApi } from '@/types/dto'
import { useSesion } from '@/features/auth/contexto-sesion'

const POR_PAGINA = 15

type Formulario = {
  nombreCompleto: string
  nombreUsuario: string
  correoElectronico: string
  rol: RolUsuario
}
const VACIO: Formulario = { nombreCompleto: '', nombreUsuario: '', correoElectronico: '', rol: 'Recepcionista' }

/** Personal y cuentas de acceso. La contraseña temporal se muestra una sola vez. */
export function PaginaPersonal() {
  const { tienePermiso } = useSesion()
  const [datos, setDatos] = useState<UsuarioApi[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [modal, setModal] = useState<'crear' | 'editar' | 'permisos' | null>(null)
  const [seleccionado, setSeleccionado] = useState<UsuarioApi | null>(null)
  const [formulario, setFormulario] = useState<Formulario>(VACIO)
  const [claves, setClaves] = useState<string[]>([])
  const [ajustes, setAjustes] = useState<Record<string, 'CONCEDER' | 'REVOCAR' | ''>>({})
  const [temporal, setTemporal] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [cambiarEstado, setCambiarEstado] = useState<UsuarioApi | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(false)
    try {
      const [respuesta, roles] = await Promise.all([
        usuariosService.listar({
          pagina,
          porPagina: POR_PAGINA,
          buscar: busqueda.trim() || undefined,
          ordenarPor: 'nombreCompleto',
          direccion: 'asc',
        }),
        usuariosService.listarRoles(),
      ])
      setDatos(respuesta.datos)
      setTotal(respuesta.total)
      setClaves([...new Set(roles.flatMap((rol) => rol.permisosPorDefecto ?? []))].sort())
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

  function abrirCrear() {
    setSeleccionado(null)
    setFormulario(VACIO)
    setTemporal('')
    setAviso('')
    setModal('crear')
  }

  function abrirEditar(usuario: UsuarioApi) {
    setSeleccionado(usuario)
    setFormulario({
      nombreCompleto: usuario.nombreCompleto,
      nombreUsuario: usuario.nombreUsuario,
      correoElectronico: usuario.correoElectronico ?? '',
      rol: usuario.rol,
    })
    setTemporal('')
    setAviso('')
    setModal('editar')
  }

  function abrirPermisos(usuario: UsuarioApi) {
    setSeleccionado(usuario)
    const efectivos = new Set(usuario.permisosEfectivos ?? [])
    const mapa: Record<string, 'CONCEDER' | 'REVOCAR' | ''> = {}
    for (const ajuste of usuario.ajustesPermisos ?? []) {
      mapa[ajuste.clave] = ajuste.efecto
      if (ajuste.efecto === 'CONCEDER') efectivos.add(ajuste.clave)
      else efectivos.delete(ajuste.clave)
    }
    void efectivos
    setAjustes(mapa)
    setModal('permisos')
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault()
    setGuardando(true)
    setAviso('')
    try {
      const solicitud = {
        nombreCompleto: formulario.nombreCompleto.trim(),
        nombreUsuario: formulario.nombreUsuario.trim(),
        correoElectronico: formulario.correoElectronico.trim() || null,
      }
      if (modal === 'crear') {
        const respuesta = await usuariosService.crear({ ...solicitud, rol: formulario.rol })
        setTemporal(respuesta.contrasenaTemporal)
        setSeleccionado(respuesta.usuario)
        setModal('editar')
      } else if (seleccionado) {
        await usuariosService.actualizar(seleccionado.id, { ...solicitud, rol: formulario.rol })
        setModal(null)
      }
      await cargar()
    } catch {
      setAviso('No se pudo guardar la cuenta. Verifique el nombre de usuario y el correo.')
    } finally {
      setGuardando(false)
    }
  }

  async function guardarPermisos() {
    if (!seleccionado) return
    setGuardando(true)
    try {
      const ajustesEnviar: AjustePermiso[] = Object.entries(ajustes)
        .filter(([, efecto]) => efecto !== '')
        .map(([clave, efecto]) => ({ clave, efecto: efecto as 'CONCEDER' | 'REVOCAR' }))
      await usuariosService.ajustarPermisos(seleccionado.id, { ajustes: ajustesEnviar })
      setModal(null)
      await cargar()
    } catch {
      setAviso('No se pudieron guardar los permisos efectivos.')
    } finally {
      setGuardando(false)
    }
  }

  async function restablecer(usuario: UsuarioApi) {
    try {
      const respuesta = await usuariosService.restablecerContrasena(usuario.id)
      setSeleccionado(usuario)
      setTemporal(respuesta.contrasenaTemporal)
      setModal('editar')
    } catch {
      setError(true)
    }
  }

  async function confirmarCambioEstado() {
    if (!cambiarEstado) return
    setGuardando(true)
    try {
      await usuariosService.cambiarEstado(cambiarEstado.id, { activo: !cambiarEstado.activo })
      setCambiarEstado(null)
      await cargar()
    } catch {
      setError(true)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Personal"
        descripcion="Cuentas de empleados. No existe registro público; las contraseñas temporales se entregan una sola vez."
        acciones={tienePermiso('usuarios.crear') ? <Boton iconoIzquierda="person_add" onClick={abrirCrear}>Nueva cuenta</Boton> : undefined}
      />
      {error ? <AvisoEnLinea variante="error" titulo="No se pudo cargar el personal" onCerrar={() => setError(false)}>Intente nuevamente.</AvisoEnLinea> : null}
      <BarraBusqueda
        etiqueta="Buscar personal"
        valor={busqueda}
        onCambio={(valor) => { setBusqueda(valor); setPagina(1) }}
        marcador="Nombre, usuario o correo"
        mensajeResultados={`${total} cuentas`}
        buscando={cargando}
      />
      <TablaDatos
        etiqueta="Personal del hotel"
        columnas={6}
        estado={error ? 'error' : cargando ? 'cargando' : datos.length === 0 ? 'vacio' : 'listo'}
        tituloVacio="Sin cuentas que coincidan"
        onReintentar={() => void cargar()}
        cabecera={
          <FilaTabla>
            <ColumnaTabla>Nombre</ColumnaTabla>
            <ColumnaTabla>Usuario</ColumnaTabla>
            <ColumnaTabla>Perfil</ColumnaTabla>
            <ColumnaTabla>Estado</ColumnaTabla>
            <ColumnaTabla>Primer acceso</ColumnaTabla>
            <ColumnaTabla>Acciones</ColumnaTabla>
          </FilaTabla>
        }
      >
        {datos.map((usuario) => (
          <FilaTabla key={usuario.id}>
            <CeldaTabla cabeceraFila>
              <p className="font-semibold">{usuario.nombreCompleto}</p>
              {usuario.correoElectronico ? <p className="text-caption text-fg-muted">{usuario.correoElectronico}</p> : null}
            </CeldaTabla>
            <CeldaTabla>{usuario.nombreUsuario}</CeldaTabla>
            <CeldaTabla>{usuario.rol}</CeldaTabla>
            <CeldaTabla><Insignia variante={usuario.activo ? 'exito' : 'neutra'}>{usuario.activo ? 'Activa' : 'Inactiva'}</Insignia></CeldaTabla>
            <CeldaTabla>{usuario.debeCambiarContrasena ? <Insignia variante="advertencia">Pendiente</Insignia> : <span className="text-caption text-fg-muted">Completado</span>}</CeldaTabla>
            <CeldaTabla>
              <div className="flex flex-wrap gap-2">
                {tienePermiso('usuarios.actualizar') ? <Boton tamano="sm" variante="secundaria" onClick={() => abrirEditar(usuario)}>Editar</Boton> : null}
                {tienePermiso('usuarios.permisos') ? <Boton tamano="sm" variante="terciaria" onClick={() => abrirPermisos(usuario)}>Permisos</Boton> : null}
                {tienePermiso('usuarios.restablecerContrasena') ? <Boton tamano="sm" variante="terciaria" onClick={() => void restablecer(usuario)}>Restablecer</Boton> : null}
                {tienePermiso('usuarios.activarDesactivar') ? (
                  <Boton tamano="sm" variante="terciaria" onClick={() => setCambiarEstado(usuario)}>{usuario.activo ? 'Desactivar' : 'Activar'}</Boton>
                ) : null}
              </div>
            </CeldaTabla>
          </FilaTabla>
        ))}
      </TablaDatos>
      <Paginacion pagina={pagina} porPagina={POR_PAGINA} total={total} onCambioPagina={setPagina} nombreRegistros="cuentas" />

      <Modal
        abierto={modal === 'crear' || modal === 'editar'}
        onCerrar={() => setModal(null)}
        titulo={modal === 'crear' ? 'Nueva cuenta de empleado' : 'Editar cuenta'}
        descripcion={temporal ? 'Copie la contraseña temporal: no volverá a mostrarse.' : undefined}
        pie={<><Boton variante="secundaria" onClick={() => setModal(null)}>Cerrar</Boton>{!temporal ? <Boton tipo="submit" form="forma-usuario" cargando={guardando}>Guardar</Boton> : null}</>}
      >
        {temporal ? (
          <div className="space-y-4">
            <AvisoEnLinea variante="exito" titulo="Cuenta creada o contraseña restablecida">
              El usuario deberá cambiar esta contraseña en su primer acceso.
            </AvisoEnLinea>
            <div className="rounded-control border border-line bg-sunken p-4">
              <p className="text-caption text-fg-muted">Contraseña temporal</p>
              <p className="ha-numeric text-body-lg font-semibold text-fg-strong">{temporal}</p>
            </div>
          </div>
        ) : (
          <form id="forma-usuario" onSubmit={(evento) => void guardar(evento)} className="space-y-4">
            <CampoTexto etiqueta="Nombre completo" obligatorio value={formulario.nombreCompleto} onChange={(evento) => setFormulario({ ...formulario, nombreCompleto: evento.target.value })} />
            <CampoTexto etiqueta="Nombre de usuario" obligatorio value={formulario.nombreUsuario} onChange={(evento) => setFormulario({ ...formulario, nombreUsuario: evento.target.value })} />
            <CampoTexto etiqueta="Correo electrónico" type="email" value={formulario.correoElectronico} onChange={(evento) => setFormulario({ ...formulario, correoElectronico: evento.target.value })} />
            <Selector etiqueta="Perfil" obligatorio value={formulario.rol} opciones={['Administrador', 'Recepcionista', 'Limpieza', 'Mantenimiento'].map((rol) => ({ valor: rol, etiqueta: rol }))} onChange={(evento) => setFormulario({ ...formulario, rol: evento.target.value as RolUsuario })} />
            {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
          </form>
        )}
      </Modal>

      <Modal
        abierto={modal === 'permisos'}
        onCerrar={() => setModal(null)}
        titulo="Permisos efectivos"
        descripcion="Los ajustes se aplican sobre los permisos por defecto del perfil."
        tamano="lg"
        pie={<><Boton variante="secundaria" onClick={() => setModal(null)}>Cancelar</Boton><Boton onClick={() => void guardarPermisos()} cargando={guardando}>Guardar permisos</Boton></>}
      >
        <div className="max-h-[50vh] space-y-3 overflow-y-auto pr-2">
          {claves.map((clave) => (
            <div key={clave} className="flex items-center justify-between gap-4 border-b border-line pb-2">
              <span className="ha-numeric text-body-sm text-fg-strong">{clave}</span>
              <Selector
                etiqueta={`Permiso ${clave}`}
                etiquetaOculta
                tamano="sm"
                value={ajustes[clave] ?? ''}
                opciones={[
                  { valor: '', etiqueta: 'Heredado del perfil' },
                  { valor: 'CONCEDER', etiqueta: 'Conceder' },
                  { valor: 'REVOCAR', etiqueta: 'Revocar' },
                ]}
                onChange={(evento) => setAjustes({ ...ajustes, [clave]: evento.target.value as 'CONCEDER' | 'REVOCAR' | '' })}
              />
            </div>
          ))}
        </div>
        {aviso ? <AvisoEnLinea variante="error">{aviso}</AvisoEnLinea> : null}
      </Modal>

      <DialogoConfirmacion
        abierto={cambiarEstado !== null}
        onCerrar={() => setCambiarEstado(null)}
        onConfirmar={() => void confirmarCambioEstado()}
        titulo={cambiarEstado?.activo ? 'Desactivar cuenta' : 'Activar cuenta'}
        descripcion={`La cuenta ${cambiarEstado?.nombreUsuario ?? ''} ${cambiarEstado?.activo ? 'quedará inactiva y se revocarán sus sesiones vigentes.' : 'podrá iniciar sesión nuevamente.'}`}
        textoConfirmar="Confirmar"
        variante={cambiarEstado?.activo ? 'destructiva' : 'estandar'}
        cargando={guardando}
      />
    </div>
  )
}
