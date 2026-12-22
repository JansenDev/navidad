import { buscarVillancico, leerAcordes, leerMelodia, VILLANCICOS, type Villancico } from '../lib/villancicos'

interface Evento {
  inicio: number
  midi: number
  volumen: number
  tipo: 'melodia' | 'bajo' | 'acorde'
}

const frecuencia = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

/** Melodía + acompañamiento «um-pa-pa»: bajo en el primer pulso, acorde suave en los demás. */
function prepararEventos(v: Villancico): { eventos: Evento[]; ciclo: number } {
  const eventos: Evento[] = []
  let ciclo = 0
  for (const nota of leerMelodia(v.melodia)) {
    ciclo = nota.inicio + nota.duracion
    if (nota.midi !== null) eventos.push({ inicio: nota.inicio, midi: nota.midi + v.transponer, volumen: 0.26, tipo: 'melodia' })
  }
  for (const acorde of leerAcordes(v.acordes)) {
    const raiz = (acorde.raiz + v.transponer) % 12
    for (let paso = 0; paso < acorde.duracion; paso++) {
      const pulso = acorde.inicio + paso
      const enCompas = (((pulso - v.anacrusa) % v.compas) + v.compas) % v.compas
      const bajo = 48 + raiz
      if (enCompas === 0) eventos.push({ inicio: pulso, midi: bajo, volumen: 0.16, tipo: 'bajo' })
      else if (v.compas === 4 && enCompas === 2) eventos.push({ inicio: pulso, midi: bajo + 7, volumen: 0.11, tipo: 'bajo' })
      else for (const intervalo of acorde.intervalos.slice(1)) eventos.push({ inicio: pulso, midi: 60 + raiz + intervalo, volumen: 0.045, tipo: 'acorde' })
    }
  }
  eventos.sort((a, b) => a.inicio - b.inicio)
  return { eventos, ciclo }
}

/** Respuesta de una sala pequeña, generada con ruido, para que la caja de música no suene «seca». */
function impulso(ctx: AudioContext, segundos: number): AudioBuffer {
  const largo = Math.floor(ctx.sampleRate * segundos)
  const buffer = ctx.createBuffer(2, largo, ctx.sampleRate)
  for (let canal = 0; canal < 2; canal++) {
    const datos = buffer.getChannelData(canal)
    for (let i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 3
  }
  return buffer
}

const CLAVE_SILENCIO = 'navidad.silencio'

/**
 * Caja de música hecha con Web Audio: no descarga archivos y no tiene derechos de autor.
 * Los navegadores solo dejan sonar audio después de un toque: llama a `iniciar()` dentro de uno.
 */
export class CajaDeMusica {
  private ctx: AudioContext | null = null
  private maestro: GainNode | null = null
  private mezcla: GainNode | null = null
  private pista: GainNode | null = null
  private ruido: AudioBuffer | null = null
  private reloj = 0
  private eventos: Evento[] = []
  private ciclo = 0
  private indice = 0
  private origen = 0
  private segundosPorPulso = 0.5
  private actual: Villancico
  private silencio: boolean
  private tocando = false

  constructor(idCancion: string, private recordarSilencio = true) {
    this.actual = buscarVillancico(idCancion) ?? VILLANCICOS[0]
    let guardado = false
    try {
      guardado = recordarSilencio && localStorage.getItem(CLAVE_SILENCIO) === '1'
    } catch {
      /* sin almacenamiento */
    }
    this.silencio = guardado
  }

  get silenciada(): boolean {
    return this.silencio
  }

  get cancion(): Villancico {
    return this.actual
  }

  get sonando(): boolean {
    return this.tocando && !this.silencio
  }

  /** Empieza el villancico. Debe llamarse dentro del toque del usuario. */
  iniciar(): void {
    const ctx = this.contexto()
    if (!this.silencio) void ctx.resume()
    if (!this.tocando) this.empezarCancion()
  }

  detener(): void {
    if (!this.ctx || !this.tocando) return
    this.tocando = false
    clearInterval(this.reloj)
    this.reloj = 0
    this.soltarPista()
  }

  /** Cambia a la canción indicada o a la siguiente de la lista. */
  cambiar(id?: string): Villancico {
    const siguiente = id
      ? buscarVillancico(id)
      : VILLANCICOS[(VILLANCICOS.indexOf(this.actual) + 1) % VILLANCICOS.length]
    if (siguiente) this.actual = siguiente
    if (this.ctx && this.tocando) {
      this.soltarPista()
      this.empezarCancion()
    }
    return this.actual
  }

  /** Silencia o vuelve a sonar todo. Devuelve si quedó en silencio. */
  alternarSilencio(silenciar = !this.silencio): boolean {
    this.silencio = silenciar
    try {
      if (this.recordarSilencio) localStorage.setItem(CLAVE_SILENCIO, silenciar ? '1' : '0')
    } catch {
      /* sin almacenamiento */
    }
    const ctx = this.ctx
    if (!ctx || !this.maestro) return silenciar
    const ahora = ctx.currentTime
    this.maestro.gain.cancelScheduledValues(ahora)
    this.maestro.gain.setValueAtTime(this.maestro.gain.value, ahora)
    this.maestro.gain.linearRampToValueAtTime(silenciar ? 0 : 0.8, ahora + 0.3)
    if (silenciar) {
      // Con el contexto suspendido el reloj se detiene: al volver, la canción sigue donde iba.
      setTimeout(() => this.silencio && void ctx.suspend(), 350)
    } else {
      void ctx.resume()
      if (!this.tocando) this.empezarCancion()
    }
    return silenciar
  }

  /** Campanita afinada con el villancico que suena (para los adornos del árbol). */
  campanita(paso = Math.floor(Math.random() * 5)): void {
    const ctx = this.listo()
    if (!ctx) return
    const escala = [0, 2, 4, 7, 9, 12, 14, 16]
    this.campana(84 + (this.actual.transponer % 12) - 12 + escala[paso % escala.length], ctx.currentTime, 0.2)
  }

  /** Arpegio alegre para el regalo y la estrella. */
  fanfarria(): void {
    const ctx = this.listo()
    if (!ctx) return
    const tonica = 72 + (this.actual.transponer % 12)
    ;[0, 4, 7, 12, 16, 19].forEach((intervalo, i) => this.campana(tonica + intervalo, ctx.currentTime + i * 0.085, 0.16))
  }

  /** Estallido de fuego artificial: ruido filtrado que se apaga. */
  estallido(fuerza = 1): void {
    const ctx = this.listo()
    if (!ctx || !this.mezcla) return
    if (!this.ruido) {
      this.ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const datos = this.ruido.getChannelData(0)
      for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1
    }
    const t = ctx.currentTime
    const fuente = ctx.createBufferSource()
    fuente.buffer = this.ruido
    const filtro = ctx.createBiquadFilter()
    filtro.type = 'lowpass'
    filtro.frequency.setValueAtTime(2400, t)
    filtro.frequency.exponentialRampToValueAtTime(220, t + 0.8)
    const volumen = ctx.createGain()
    volumen.gain.setValueAtTime(0.0001, t)
    volumen.gain.exponentialRampToValueAtTime(0.32 * fuerza, t + 0.01)
    volumen.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
    fuente.connect(filtro).connect(volumen).connect(this.mezcla)
    fuente.start(t, Math.random() * 0.5)
    fuente.stop(t + 1)
  }

  private listo(): AudioContext | null {
    return this.ctx && this.ctx.state === 'running' && !this.silencio ? this.ctx : null
  }

  private contexto(): AudioContext {
    if (this.ctx) return this.ctx
    // En iPhone, sin esto el audio web obedece al interruptor de silencio del teléfono.
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    try {
      if (nav.audioSession) nav.audioSession.type = 'playback'
    } catch {
      /* no disponible */
    }
    const Contexto = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Contexto()
    const compresor = ctx.createDynamicsCompressor()
    compresor.connect(ctx.destination)
    this.maestro = ctx.createGain()
    this.maestro.gain.value = this.silencio ? 0 : 0.8
    this.maestro.connect(compresor)
    const reverb = ctx.createConvolver()
    reverb.buffer = impulso(ctx, 2.4)
    const humedo = ctx.createGain()
    humedo.gain.value = 0.3
    reverb.connect(humedo).connect(this.maestro)
    this.mezcla = ctx.createGain()
    this.mezcla.connect(this.maestro)
    this.mezcla.connect(reverb)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void ctx.suspend()
      else if (!this.silencio) void ctx.resume()
    })
    this.ctx = ctx
    return ctx
  }

  private empezarCancion(): void {
    const ctx = this.ctx!
    const { eventos, ciclo } = prepararEventos(this.actual)
    this.eventos = eventos
    this.ciclo = ciclo
    this.indice = 0
    this.segundosPorPulso = 60 / this.actual.bpm
    this.pista = ctx.createGain()
    this.pista.connect(this.mezcla!)
    this.origen = ctx.currentTime + 0.2
    this.tocando = true
    clearInterval(this.reloj)
    this.reloj = window.setInterval(() => this.programar(), 40)
    this.programar()
  }

  private soltarPista(): void {
    const pista = this.pista
    const ctx = this.ctx
    if (!pista || !ctx) return
    pista.gain.setValueAtTime(pista.gain.value, ctx.currentTime)
    pista.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35)
    setTimeout(() => pista.disconnect(), 500)
    this.pista = null
  }

  /** Programa las notas de los próximos 0,3 s (el reloj de audio es exacto; los temporizadores no). */
  private programar(): void {
    const ctx = this.ctx
    if (!ctx || ctx.state !== 'running' || !this.pista || !this.eventos.length) return
    const ahora = ctx.currentTime
    for (let guardia = 0; guardia < 400; guardia++) {
      const evento = this.eventos[this.indice]
      let t = this.origen + evento.inicio * this.segundosPorPulso
      if (t > ahora + 0.3) break
      if (t < ahora - 0.05) {
        // Si nos atrasamos (pestaña en segundo plano), seguimos desde aquí sin amontonar notas.
        this.origen += ahora - t + 0.05
        t = this.origen + evento.inicio * this.segundosPorPulso
      }
      if (evento.tipo === 'bajo') this.bajo(evento.midi, t, evento.volumen)
      else this.cajita(evento.midi, t, evento.volumen)
      if (++this.indice >= this.eventos.length) {
        this.indice = 0
        this.origen += this.ciclo * this.segundosPorPulso
      }
    }
  }

  /** Lengüeta de caja de música: fundamental + armónicos que se apagan rápido. */
  private cajita(midi: number, t: number, volumen: number): void {
    const f = frecuencia(midi)
    const decae = Math.min(2.4, Math.max(0.7, 2.6 - (midi - 60) * 0.06))
    const parciales: [number, number, number][] = [
      [1, 1, decae],
      [2, 0.28, decae * 0.45],
      [4.07, 0.07, 0.2],
    ]
    for (const [relacion, amplitud, duracion] of parciales) {
      if (f * relacion > 15000) continue
      this.tono('sine', f * relacion, t, volumen * amplitud, duracion, this.pista!)
    }
  }

  private bajo(midi: number, t: number, volumen: number): void {
    this.tono('triangle', frecuencia(midi), t, volumen, 1.1, this.pista!)
  }

  private campana(midi: number, t: number, volumen: number): void {
    const f = frecuencia(midi)
    const parciales: [number, number, number][] = [
      [1, 1, 2.2],
      [2.76, 0.45, 1.2],
      [5.4, 0.22, 0.6],
      [8.93, 0.1, 0.35],
    ]
    for (const [relacion, amplitud, duracion] of parciales) {
      if (f * relacion > 15000) continue
      this.tono('sine', f * relacion, t, volumen * amplitud, duracion, this.mezcla!)
    }
  }

  private tono(forma: OscillatorType, f: number, t: number, volumen: number, duracion: number, destino: AudioNode): void {
    const ctx = this.ctx!
    const oscilador = ctx.createOscillator()
    oscilador.type = forma
    oscilador.frequency.value = f
    const envolvente = ctx.createGain()
    envolvente.gain.setValueAtTime(0.0001, t)
    envolvente.gain.exponentialRampToValueAtTime(Math.max(0.0002, volumen), t + 0.005)
    envolvente.gain.exponentialRampToValueAtTime(0.0001, t + duracion)
    oscilador.connect(envolvente).connect(destino)
    oscilador.start(t)
    oscilador.stop(t + duracion + 0.05)
  }
}
