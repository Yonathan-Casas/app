/**
 * Política de contraseñas de Hotel Aurea (decisión aprobada 2026-12-10).
 *
 * Regla funcional cerrada: mínimo 8 caracteres, al menos una letra y al menos
 * un número. No se añaden requisitos no aprobados (mayúsculas, símbolos,
 * caducidad periódica ni historial de contraseñas).
 *
 * Este archivo es dominio puro: no depende de NestJS, Prisma ni Express.
 */

import { DomainError } from '../common/domain-error.js';

/** Longitud mínima aprobada. */
export const LONGITUD_MINIMA_CONTRASENA = 8;

/** Límite técnico para evitar entradas desmedidas (no es regla funcional). */
export const LONGITUD_MAXIMA_CONTRASENA = 200;

/** Código estable del error de política de contraseña. */
export const CODIGO_CONTRASENA_INVALIDA = 'CONTRASENA_INVALIDA';

/**
 * Devuelve los problemas detectados en la contraseña candidata.
 * Un arreglo vacío significa que cumple la política aprobada.
 */
export function problemasContrasena(contrasena: string): string[] {
  const problemas: string[] = [];

  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) {
    problemas.push(
      `La contraseña debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`,
    );
  }
  if (contrasena.length > LONGITUD_MAXIMA_CONTRASENA) {
    problemas.push(
      `La contraseña no debe superar ${LONGITUD_MAXIMA_CONTRASENA} caracteres.`,
    );
  }
  if (!/[A-Za-z]/.test(contrasena)) {
    problemas.push('La contraseña debe incluir al menos una letra.');
  }
  if (!/\d/.test(contrasena)) {
    problemas.push('La contraseña debe incluir al menos un número.');
  }

  return problemas;
}

/** Verifica si la contraseña cumple la política aprobada. */
export function esContrasenaValida(contrasena: string): boolean {
  return problemasContrasena(contrasena).length === 0;
}

/**
 * Valida la contraseña y lanza un `DomainError` de validación (HTTP 400) con
 * detalles por campo cuando no cumple la política.
 */
export function validarPoliticaContrasena(contrasena: string, campo = 'nuevaContrasena'): void {
  const problemas = problemasContrasena(contrasena);
  if (problemas.length === 0) return;

  throw DomainError.datosInvalidos(
    CODIGO_CONTRASENA_INVALIDA,
    'La nueva contraseña no cumple la política de seguridad.',
    problemas.map((mensaje) => ({ campo, mensaje })),
  );
}
