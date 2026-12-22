import '@fontsource/dancing-script/latin-700.css'
import './estilos/base.css'
import './estilos/crear.css'
import { polyfillCountryFlagEmojis } from 'country-flag-emoji-polyfill'
import fuenteBanderas from 'country-flag-emoji-polyfill/dist/TwemojiCountryFlags.woff2?url'
import { encode } from 'uqr'
import { LIMITE_MENSAJE } from './lib/codificar'
import { MENSAJE_GENERAL, NOMBRES_SUGERIDOS, SORPRESAS } from './lib/destinatarios'
import { unirTelefono } from './lib/paises'
import { construirLink, resolverDestinatario, TEMAS, type OpcionesLink, type Tema } from './lib/tarjeta'
import { CANCION_INICIAL, VILLANCICOS } from './lib/villancicos'
import { avisar, pintarEstrellas, porId } from './ui/comun'
import { CajaDeMusica } from './ui/musica'
import { Nieve } from './ui/nieve'
import { SelectorPais } from './ui/selectorPais'

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
new Nieve(porId<HTMLCanvasElement>('nieve-fondo'), null, { reducido: true, suelo: false })
pintarEstrellas(porId('estrellas'), reducido ? 30 : 60)

// Windows no trae banderas emoji: en ese caso se carga una fuente con banderas (solo ahí).
polyfillCountryFlagEmojis('Twemoji Country Flags', fuenteBanderas)

const BASE = new URL(import.meta.env.BASE_URL, location.origin).href
const CLAVE = 'navidad.creador'

/** Lo que se recuerda en este navegador para la próxima tarjeta. */
interface Preferencias {
  de?: string
  pais?: string
  numero?: string
  /** Formato anterior: número completo con código. */
  telefono?: string
  tema?: string
  cancion?: string
}

let guardado: Preferencias | null = null
try {
  guardado = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Preferencias | null
} catch {
  /* datos viejos o rotos */
}

const formulario = porId<HTMLFormElement>('formulario')
const para = porId<HTMLInputElement>('para')
const de = porId<HTMLInputElement>('de')
const mensaje = porId<HTMLTextAreaElement>('mensaje')
const sorpresa = porId<HTMLInputElement>('sorpresa')
const telefono = porId<HTMLInputElement>('telefono')
const contador = porId('contador')
const campoLink = porId<HTMLInputElement>('link')
const whatsapp = porId<HTMLAnchorElement>('whatsapp')
const ver = porId<HTMLAnchorElement>('ver')
const compartir = porId<HTMLButtonElement>('compartir')
const lienzoQR = porId<HTMLCanvasElement>('qr')
const previa = porId<HTMLIFrameElement>('previa')
const ayudaTelefono = porId('telefono-ayuda')
const textoAyudaTelefono = ayudaTelefono.textContent ?? ''
const selectorPais = new SelectorPais(porId('pais'), guardado?.pais, () => {
  actualizar()
  telefono.focus()
})

// Nombres sugeridos y lista de villancicos.
const lista = porId('nombres')
for (const nombre of NOMBRES_SUGERIDOS) lista.append(new Option(nombre))

const caja = new CajaDeMusica(CANCION_INICIAL)
const canciones = porId('canciones')
for (const villancico of VILLANCICOS) {
  const fila = document.createElement('div')
  fila.className = 'cancion'
  const etiqueta = document.createElement('label')
  const radio = document.createElement('input')
  radio.type = 'radio'
  radio.name = 'cancion'
  radio.value = villancico.id
  radio.checked = villancico.id === CANCION_INICIAL
  etiqueta.append(radio, villancico.titulo)
  const escuchar = document.createElement('button')
  escuchar.type = 'button'
  escuchar.className = 'escuchar'
  escuchar.dataset.cancion = villancico.id
  escuchar.textContent = '▶ Escuchar'
  fila.append(etiqueta, escuchar)
  canciones.append(fila)
}

let sonando = ''
canciones.addEventListener('click', (evento) => {
  const boton = (evento.target as HTMLElement).closest<HTMLButtonElement>('.escuchar')
  if (!boton) return
  const id = boton.dataset.cancion!
  if (sonando === id) {
    caja.detener()
    sonando = ''
  } else {
    caja.cambiar(id)
    caja.iniciar()
    sonando = id
    const radio = canciones.querySelector<HTMLInputElement>(`input[value="${id}"]`)
    if (radio && !radio.checked) {
      radio.checked = true
      actualizar()
    }
  }
  for (const otro of canciones.querySelectorAll<HTMLButtonElement>('.escuchar')) {
    otro.textContent = otro.dataset.cancion === sonando ? '■ Detener' : '▶ Escuchar'
    otro.classList.toggle('activo', otro.dataset.cancion === sonando)
  }
})

function valorRadio(nombre: string): string {
  return formulario.querySelector<HTMLInputElement>(`input[name="${nombre}"]:checked`)?.value ?? ''
}

function opciones(): OpcionesLink {
  const tema = valorRadio('tema') as Tema
  return {
    para: para.value,
    de: de.value,
    mensaje: mensaje.value,
    sorpresa: sorpresa.value,
    tema: TEMAS.includes(tema) ? tema : 'clasico',
    cancion: valorRadio('cancion') || CANCION_INICIAL,
    telefono: unirTelefono(selectorPais.pais.codigo, telefono.value),
  }
}

function sugerencias(): void {
  const { destinatario, nombre } = resolverDestinatario(para.value)
  mensaje.placeholder = destinatario?.mensaje ?? MENSAJE_GENERAL
  sorpresa.placeholder = `Ej.: ${destinatario?.sorpresa ?? SORPRESAS[0]}`
  de.placeholder = nombre ? `Tu nombre (lo verá ${nombre})` : 'Tu nombre'
}

function dibujarQR(texto: string): void {
  const qr = encode(texto, { ecc: 'M', border: 2 })
  const ctx = lienzoQR.getContext('2d')!
  const escala = Math.max(2, Math.floor(480 / qr.size))
  lienzoQR.width = lienzoQR.height = qr.size * escala
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, lienzoQR.width, lienzoQR.height)
  ctx.fillStyle = '#0b1d3a'
  qr.data.forEach((fila, y) =>
    fila.forEach((negro, x) => {
      if (negro) ctx.fillRect(x * escala, y * escala, escala, escala)
    }),
  )
}

function textoParaEnviar(link: string): string {
  const { nombre } = resolverDestinatario(para.value)
  return `${nombre ? `¡${nombre}, tienes una tarjeta de Navidad! 🎄` : '¡Tienes una tarjeta de Navidad! 🎄'} Ábrela aquí: ${link}`
}

let relojPrevia = 0
let linkActual = ''

function actualizar(): void {
  sugerencias()
  const datos = opciones()
  const link = construirLink(BASE, datos)
  linkActual = link
  campoLink.value = link
  ver.href = link
  whatsapp.href = `https://wa.me/?text=${encodeURIComponent(textoParaEnviar(link))}`
  contador.textContent = mensaje.value ? `${Array.from(mensaje.value).length}/${LIMITE_MENSAJE}` : ''
  dibujarQR(link)
  telefono.placeholder = selectorPais.pais.iso === 'PE' ? '987 654 321' : 'Número de celular'
  const codigo = selectorPais.pais.codigo
  const conCodigo = telefono.value.trim().startsWith('+') ? `+${datos.telefono}` : `+${codigo} ${datos.telefono.slice(codigo.length)}`
  ayudaTelefono.textContent = datos.telefono ? `Te responderán por WhatsApp al ${conCodigo}.` : textoAyudaTelefono
  clearTimeout(relojPrevia)
  relojPrevia = window.setTimeout(() => {
    const url = new URL(link)
    url.searchParams.set('previa', '1')
    previa.src = url.href
  }, 600)
  try {
    const preferencias: Preferencias = { de: datos.de, pais: selectorPais.pais.iso, numero: telefono.value, tema: datos.tema, cancion: datos.cancion }
    localStorage.setItem(CLAVE, JSON.stringify(preferencias))
  } catch {
    /* sin almacenamiento */
  }
}

// Recuerda tu nombre, país, teléfono y gustos para la próxima tarjeta.
if (guardado) {
  de.value = guardado.de ?? ''
  telefono.value = guardado.numero ?? (guardado.telefono ? `+${guardado.telefono}` : '')
  for (const [nombre, valor] of [['tema', guardado.tema], ['cancion', guardado.cancion]] as const) {
    const radio = valor ? formulario.querySelector<HTMLInputElement>(`input[name="${nombre}"][value="${CSS.escape(valor)}"]`) : null
    if (radio) radio.checked = true
  }
}

// Si llegan con ?para=… (por ejemplo desde una tarjeta), el nombre ya viene escrito.
const paraInicial = new URLSearchParams(location.search).get('para')
if (paraInicial) para.value = paraInicial.slice(0, 40)

formulario.addEventListener('input', actualizar)
formulario.addEventListener('submit', (evento) => evento.preventDefault())

porId('usar-sugerido').addEventListener('click', () => {
  mensaje.value = mensaje.value || mensaje.placeholder
  mensaje.focus()
  mensaje.setSelectionRange(mensaje.value.length, mensaje.value.length)
  actualizar()
})

porId('copiar').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(linkActual)
  } catch {
    campoLink.select()
    document.execCommand('copy')
  }
  avisar('¡Link copiado! 📋')
})

if (typeof navigator.share === 'function') {
  compartir.hidden = false
  compartir.addEventListener('click', () => {
    navigator.share({ title: 'Tarjeta de Navidad', text: textoParaEnviar('').replace(/ Ábrela aquí: $/, ''), url: linkActual }).catch(() => {})
  })
}

porId('descargar-qr').addEventListener('click', () => {
  lienzoQR.toBlob((blob) => {
    if (!blob) return
    const enlace = document.createElement('a')
    const { nombre } = resolverDestinatario(para.value)
    enlace.download = `tarjeta-navidad${nombre ? `-${nombre.toLowerCase().replace(/\s+/g, '-')}` : ''}.png`
    enlace.href = URL.createObjectURL(blob)
    enlace.click()
    setTimeout(() => URL.revokeObjectURL(enlace.href), 2000)
  })
})

actualizar()
