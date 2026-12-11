/**
 * Esquemas de validación (Zod) del módulo de Huéspedes.
 *
 * Se aplican en el backend aunque el frontend también valide. Los tipos de
 * documento admitidos son los cuatro del documento maestro (sección 7).
 */

import { z } from 'zod'

import {
  booleanoOpcional,
  esquemaOrden,
  esquemaPaginacion,
  textoOpcional,
} from '../../application/common/paginacion.js'

export const TIPOS_DOCUMENTO_HUESPED = [
  'INE',
  'Pasaporte',
  'Identificación extranjera',
  'Otro documento oficial',
] as const

const tipoDocumento = z.enum(TIPOS_DOCUMENTO_HUESPED)

const correo = z
  .string()
  .trim()
  .max(150, 'El correo no puede exceder 150 caracteres.')
  .email('El correo electrónico no tiene un formato válido.')

export const esquemaCrearHuesped = z.object({
  nombreCompleto: z
    .string()
    .trim()
    .min(1, 'El nombre completo es obligatorio.')
    .max(150, 'El nombre completo no puede exceder 150 caracteres.'),
  telefono: z
    .string()
    .trim()
    .min(1, 'El teléfono es obligatorio.')
    .max(30, 'El teléfono no puede exceder 30 caracteres.'),
  correo: correo.nullable().optional(),
  tipoDocumento: tipoDocumento.nullable().optional(),
  numeroDocumento: z
    .string()
    .trim()
    .max(60, 'El número de documento no puede exceder 60 caracteres.')
    .nullable()
    .optional(),
})

export const esquemaActualizarHuesped = z
  .object({
    nombreCompleto: z
      .string()
      .trim()
      .min(1, 'El nombre completo no puede quedar vacío.')
      .max(150, 'El nombre completo no puede exceder 150 caracteres.')
      .optional(),
    telefono: z
      .string()
      .trim()
      .min(1, 'El teléfono no puede quedar vacío.')
      .max(30, 'El teléfono no puede exceder 30 caracteres.')
      .optional(),
    correo: correo.nullable().optional(),
    tipoDocumento: tipoDocumento.nullable().optional(),
    numeroDocumento: z
      .string()
      .trim()
      .max(60, 'El número de documento no puede exceder 60 caracteres.')
      .nullable()
      .optional(),
  })
  .refine((datos) => Object.keys(datos).length > 0, {
    message: 'La solicitud no contiene campos para actualizar.',
  })

export const esquemaFiltrosHuespedes = z.object({
  buscar: textoOpcional,
  telefono: z.string().trim().min(1).max(30).optional(),
  numeroDocumento: z.string().trim().min(1).max(60).optional(),
  ...esquemaPaginacion,
  ...esquemaOrden,
  activo: booleanoOpcional,
})

export type SolicitudCrearHuesped = z.infer<typeof esquemaCrearHuesped>
export type SolicitudActualizarHuesped = z.infer<typeof esquemaActualizarHuesped>
export type ConsultaFiltrosHuespedes = z.infer<typeof esquemaFiltrosHuespedes>
