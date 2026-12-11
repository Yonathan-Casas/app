/**
 * Correspondencia entre el enum `Perfil` de Prisma y las etiquetas oficiales
 * expuestas por la API.
 *
 * Prisma genera identificadores (`ADMINISTRADOR`), mientras que el documento
 * maestro y el contrato exigen la etiqueta exacta (`Administrador`). Esta tabla
 * es la única traducción permitida en autenticación.
 */

import type { Perfil as PerfilPrisma } from '../../generated/prisma/enums.js';
import { PERFILES_USUARIO, type PerfilUsuario } from '../../domain/common/estados-oficiales.js';

/** Etiqueta oficial de cada perfil persistido. */
export const ETIQUETA_PERFIL: Readonly<Record<PerfilPrisma, PerfilUsuario>> = Object.freeze({
  ADMINISTRADOR: PERFILES_USUARIO.ADMINISTRADOR,
  RECEPCIONISTA: PERFILES_USUARIO.RECEPCIONISTA,
  LIMPIEZA: PERFILES_USUARIO.LIMPIEZA,
  MANTENIMIENTO: PERFILES_USUARIO.MANTENIMIENTO,
});
