/** Quita tildes, mayúsculas, espacios y signos: «Mamá » → «mama», «Mi Amor» → «miamor». */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

/** Pone en mayúscula la primera letra de cada palabra: «maría josé» → «María José». */
export function capitalizar(texto: string): string {
  return texto.replace(/(^|[\s-])(\p{L})/gu, (_, separador: string, letra: string) => separador + letra.toLocaleUpperCase('es'))
}

/** Texto de una línea: sin caracteres de control, espacios juntos y con largo máximo. */
export function limpiarLinea(texto: string | null | undefined, maximo: number): string {
  if (!texto) return ''
  return Array.from(texto.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim())
    .slice(0, maximo)
    .join('')
    .trim()
}

/** Texto de varios párrafos: respeta los saltos de línea, pero no más de una línea en blanco seguida. */
export function limpiarParrafos(texto: string | null | undefined, maximo: number): string {
  if (!texto) return ''
  const limpio = texto
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .split('\n')
    .map((linea) => linea.replace(/\s+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return Array.from(limpio).slice(0, maximo).join('').trim()
}

export function soloDigitos(texto: string | null | undefined, maximo = 15): string {
  return (texto ?? '').replace(/\D/g, '').slice(0, maximo)
}
