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
import { escucharMovimiento, necesitaPermiso, pedirPermisoMovimiento } from './ui/movimiento'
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
const botonMusica = porId<HTMLButtonElement>('btn-musica')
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
    efectos.fuegos(reducido ? 6 : 20)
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
  if (fase.tipo === 'anio-nuevo' && !previa) window.setTimeout(() => efectos.fuegos(reducido ? 5 : 10), 900)
}

function abrirSobre(): void {
  if (sobre.classList.contains('abierto')) return
  // Todo lo que necesita «un toque del usuario» va aquí, antes de cualquier espera.
  musica.iniciar()
  actualizarBotonMusica()
  if (!necesitaPermiso()) escucharMovimiento((v) => nieve.inclinar(v), () => agitar())
  sobre.classList.add('abierto')
  window.setTimeout(
    () => {
      portada.classList.add('fuera')
      mostrarTarjeta()
    },
    reducido ? 300 : 1500,
  )
  window.setTimeout(() => portada.remove(), reducido ? 900 : 2300)
}

// --- Botones ---
function actualizarBotonMusica(): void {
  const silenciada = musica.silenciada
  botonMusica.setAttribute('aria-pressed', String(!silenciada))
  botonMusica.setAttribute('aria-label', silenciada ? 'Activar la música' : 'Silenciar la música')
}

function agitar(): void {
  nieve.agitar()
  musica.campanita(7)
}

let permisoPedido = false

sobre.addEventListener('click', abrirSobre)
mensajeEl.addEventListener('click', () => escritura?.saltar())

botonMusica.addEventListener('click', () => {
  musica.iniciar()
  musica.alternarSilencio()
  actualizarBotonMusica()
})

porId('btn-cancion').addEventListener('click', () => {
  musica.iniciar()
  if (musica.silenciada) musica.alternarSilencio(false)
  const cancion = musica.cambiar()
  actualizarBotonMusica()
  avisar(`🎵 ${cancion.titulo}`)
})

porId('btn-agitar').addEventListener('click', () => {
  agitar()
  if (necesitaPermiso() && !permisoPedido) {
    // En iPhone, el primer «Agitar» también pide permiso para usar el movimiento del teléfono.
    permisoPedido = true
    void pedirPermisoMovimiento().then((ok) => {
      if (!ok) return
      escucharMovimiento((v) => nieve.inclinar(v), () => agitar())
      avisar('Ahora sacude el teléfono ❄️')
    })
  }
})

porId('btn-fuegos').addEventListener('click', () => {
  musica.iniciar()
  efectos.fuegos(reducido ? 3 : 6)
})

regalo.addEventListener('click', () => {
  if (regalo.classList.contains('abierto')) return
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
