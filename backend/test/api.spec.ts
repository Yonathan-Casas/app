import 'reflect-metadata'

import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import cookieParser from 'cookie-parser'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { AppModule } from '../src/app.module.js'
import { DomainExceptionFilter } from '../src/presentation/common/filters/domain-exception.filter.js'
import { ZodValidationPipe } from '../src/presentation/common/pipes/zod-validation.pipe.js'

/**
 * Pruebas de integración HTTP sobre la base de datos real del contenedor propio.
 * Requiere `hotel_aurea_postgres` activo en el puerto 5433 y la semilla aplicada.
 */
describe('API de Hotel Aurea', () => {
  let app: INestApplication
  let agente: ReturnType<typeof request.agent>
  let csrf: string

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = modulo.createNestApplication()
    app.setGlobalPrefix('api')
    app.use(cookieParser())
    app.useGlobalFilters(new DomainExceptionFilter())
    app.useGlobalPipes(new ZodValidationPipe())
    await app.init()

    agente = request.agent(app.getHttpServer())
    const respuesta = await agente
      .post('/api/auth/login')
      .send({ usuario: 'admin', contrasena: 'Admin1234' })
      .expect(200)
    csrf = respuesta.body.csrfToken as string
  })

  afterAll(async () => {
    await agente.post('/api/auth/logout').set('X-CSRF-Token', csrf).expect(204)
    await app.close()
  })

  it('rechaza peticiones sin sesión', async () => {
    const respuesta = await request(app.getHttpServer()).get('/api/dashboard').expect(401)
    expect(respuesta.body.codigo).toBe('SESION_NO_VALIDA')
  })

  it('expone la sesión con los 59 permisos del administrador', async () => {
    const respuesta = await agente.get('/api/auth/session').expect(200)
    expect(respuesta.body.perfil).toBe('Administrador')
    expect(respuesta.body.permisos.length).toBe(59)
    expect(respuesta.body.debeCambiarContrasena).toBe(false)
  })

  it('devuelve los cinco bloques del dashboard', async () => {
    const respuesta = await agente.get('/api/dashboard').expect(200)
    for (const bloque of [
      'habitacionesPorEstado',
      'reservacionesDelDia',
      'llegadas',
      'salidas',
      'ingresosDelDia',
      'tareasPendientes',
    ]) {
      expect(respuesta.body).toHaveProperty(bloque)
    }
  })

  it('consulta catálogos y listados paginados reales', async () => {
    const tipos = await agente.get('/api/tipos-habitacion').expect(200)
    expect(tipos.body.length).toBeGreaterThanOrEqual(3)

    const habitaciones = await agente.get('/api/habitaciones').expect(200)
    expect(habitaciones.body.total).toBeGreaterThanOrEqual(10)
    expect(habitaciones.body.datos.length).toBeGreaterThan(0)

    const reservaciones = await agente.get('/api/reservaciones').expect(200)
    expect(reservaciones.body.datos[0].folio).toMatch(/^R-\d{4}-\d{4}$/)
  })

  it('calcula disponibilidad sin persistir nada', async () => {
    const respuesta = await agente
      .get('/api/habitaciones/disponibilidad')
      .query({ fechaEntrada: '2027-01-10', fechaSalida: '2027-01-12', cantidadHuespedes: 2 })
      .expect(200)
    expect(respuesta.body.length).toBeGreaterThan(0)
    expect(respuesta.body[0]).toHaveProperty('disponible')
  })

  it('previsualiza importes calculados por el backend', async () => {
    const respuesta = await agente
      .post('/api/reservaciones/previsualizar')
      .set('X-CSRF-Token', csrf)
      .send({
        huespedId: 1,
        habitacionId: 10,
        fechaEntrada: '2027-03-10',
        fechaSalida: '2027-03-12',
        cantidadHuespedes: 2,
        servicios: [],
      })
      .expect(201)
    expect(respuesta.body.desglose.noches).toBe(2)
    expect(respuesta.body.desglose.total).toBe('4400.00')
    expect(respuesta.body.disponible).toBe(true)
  })

  it('sirve los seis reportes y exporta PDF', async () => {
    for (const tipo of ['ocupacion', 'reservaciones', 'ingresos', 'habitaciones', 'servicios', 'actividades']) {
      const respuesta = await agente.get(`/api/reportes/${tipo}`).query({ periodo: 'mes' }).expect(200)
      expect(respuesta.body.tipo).toBe(tipo)
    }
    const pdf = await agente
      .post('/api/reportes/ingresos/exportar-pdf')
      .query({ periodo: 'mes' })
      .set('X-CSRF-Token', csrf)
      .expect(200)
    expect(pdf.headers['content-type']).toBe('application/pdf')
  })

  it('registra auditoría de solo lectura y configuración vigente', async () => {
    const auditoria = await agente.get('/api/auditoria').expect(200)
    expect(auditoria.body.datos.length).toBeGreaterThan(0)
    const configuracion = await agente.get('/api/configuracion-hotel').expect(200)
    expect(configuracion.body.moneda).toBe('MXN')
    expect(configuracion.body.zonaHoraria).toBe('America/Mexico_City')
  })
})
