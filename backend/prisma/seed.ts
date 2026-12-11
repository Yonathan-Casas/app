/**
 * Semilla controlada de Hotel Aurea (solo desarrollo/pruebas).
 *
 * - Idempotente: usa `upsert` por claves naturales y evita duplicados.
 * - No elimina información operativa existente.
 * - No contiene credenciales reales: crea una cuenta de desarrollo
 *   `admin` / `Admin1234` con hash scrypt (nunca texto plano).
 * - Toma el catálogo de permisos y la matriz por perfil del dominio
 *   (`src/domain/common/permisos-catalogo.ts`), fuente única aprobada.
 *
 * Ejecución: `npm run prisma:seed` (o `npx prisma db seed`).
 */
import 'dotenv/config'
import { randomBytes, scryptSync } from 'node:crypto'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client.js'
import {
  CATALOGO_PERMISOS,
  PERMISOS_POR_PERFIL,
} from '../src/domain/common/permisos-catalogo.js'
import { PERFILES_USUARIO } from '../src/domain/common/estados-oficiales.js'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL no está definida para ejecutar la semilla.')
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
})

// ---------------------------------------------------------------------------
// Hash de contraseña (node:crypto.scrypt). Formato: scrypt$<saltHex>$<hashHex>
// ---------------------------------------------------------------------------
const SCRYPT_N = 16384
const SCRYPT_R = 8
const SCRYPT_P = 1
const SCRYPT_KEYLEN = 64

function hashearContrasena(contrasena: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(contrasena, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  }).toString('hex')
  return `scrypt$${salt}$${hash}`
}

// ---------------------------------------------------------------------------
// Fechas de calendario (AAAA-MM-DD) sin desplazamiento por zona horaria
// ---------------------------------------------------------------------------
function fechaCalendarioUTC(anio: number, mes: number, dia: number): Date {
  return new Date(Date.UTC(anio, mes - 1, dia))
}

function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getTime() + dias * 24 * 60 * 60 * 1000)
}

async function main(): Promise<void> {
  console.log('▶ Semilla de Hotel Aurea')

  // 1. Configuración del hotel (registro único id = 1) -----------------------
  await prisma.configuracionHotel.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      nombre: 'Hotel Aurea (desarrollo)',
      direccion: 'Av. Principal 100, Centro',
      telefono: '+52 55 0000 0000',
      correo: 'contacto@hotel-aurea.local',
      moneda: 'MXN',
      idioma: 'es',
      zonaHoraria: 'America/Mexico_City',
      horaCheckIn: '15:00',
      horaCheckOut: '12:00',
    },
    update: {},
  })
  console.log('  · Configuración del hotel asegurada (id = 1).')

  // 2. Catálogo de permisos --------------------------------------------------
  const permisosPorClave = new Map<string, number>()
  for (const permiso of CATALOGO_PERMISOS) {
    const registro = await prisma.permiso.upsert({
      where: { clave: permiso.clave },
      create: { clave: permiso.clave, descripcion: permiso.descripcion },
      update: { descripcion: permiso.descripcion },
    })
    permisosPorClave.set(permiso.clave, registro.id)
  }
  console.log(`  · Permisos sincronizados: ${permisosPorClave.size}.`)

  // 3. Roles y sus permisos por defecto -------------------------------------
  const roles = [
    {
      nombre: 'ADMINISTRADOR',
      etiqueta: PERFILES_USUARIO.ADMINISTRADOR,
      descripcion: 'Acceso completo. Crea usuarios, asigna puestos y personaliza permisos.',
    },
    {
      nombre: 'RECEPCIONISTA',
      etiqueta: PERFILES_USUARIO.RECEPCIONISTA,
      descripcion: 'Huéspedes, reservaciones, check-in, check-out y pagos.',
    },
    {
      nombre: 'LIMPIEZA',
      etiqueta: PERFILES_USUARIO.LIMPIEZA,
      descripcion: 'Consulta y actualización de tareas de limpieza asignadas.',
    },
    {
      nombre: 'MANTENIMIENTO',
      etiqueta: PERFILES_USUARIO.MANTENIMIENTO,
      descripcion: 'Consulta y actualización de tareas de mantenimiento asignadas.',
    },
  ] as const

  const rolIdPorEtiqueta = new Map<string, number>()
  for (const rol of roles) {
    const registro = await prisma.rol.upsert({
      where: { nombre: rol.nombre },
      create: {
        nombre: rol.nombre,
        descripcion: rol.descripcion,
      },
      update: { descripcion: rol.descripcion },
    })
    rolIdPorEtiqueta.set(rol.etiqueta, registro.id)

    const claves = PERMISOS_POR_PERFIL[rol.etiqueta]
    const datos = claves.flatMap((clave) => {
      const permisoId = permisosPorClave.get(clave)
      return permisoId === undefined ? [] : [{ rolId: registro.id, permisoId }]
    })
    await prisma.rolPermiso.createMany({ data: datos, skipDuplicates: true })
    console.log(`  · Rol ${rol.etiqueta}: ${datos.length} permisos por defecto.`)
  }

  // 4. Usuario administrador de desarrollo ----------------------------------
  const rolAdministradorId = rolIdPorEtiqueta.get(PERFILES_USUARIO.ADMINISTRADOR)
  if (rolAdministradorId === undefined) {
    throw new Error('No se pudo resolver el rol Administrador.')
  }

  const administrador = await prisma.usuario.upsert({
    where: { nombreUsuario: 'admin' },
    create: {
      nombreCompleto: 'Administrador de Desarrollo',
      nombreUsuario: 'admin',
      correoElectronico: 'admin@hotel-aurea.local',
      hashContrasena: hashearContrasena('Admin1234'),
      debeCambiarContrasena: false,
      activo: true,
      rolId: rolAdministradorId,
    },
    // No se reescribe el hash en cada ejecución para no invalidar la cuenta.
    update: {
      nombreCompleto: 'Administrador de Desarrollo',
      correoElectronico: 'admin@hotel-aurea.local',
      activo: true,
      rolId: rolAdministradorId,
    },
  })
  console.log('  · Usuario de desarrollo asegurado: admin.')

  // 5. Tipos de habitación de demostración ----------------------------------
  const tiposDemo = [
    {
      nombre: 'Sencilla',
      descripcion: 'Habitación de demostración para una persona.',
      capacidadMaxima: 1,
      tarifaNoche: '850.00',
      caracteristicas: ['Cama individual', 'Wi-Fi', 'Aire acondicionado'],
    },
    {
      nombre: 'Doble',
      descripcion: 'Habitación de demostración para dos personas.',
      capacidadMaxima: 2,
      tarifaNoche: '1250.00',
      caracteristicas: ['Cama matrimonial', 'Wi-Fi', 'Televisión'],
    },
    {
      nombre: 'Suite',
      descripcion: 'Habitación de demostración con espacio adicional.',
      capacidadMaxima: 4,
      tarifaNoche: '2200.00',
      caracteristicas: ['Dos camas', 'Sala', 'Wi-Fi', 'Vista exterior'],
    },
  ]

  const tipoIdPorNombre = new Map<string, { id: number; tarifa: string; capacidad: number }>()
  for (const tipo of tiposDemo) {
    const registro = await prisma.tipoHabitacion.upsert({
      where: { nombre: tipo.nombre },
      create: {
        nombre: tipo.nombre,
        descripcion: tipo.descripcion,
        capacidadMaxima: tipo.capacidadMaxima,
        tarifaNoche: tipo.tarifaNoche,
        caracteristicas: tipo.caracteristicas,
      },
      update: {},
    })
    tipoIdPorNombre.set(tipo.nombre, {
      id: registro.id,
      tarifa: registro.tarifaNoche.toFixed(2),
      capacidad: registro.capacidadMaxima,
    })
  }
  console.log(`  · Tipos de habitación de demo: ${tipoIdPorNombre.size}.`)

  // 6. Diez habitaciones físicas de demostración ----------------------------
  const distribucion: Array<{ numero: string; tipo: string }> = [
    { numero: '101', tipo: 'Sencilla' },
    { numero: '102', tipo: 'Sencilla' },
    { numero: '103', tipo: 'Sencilla' },
    { numero: '104', tipo: 'Sencilla' },
    { numero: '105', tipo: 'Doble' },
    { numero: '106', tipo: 'Doble' },
    { numero: '107', tipo: 'Doble' },
    { numero: '108', tipo: 'Doble' },
    { numero: '109', tipo: 'Suite' },
    { numero: '110', tipo: 'Suite' },
  ]

  const habitacionIdPorNumero = new Map<string, number>()
  for (const item of distribucion) {
    const tipo = tipoIdPorNombre.get(item.tipo)
    if (!tipo) throw new Error(`Tipo de habitación no encontrado: ${item.tipo}`)

    const registro = await prisma.habitacion.upsert({
      where: { numero: item.numero },
      create: { numero: item.numero, tipoHabitacionId: tipo.id },
      // No se sobrescribe el estado operativo existente.
      update: {},
    })
    habitacionIdPorNumero.set(item.numero, registro.id)
  }
  console.log(`  · Habitaciones de demo aseguradas: ${habitacionIdPorNumero.size}.`)

  // 7. Servicios adicionales de demostración --------------------------------
  const serviciosDemo = [
    {
      nombre: 'Desayuno buffet',
      descripcion: 'Servicio de demostración.',
      precio: '180.00',
      modalidad: 'POR_PERSONA' as const,
    },
    {
      nombre: 'Estacionamiento',
      descripcion: 'Servicio de demostración.',
      precio: '120.00',
      modalidad: 'POR_NOCHE' as const,
    },
  ]

  for (const servicio of serviciosDemo) {
    const existente = await prisma.servicioAdicional.findFirst({
      where: { nombre: servicio.nombre },
    })
    if (existente) {
      await prisma.servicioAdicional.update({
        where: { id: existente.id },
        data: { descripcion: servicio.descripcion, modalidad: servicio.modalidad },
      })
    } else {
      await prisma.servicioAdicional.create({
        data: {
          nombre: servicio.nombre,
          descripcion: servicio.descripcion,
          precio: servicio.precio,
          modalidad: servicio.modalidad,
        },
      })
    }
  }
  console.log(`  · Servicios de demo asegurados: ${serviciosDemo.length}.`)

  // 8. Huéspedes de demostración -------------------------------------------
  const huespedesDemo = [
    { nombreCompleto: 'Huésped de Prueba Uno', telefono: '+52 55 1111 1111', correo: 'huesped1@example.test' },
    { nombreCompleto: 'Huésped de Prueba Dos', telefono: '+52 55 2222 2222', correo: 'huesped2@example.test' },
  ]

  const huespedIds: number[] = []
  for (const huesped of huespedesDemo) {
    const existente = await prisma.huesped.findFirst({
      where: { nombreCompleto: huesped.nombreCompleto, telefono: huesped.telefono },
    })
    if (existente) {
      huespedIds.push(existente.id)
    } else {
      const creado = await prisma.huesped.create({
        data: {
          nombreCompleto: huesped.nombreCompleto,
          telefono: huesped.telefono,
          correo: huesped.correo,
          tipoDocumento: 'INE',
          numeroDocumento: `DEMO-${huesped.telefono.replace(/\D/g, '').slice(-4)}`,
        },
      })
      huespedIds.push(creado.id)
    }
  }
  console.log(`  · Huéspedes de demo asegurados: ${huespedIds.length}.`)

  // 9. Una reservación de demostración (folio R-AAAA-####) ------------------
  const habitacionDemo = habitacionIdPorNumero.get('101')
  const tipoDemo = tipoIdPorNombre.get('Sencilla')
  const huespedDemoId = huespedIds[0]

  if (!habitacionDemo || !tipoDemo || !huespedDemoId) {
    throw new Error('Faltan datos de demostración para crear la reservación.')
  }

  const hoy = new Date()
  const anio = hoy.getUTCFullYear()
  // Fechas de demo relativas a hoy: entrada en 7 días, salida en 9 días.
  const entradaDemo = sumarDias(fechaCalendarioUTC(hoy.getUTCFullYear(), hoy.getUTCMonth() + 1, hoy.getUTCDate()), 7)
  const salidaDemo = sumarDias(entradaDemo, 2)
  const noches = 2
  const totalAcordado = (Number(tipoDemo.tarifa) * noches).toFixed(2)
  const folio = `R-${anio}-0001`

  const reservacionExistente = await prisma.reservacion.findUnique({ where: { folio } })
  if (!reservacionExistente) {
    await prisma.reservacion.create({
      data: {
        folio,
        huespedId: huespedDemoId,
        habitacionId: habitacionDemo,
        fechaEntrada: entradaDemo,
        fechaSalida: salidaDemo,
        cantidadHuespedes: 1,
        tarifaPorNocheAcordada: tipoDemo.tarifa,
        totalAcordado,
        estado: 'PENDIENTE_DE_LLEGADA',
        creadaPorId: administrador.id,
      },
    })
    console.log(`  · Reservación de demo creada: ${folio}.`)
  } else {
    console.log(`  · Reservación de demo ya existe: ${folio}.`)
  }

  // 10. Resumen ------------------------------------------------------------
  const resumen = await prisma.$transaction([
    prisma.rol.count(),
    prisma.permiso.count(),
    prisma.rolPermiso.count(),
    prisma.usuario.count(),
    prisma.tipoHabitacion.count(),
    prisma.habitacion.count(),
    prisma.huesped.count(),
    prisma.servicioAdicional.count(),
    prisma.reservacion.count(),
  ])

  console.log(
    [
      '✔ Semilla completada.',
      `  roles=${resumen[0]}`,
      `permisos=${resumen[1]}`,
      `rol_permiso=${resumen[2]}`,
      `usuarios=${resumen[3]}`,
      `tipos_habitacion=${resumen[4]}`,
      `habitaciones=${resumen[5]}`,
      `huespedes=${resumen[6]}`,
      `servicios=${resumen[7]}`,
      `reservaciones=${resumen[8]}`,
    ].join(' '),
  )
}

main()
  .catch((error: unknown) => {
    console.error('✖ Error en la semilla:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
