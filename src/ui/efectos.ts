interface Chispa {
  tipo: 'chispa'
  x: number
  y: number
  vx: number
  vy: number
  vida: number
  max: number
  color: string
  tam: number
}

interface Cohete {
  tipo: 'cohete'
  x: number
  y: number
  vx: number
  vy: number
  color: string
}

interface Confeti {
  tipo: 'confeti'
  x: number
  y: number
  vx: number
  vy: number
  giro: number
  velGiro: number
  volteo: number
  ancho: number
  alto: number
  color: string
  vida: number
}

type Particula = Chispa | Cohete | Confeti

const GRAVEDAD_COHETE = 380
const COLORES_FUEGOS = ['#ffd45c', '#ff5c5c', '#5cc8ff', '#7dff9a', '#ff7ae0', '#ffffff', '#ffa94d', '#b58cff']

export interface Sonidos {
  estallido(fuerza?: number): void
}

/** Confeti y fuegos artificiales en una capa transparente encima de todo. */
export class Efectos {
  private particulas: Particula[] = []
  private readonly ctx: CanvasRenderingContext2D
  private ancho = 0
  private alto = 0
  private dpr = 1
  private corriendo = false
  private ultimo = 0
  private fuegosHasta = 0
  private proximoCohete = 0
  /** Durante los fuegos la pantalla se oscurece un poco, como de noche, para que luzcan encima de la tarjeta. */
  private oscuridad = 0
  private hayFuegos = false
  private coloresConfeti = ['#d62839', '#f2b705', '#2e86de', '#2fa063', '#ffffff']

  constructor(
    private readonly lienzo: HTMLCanvasElement,
    private readonly sonidos: Sonidos | null,
    private readonly reducido: boolean,
  ) {
    this.ctx = lienzo.getContext('2d')!
    this.medir()
    addEventListener('resize', () => this.medir())
  }

  usarColores(colores: string[]): void {
    if (colores.length) this.coloresConfeti = colores
  }

  /** Lluvia de confeti desde un punto (o desde arriba si no se indica). */
  confeti(x?: number, y?: number, cantidad = 140): void {
    const total = Math.round(cantidad * (this.reducido ? 0.4 : 1))
    for (let i = 0; i < total; i++) {
      const desdeArriba = x === undefined
      const angulo = -Math.PI / 2 + (Math.random() - 0.5) * 1.6
      const velocidad = 280 + Math.random() * 520
      this.particulas.push({
        tipo: 'confeti',
        x: desdeArriba ? Math.random() * this.ancho : x,
        y: desdeArriba ? -20 - Math.random() * this.alto * 0.4 : (y ?? 0),
        vx: desdeArriba ? (Math.random() - 0.5) * 80 : Math.cos(angulo) * velocidad,
        vy: desdeArriba ? 60 + Math.random() * 120 : Math.sin(angulo) * velocidad,
        giro: Math.random() * Math.PI * 2,
        velGiro: (Math.random() - 0.5) * 12,
        volteo: Math.random() * Math.PI * 2,
        ancho: 6 + Math.random() * 6,
        alto: 3 + Math.random() * 4,
        color: this.coloresConfeti[i % this.coloresConfeti.length],
        vida: 0,
      })
    }
    this.arrancar()
  }

  /** Espectáculo de fuegos artificiales durante unos segundos. */
  fuegos(segundos = 8): void {
    this.fuegosHasta = Math.max(this.fuegosHasta, performance.now() + segundos * 1000)
    this.proximoCohete = 0
    this.arrancar()
  }

  private medir(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.ancho = window.innerWidth
    this.alto = window.innerHeight
    this.lienzo.width = Math.round(this.ancho * this.dpr)
    this.lienzo.height = Math.round(this.alto * this.dpr)
  }

  private cohete(): void {
    const altura = this.alto * (0.55 + Math.random() * 0.3)
    this.particulas.push({
      tipo: 'cohete',
      x: this.ancho * (0.12 + Math.random() * 0.76),
      y: this.alto + 10,
      vx: (Math.random() - 0.5) * 60,
      vy: -Math.sqrt(2 * GRAVEDAD_COHETE * altura),
      color: COLORES_FUEGOS[Math.floor(Math.random() * COLORES_FUEGOS.length)],
    })
  }

  private explotar(x: number, y: number, color: string): void {
    const escala = Math.max(0.6, Math.min(1.4, Math.min(this.ancho, this.alto) / 700))
    const anillo = Math.random() < 0.3
    const cantidad = Math.round((anillo ? 60 : 90) * (this.reducido ? 0.5 : 1))
    const segundo = Math.random() < 0.4 ? COLORES_FUEGOS[Math.floor(Math.random() * COLORES_FUEGOS.length)] : color
    for (let i = 0; i < cantidad; i++) {
      const angulo = (i / cantidad) * Math.PI * 2 + Math.random() * 0.1
      const velocidad = (anillo ? 210 : 60 + Math.sqrt(Math.random()) * 190) * escala
      const vida = 1.1 + Math.random() * 0.7
      this.particulas.push({
        tipo: 'chispa',
        x,
        y,
        vx: Math.cos(angulo) * velocidad,
        vy: Math.sin(angulo) * velocidad,
        vida,
        max: vida,
        color: i % 3 === 0 ? segundo : color,
        tam: 1.6 + Math.random() * 1.2,
      })
    }
    this.sonidos?.estallido(0.6 + Math.random() * 0.4)
  }

  private arrancar(): void {
    if (this.corriendo) return
    this.corriendo = true
    this.ultimo = performance.now()
    requestAnimationFrame(this.cuadro)
  }

  private cuadro = (ahora: number): void => {
    const dt = Math.min(0.05, (ahora - this.ultimo) / 1000)
    this.ultimo = ahora
    if (ahora < this.fuegosHasta && ahora >= this.proximoCohete) {
      this.cohete()
      if (Math.random() < 0.3) this.cohete()
      this.proximoCohete = ahora + (this.reducido ? 1200 : 380 + Math.random() * 620)
    }

    const ctx = this.ctx
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, this.ancho, this.alto)
    const objetivo = ahora < this.fuegosHasta || this.hayFuegos ? 1 : 0
    this.oscuridad += (objetivo - this.oscuridad) * Math.min(1, dt * (objetivo ? 2.5 : 1.2))
    if (this.oscuridad > 0.01) {
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.fillStyle = `rgba(3, 8, 24, ${(0.62 * this.oscuridad).toFixed(3)})`
      ctx.fillRect(0, 0, this.ancho, this.alto)
    }
    const vivas: Particula[] = []
    for (const p of this.particulas) {
      if (p.tipo === 'cohete') {
        p.vy += GRAVEDAD_COHETE * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (p.vy >= -30) {
          this.explotar(p.x, p.y, p.color)
          continue
        }
        if (!this.reducido && Math.random() < 0.8) {
          vivas.push({ tipo: 'chispa', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 30, vy: 40 + Math.random() * 40, vida: 0.45, max: 0.45, color: '#ffe6a8', tam: 1.2 })
        }
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 1
        ctx.fillStyle = '#fff6d8'
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2)
        ctx.fill()
        vivas.push(p)
      } else if (p.tipo === 'chispa') {
        p.vida -= dt
        if (p.vida <= 0) continue
        const freno = Math.exp(-dt * 1.3)
        p.vx *= freno
        p.vy = p.vy * freno + 120 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        const opacidad = Math.min(1, p.vida / p.max * 1.4) * (p.vida < 0.35 ? 0.5 + Math.random() * 0.5 : 1)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = opacidad
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.tam
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035)
        ctx.lineTo(p.x, p.y)
        ctx.stroke()
        vivas.push(p)
      } else {
        p.vida += dt
        const freno = Math.exp(-dt * 2.2)
        p.vx = p.vx * freno + Math.sin(p.vida * 3 + p.volteo) * 30 * dt
        p.vy = p.vy * freno + 420 * dt * freno
        p.vy = Math.min(p.vy, 150)
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.giro += p.velGiro * dt
        p.volteo += dt * 6
        if (p.y > this.alto + 30 || p.vida > 9) continue
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = Math.min(1, (9 - p.vida) / 1.5)
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.giro)
        ctx.scale(1, Math.cos(p.volteo))
        ctx.fillStyle = p.color
        ctx.fillRect(-p.ancho / 2, -p.alto / 2, p.ancho, p.alto)
        ctx.restore()
        vivas.push(p)
      }
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    this.particulas = vivas
    this.hayFuegos = vivas.some((p) => p.tipo !== 'confeti')
    if (vivas.length || ahora < this.fuegosHasta || this.oscuridad > 0.01) requestAnimationFrame(this.cuadro)
    else {
      this.corriendo = false
      this.oscuridad = 0
      ctx.clearRect(0, 0, this.ancho, this.alto)
    }
  }
}
