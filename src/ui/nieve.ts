interface Copo {
  x: number
  y: number
  r: number
  vy: number
  fase: number
  ondula: number
  alfa: number
}

export interface OpcionesNieve {
  reducido: boolean
  /** Dibujar la nieve que se junta abajo. */
  suelo: boolean
}

const COLUMNA = 6

/** Copo suave pre-dibujado: pintar imágenes es mucho más rápido que dibujar círculos con degradado. */
function sprite(difuso: boolean): HTMLCanvasElement {
  const lienzo = document.createElement('canvas')
  lienzo.width = lienzo.height = 64
  const ctx = lienzo.getContext('2d')!
  const degradado = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  degradado.addColorStop(0, 'rgba(255,255,255,1)')
  degradado.addColorStop(difuso ? 0.2 : 0.35, 'rgba(255,255,255,0.9)')
  degradado.addColorStop(difuso ? 0.6 : 0.55, 'rgba(255,255,255,0.25)')
  degradado.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = degradado
  ctx.fillRect(0, 0, 64, 64)
  return lienzo
}

/**
 * Nieve en dos capas: copos pequeños detrás de la tarjeta (que se juntan en el suelo)
 * y unos pocos copos grandes y desenfocados delante, para dar profundidad.
 */
export class Nieve {
  private copos: Copo[] = []
  private frente: Copo[] = []
  private suelo = new Float32Array(0)
  private ancho = 0
  private alto = 0
  private dpr = 1
  private viento = 0
  private inclinacion = 0
  private raton = 0
  private t = 0
  private ultimo = 0
  private maxSuelo = 60
  private readonly ctx: CanvasRenderingContext2D
  private readonly ctxFrente: CanvasRenderingContext2D | null
  private readonly copoNitido = sprite(false)
  private readonly copoDifuso = sprite(true)
  private colorSuelo: [string, string] = ['#ffffff', '#dbe7f5']

  constructor(
    private readonly lienzo: HTMLCanvasElement,
    private readonly lienzoFrente: HTMLCanvasElement | null,
    private readonly opciones: OpcionesNieve,
  ) {
    this.ctx = lienzo.getContext('2d')!
    this.ctxFrente = lienzoFrente?.getContext('2d') ?? null
    this.leerColores()
    this.medir()
    addEventListener('resize', () => this.medir())
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') this.raton = (e.clientX / this.ancho - 0.5) * 2
    })
    requestAnimationFrame(this.cuadro)
  }

  /** Inclinación del teléfono, de -1 (izquierda) a 1 (derecha). */
  inclinar(valor: number): void {
    this.inclinacion = Math.max(-1, Math.min(1, valor))
  }

  leerColores(): void {
    const estilos = getComputedStyle(document.documentElement)
    const a = estilos.getPropertyValue('--suelo-1').trim()
    const b = estilos.getPropertyValue('--suelo-2').trim()
    if (a && b) this.colorSuelo = [a, b]
  }

  private medir(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    const ancho = window.innerWidth
    const alto = window.innerHeight
    for (const lienzo of [this.lienzo, this.lienzoFrente]) {
      if (!lienzo) continue
      lienzo.width = Math.round(ancho * this.dpr)
      lienzo.height = Math.round(alto * this.dpr)
    }
    // El suelo se re-muestrea para conservar su forma al rotar el teléfono.
    const columnas = Math.ceil(ancho / COLUMNA) + 2
    const anterior = this.suelo
    this.suelo = new Float32Array(columnas)
    for (let j = 0; j < columnas; j++) {
      if (anterior.length) this.suelo[j] = anterior[Math.min(anterior.length - 1, Math.floor((j / columnas) * anterior.length))]
      else this.suelo[j] = 10 + 5 * Math.sin(j * 0.07) + 3 * Math.sin(j * 0.19 + 1)
    }
    this.maxSuelo = Math.max(28, Math.min(76, alto * 0.085))
    this.ancho = ancho
    this.alto = alto

    const factor = this.opciones.reducido ? 0.35 : 1
    const cantidad = Math.round(Math.max(60, Math.min(230, (ancho * alto) / 8000)) * factor)
    while (this.copos.length < cantidad) this.copos.push(this.nuevoCopo(false))
    this.copos.length = cantidad

    const cantidadFrente = this.lienzoFrente && !this.opciones.reducido ? Math.round(cantidad / 10) : 0
    while (this.frente.length < cantidadFrente) this.frente.push(this.nuevoCopoFrente(false))
    this.frente.length = cantidadFrente
  }

  private nuevoCopo(arriba: boolean): Copo {
    const r = 0.8 + Math.random() ** 2 * 3.2
    return {
      x: Math.random() * this.ancho,
      y: arriba ? -r * 2 - Math.random() * 30 : Math.random() * this.alto,
      r,
      vy: 16 + r * 12,
      fase: Math.random() * Math.PI * 2,
      ondula: 0.5 + Math.random() * 1.3,
      alfa: 0.5 + Math.random() * 0.5,
    }
  }

  private nuevoCopoFrente(arriba: boolean): Copo {
    const copo = this.nuevoCopo(arriba)
    copo.r = 4 + Math.random() * 6
    copo.vy = 55 + copo.r * 7
    copo.alfa = 0.18 + Math.random() * 0.3
    if (arriba) copo.y = -copo.r * 3
    return copo
  }

  private cuadro = (ahora: number): void => {
    const dt = Math.min(0.05, (ahora - this.ultimo) / 1000 || 0.016)
    this.ultimo = ahora
    this.t += dt
    const objetivo = 16 * Math.sin(this.t * 0.11) + 9 * Math.sin(this.t * 0.31 + 1.3) + this.inclinacion * 90 + this.raton * 40
    this.viento += (objetivo - this.viento) * Math.min(1, dt * 1.5)
    const velocidad = this.opciones.reducido ? 0.5 : 1

    const ctx = this.ctx
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, this.ancho, this.alto)
    for (const copo of this.copos) {
      this.mover(copo, dt, velocidad, true)
      this.pintar(ctx, copo, this.copoNitido, 2.2)
    }
    if (this.opciones.suelo) {
      this.asentar()
      this.pintarSuelo()
    }
    ctx.globalAlpha = 1

    const frente = this.ctxFrente
    if (frente) {
      frente.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
      frente.clearRect(0, 0, this.ancho, this.alto)
      for (const copo of this.frente) {
        this.mover(copo, dt, velocidad, false)
        this.pintar(frente, copo, this.copoDifuso, 2.6)
      }
      frente.globalAlpha = 1
    }
    requestAnimationFrame(this.cuadro)
  }

  /** Mueve un copo con el viento; al tocar el suelo suma nieve y vuelve a caer desde arriba. */
  private mover(copo: Copo, dt: number, velocidad: number, conSuelo: boolean): void {
    const deriva = this.viento * (0.4 + copo.r / 5) + Math.sin(this.t * copo.ondula + copo.fase) * 10
    copo.x += deriva * velocidad * dt
    copo.y += copo.vy * velocidad * dt
    if (copo.x < -20) copo.x += this.ancho + 40
    else if (copo.x > this.ancho + 20) copo.x -= this.ancho + 40
    const columna = Math.max(0, Math.min(this.suelo.length - 1, Math.floor(copo.x / COLUMNA)))
    const piso = conSuelo && this.opciones.suelo ? this.alto - this.suelo[columna] : this.alto + copo.r * 3
    if (copo.y + copo.r < piso) return
    if (conSuelo && this.opciones.suelo) this.depositar(columna, copo.r)
    Object.assign(copo, conSuelo ? this.nuevoCopo(true) : this.nuevoCopoFrente(true))
  }

  private pintar(ctx: CanvasRenderingContext2D, copo: Copo, imagen: HTMLCanvasElement, escala: number): void {
    const lado = copo.r * escala * 2
    ctx.globalAlpha = copo.alfa
    ctx.drawImage(imagen, copo.x - lado / 2, copo.y - lado / 2, lado, lado)
  }

  private depositar(columna: number, r: number): void {
    const cantidad = r * r * 1.3
    const pesos = [0.25, 0.6, 1, 0.6, 0.25]
    for (let k = -2; k <= 2; k++) {
      const j = columna + k
      if (j >= 0 && j < this.suelo.length && this.suelo[j] < this.maxSuelo) this.suelo[j] += cantidad * pesos[k + 2] * 0.4
    }
  }

  /** La nieve se desliza de los montículos altos a los vecinos, como la de verdad. */
  private asentar(): void {
    const s = this.suelo
    for (let j = 0; j < s.length - 1; j++) {
      const diferencia = s[j] - s[j + 1]
      if (Math.abs(diferencia) > 1.2) {
        const mover = diferencia * 0.22
        s[j] -= mover
        s[j + 1] += mover
      }
    }
  }

  private pintarSuelo(): void {
    const ctx = this.ctx
    const s = this.suelo
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.moveTo(0, this.alto)
    for (let j = 0; j < s.length; j++) ctx.lineTo(j * COLUMNA, this.alto - s[j])
    ctx.lineTo(this.ancho, this.alto)
    ctx.closePath()
    const degradado = ctx.createLinearGradient(0, this.alto - this.maxSuelo, 0, this.alto)
    degradado.addColorStop(0, this.colorSuelo[0])
    degradado.addColorStop(1, this.colorSuelo[1])
    ctx.fillStyle = degradado
    ctx.shadowColor = 'rgba(255,255,255,0.55)'
    ctx.shadowBlur = 14
    ctx.fill()
    ctx.shadowBlur = 0
  }
}
