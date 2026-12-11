/**
 * Composición de clases condicionales.
 *
 * No añade dependencias ni lógica de negocio: solo concatena las clases
 * verdaderas y descarta las falsas, nulas o indefinidas.
 */
export type ClaseCondicional = string | false | null | undefined

export function cn(...clases: ClaseCondicional[]): string {
  return clases.filter(Boolean).join(' ')
}
