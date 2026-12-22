import { describe, expect, it } from 'vitest'
import { duracionTotal, leerAcordes, leerMelodia, midiDe, pulsosPorCompas, VILLANCICOS } from './villancicos'

describe('villancicos', () => {
  it('Do central es 60 y La 440 es 69', () => {
    expect(midiDe('C4')).toBe(60)
    expect(midiDe('A4')).toBe(69)
    expect(midiDe('F#5')).toBe(78)
    expect(midiDe('Bb3')).toBe(58)
  })

  for (const v of VILLANCICOS) {
    describe(v.titulo, () => {
      it('cada compás de la melodía y de los acordes tiene los pulsos justos', () => {
        for (const [nombre, texto] of [['melodía', v.melodia], ['acordes', v.acordes]] as const) {
          const compases = pulsosPorCompas(texto)
          const esperado = compases.map((_, i) => {
            if (v.anacrusa && i === 0) return v.anacrusa
            if (v.anacrusa && i === compases.length - 1) return v.compas - v.anacrusa
            return v.compas
          })
          expect(compases, nombre).toEqual(esperado)
        }
      })

      it('melodía y acordes duran lo mismo', () => {
        expect(duracionTotal(v.acordes)).toBe(duracionTotal(v.melodia))
      })

      it('se puede leer nota por nota', () => {
        const notas = leerMelodia(v.melodia)
        expect(notas.length).toBeGreaterThan(20)
        const sonando = notas.flatMap((n) => (n.midi === null ? [] : [n.midi + v.transponer]))
        // Registro de caja de música: ni muy grave ni chillón.
        expect(Math.min(...sonando)).toBeGreaterThanOrEqual(64)
        expect(Math.max(...sonando)).toBeLessThanOrEqual(88)
        expect(leerAcordes(v.acordes).every((a) => Number.isInteger(a.duracion))).toBe(true)
      })
    })
  }
})
