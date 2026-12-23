import { codificar, decodificar, LIMITE_MENSAJE, LIMITE_SORPRESA } from './codificar'
import { buscarDestinatario, MENSAJE_GENERAL, type Destinatario } from './destinatarios'
import { capitalizar, limpiarLinea, limpiarParrafos, normalizar, soloDigitos } from './texto'
import { buscarVillancico, CANCION_INICIAL } from './villancicos'

export const TEMAS = ['clasico', 'aurora', 'dorado'] as const
export type Tema = (typeof TEMAS)[number]
export const LIMITE_NOMBRE = 40

export interface DatosTarjeta {
  /** Nombre como se muestra («Mamá», «mi amor», «Carlos»); vacío si el link no trae `para`. */
  para: string
  de: string
  mensaje: string
  sorpresa: string
  foto?: string
  tema: Tema
  cancion: string
  /** Solo dígitos, con código de país; vacío si no hay. */
  telefono: string
}

export interface Resolucion {
  destinatario?: Destinatario
  nombre: string
}

/**
 * Busca a quién va la tarjeta: «mama» → Mamá; «tia rosa» → mensaje de tía con el nombre «Tía Rosa»;
 * cualquier otro nombre se muestra tal cual, con mayúscula inicial.
 */
export function resolverDestinatario(texto: string): Resolucion {
  const limpio = limpiarLinea(texto, LIMITE_NOMBRE)
  if (!limpio) return { nombre: '' }
  const completo = buscarDestinatario(limpio)
  if (completo) {
    const mismo = normalizar(limpio) === normalizar(completo.nombre)
    return { destinatario: completo, nombre: completo.nombreFijo || mismo ? completo.nombre : capitalizar(limpio) }
  }
  const [primera, ...resto] = limpio.split(' ')
  const parcial = resto.length ? buscarDestinatario(primera) : undefined
  if (parcial && !parcial.nombreFijo) {
    const cabeza = normalizar(primera) === normalizar(parcial.nombre) ? parcial.nombre : capitalizar(primera)
    return { destinatario: parcial, nombre: `${cabeza} ${capitalizar(resto.join(' '))}` }
  }
  return { nombre: capitalizar(limpio) }
}

export function leerTarjeta(busqueda: string): DatosTarjeta {
  const parametros = new URLSearchParams(busqueda)
  const { destinatario, nombre } = resolverDestinatario(parametros.get('para') ?? '')
  const codigo = parametros.get('c')
  const secreto = codigo ? decodificar(codigo) : null
  const tema = parametros.get('tema')
  return {
    para: nombre,
    de: capitalizar(limpiarLinea(parametros.get('de'), LIMITE_NOMBRE)),
    mensaje:
      secreto?.mensaje ||
      limpiarParrafos(parametros.get('mensaje'), LIMITE_MENSAJE) ||
      destinatario?.mensaje ||
      MENSAJE_GENERAL,
    // Solo la que se escribió: sin sorpresa, el regalo queda de adorno (no se rellena con una por defecto).
    sorpresa: secreto?.sorpresa || limpiarLinea(parametros.get('sorpresa'), LIMITE_SORPRESA),
    foto: destinatario?.foto,
    tema: TEMAS.includes(tema as Tema) ? (tema as Tema) : 'clasico',
    cancion: buscarVillancico(parametros.get('cancion'))?.id ?? CANCION_INICIAL,
    telefono: secreto?.telefono ?? '',
  }
}

export interface OpcionesLink {
  para: string
  de: string
  mensaje: string
  sorpresa: string
  tema: Tema
  cancion: string
  telefono: string
}

/** Arma el link de la tarjeta. Nombre y firma quedan a la vista; mensaje, sorpresa y teléfono van dentro de `c`. */
export function construirLink(base: string, opciones: OpcionesLink): string {
  const parametros = new URLSearchParams()
  const para = limpiarLinea(opciones.para, LIMITE_NOMBRE)
  const de = limpiarLinea(opciones.de, LIMITE_NOMBRE)
  if (para) parametros.set('para', para)
  if (de) parametros.set('de', de)
  if (opciones.tema !== 'clasico') parametros.set('tema', opciones.tema)
  if (opciones.cancion !== CANCION_INICIAL) parametros.set('cancion', opciones.cancion)
  const secreto = {
    mensaje: limpiarParrafos(opciones.mensaje, LIMITE_MENSAJE),
    sorpresa: limpiarLinea(opciones.sorpresa, LIMITE_SORPRESA),
    telefono: soloDigitos(opciones.telefono),
  }
  if (secreto.mensaje || secreto.sorpresa || secreto.telefono) parametros.set('c', codificar(secreto))
  const consulta = parametros.toString()
  return consulta ? `${base}?${consulta}` : base
}

/**
 * Link de WhatsApp con un texto ya escrito (y un número, si se conoce).
 * Usa api.whatsapp.com y no wa.me: la redirección de wa.me cambia los emojis por «�».
 */
export function linkWhatsApp(texto: string, telefono = ''): string {
  const numero = soloDigitos(telefono)
  return `https://api.whatsapp.com/send?${numero ? `phone=${numero}&` : ''}text=${encodeURIComponent(texto)}`
}

/** Link de WhatsApp para contestar la tarjeta (al número de quien la envió, si lo dejó). */
export function linkRespuesta(datos: Pick<DatosTarjeta, 'de' | 'telefono'>, deseo: string): string {
  const texto = datos.de ? `¡Gracias por la tarjeta, ${datos.de}! 🎄 ${deseo}` : `¡Gracias por la tarjeta! 🎄 ${deseo}`
  return linkWhatsApp(texto, datos.telefono)
}
