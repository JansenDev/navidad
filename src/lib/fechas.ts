/**
 * La tarjeta cambia según la fecha:
 * - hasta el 24 de diciembre: cuenta regresiva a Navidad (medianoche del 24 al 25);
 * - 25 de diciembre: «¡Hoy es Navidad!»;
 * - del 26 al 31: «¡Feliz Año Nuevo!» y cuenta regresiva al 1 de enero;
 * - del 1 al 6 de enero: «¡Feliz 2027!» con fuegos artificiales.
 */
export type Fase =
  | { tipo: 'cuenta-navidad'; objetivo: Date }
  | { tipo: 'navidad' }
  | { tipo: 'cuenta-anio'; objetivo: Date; anio: number }
  | { tipo: 'anio-nuevo'; anio: number }

export function faseDe(ahora: Date): Fase {
  const anio = ahora.getFullYear()
  const mes = ahora.getMonth()
  const dia = ahora.getDate()
  if (mes === 0 && dia <= 6) return { tipo: 'anio-nuevo', anio }
  if (mes === 11 && dia === 25) return { tipo: 'navidad' }
  if (mes === 11 && dia >= 26) return { tipo: 'cuenta-anio', objetivo: new Date(anio + 1, 0, 1), anio: anio + 1 }
  return { tipo: 'cuenta-navidad', objetivo: new Date(anio, 11, 25) }
}

export function mismaFase(a: Fase, b: Fase): boolean {
  return a.tipo === b.tipo && ('anio' in a ? a.anio : 0) === ('anio' in b ? b.anio : 0)
}

/** «¡Feliz Navidad, Mamá!» según la fase y el nombre. */
export function saludo(fase: Fase, nombre: string): string {
  const base = fase.tipo === 'cuenta-anio' ? 'Feliz Año Nuevo' : fase.tipo === 'anio-nuevo' ? `Feliz ${fase.anio}` : 'Feliz Navidad'
  return `¡${base}${nombre ? `, ${nombre}` : ''}!`
}

export interface Restante {
  dias: number
  horas: number
  minutos: number
  segundos: number
  /** Milisegundos que faltan (0 si ya pasó). */
  total: number
}

export function restante(desde: Date, hasta: Date): Restante {
  const total = Math.max(0, hasta.getTime() - desde.getTime())
  // Redondeo hacia arriba: con 0,4 s restantes todavía se muestra «1 s», y el 0 coincide con la medianoche.
  const segundos = Math.ceil(total / 1000)
  return {
    dias: Math.floor(segundos / 86400),
    horas: Math.floor(segundos / 3600) % 24,
    minutos: Math.floor(segundos / 60) % 60,
    segundos: segundos % 60,
    total,
  }
}
