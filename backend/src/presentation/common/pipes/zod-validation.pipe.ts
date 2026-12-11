/**
 * Pipe de validación basado en Zod (decisión técnica aprobada: `zod`).
 *
 * Uso:
 * 1. Global, sin esquema: no transforma nada. Permite que los controladores
 *    que aún no declaran DTO sigan funcionando.
 * 2. Por parámetro: `@Body(new ZodValidationPipe(esquema))`.
 * 3. Por DTO: una clase con la propiedad estática `schema` (esquema Zod) se
 *    detecta automáticamente, sin necesidad de instanciar el pipe por endpoint.
 *
 * En caso de error lanza `DomainError` con `tipo = 'VALIDACION'`, de modo que el
 * filtro global responda `400` con `detalles[{ campo, mensaje }]`, exactamente
 * el sobre acordado con el frontend.
 */

import { Injectable, type ArgumentMetadata, type PipeTransform } from '@nestjs/common';
import { ZodError, type ZodType } from 'zod';

import { DomainError, type DetalleError } from '../../../domain/common/domain-error.js';

/** Clase DTO que declara su esquema Zod de forma estática. */
interface DtoConEsquema {
  readonly schema?: ZodType;
}

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly esquema?: ZodType) {}

  transform(valor: unknown, metadatos: ArgumentMetadata): unknown {
    const esquema = this.esquema ?? this.esquemaDelMetadato(metadatos);
    if (!esquema) return valor;

    const resultado = esquema.safeParse(valor);
    if (!resultado.success) {
      throw DomainError.datosInvalidos(
        'DATOS_INVALIDOS',
        'La solicitud contiene datos inválidos.',
        this.detalles(resultado.error),
      );
    }
    return resultado.data;
  }

  /** Obtiene el esquema declarado en la clase DTO (`static schema`). */
  private esquemaDelMetadato(metadatos: ArgumentMetadata): ZodType | undefined {
    const tipo = metadatos.metatype as DtoConEsquema | undefined;
    const candidato = tipo?.schema;
    return candidato && typeof candidato.safeParse === 'function' ? candidato : undefined;
  }

  /** Convierte los problemas de Zod en detalles `{ campo, mensaje }`. */
  private detalles(error: ZodError): DetalleError[] {
    return error.issues.map((problema) => ({
      campo: problema.path.map((parte) => String(parte)).join('.') || 'solicitud',
      mensaje: problema.message,
    }));
  }
}
