import '@fontsource/dancing-script/latin-600.css'
import '@fontsource/dancing-script/latin-700.css'
import './estilos/base.css'
import './estilos/tarjeta.css'
import { faseDe, mismaFase, saludo, type Fase } from './lib/fechas'
import { leerTarjeta, linkRespuesta } from './lib/tarjeta'
import { crearArbol } from './ui/arbol'
import { pintarEstrellas, avisar, coloresDelTema, porId } from './ui/comun'
import { Cuenta } from './ui/cuenta'
import { Efectos } from './ui/efectos'
import { escribir, type Escritura } from './ui/escritura'
import { escucharInclinacion } from './ui/movimiento'
import { CajaDeMusica } from './ui/musica'
import { Nieve } from './ui/nieve'

const parametros = new URLSearchParams(location.search)
/** En el creador de tarjetas se muestra una vista previa: sin sobre, sin música y sin animación de escritura. */
const previa = parametros.has('previa')
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
const datos = leerTarjeta(location.search)
document.documentElement.dataset.tema = datos.tema
if (previa) document.documentElement.classList.add('previa')

const musica = new CajaDeMusica(datos.cancion)
const nieve = new Nieve(porId<HTMLCanvasElement>('nieve-fondo'), porId<HTMLCanvasElement>('nieve-frente'), { reducido, suelo: true })
// Dos capas: los fuegos van en el cielo, detrás de la tarjeta; el confeti va delante.
const fuegos = new Efectos(porId<HTMLCanvasElement>('fuegos'), musica, reducido)
const efectos = new Efectos(porId<HTMLCanvasElement>('efectos'), musica, reducido)
efectos.usarColores(coloresDelTema())
pintarEstrellas(porId('estrellas'), reducido ? 40 : 80)

// --- Sobre ---
const portada = porId('portada')
const sobre = porId<HTMLButtonElement>('sobre')
porId('sobre-para').textContent = datos.para || 'ti'
if (datos.de) {
  const de = porId('sobre-de')
  de.textContent = `De: ${datos.de}`
  de.hidden = false
}
document.title = datos.para ? `Una tarjeta de Navidad para ${datos.para}` : 'Una tarjeta de Navidad para ti'

// --- Tarjeta ---
const tarjeta = porId('tarjeta')
const saludoEl = porId('saludo')
const mensajeEl = porId('mensaje')
const regalo = porId<HTMLButtonElement>('regalo')
const nota = porId<HTMLDialogElement>('nota')
const cartaSobre = sobre.querySelector<HTMLElement>('.sobre-carta')!
// Los estallidos buscan cielo libre: alrededor del sobre (y de la carta que sube) o de la tarjeta.
fuegos.evitar = () => {
  if (!tarjeta.hidden) return tarjeta.getBoundingClientRect()
  if (!portada.isConnected) return null
  const a = sobre.getBoundingClientRect()
  const b = cartaSobre.getBoundingClientRect()
  const arriba = Math.min(a.top, b.top - b.height * 0.6)
  return new DOMRect(a.left, arriba, a.width, a.bottom - arriba)
}
const responder = porId<HTMLAnchorElement>('btn-responder')
const cuenta = new Cuenta(porId('cuenta'), porId('cuenta-final'))
let fase: Fase = faseDe(new Date())
let escritura: Escritura | null = null

const arbol = crearArbol(porId('arbol'), {
  alColgar: (cantidad) => musica.campanita(cantidad),
  alTocarEstrella: () => {
    musica.fanfarria()
    const caja = porId('arbol').getBoundingClientRect()
    efectos.confeti(caja.left + caja.width / 2, caja.top + caja.height * 0.1, 50)
  },
})

if (datos.de) {
  const firma = porId('firma')
  firma.textContent = `Con cariño, ${datos.de}`
  firma.hidden = false
}
porId('nota-texto').textContent = datos.sorpresa
// Sin sorpresa escrita, el regalo es solo un adorno del árbol: no se menea ni se abre.
const conSorpresa = Boolean(datos.sorpresa || datos.foto)
if (!conSorpresa) {
  regalo.classList.add('adorno')
  regalo.tabIndex = -1
  regalo.setAttribute('aria-hidden', 'true')
}
if (datos.foto) {
  const foto = porId<HTMLImageElement>('nota-foto')
  foto.src = `${import.meta.env.BASE_URL}fotos/${encodeURIComponent(datos.foto)}`
  foto.alt = `Foto para ${datos.para}`
  foto.hidden = false
}

function pintarFase(): void {
  saludoEl.textContent = saludo(fase, datos.para)
  const deseo = fase.tipo === 'cuenta-anio' || fase.tipo === 'anio-nuevo' ? '¡Feliz Año Nuevo para ti también!' : '¡Feliz Navidad para ti también!'
  responder.href = linkRespuesta(datos, deseo)
}

function celebrar(nueva: Fase): void {
  saludoEl.classList.remove('festeja')
  void saludoEl.offsetWidth
  saludoEl.classList.add('festeja')
  if (nueva.tipo === 'navidad') {
    efectos.confeti(undefined, undefined, 220)
    musica.fanfarria()
    avisar('¡Llegó la Navidad! 🎄')
  } else if (nueva.tipo === 'anio-nuevo') {
    fuegos.fuegos(reducido ? 6 : 20)
    efectos.confeti(undefined, undefined, 220)
    avisar(`¡Feliz ${nueva.anio}! 🎆`)
  }
}

/** Cada segundo: actualiza la cuenta y, si cambió el día clave (medianoche), celebra. */
function tic(): void {
  const ahora = new Date()
  const nueva = faseDe(ahora)
  if (!mismaFase(nueva, fase)) {
    fase = nueva
    pintarFase()
    celebrar(nueva)
  }
  cuenta.actualizar(fase, ahora)
  window.setTimeout(tic, 1000 - (Date.now() % 1000) + 10)
}

function mostrarTarjeta(): void {
  tarjeta.hidden = false
  porId('crear-enlace').hidden = previa
  pintarFase()
  tic()
  // El árbol se enciende un momento después de que aparece la tarjeta.
  window.setTimeout(() => arbol.encender(), previa ? 0 : 350)
  escritura = escribir(mensajeEl, datos.mensaje, {
    instantaneo: previa || reducido,
    alTerminar: () => porId('firma').classList.add('lista'),
  })
  // Si hay sorpresa, el regalo se menea cada pocos segundos para que se note que se puede abrir.
  if (conSorpresa) regalo.classList.add('llama')
}

function abrirSobre(): void {
  if (sobre.classList.contains('abierto')) return
  // Todo lo que necesita «un toque del usuario» va aquí, antes de cualquier espera.
  musica.iniciar()
  escucharInclinacion((v) => nieve.inclinar(v))
  sobre.classList.add('abierto')
  // Fuegos en el cielo mientras sale la carta; siguen un rato detrás de la tarjeta (más en Año Nuevo).
  window.setTimeout(() => fuegos.fuegos(reducido ? 2 : fase.tipo === 'anio-nuevo' ? 9 : 5), 200)
  // La tarjeta aparece después de los primeros estallidos, para que se vean también en el celular.
  // Primero aparece debajo del sobre y, ya completa, el sobre se desvanece encima: si los dos se
  // desvanecieran a la vez, por un momento se vería el cielo azul a través de la hoja blanca.
  const espera = reducido ? 300 : 2700
  const relevo = reducido ? 150 : 550
  window.setTimeout(mostrarTarjeta, espera)
  window.setTimeout(() => portada.classList.add('fuera'), espera + relevo)
  window.setTimeout(() => portada.remove(), espera + relevo + 700)
}

sobre.addEventListener('click', abrirSobre)
mensajeEl.addEventListener('click', () => escritura?.saltar())

regalo.addEventListener('click', () => {
  if (!conSorpresa || regalo.classList.contains('abierto')) return
  // Ya lo descubrieron: deja de menearse.
  regalo.classList.remove('llama')
  regalo.classList.add('abierto')
  const caja = regalo.getBoundingClientRect()
  efectos.confeti(caja.left + caja.width / 2, caja.top + caja.height * 0.3, 120)
  musica.fanfarria()
  window.setTimeout(() => nota.showModal(), reducido ? 100 : 700)
})
nota.addEventListener('close', () => regalo.classList.remove('abierto'))
nota.addEventListener('click', (evento) => {
  if (evento.target === nota) nota.close()
})

if (previa) {
  portada.remove()
  mostrarTarjeta()
}
