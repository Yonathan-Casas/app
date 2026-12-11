import { Injectable } from '@nestjs/common'
import type { Prisma } from '../../../generated/prisma/client.js'

import type { ContextoTransaccion, TransaccionPort } from '../../../application/common/transaccion.port.js'
import { PrismaService } from './prisma.service.js'

/**
 * Adaptador Prisma del puerto de transacciones.
 *
 * Usa `$transaction` interactivo: todas las escrituras de una operación de
 * negocio (reservación, pago, check-out, tarea) se confirman juntas o se
 * revierten juntas.
 */
@Injectable()
export class TransaccionPrisma implements TransaccionPort {
  constructor(private readonly prisma: PrismaService) {}

  async ejecutar<T>(operacion: (tx: ContextoTransaccion) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(async (tx) => operacion(tx as Prisma.TransactionClient))
  }
}
