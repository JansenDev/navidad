const NS = 'http://www.w3.org/2000/svg'

function nodo<K extends keyof SVGElementTagNameMap>(tag: K, atributos: Record<string, string | number> = {}, padre?: Element): SVGElementTagNameMap[K] {
  const elemento = document.createElementNS(NS, tag)
  for (const [clave, valor] of Object.entries(atributos)) elemento.setAttribute(clave, String(valor))
  padre?.append(elemento)
  return elemento
}

interface Piso {
  /** Altura de la punta. */
  cima: number
  /** Altura de las esquinas de abajo. */
  base: number
  /** Medio ancho abajo. */
  ancho: number
}

const CENTRO = 150
const PISOS: Piso[] = [
  { cima: 150, base: 318, ancho: 136 },
  { cima: 88, base: 228, ancho: 100 },
  { cima: 38, base: 140, ancho: 62 },
]

/** Lado cóncavo y base ondulada, como un pino de cuento. */
function rutaPiso({ cima, base, ancho }: Piso): string {
  const medio = cima + (base - cima) * 0.55
  return [
    `M${CENTRO},${cima}`,
    `Q${CENTRO - ancho * 0.45},${medio} ${CENTRO - ancho},${base}`,
    `Q${CENTRO - ancho * 0.5},${base - 14} ${CENTRO},${base - 4}`,
    `Q${CENTRO + ancho * 0.5},${base - 14} ${CENTRO + ancho},${base}`,
    `Q${CENTRO + ancho * 0.45},${medio} ${CENTRO},${cima}Z`,
  ].join(' ')
}

function rutaNieve({ base, ancho }: Piso): string {
  return `M${CENTRO - ancho + 4},${base - 2} Q${CENTRO - ancho * 0.5},${base - 15} ${CENTRO},${base - 6} Q${CENTRO + ancho * 0.5},${base - 15} ${CENTRO + ancho - 4},${base - 2}`
}

/** ¿Está el punto dentro de algún piso del árbol? (triángulo un poco achicado) */
function dentro(x: number, y: number): boolean {
  return PISOS.some(({ cima, base, ancho }) => {
    if (y < cima + 12 || y > base - 8) return false
    const medioAncho = ((y - cima) / (base - cima)) * ancho * 0.82
    return Math.abs(x - CENTRO) < medioAncho
  })
}

function estrella(cx: number, cy: number, exterior: number, interior: number): string {
  const puntos: string[] = []
  for (let i = 0; i < 10; i++) {
    const radio = i % 2 === 0 ? exterior : interior
    const angulo = -Math.PI / 2 + (i * Math.PI) / 5
    puntos.push(`${(cx + Math.cos(angulo) * radio).toFixed(1)},${(cy + Math.sin(angulo) * radio).toFixed(1)}`)
  }
  return puntos.join(' ')
}

export interface OpcionesArbol {
  alColgar: (cantidad: number) => void
  alTocarEstrella: () => void
}

export interface Arbol {
  encender(): void
}

const ADORNOS_INICIALES: [number, number][] = [
  [128, 118], [170, 104], [112, 196], [184, 182], [150, 160], [92, 278], [146, 262], [206, 270], [238, 292], [64, 300],
]
const MAX_ADORNOS = 60

/** Árbol en SVG con luces que se encienden de a una, estrella y adornos que se cuelgan tocando. */
export function crearArbol(contenedor: HTMLElement, opciones: OpcionesArbol): Arbol {
  const svg = nodo('svg', {
    viewBox: '0 0 300 360',
    class: 'arbol-svg',
    role: 'button',
    tabindex: 0,
    'aria-label': 'Árbol de Navidad: tócalo para colgar adornos',
  })
  const defs = nodo('defs', {}, svg)
  const degradado = nodo('linearGradient', { id: 'arbol-verde', x1: 0, x2: 1, y1: 0, y2: 0.3 }, defs)
  nodo('stop', { offset: 0, style: 'stop-color: var(--arbol-claro)' }, degradado)
  nodo('stop', { offset: 0.55, style: 'stop-color: var(--arbol)' }, degradado)
  nodo('stop', { offset: 1, style: 'stop-color: var(--arbol-oscuro)' }, degradado)
  const brillo = nodo('filter', { id: 'brillo', x: '-100%', y: '-100%', width: '300%', height: '300%' }, defs)
  nodo('feGaussianBlur', { stdDeviation: 3, result: 'difuso' }, brillo)
  const mezcla = nodo('feMerge', {}, brillo)
  nodo('feMergeNode', { in: 'difuso' }, mezcla)
  nodo('feMergeNode', { in: 'SourceGraphic' }, mezcla)
  const halo = nodo('radialGradient', { id: 'halo' }, defs)
  nodo('stop', { offset: 0, style: 'stop-color: var(--estrella); stop-opacity: .65' }, halo)
  nodo('stop', { offset: 1, style: 'stop-color: var(--estrella); stop-opacity: 0' }, halo)

  nodo('ellipse', { cx: CENTRO, cy: 346, rx: 120, ry: 10, class: 'arbol-sombra' }, svg)
  nodo('rect', { x: 136, y: 306, width: 28, height: 42, rx: 4, class: 'arbol-tronco' }, svg)
  for (const piso of PISOS) {
    nodo('path', { d: rutaPiso(piso), class: 'arbol-piso', fill: 'url(#arbol-verde)' }, svg)
    nodo('path', { d: rutaNieve(piso), class: 'arbol-nieve' }, svg)
  }

  // Guirnaldas con luces: una curva caída por piso.
  const luces = nodo('g', { class: 'arbol-luces' }, svg)
  let indiceLuz = 0
  PISOS.slice()
    .reverse()
    .forEach((piso, nivel) => {
      // Solo en la parte visible de cada piso (el de arriba tapa la punta del de abajo).
      for (const fraccion of [[0.6], [0.45, 0.76], [0.55, 0.8]][nivel]) {
        const y1 = piso.cima + (piso.base - piso.cima) * fraccion
        const y2 = y1 + 16
        const x1 = CENTRO - ((y1 - piso.cima) / (piso.base - piso.cima)) * piso.ancho * 0.8
        const x2 = CENTRO + ((y2 - piso.cima) / (piso.base - piso.cima)) * piso.ancho * 0.8
        const cx = CENTRO
        const cy = (y1 + y2) / 2 + 16
        nodo('path', { d: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`, class: 'arbol-guirnalda' }, luces)
        const cantidad = Math.max(4, Math.round((x2 - x1) / 19))
        for (let k = 0; k < cantidad; k++) {
          const t = (k + 0.5) / cantidad
          const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2
          const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2
          nodo(
            'circle',
            {
              cx: x.toFixed(1),
              cy: y.toFixed(1),
              r: 4.2,
              class: `luz luz-${indiceLuz % 5}`,
              filter: 'url(#brillo)',
              style: `--i:${indiceLuz};--d:${(Math.random() * 2.4).toFixed(2)}s`,
            },
            luces,
          )
          indiceLuz++
        }
      }
    })

  const adornos = nodo('g', { class: 'arbol-adornos' }, svg)
  const colgados: SVGGElement[] = []
  const colgar = (x: number, y: number, animar: boolean) => {
    const grupo = nodo('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, adornos)
    const cae = nodo('g', { class: animar ? 'adorno cae' : 'adorno' }, grupo)
    nodo('rect', { x: -2, y: -9.5, width: 4, height: 3.5, rx: 1, class: 'adorno-gancho' }, cae)
    nodo('circle', { r: 7, class: `adorno-bola adorno-${Math.floor(Math.random() * 5)}` }, cae)
    nodo('circle', { r: 2.2, cx: -2.4, cy: -2.4, class: 'adorno-reflejo' }, cae)
    colgados.push(grupo)
    if (colgados.length > MAX_ADORNOS) colgados.shift()!.remove()
  }
  for (const [x, y] of ADORNOS_INICIALES) colgar(x, y, false)

  const grupoEstrella = nodo('g', { class: 'arbol-estrella' }, svg)
  nodo('circle', { cx: CENTRO, cy: 34, r: 40, fill: 'url(#halo)', class: 'estrella-halo' }, grupoEstrella)
  const puntaEstrella = nodo('g', { class: 'estrella-cuerpo' }, grupoEstrella)
  nodo('polygon', { points: estrella(CENTRO, 34, 21, 8.5), class: 'estrella', filter: 'url(#brillo)' }, puntaEstrella)

  const tocarEn = (x: number, y: number) => {
    if (Math.hypot(x - CENTRO, y - 34) < 26) {
      puntaEstrella.classList.remove('gira')
      void puntaEstrella.getBoundingClientRect()
      puntaEstrella.classList.add('gira')
      opciones.alTocarEstrella()
      return
    }
    if (!dentro(x, y)) return
    colgar(x, y, true)
    opciones.alColgar(colgados.length)
  }

  svg.addEventListener('click', (evento) => {
    const matriz = svg.getScreenCTM()
    if (!matriz) return
    const punto = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(matriz.inverse())
    tocarEn(punto.x, punto.y)
  })
  svg.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Enter' && evento.key !== ' ') return
    evento.preventDefault()
    // Con teclado, el adorno va a un lugar al azar dentro del árbol.
    for (let intento = 0; intento < 50; intento++) {
      const x = 30 + Math.random() * 240
      const y = 60 + Math.random() * 250
      if (dentro(x, y)) return tocarEn(x, y)
    }
  })

  contenedor.append(svg)
  return {
    encender: () => svg.classList.add('encendido'),
  }
}
