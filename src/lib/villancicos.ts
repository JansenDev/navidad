/**
 * Villancicos de dominio público escritos nota por nota; los toca el navegador como una caja de música.
 * Notación: «E5:1» = nota Mi de la 5.ª octava durante 1 pulso; «R:2» = silencio de 2 pulsos; «|» separa compases.
 * Acordes: «C:4», «Am:3», «G7:2» (raíz, tipo y pulsos).
 */
export interface Villancico {
  id: string
  titulo: string
  bpm: number
  /** Pulsos por compás. */
  compas: number
  /** Pulsos de la nota de entrada antes del primer compás completo (0 si no hay). */
  anacrusa: number
  /** Semitonos para subir o bajar todo el villancico. */
  transponer: number
  melodia: string
  acordes: string
}

export const VILLANCICOS: Villancico[] = [
  {
    id: 'jingle',
    titulo: 'Navidad, Navidad (Jingle Bells)',
    bpm: 152,
    compas: 4,
    anacrusa: 0,
    transponer: 5,
    melodia: `
      G4:1 E5:1 D5:1 C5:1 | G4:3 G4:0.5 G4:0.5 | G4:1 E5:1 D5:1 C5:1 | A4:4 |
      A4:1 F5:1 E5:1 D5:1 | B4:4 | G5:1 G5:1 F5:1 D5:1 | E5:4 |
      G4:1 E5:1 D5:1 C5:1 | G4:4 | G4:1 E5:1 D5:1 C5:1 | A4:4 |
      A4:1 F5:1 E5:1 D5:1 | G5:1 G5:1 G5:1 G5:1 | A5:1 G5:1 F5:1 D5:1 | C5:2 R:2 |
      E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:0.5 | E5:4 |
      F5:1 F5:1 F5:1.5 F5:0.5 | F5:1 E5:1 E5:1 E5:0.5 E5:0.5 | E5:1 D5:1 D5:1 E5:1 | D5:2 G5:2 |
      E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:0.5 | E5:4 |
      F5:1 F5:1 F5:1.5 F5:0.5 | F5:1 E5:1 E5:1 E5:0.5 E5:0.5 | G5:1 G5:1 F5:1 D5:1 | C5:4`,
    acordes: `
      C:4 | C:4 | C:4 | F:4 | F:4 | G:4 | G7:4 | C:4 |
      C:4 | C:4 | C:4 | F:4 | F:4 | G:4 | G7:4 | C:4 |
      C:4 | C:4 | C:4 | C:4 | F:4 | C:4 | D7:4 | G:4 |
      C:4 | C:4 | C:4 | C:4 | F:4 | C:4 | G7:4 | C:4`,
  },
  {
    id: 'paz',
    titulo: 'Noche de paz',
    bpm: 92,
    compas: 3,
    anacrusa: 0,
    transponer: 7,
    melodia: `
      G4:1.5 A4:0.5 G4:1 | E4:3 | G4:1.5 A4:0.5 G4:1 | E4:3 |
      D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3 |
      A4:2 A4:1 | C5:1.5 B4:0.5 A4:1 | G4:1.5 A4:0.5 G4:1 | E4:3 |
      A4:2 A4:1 | C5:1.5 B4:0.5 A4:1 | G4:1.5 A4:0.5 G4:1 | E4:3 |
      D5:2 D5:1 | F5:1.5 D5:0.5 B4:1 | C5:3 | E5:3 |
      C5:1.5 G4:0.5 E4:1 | G4:1.5 F4:0.5 D4:1 | C4:3 | R:3`,
    acordes: `
      C:3 | C:3 | C:3 | C:3 | G:3 | G:3 | C:3 | C:3 |
      F:3 | F:3 | C:3 | C:3 | F:3 | F:3 | C:3 | C:3 |
      G:3 | G7:3 | C:3 | C:3 | C:3 | G7:3 | C:3 | C:3`,
  },
  {
    id: 'deseamos',
    titulo: 'Les deseamos feliz Navidad',
    bpm: 138,
    compas: 3,
    anacrusa: 1,
    transponer: 5,
    melodia: `
      G4:1 |
      C5:1 C5:0.5 D5:0.5 C5:0.5 B4:0.5 | A4:1 A4:1 A4:1 | D5:1 D5:0.5 E5:0.5 D5:0.5 C5:0.5 | B4:1 G4:1 G4:1 |
      E5:1 E5:0.5 F5:0.5 E5:0.5 D5:0.5 | C5:1 A4:1 G4:0.5 G4:0.5 | A4:1 D5:1 B4:1 | C5:2`,
    acordes: `
      C:1 |
      C:3 | F:3 | D7:3 | G:3 |
      E7:3 | Am:3 | F:1 G7:2 | C:2`,
  },
  {
    id: 'falala',
    titulo: 'Fa la la (Deck the Halls)',
    bpm: 138,
    compas: 4,
    anacrusa: 0,
    transponer: 0,
    melodia: `
      G5:1.5 F5:0.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5 | C5:1 B4:1 C5:2 |
      G5:1.5 F5:0.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5:0.5 E5:0.5 F5:0.5 D5:0.5 E5:1.5 D5:0.5 | C5:1 B4:1 C5:2 |
      D5:1.5 E5:0.5 F5:1 D5:1 | E5:1.5 F5:0.5 G5:1 D5:1 | E5:0.5 F#5:0.5 G5:1 A5:0.5 B5:0.5 C6:1 | B5:1 A5:1 G5:2 |
      G5:1.5 F5:0.5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | A5:0.5 A5:0.5 A5:0.5 A5:0.5 G5:1.5 F5:0.5 | E5:1 D5:1 C5:2`,
    acordes: `
      C:4 | C:4 | G7:2 C:2 | G7:2 C:2 |
      C:4 | C:4 | G7:2 C:2 | G7:2 C:2 |
      G7:4 | C:2 G:2 | D7:2 G:2 | D7:2 G:2 |
      C:4 | C:4 | F:2 G7:2 | C:1 G7:1 C:2`,
  },
]

export const CANCION_INICIAL = 'jingle'

export function buscarVillancico(id: string | null | undefined): Villancico | undefined {
  return VILLANCICOS.find((v) => v.id === id)
}

export interface Nota {
  /** En pulsos desde el inicio. */
  inicio: number
  duracion: number
  /** Número MIDI (Do central = 60) o null si es silencio. */
  midi: number | null
}

export interface Acorde {
  inicio: number
  duracion: number
  /** 0 = Do … 11 = Si. */
  raiz: number
  /** Semitonos sobre la raíz. */
  intervalos: number[]
}

const LETRAS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const ALTERACION: Record<string, number> = { '': 0, '#': 1, b: -1 }
const TIPOS: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10] }

export function midiDe(nombre: string): number {
  const partes = /^([A-G])([#b]?)(\d)$/.exec(nombre)
  if (!partes) throw new Error(`Nota inválida: ${nombre}`)
  return 12 * (Number(partes[3]) + 1) + LETRAS[partes[1]] + ALTERACION[partes[2]]
}

function fichas(texto: string): string[] {
  return texto.split(/\s+/).filter((ficha) => ficha && ficha !== '|')
}

function duracionDe(ficha: string): number {
  const duracion = Number(ficha.split(':')[1])
  if (!(duracion > 0)) throw new Error(`Duración inválida: ${ficha}`)
  return duracion
}

export function leerMelodia(texto: string): Nota[] {
  let inicio = 0
  return fichas(texto).map((ficha) => {
    const nombre = ficha.split(':')[0]
    const nota = { inicio, duracion: duracionDe(ficha), midi: nombre === 'R' ? null : midiDe(nombre) }
    inicio += nota.duracion
    return nota
  })
}

export function leerAcordes(texto: string): Acorde[] {
  let inicio = 0
  return fichas(texto).map((ficha) => {
    const partes = /^([A-G])([#b]?)(m7|m|7)?$/.exec(ficha.split(':')[0])
    if (!partes) throw new Error(`Acorde inválido: ${ficha}`)
    const acorde = {
      inicio,
      duracion: duracionDe(ficha),
      raiz: (LETRAS[partes[1]] + ALTERACION[partes[2]] + 12) % 12,
      intervalos: TIPOS[partes[3] ?? ''],
    }
    inicio += acorde.duracion
    return acorde
  })
}

/** Pulsos de cada compás, para comprobar que el villancico está bien escrito. */
export function pulsosPorCompas(texto: string): number[] {
  return texto
    .split('|')
    .map((compas) => fichas(compas).reduce((suma, ficha) => suma + duracionDe(ficha), 0))
    .filter((pulsos) => pulsos > 0)
}

export function duracionTotal(texto: string): number {
  return pulsosPorCompas(texto).reduce((a, b) => a + b, 0)
}
