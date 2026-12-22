import { limpiarLinea, limpiarParrafos, soloDigitos } from './texto'

/**
 * Lo personal de la tarjeta viaja dentro del link en un solo parámetro ilegible a simple vista,
 * para no arruinar la sorpresa en la vista previa del chat. No es cifrado: cualquiera con el link puede leerlo.
 */
export interface Secreto {
  mensaje?: string
  sorpresa?: string
  telefono?: string
}

export const LIMITE_MENSAJE = 600
export const LIMITE_SORPRESA = 160

function aBase64Url(bytes: Uint8Array): string {
  let binario = ''
  for (const byte of bytes) binario += String.fromCharCode(byte)
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function deBase64Url(texto: string): Uint8Array {
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/')
  const binario = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))
  return Uint8Array.from(binario, (letra) => letra.charCodeAt(0))
}

export function codificar(secreto: Secreto): string {
  const datos: Record<string, string> = {}
  if (secreto.mensaje) datos.m = secreto.mensaje
  if (secreto.sorpresa) datos.s = secreto.sorpresa
  if (secreto.telefono) datos.t = secreto.telefono
  return aBase64Url(new TextEncoder().encode(JSON.stringify(datos)))
}

/** Devuelve null si el texto está roto o no es una tarjeta. */
export function decodificar(texto: string): Secreto | null {
  try {
    const datos: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(deBase64Url(texto)))
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return null
    const campos = datos as Record<string, unknown>
    const cadena = (valor: unknown) => (typeof valor === 'string' ? valor : '')
    return {
      mensaje: limpiarParrafos(cadena(campos.m), LIMITE_MENSAJE) || undefined,
      sorpresa: limpiarLinea(cadena(campos.s), LIMITE_SORPRESA) || undefined,
      telefono: soloDigitos(cadena(campos.t)) || undefined,
    }
  } catch {
    return null
  }
}
