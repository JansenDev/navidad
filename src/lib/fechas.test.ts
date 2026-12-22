import { describe, expect, it } from 'vitest'
import { faseDe, mismaFase, restante, saludo } from './fechas'

const fecha = (texto: string) => new Date(texto)

describe('faseDe', () => {
  it('antes del 25: cuenta regresiva a la medianoche de Nochebuena', () => {
    const fase = faseDe(fecha('2026-12-22T10:00:00'))
    expect(fase.tipo).toBe('cuenta-navidad')
    expect(fase.tipo === 'cuenta-navidad' && fase.objetivo).toEqual(fecha('2026-12-25T00:00:00'))
    expect(faseDe(fecha('2026-12-24T23:59:59')).tipo).toBe('cuenta-navidad')
    expect(faseDe(fecha('2026-03-10T12:00:00')).tipo).toBe('cuenta-navidad')
  })

  it('el 25 es Navidad', () => {
    expect(faseDe(fecha('2026-12-25T00:00:00')).tipo).toBe('navidad')
    expect(faseDe(fecha('2026-12-25T23:59:59')).tipo).toBe('navidad')
  })

  it('del 26 al 31: cuenta regresiva al año nuevo', () => {
    const fase = faseDe(fecha('2026-12-31T23:59:50'))
    expect(fase).toEqual({ tipo: 'cuenta-anio', objetivo: fecha('2027-01-01T00:00:00'), anio: 2027 })
  })

  it('del 1 al 6 de enero: año nuevo; desde el 7, otra vez Navidad', () => {
    expect(faseDe(fecha('2027-01-01T00:00:00'))).toEqual({ tipo: 'anio-nuevo', anio: 2027 })
    expect(faseDe(fecha('2027-01-06T23:00:00')).tipo).toBe('anio-nuevo')
    expect(faseDe(fecha('2027-01-07T00:00:00')).tipo).toBe('cuenta-navidad')
  })

  it('mismaFase distingue el tipo', () => {
    expect(mismaFase(faseDe(fecha('2026-12-01')), faseDe(fecha('2026-12-20')))).toBe(true)
    expect(mismaFase(faseDe(fecha('2026-12-24')), faseDe(fecha('2026-12-25T01:00')))).toBe(false)
  })
})

describe('saludo', () => {
  it('cambia con la fecha y lleva el nombre', () => {
    expect(saludo({ tipo: 'navidad' }, 'Mamá')).toBe('¡Feliz Navidad, Mamá!')
    expect(saludo({ tipo: 'cuenta-anio', objetivo: new Date(), anio: 2027 }, '')).toBe('¡Feliz Año Nuevo!')
    expect(saludo({ tipo: 'anio-nuevo', anio: 2027 }, 'Papá')).toBe('¡Feliz 2027, Papá!')
  })
})

describe('restante', () => {
  it('separa días, horas, minutos y segundos', () => {
    expect(restante(fecha('2026-12-22T10:00:00'), fecha('2026-12-25T00:00:00'))).toMatchObject({ dias: 2, horas: 14, minutos: 0, segundos: 0 })
    expect(restante(fecha('2026-12-31T23:59:50.400'), fecha('2027-01-01T00:00:00'))).toMatchObject({ dias: 0, segundos: 10 })
  })

  it('nunca es negativo', () => {
    expect(restante(fecha('2027-01-02'), fecha('2027-01-01'))).toMatchObject({ total: 0, segundos: 0 })
  })
})
