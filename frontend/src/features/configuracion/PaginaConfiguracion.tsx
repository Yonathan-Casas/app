import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  AvisoEnLinea,
  Boton,
  CampoTexto,
  EncabezadoPagina,
  Tarjeta,
} from '@/components/ui'
import { configuracionService } from '@/services'
import type { ConfiguracionHotelApi, SolicitudActualizarConfiguracionHotel } from '@/types/dto'
import { useSesion } from '@/features/auth/contexto-sesion'

type Formulario = {
  nombre: string
  logotipoRuta: string
  direccion: string
  telefono: string
  correo: string
  horaCheckIn: string
  horaCheckOut: string
}

const VACIO: Formulario = {
  nombre: '', logotipoRuta: '', direccion: '', telefono: '', correo: '', horaCheckIn: '', horaCheckOut: '',
}

/** Configuración del hotel: un único registro, sin carga de archivos binarios. */
export function PaginaConfiguracion() {
  const { tienePermiso } = useSesion()
  const [formulario, setFormulario] = useState<Formulario>(VACIO)
  const [original, setOriginal] = useState<ConfiguracionHotelApi | null>(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState<{ tipo: 'error' | 'exito'; texto: string } | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    try {
      const datos = await configuracionService.obtener()
      setOriginal(datos)
      setFormulario({
        nombre: datos.nombre,
        logotipoRuta: datos.logotipoRuta ?? '',
        direccion: datos.direccion ?? '',
        telefono: datos.telefono ?? '',
        correo: datos.correo ?? '',
        horaCheckIn: datos.horaCheckIn ?? '',
        horaCheckOut: datos.horaCheckOut ?? '',
      })
    } catch {
      setAviso({ tipo: 'error', texto: 'No se pudo cargar la configuración del hotel.' })
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => { void cargar() }, [cargar])

  function actualizar(campo: keyof Formulario, valor: string) {
    setFormulario((estado) => ({ ...estado, [campo]: valor }))
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault()
    setGuardando(true)
    setAviso(null)
    try {
      const solicitud: SolicitudActualizarConfiguracionHotel = {
        nombre: formulario.nombre.trim(),
        logotipoRuta: formulario.logotipoRuta.trim() || null,
        direccion: formulario.direccion.trim() || null,
        telefono: formulario.telefono.trim() || null,
        correo: formulario.correo.trim() || null,
        horaCheckIn: formulario.horaCheckIn || null,
        horaCheckOut: formulario.horaCheckOut || null,
      }
      const actualizado = await configuracionService.actualizar(solicitud)
      setOriginal(actualizado)
      setAviso({ tipo: 'exito', texto: 'La configuración se actualizó correctamente.' })
    } catch {
      setAviso({ tipo: 'error', texto: 'No se pudo guardar la configuración. Revise los datos e intente de nuevo.' })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Configuración del hotel"
        descripcion="Datos de identidad, horarios de recepción y logotipo (como URL)."
      />
      {aviso ? (
        <AvisoEnLinea variante={aviso.tipo} titulo={aviso.tipo === 'exito' ? 'Cambios guardados' : 'Error'} onCerrar={() => setAviso(null)}>
          {aviso.texto}
        </AvisoEnLinea>
      ) : null}
      <form onSubmit={(evento) => void guardar(evento)} className="space-y-6">
        <Tarjeta titulo="Datos generales" descripcion="Información que aparece en la aplicación.">
          <div className="grid gap-4 md:grid-cols-2">
            <CampoTexto etiqueta="Nombre del hotel" value={formulario.nombre} obligatorio deshabilitado={cargando || !tienePermiso('configuracionHotel.actualizar')} onChange={(evento) => actualizar('nombre', evento.target.value)} />
            <CampoTexto etiqueta="URL del logotipo" value={formulario.logotipoRuta} deshabilitado={cargando || !tienePermiso('configuracionHotel.actualizar')} onChange={(evento) => actualizar('logotipoRuta', evento.target.value)} />
            <CampoTexto etiqueta="Dirección" value={formulario.direccion} deshabilitado={cargando || !tienePermiso('configuracionHotel.actualizar')} onChange={(evento) => actualizar('direccion', evento.target.value)} />
            <CampoTexto etiqueta="Teléfono" value={formulario.telefono} deshabilitado={cargando || !tienePermiso('configuracionHotel.actualizar')} onChange={(evento) => actualizar('telefono', evento.target.value)} />
            <CampoTexto etiqueta="Correo" type="email" value={formulario.correo} deshabilitado={cargando || !tienePermiso('configuracionHotel.actualizar')} onChange={(evento) => actualizar('correo', evento.target.value)} />
          </div>
        </Tarjeta>
        <Tarjeta titulo="Horarios y regionalización" descripcion="La zona horaria, moneda e idioma son fijos según el contrato aprobado.">
          <div className="grid gap-4 md:grid-cols-3">
            <CampoTexto etiqueta="Hora de check-in" placeholder="15:00" value={formulario.horaCheckIn} deshabilitado={cargando || !tienePermiso('configuracionHotel.actualizar')} onChange={(evento) => actualizar('horaCheckIn', evento.target.value)} />
            <CampoTexto etiqueta="Hora de check-out" placeholder="12:00" value={formulario.horaCheckOut} deshabilitado={cargando || !tienePermiso('configuracionHotel.actualizar')} onChange={(evento) => actualizar('horaCheckOut', evento.target.value)} />
            <CampoTexto etiqueta="Moneda" value="MXN (MXN)" deshabilitado />
            <CampoTexto etiqueta="Zona horaria" value="America/Mexico_City" deshabilitado />
            <CampoTexto etiqueta="Idioma" value="Español (es)" deshabilitado />
          </div>
        </Tarjeta>
        {tienePermiso('configuracionHotel.actualizar') ? (
          <div className="flex justify-end">
            <Boton tipo="submit" iconoIzquierda="save" cargando={guardando} deshabilitado={cargando || !original}>
              Guardar cambios
            </Boton>
          </div>
        ) : null}
      </form>
    </div>
  )
}
