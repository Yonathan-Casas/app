/**
 * Cliente HTTP centralizado de Hotel Aurea.
 *
 * Único punto de comunicación con la API del backend (base `/api`). Los
 * servicios de `src/services/*.service.ts` lo reutilizan; los componentes y
 * hooks nunca construyen URLs ni llaman a `fetch` directamente
 * (`docs/frontend/arquitectura/arquitectura-frontend.md`, sección 8).
 *
 * Contrato aplicado (`docs/coordinacion/propuestas/backend-contratos-api.md`,
 * aprobado conjuntamente el 2026-12-10):
 * - Sesión por cookie `httpOnly` `ha_session` (`SameSite=Lax`): toda solicitud
 *   se envía con `credentials: 'include'`.
 * - Protección CSRF: cookie `ha_csrf` leída del navegador y enviada en la
 *   cabecera `X-CSRF-Token` en `POST`, `PUT`, `PATCH` y `DELETE`. Si la cookie
 *   no es legible (`httpOnly`) se usa como respaldo el `csrfToken` que devuelve
 *   la respuesta de `login`/`session`, conservado solo en memoria.
 * - Sobre uniforme de error `{ codigo, mensaje, detalles?, correlationId? }`:
 *   se convierte en `ErrorApi`, con el código y el estado HTTP accesibles.
 * - Importes como cadena decimal y fechas `AAAA-MM-DD` en America/Mexico_City:
 *   el cliente no transforma ningún valor; solo serializa parámetros.
 *
 * Este archivo no contiene reglas de negocio, validaciones de dominio ni
 * decisiones de permisos: solo transporte, serialización y errores técnicos.
 */

import type { DetalleErrorApi, SobreErrorApi } from '@/types/dto'

/** Prefijo del contrato de API. Se centraliza aquí y en ningún otro archivo. */
const PREFIJO_API_PREDETERMINADO = '/api'

/**
 * Variable de entorno opcional para apuntar a otro origen en despliegues sin
 * proxy inverso. Su nombre debe ratificarse con el Orquestador; el valor por
 * defecto es el prefijo `/api` del contrato.
 */
const VARIABLE_ENTORNO_URL_BASE = 'VITE_API_URL'

/** Cabecera de protección CSRF acordada. */
const CABECERA_CSRF = 'X-CSRF-Token'

/** Cookie CSRF acordada (`ha_csrf`). */
const COOKIE_CSRF = 'ha_csrf'

/**
 * Tiempo de espera predeterminado del cliente, en milisegundos. Es un valor
 * técnico de transporte, no una regla de negocio; cada solicitud puede
 * sobreescribirlo con `opciones.tiempoEsperaMs`.
 */
const TIEMPO_ESPERA_PREDETERMINADO_MS = 30_000

/** Códigos de error técnicos generados por el propio cliente (no por el backend). */
export const CODIGO_ERROR_CONEXION = 'ERROR_DE_CONEXION'
export const CODIGO_ERROR_TIEMPO_ESPERA = 'TIEMPO_DE_ESPERA_AGOTADO'
export const CODIGO_SOLICITUD_CANCELADA = 'SOLICITUD_CANCELADA'
export const CODIGO_RESPUESTA_INESPERADA = 'RESPUESTA_INESPERADA'

/** Métodos HTTP utilizados por el contrato aprobado. */
export type MetodoHttp = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

/** Valor admitido como parámetro de consulta. */
export type ValorParametroConsulta =
  | string
  | number
  | boolean
  | null
  | undefined
  | ReadonlyArray<string | number | boolean>

/**
 * Parámetros de consulta (`?clave=valor`). Acepta los DTO de filtros de
 * `@/types/dto`; los valores `undefined` y `null` se omiten y los arreglos se
 * serializan como claves repetidas.
 */
export type ParametrosConsulta = Readonly<Record<string, unknown>>

/** Opciones comunes de una solicitud. */
export interface OpcionesSolicitud {
  /** Método HTTP del contrato. Por defecto `GET`. */
  metodo?: MetodoHttp
  /** Cuerpo JSON. Los importes y fechas viajan sin conversión. */
  cuerpo?: unknown
  /** Parámetros de consulta ya tipados por el servicio. */
  parametros?: ParametrosConsulta
  /** Cabeceras adicionales; no deben transportar secretos ni tokens manuales. */
  cabeceras?: Record<string, string>
  /** Señal externa para cancelar la solicitud desde la interfaz. */
  senal?: AbortSignal
  /** Sobreescribe el tiempo de espera predeterminado. */
  tiempoEsperaMs?: number
}

/** Opciones usadas internamente para elegir la lectura del cuerpo. */
interface OpcionesEjecucion extends OpcionesSolicitud {
  tipoRespuesta?: 'json' | 'binario'
}

/** Parámetros del constructor de `ErrorApi`. */
export interface OpcionesErrorApi {
  codigo: string
  mensaje: string
  /** Estado HTTP; `0` cuando el fallo ocurre antes de recibir respuesta. */
  estado?: number
  detalles?: DetalleErrorApi[]
  correlationId?: string | null
  /** Indica un fallo de red o de tiempo de espera, sin respuesta del servidor. */
  esDeRed?: boolean
}

/**
 * Error tipado de la API.
 *
 * Conserva el código estable del backend (`codigo`) y el estado HTTP para que
 * los módulos decidan el mensaje de usuario sin leer el texto interno. Nunca
 * expone trazas, SQL ni credenciales.
 */
export class ErrorApi extends Error {
  readonly codigo: string
  readonly estado: number
  readonly detalles: DetalleErrorApi[]
  readonly correlationId: string | null
  readonly esDeRed: boolean

  constructor(opciones: OpcionesErrorApi) {
    super(opciones.mensaje)
    this.name = 'ErrorApi'
    this.codigo = opciones.codigo
    this.estado = opciones.estado ?? 0
    this.detalles = opciones.detalles ?? []
    this.correlationId = opciones.correlationId ?? null
    this.esDeRed = opciones.esDeRed ?? false
  }
}

/** Comprueba si un valor es un `ErrorApi`. */
export function esErrorApi(error: unknown): error is ErrorApi {
  return error instanceof ErrorApi
}

/** Error de validación (`400`/`422`) con `detalles` por campo. */
export function esErrorValidacion(error: unknown): error is ErrorApi {
  return esErrorApi(error) && (error.estado === 400 || error.estado === 422)
}

/** Sesión ausente, inválida o expirada (`401`). La gestiona Autenticación. */
export function esErrorSesion(error: unknown): error is ErrorApi {
  return esErrorApi(error) && error.estado === 401
}

/** Falta de autorización (`403`). */
export function esErrorPermiso(error: unknown): error is ErrorApi {
  return esErrorApi(error) && error.estado === 403
}

/** Recurso inexistente (`404`). */
export function esErrorNoEncontrado(error: unknown): error is ErrorApi {
  return esErrorApi(error) && error.estado === 404
}

/** Conflicto de negocio (`409`), p. ej. disponibilidad o transición de estado. */
export function esErrorConflicto(error: unknown): error is ErrorApi {
  return esErrorApi(error) && error.estado === 409
}

/** Fallo del servidor (`500`). */
export function esErrorServidor(error: unknown): error is ErrorApi {
  return esErrorApi(error) && error.estado >= 500
}

/** Fallo de transporte: sin respuesta del servidor o tiempo de espera agotado. */
export function esErrorDeRed(error: unknown): error is ErrorApi {
  return esErrorApi(error) && (error.esDeRed || error.estado === 0)
}

/* -------------------------------------------------------------------------- */
/* Configuración de la URL base                                               */
/* -------------------------------------------------------------------------- */

let urlBaseApi: string = leerUrlBaseDelEntorno()

function leerUrlBaseDelEntorno(): string {
  const entorno: Record<string, unknown> | undefined =
    typeof import.meta.env === 'object' && import.meta.env
      ? (import.meta.env as unknown as Record<string, unknown>)
      : undefined
  const valor = entorno?.[VARIABLE_ENTORNO_URL_BASE]
  return typeof valor === 'string' && valor.trim() ? valor.trim() : PREFIJO_API_PREDETERMINADO
}

/** URL base vigente del cliente (`/api` por defecto). */
export function obtenerUrlBaseApi(): string {
  return urlBaseApi
}

/**
 * Cambia la URL base del cliente. Solo para composición de la aplicación o
 * pruebas; la configuración normal llega de `VITE_API_URL` o del valor `/api`.
 */
export function configurarUrlBaseApi(urlBase: string): void {
  const normalizada = urlBase.trim().replace(/\/+$/, '')
  urlBaseApi = normalizada || PREFIJO_API_PREDETERMINADO
}

/* -------------------------------------------------------------------------- */
/* Token CSRF                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Respaldo en memoria del token CSRF, usado solo cuando la cookie `ha_csrf`
 * no es legible desde JavaScript. No se persiste ni se registra en consola.
 */
let tokenCsrfEnMemoria: string | null = null

/** Lee una cookie del navegador sin lanzar errores si no existe. */
export function leerCookie(nombre: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null
  const galletas = document.cookie.split(';')
  for (const galleta of galletas) {
    const indice = galleta.indexOf('=')
    if (indice === -1) continue
    const clave = galleta.slice(0, indice).trim()
    if (clave !== nombre) continue
    const valor = galleta.slice(indice + 1).trim()
    try {
      return decodeURIComponent(valor)
    } catch {
      return valor
    }
  }
  return null
}

/** Token CSRF vigente: primero la cookie acordada y, si no es legible, el respaldo en memoria. */
export function obtenerTokenCsrf(): string | null {
  const desdeCookie = leerCookie(COOKIE_CSRF)
  if (desdeCookie) return desdeCookie
  return tokenCsrfEnMemoria
}

/** Registra explícitamente el token CSRF devuelto por `login` o `session`. */
export function establecerTokenCsrf(token: string | null | undefined): void {
  tokenCsrfEnMemoria = typeof token === 'string' && token.trim() ? token.trim() : null
}

/**
 * Conserva el `csrfToken` que venga en el cuerpo de una respuesta de sesión o
 * login, útil cuando la cookie `ha_csrf` no es legible desde JavaScript.
 */
export function capturarTokenCsrf(cuerpo: unknown): void {
  if (!cuerpo || typeof cuerpo !== 'object') return
  const token = (cuerpo as { csrfToken?: unknown }).csrfToken
  if (typeof token === 'string' && token.trim()) {
    tokenCsrfEnMemoria = token.trim()
  }
}

/** Descarta el token CSRF en memoria (al cerrar sesión o al expirar). */
export function limpiarTokenCsrf(): void {
  tokenCsrfEnMemoria = null
}

/* -------------------------------------------------------------------------- */
/* Construcción de URL y errores                                              */
/* -------------------------------------------------------------------------- */

function esMutacion(metodo: MetodoHttp): boolean {
  return metodo === 'POST' || metodo === 'PUT' || metodo === 'PATCH' || metodo === 'DELETE'
}

function serializarValor(valor: string | number | boolean): string {
  return encodeURIComponent(String(valor))
}

function construirUrl(ruta: string, parametros?: ParametrosConsulta): string {
  const base = obtenerUrlBaseApi().replace(/\/+$/, '')
  const rutaNormalizada = ruta.startsWith('/') ? ruta : `/${ruta}`
  const partes: string[] = []

  if (parametros) {
    for (const [clave, valor] of Object.entries(parametros)) {
      if (valor === undefined || valor === null) continue
      const claveCodificada = encodeURIComponent(clave)
      if (Array.isArray(valor)) {
        for (const item of valor) {
          if (item === undefined || item === null) continue
          partes.push(`${claveCodificada}=${serializarValor(item)}`)
        }
        continue
      }
      if (typeof valor === 'string' || typeof valor === 'number' || typeof valor === 'boolean') {
        partes.push(`${claveCodificada}=${serializarValor(valor)}`)
      }
    }
  }

  const consulta = partes.join('&')
  return consulta ? `${base}${rutaNormalizada}?${consulta}` : `${base}${rutaNormalizada}`
}

function codigoPorEstado(estado: number): string {
  switch (estado) {
    case 400:
      return 'SOLICITUD_INVALIDA'
    case 401:
      return 'SESION_NO_VALIDA'
    case 403:
      return 'SIN_PERMISO'
    case 404:
      return 'NO_ENCONTRADO'
    case 409:
      return 'CONFLICTO'
    case 422:
      return 'VALIDACION_INCORRECTA'
    case 500:
      return 'ERROR_INTERNO'
    default:
      return 'ERROR_API'
  }
}

function mensajePorEstado(estado: number): string {
  switch (estado) {
    case 400:
      return 'La solicitud no es válida.'
    case 401:
      return 'La sesión no es válida o expiró.'
    case 403:
      return 'No tiene autorización para realizar esta operación.'
    case 404:
      return 'El recurso solicitado no existe.'
    case 409:
      return 'La operación entra en conflicto con el estado actual.'
    case 422:
      return 'Los datos enviados no son válidos.'
    case 500:
      return 'Ocurrió un error interno en el servidor.'
    default:
      return 'La solicitud no pudo completarse.'
  }
}

function normalizarDetalles(valor: unknown): DetalleErrorApi[] | undefined {
  if (!Array.isArray(valor)) return undefined
  const detalles: DetalleErrorApi[] = []
  for (const item of valor) {
    if (!item || typeof item !== 'object') continue
    const posible = item as { campo?: unknown; mensaje?: unknown }
    if (typeof posible.campo === 'string' && typeof posible.mensaje === 'string') {
      detalles.push({ campo: posible.campo, mensaje: posible.mensaje })
    }
  }
  return detalles.length ? detalles : undefined
}

/** Convierte una respuesta no exitosa en `ErrorApi` sin filtrar datos internos. */
function construirErrorDeRespuesta(estado: number, texto: string): ErrorApi {
  let sobre: Partial<SobreErrorApi> | undefined

  if (texto.trim()) {
    try {
      const parseado: unknown = JSON.parse(texto)
      if (parseado && typeof parseado === 'object') {
        sobre = parseado as Partial<SobreErrorApi>
      }
    } catch {
      sobre = undefined
    }
  }

  const codigo =
    sobre && typeof sobre.codigo === 'string' && sobre.codigo.trim()
      ? sobre.codigo.trim()
      : codigoPorEstado(estado)
  const mensaje =
    sobre && typeof sobre.mensaje === 'string' && sobre.mensaje.trim()
      ? sobre.mensaje.trim()
      : mensajePorEstado(estado)
  const correlationId =
    sobre && typeof sobre.correlationId === 'string' && sobre.correlationId.trim()
      ? sobre.correlationId.trim()
      : null

  return new ErrorApi({
    codigo,
    mensaje,
    estado,
    detalles: normalizarDetalles(sobre?.detalles),
    correlationId,
  })
}

/* -------------------------------------------------------------------------- */
/* Ejecución de la solicitud                                                  */
/* -------------------------------------------------------------------------- */

interface SenalConCancelacion {
  senal: AbortSignal
  cancelar: () => void
}

function crearSenal(senalExterna: AbortSignal | undefined, tiempoEsperaMs: number): SenalConCancelacion {
  const controlador = new AbortController()

  const temporizador = setTimeout(() => {
    controlador.abort()
  }, tiempoEsperaMs)

  const alAbortarExterna = () => controlador.abort()

  if (senalExterna) {
    if (senalExterna.aborted) {
      controlador.abort()
    } else {
      senalExterna.addEventListener('abort', alAbortarExterna, { once: true })
    }
  }

  return {
    senal: controlador.signal,
    cancelar: () => {
      clearTimeout(temporizador)
      senalExterna?.removeEventListener('abort', alAbortarExterna)
    },
  }
}

/** Resultado interno con el finalizador del temporizador de la solicitud. */
interface ResultadoEjecucion {
  respuesta: Response
  finalizar: () => void
}

/** Ejecuta la solicitud y devuelve la respuesta; lanza `ErrorApi` si no es exitosa. */
async function ejecutar(ruta: string, opciones: OpcionesEjecucion = {}): Promise<ResultadoEjecucion> {
  const metodo = opciones.metodo ?? 'GET'
  const url = construirUrl(ruta, opciones.parametros)
  const cabeceras = new Headers(opciones.cabeceras)

  cabeceras.set(
    'Accept',
    opciones.tipoRespuesta === 'binario'
      ? 'application/pdf, application/octet-stream'
      : 'application/json',
  )

  if (opciones.cuerpo !== undefined) {
    cabeceras.set('Content-Type', 'application/json')
  }

  if (esMutacion(metodo)) {
    const token = obtenerTokenCsrf()
    if (token) cabeceras.set(CABECERA_CSRF, token)
  }

  const { senal, cancelar } = crearSenal(
    opciones.senal,
    opciones.tiempoEsperaMs ?? TIEMPO_ESPERA_PREDETERMINADO_MS,
  )

  let respuesta: Response
  try {
    respuesta = await fetch(url, {
      method: metodo,
      credentials: 'include',
      headers: cabeceras,
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
      signal: senal,
    })
  } catch {
    cancelar()
    const abortada = senal.aborted
    if (abortada && !opciones.senal?.aborted) {
      // La señal local se abortó por tiempo de espera.
      throw new ErrorApi({
        codigo: CODIGO_ERROR_TIEMPO_ESPERA,
        mensaje: 'El servidor tardó demasiado en responder.',
        estado: 0,
        esDeRed: true,
      })
    }
    if (opciones.senal?.aborted) {
      throw new ErrorApi({
        codigo: CODIGO_SOLICITUD_CANCELADA,
        mensaje: 'La solicitud fue cancelada.',
        estado: 0,
        esDeRed: true,
      })
    }
    throw new ErrorApi({
      codigo: CODIGO_ERROR_CONEXION,
      mensaje: 'No fue posible comunicarse con el servidor.',
      estado: 0,
      esDeRed: true,
    })
  }

  if (!respuesta.ok) {
    const texto = await leerTexto(respuesta)
    cancelar()
    throw construirErrorDeRespuesta(respuesta.status, texto)
  }

  return { respuesta, finalizar: cancelar }
}

async function leerTexto(respuesta: Response): Promise<string> {
  try {
    return await respuesta.text()
  } catch {
    return ''
  }
}

/**
 * Ejecuta una solicitud y devuelve el cuerpo JSON tipado.
 *
 * - `204` y respuestas sin cuerpo devuelven `undefined` (no se inventa un
 *   objeto vacío).
 * - Un cuerpo no JSON lanza `ErrorApi` con `RESPUESTA_INESPERADA`.
 * - Un `csrfToken` presente en la respuesta se conserva como respaldo.
 */
export async function solicitar<T>(ruta: string, opciones: OpcionesSolicitud = {}): Promise<T> {
  const { respuesta, finalizar } = await ejecutar(ruta, { ...opciones, tipoRespuesta: 'json' })

  try {
    if (respuesta.status === 204) {
      return undefined as T
    }

    const texto = await leerTexto(respuesta)
    if (!texto.trim()) {
      return undefined as T
    }

    let cuerpo: unknown
    try {
      cuerpo = JSON.parse(texto)
    } catch {
      throw new ErrorApi({
        codigo: CODIGO_RESPUESTA_INESPERADA,
        mensaje: 'El servidor devolvió una respuesta con un formato inesperado.',
        estado: respuesta.status,
      })
    }

    capturarTokenCsrf(cuerpo)
    return cuerpo as T
  } finally {
    finalizar()
  }
}

/** Ejecuta una solicitud y devuelve el contenido binario (exportación PDF). */
export async function descargar(ruta: string, opciones: OpcionesSolicitud = {}): Promise<Blob> {
  const { respuesta, finalizar } = await ejecutar(ruta, { ...opciones, tipoRespuesta: 'binario' })
  try {
    return await respuesta.blob()
  } finally {
    finalizar()
  }
}

/* -------------------------------------------------------------------------- */
/* API pública del cliente                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Cliente HTTP tipado por método. Los servicios del dominio lo usan en lugar
 * de `fetch` para centralizar sesión, CSRF, errores y serialización.
 */
export const clienteHttp = {
  get<T>(ruta: string, opciones?: OpcionesSolicitud): Promise<T> {
    return solicitar<T>(ruta, { ...opciones, metodo: 'GET' })
  },
  post<T>(ruta: string, cuerpo?: unknown, opciones?: OpcionesSolicitud): Promise<T> {
    return solicitar<T>(ruta, { ...opciones, metodo: 'POST', cuerpo })
  },
  put<T>(ruta: string, cuerpo?: unknown, opciones?: OpcionesSolicitud): Promise<T> {
    return solicitar<T>(ruta, { ...opciones, metodo: 'PUT', cuerpo })
  },
  patch<T>(ruta: string, cuerpo?: unknown, opciones?: OpcionesSolicitud): Promise<T> {
    return solicitar<T>(ruta, { ...opciones, metodo: 'PATCH', cuerpo })
  },
  eliminar<T>(ruta: string, cuerpo?: unknown, opciones?: OpcionesSolicitud): Promise<T> {
    return solicitar<T>(ruta, { ...opciones, metodo: 'DELETE', cuerpo })
  },
  descargar(ruta: string, opciones?: OpcionesSolicitud): Promise<Blob> {
    return descargar(ruta, opciones)
  },
}
