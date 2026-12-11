import { randomBytes } from 'node:crypto'

import { Inject, Injectable } from '@nestjs/common'

import { ACCIONES_AUDITORIA, ENTIDADES_AUDITADAS } from '../common/auditoria-eventos.js'
import { AUDIT_PORT, type AuditPort } from '../common/audit.port.js'
import { construirPagina, type Pagina } from '../common/paginacion.js'
import { SEGURIDAD_PORT, type SeguridadPort } from '../auth/ports/seguridad.port.js'
import { DomainError } from '../../domain/common/domain-error.js'
import { PERFILES_USUARIO, type PerfilUsuario } from '../../domain/common/estados-oficiales.js'
import { PrismaService } from '../../infrastructure/persistence/prisma/prisma.service.js'
import { aPerfil, aPerfilPrisma, aInstante } from '../../infrastructure/persistence/prisma/mapeos.js'

interface AjustePermiso {
  clave: string
  efecto: 'CONCEDER' | 'REVOCAR'
}

function generarContrasenaTemporal(): string {
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
  const digitos = '23456789'
  const bytes = randomBytes(12)
  let letras = ''
  let numeros = ''
  for (const byte of bytes) {
    letras += alfabeto[byte % alfabeto.length]
    numeros += digitos[byte % digitos.length]
  }
  return `${letras.slice(0, 6)}${numeros.slice(0, 4)}`
}

@Injectable()
export class UsuariosService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AUDIT_PORT) private readonly auditoria: AuditPort,
    @Inject(SEGURIDAD_PORT) private readonly seguridad: SeguridadPort,
  ) {}

  async listar(filtros: {
    pagina: number
    porPagina: number
    activo?: boolean
    rol?: PerfilUsuario
    buscar?: string
  }): Promise<Pagina<Record<string, unknown>>> {
    const where: Record<string, unknown> = {}
    if (filtros.activo !== undefined) where.activo = filtros.activo
    if (filtros.rol) where.rol = { nombre: aPerfilPrisma(filtros.rol) }
    if (filtros.buscar) {
      where.OR = [
        { nombreCompleto: { contains: filtros.buscar, mode: 'insensitive' } },
        { nombreUsuario: { contains: filtros.buscar, mode: 'insensitive' } },
        { correoElectronico: { contains: filtros.buscar, mode: 'insensitive' } },
      ]
    }
    const [filas, total] = await Promise.all([
      this.prisma.usuario.findMany({
        where,
        include: {
          rol: { include: { permisos: { include: { permiso: true } } } },
          permisosPersonalizados: { include: { permiso: true } },
        },
        orderBy: { nombreCompleto: 'asc' },
        skip: (filtros.pagina - 1) * filtros.porPagina,
        take: filtros.porPagina,
      }),
      this.prisma.usuario.count({ where }),
    ])
    return construirPagina(
      filas.map((fila) => this.aDto(fila)),
      total,
      filtros.pagina,
      filtros.porPagina,
    )
  }

  async obtener(id: number): Promise<Record<string, unknown>> {
    const fila = await this.prisma.usuario.findUnique({
      where: { id },
      include: {
        rol: { include: { permisos: { include: { permiso: true } } } },
        permisosPersonalizados: { include: { permiso: true } },
      },
    })
    if (!fila) throw DomainError.noEncontrado('USUARIO_NO_ENCONTRADO', 'El usuario no existe.')
    return this.aDto(fila)
  }

  async crear(datos: {
    nombreCompleto: string
    nombreUsuario: string
    correoElectronico?: string | null
    rol: PerfilUsuario
    permisosAjustados?: AjustePermiso[]
  }): Promise<{ usuario: Record<string, unknown>; contrasenaTemporal: string }> {
    const existente = await this.prisma.usuario.findUnique({ where: { nombreUsuario: datos.nombreUsuario.trim() } })
    if (existente) throw DomainError.duplicado('USUARIO_DUPLICADO', 'El nombre de usuario ya está en uso.')

    const rol = await this.prisma.rol.findUnique({ where: { nombre: aPerfilPrisma(datos.rol) } })
    if (!rol) throw DomainError.datosInvalidos('ROL_INVALIDO', 'El perfil indicado no existe.')

    const contrasenaTemporal = generarContrasenaTemporal()
    const hashContrasena = await this.seguridad.hashContrasena(contrasenaTemporal)

    const fila = await this.prisma.usuario.create({
      data: {
        nombreCompleto: datos.nombreCompleto.trim(),
        nombreUsuario: datos.nombreUsuario.trim(),
        correoElectronico: datos.correoElectronico?.trim() || null,
        hashContrasena,
        debeCambiarContrasena: true,
        rolId: rol.id,
      },
    })
    if (datos.permisosAjustados?.length) {
      await this.reemplazarAjustes(fila.id, datos.permisosAjustados)
    }

    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.USUARIO_CREADO,
      descripcion: `Se creó la cuenta ${fila.nombreUsuario}.`,
      entidad: ENTIDADES_AUDITADAS.USUARIO,
      entidadId: fila.id,
    })
    return { usuario: await this.obtener(fila.id), contrasenaTemporal }
  }

  async actualizar(
    id: number,
    datos: {
      nombreCompleto?: string
      nombreUsuario?: string
      correoElectronico?: string | null
      rol?: PerfilUsuario
    },
  ): Promise<Record<string, unknown>> {
    await this.obtener(id)
    if (datos.nombreUsuario !== undefined) {
      const existente = await this.prisma.usuario.findUnique({ where: { nombreUsuario: datos.nombreUsuario.trim() } })
      if (existente && existente.id !== id) {
        throw DomainError.duplicado('USUARIO_DUPLICADO', 'El nombre de usuario ya está en uso.')
      }
    }
    let rolId: number | undefined
    if (datos.rol) {
      const rol = await this.prisma.rol.findUnique({ where: { nombre: aPerfilPrisma(datos.rol) } })
      if (!rol) throw DomainError.datosInvalidos('ROL_INVALIDO', 'El perfil indicado no existe.')
      rolId = rol.id
    }
    await this.prisma.usuario.update({
      where: { id },
      data: {
        ...(datos.nombreCompleto !== undefined ? { nombreCompleto: datos.nombreCompleto.trim() } : {}),
        ...(datos.nombreUsuario !== undefined ? { nombreUsuario: datos.nombreUsuario.trim() } : {}),
        ...(datos.correoElectronico !== undefined
          ? { correoElectronico: datos.correoElectronico?.trim() || null }
          : {}),
        ...(rolId !== undefined ? { rolId } : {}),
      },
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.USUARIO_MODIFICADO,
      descripcion: `Se modificó la cuenta ${id}.`,
      entidad: ENTIDADES_AUDITADAS.USUARIO,
      entidadId: id,
    })
    return this.obtener(id)
  }

  async cambiarEstado(id: number, activo: boolean): Promise<Record<string, unknown>> {
    const usuario = await this.prisma.usuario.findUnique({ where: { id } })
    if (!usuario) throw DomainError.noEncontrado('USUARIO_NO_ENCONTRADO', 'El usuario no existe.')
    await this.prisma.$transaction(async (tx) => {
      await tx.usuario.update({ where: { id }, data: { activo } })
      if (!activo) {
        await tx.sesion.updateMany({
          where: { usuarioId: id, revocadaEn: null },
          data: { revocadaEn: new Date() },
        })
      }
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.USUARIO_ESTADO_CAMBIADO,
      descripcion: `La cuenta ${usuario.nombreUsuario} quedó ${activo ? 'activa' : 'inactiva'}.`,
      entidad: ENTIDADES_AUDITADAS.USUARIO,
      entidadId: id,
    })
    return this.obtener(id)
  }

  async ajustarPermisos(id: number, ajustes: AjustePermiso[]): Promise<{ permisos: string[] }> {
    await this.obtener(id)
    await this.reemplazarAjustes(id, ajustes)
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.USUARIO_PERMISOS_CAMBIADOS,
      descripcion: `Se ajustaron los permisos de la cuenta ${id}.`,
      entidad: ENTIDADES_AUDITADAS.USUARIO,
      entidadId: id,
      detalles: { ajustes },
    })
    const actualizado = (await this.obtener(id)) as { permisosEfectivos?: string[] }
    return { permisos: actualizado.permisosEfectivos ?? [] }
  }

  async restablecerContrasena(id: number): Promise<{ contrasenaTemporal: string }> {
    const usuario = await this.prisma.usuario.findUnique({ where: { id } })
    if (!usuario) throw DomainError.noEncontrado('USUARIO_NO_ENCONTRADO', 'El usuario no existe.')
    const contrasenaTemporal = generarContrasenaTemporal()
    const hashContrasena = await this.seguridad.hashContrasena(contrasenaTemporal)
    await this.prisma.$transaction(async (tx) => {
      await tx.usuario.update({
        where: { id },
        data: { hashContrasena, debeCambiarContrasena: true },
      })
      await tx.sesion.updateMany({
        where: { usuarioId: id, revocadaEn: null },
        data: { revocadaEn: new Date() },
      })
    })
    await this.auditoria.registrar({
      accion: ACCIONES_AUDITORIA.CONTRASENA_RESTABLECIDA,
      descripcion: `Se restableció la contraseña de la cuenta ${usuario.nombreUsuario}.`,
      entidad: ENTIDADES_AUDITADAS.USUARIO,
      entidadId: id,
    })
    return { contrasenaTemporal }
  }

  async listarRoles(): Promise<Array<Record<string, unknown>>> {
    const filas = await this.prisma.rol.findMany({
      include: { permisos: { include: { permiso: true } } },
      orderBy: { id: 'asc' },
    })
    return filas.map((fila) => ({
      id: fila.id,
      nombre: aPerfil(fila.nombre),
      descripcion: fila.descripcion,
      activo: fila.activo,
      permisosPorDefecto: fila.permisos
        .filter((rolPermiso) => rolPermiso.permiso.activo)
        .map((rolPermiso) => rolPermiso.permiso.clave),
    }))
  }

  private async reemplazarAjustes(usuarioId: number, ajustes: AjustePermiso[]): Promise<void> {
    const claves = [...new Set(ajustes.map((ajuste) => ajuste.clave))]
    const permisos = await this.prisma.permiso.findMany({ where: { clave: { in: claves }, activo: true } })
    const porClave = new Map(permisos.map((permiso) => [permiso.clave, permiso]))
    const faltantes = claves.filter((clave) => !porClave.has(clave))
    if (faltantes.length > 0) {
      throw DomainError.datosInvalidos(
        'PERMISO_INVALIDO',
        'Una o más claves de permiso no existen o están inactivas.',
        faltantes.map((clave) => ({ campo: 'ajustes', mensaje: `Permiso desconocido: ${clave}.` })),
      )
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.usuarioPermiso.deleteMany({ where: { usuarioId } })
      for (const ajuste of ajustes) {
        const permiso = porClave.get(ajuste.clave)
        if (!permiso) continue
        await tx.usuarioPermiso.create({
          data: { usuarioId, permisoId: permiso.id, efecto: ajuste.efecto },
        })
      }
    })
  }

  private aDto(fila: {
    id: number
    nombreCompleto: string
    nombreUsuario: string
    correoElectronico: string | null
    activo: boolean
    debeCambiarContrasena: boolean
    creadoEn: Date
    actualizadoEn: Date
    rol: {
      id: number
      nombre: Parameters<typeof aPerfil>[0]
      permisos: Array<{ permiso: { clave: string; activo: boolean } }>
    }
    permisosPersonalizados: Array<{
      efecto: 'CONCEDER' | 'REVOCAR'
      permiso: { clave: string }
    }>
  }): Record<string, unknown> {
    const base = new Set(
      fila.rol.permisos
        .filter((rolPermiso) => rolPermiso.permiso.activo)
        .map((rolPermiso) => rolPermiso.permiso.clave),
    )
    const ajustes = fila.permisosPersonalizados.map((ajuste) => ({
      clave: ajuste.permiso.clave,
      efecto: ajuste.efecto,
    }))
    for (const ajuste of ajustes) {
      if (ajuste.efecto === 'CONCEDER') base.add(ajuste.clave)
      else base.delete(ajuste.clave)
    }
    return {
      id: fila.id,
      nombreCompleto: fila.nombreCompleto,
      nombreUsuario: fila.nombreUsuario,
      correoElectronico: fila.correoElectronico,
      rolId: fila.rol.id,
      rol: aPerfil(fila.rol.nombre),
      activo: fila.activo,
      debeCambiarContrasena: fila.debeCambiarContrasena,
      permisosEfectivos: [...base].sort(),
      ajustesPermisos: ajustes,
      creadoEn: aInstante(fila.creadoEn),
      actualizadoEn: aInstante(fila.actualizadoEn),
    }
  }
}

/** Perfiles oficiales para validación de DTOs. */
export const PERFILES_VALIDOS = Object.values(PERFILES_USUARIO)
