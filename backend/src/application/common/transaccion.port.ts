/**
 * Puerto de transacciones (capa Application).
 *
 * Los casos de uso que modifican varias tablas de forma atómica (reservación +
 * servicios + historial + auditoría, check-out + tarea, pago + auditoría)
 * dependen de este puerto. El adaptador de Infrastructure decide cómo se
 * materializa (`$transaction` de Prisma) y entrega un contexto opaco que los
 * repositorios interpretan; la capa de aplicación no conoce Prisma.
 */

/** Contexto transaccional opaco. Lo interpreta el adaptador de persistencia. */
export type ContextoTransaccion = unknown

/** Puerto que ejecuta una operación dentro de una transacción atómica. */
export interface TransaccionPort {
  ejecutar<T>(operacion: (tx: ContextoTransaccion) => Promise<T>): Promise<T>
}

/** Token de inyección del puerto de transacciones. */
export const TRANSACCION_PORT = Symbol('TRANSACCION_PORT')
