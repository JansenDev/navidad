import { describe, expect, it } from 'vitest'
import { bandera, buscarPais, filtrarPaises, PAIS_INICIAL, PAISES, unirTelefono } from './paises'

describe('países', () => {
  it('cada país tiene ISO único y código de solo dígitos', () => {
    expect(new Set(PAISES.map((p) => p.iso)).size).toBe(PAISES.length)
    for (const p of PAISES) {
      expect(p.iso).toMatch(/^[A-Z]{2}$/)
      expect(p.codigo).toMatch(/^\d{1,3}$/)
      expect(p.nombre.length).toBeGreaterThan(2)
    }
    expect(PAISES.length).toBeGreaterThan(190)
  })

  it('Perú es el inicial y tiene +51', () => {
    expect(buscarPais(PAIS_INICIAL)).toEqual({ iso: 'PE', nombre: 'Perú', codigo: '51' })
    expect(bandera('PE')).toBe('🇵🇪')
  })

  it('está en orden alfabético en español', () => {
    const nombres = PAISES.map((p) => p.nombre)
    expect(nombres.indexOf('Perú')).toBeLessThan(nombres.indexOf('Polonia'))
    expect(nombres[0]).toBe('Afganistán')
  })

  it('busca por nombre sin tildes, por ISO y por código', () => {
    expect(filtrarPaises('peru')[0].iso).toBe('PE')
    expect(filtrarPaises('mex')[0].iso).toBe('MX')
    expect(filtrarPaises('+51')[0].iso).toBe('PE')
    expect(filtrarPaises('57')[0].iso).toBe('CO')
    expect(filtrarPaises('es').some((p) => p.iso === 'ES')).toBe(true)
    expect(filtrarPaises('unidos').map((p) => p.iso)).toEqual(expect.arrayContaining(['US', 'AE']))
    expect(filtrarPaises('')).toHaveLength(PAISES.length)
    expect(filtrarPaises('zzzz')).toEqual([])
  })
})

describe('unirTelefono', () => {
  it('pone el código de país delante y deja solo dígitos', () => {
    expect(unirTelefono('51', '987 654 321')).toBe('51987654321')
    expect(unirTelefono('34', '612-34-56-78')).toBe('34612345678')
  })

  it('quita el 0 inicial de los números locales', () => {
    expect(unirTelefono('44', '07911 123456')).toBe('447911123456')
  })

  it('respeta un número que ya trae su código con +', () => {
    expect(unirTelefono('51', '+1 809 555 1234')).toBe('18095551234')
  })

  it('sin número no hay teléfono', () => {
    expect(unirTelefono('51', '  ')).toBe('')
  })
})
