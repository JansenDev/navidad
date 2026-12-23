import { describe, expect, it } from 'vitest'
import { codificar, decodificar } from './codificar'
import { buscarDestinatario, DESTINATARIOS, MENSAJE_GENERAL } from './destinatarios'
import { construirLink, leerTarjeta, linkRespuesta, resolverDestinatario } from './tarjeta'
import { normalizar } from './texto'

const BASE = 'https://jansendev.github.io/navidad/'

describe('destinatarios', () => {
  it('ningún alias se repite entre dos personas', () => {
    const vistos = new Map<string, string>()
    for (const d of DESTINATARIOS) {
      for (const alias of d.alias) {
        const clave = normalizar(alias)
        expect(vistos.get(clave), `«${alias}» repetido`).toBeUndefined()
        vistos.set(clave, d.nombre)
      }
    }
  })

  it('encuentra el mensaje sin importar mayúsculas ni tildes', () => {
    for (const forma of ['Mama', 'mamá', 'MAMA', ' Mamá ', 'mami']) expect(buscarDestinatario(forma)?.nombre).toBe('Mamá')
    expect(buscarDestinatario('tia')?.nombre).toBe('Tía')
    expect(buscarDestinatario('Ñaño')?.nombre).toBe('Hermano')
  })
})

describe('resolverDestinatario', () => {
  it('pone la tilde al nombre conocido y respeta cómo lo escribieron si es otra forma', () => {
    expect(resolverDestinatario('Mama').nombre).toBe('Mamá')
    expect(resolverDestinatario('mami').nombre).toBe('Mami')
    expect(resolverDestinatario('abuelita').nombre).toBe('Abuelita')
  })

  it('para la pareja siempre dice «mi amor»', () => {
    expect(resolverDestinatario('novia').nombre).toBe('mi amor')
    expect(resolverDestinatario('Mi Amor').nombre).toBe('mi amor')
  })

  it('«tia rosa» usa el mensaje de tía con su nombre', () => {
    const r = resolverDestinatario('tia rosa')
    expect(r.nombre).toBe('Tía Rosa')
    expect(r.destinatario?.nombre).toBe('Tía')
  })

  it('un nombre desconocido se muestra con mayúscula y sin mensaje propio', () => {
    expect(resolverDestinatario('maría josé')).toEqual({ nombre: 'María José' })
    expect(resolverDestinatario('')).toEqual({ nombre: '' })
  })
})

describe('leerTarjeta', () => {
  it('?para=Mama trae el mensaje de mamá', () => {
    const t = leerTarjeta('?para=Mama&de=jhonatan')
    expect(t.para).toBe('Mamá')
    expect(t.de).toBe('Jhonatan')
    expect(t.mensaje).toBe(buscarDestinatario('mama')!.mensaje)
    expect(t.sorpresa).toBe('')
    expect(t.tema).toBe('clasico')
    expect(t.cancion).toBe('jingle')
  })

  it('sin parámetros usa el mensaje general y el regalo no trae sorpresa', () => {
    const t = leerTarjeta('')
    expect(t.para).toBe('')
    expect(t.mensaje).toBe(MENSAJE_GENERAL)
    expect(t.sorpresa).toBe('')
  })

  it('si en el creador la sorpresa queda vacía, la tarjeta no inventa una', () => {
    const link = construirLink(BASE, { para: 'Mamá', de: 'Jhonatan', mensaje: 'Te quiero', sorpresa: '  ', tema: 'clasico', cancion: 'jingle', telefono: '' })
    expect(leerTarjeta(new URL(link).search).sorpresa).toBe('')
  })

  it('ignora temas y canciones que no existen', () => {
    const t = leerTarjeta('?tema=rosado&cancion=despacito')
    expect(t.tema).toBe('clasico')
    expect(t.cancion).toBe('jingle')
  })

  it('el HTML del link llega como texto y con largo máximo', () => {
    const t = leerTarjeta(`?para=${encodeURIComponent('<img src=x onerror=alert(1)>')}${'a'.repeat(80)}`)
    expect(t.para.startsWith('<img')).toBe(true)
    expect(Array.from(t.para).length).toBeLessThanOrEqual(40)
  })

  it('un código roto no rompe la tarjeta', () => {
    expect(leerTarjeta('?para=Papa&c=%%%nope').mensaje).toBe(buscarDestinatario('papa')!.mensaje)
  })
})

describe('construirLink', () => {
  it('ida y vuelta: lo que se escribe en el creador es lo que se ve en la tarjeta', () => {
    const link = construirLink(BASE, {
      para: 'Abuela Carmen',
      de: 'Jhonatan',
      mensaje: '¡Te quiero mucho! 🎄\n\nNos vemos en Nochebuena, ñañita.',
      sorpresa: 'Vale por un paseo',
      tema: 'dorado',
      cancion: 'paz',
      telefono: '+51 987 654 321',
    })
    expect(link.startsWith(`${BASE}?para=Abuela+Carmen&de=Jhonatan&tema=dorado&cancion=paz&c=`)).toBe(true)
    expect(link).not.toContain('quiero')
    const t = leerTarjeta(new URL(link).search)
    expect(t).toMatchObject({
      para: 'Abuela Carmen',
      de: 'Jhonatan',
      mensaje: '¡Te quiero mucho! 🎄\n\nNos vemos en Nochebuena, ñañita.',
      sorpresa: 'Vale por un paseo',
      tema: 'dorado',
      cancion: 'paz',
      telefono: '51987654321',
    })
  })

  it('sin nada escrito, el link es la página sola', () => {
    expect(construirLink(BASE, { para: '', de: '', mensaje: ' ', sorpresa: '', tema: 'clasico', cancion: 'jingle', telefono: '' })).toBe(BASE)
  })
})

describe('codificar', () => {
  it('soporta tildes, eñes y emojis', () => {
    const secreto = { mensaje: 'Año nuevo, vida nueva ✨🎆', sorpresa: 'Ñam', telefono: '51999' }
    expect(decodificar(codificar(secreto))).toEqual(secreto)
  })

  it('rechaza lo que no es una tarjeta', () => {
    expect(decodificar('hola')).toBeNull()
    expect(decodificar(btoa('[1,2]'))).toBeNull()
  })
})

describe('linkRespuesta', () => {
  it('va al número de quien envía si lo dejó', () => {
    expect(linkRespuesta({ de: 'Ana', telefono: '519' }, '¡Feliz Navidad!')).toBe(
      `https://api.whatsapp.com/send?phone=519&text=${encodeURIComponent('¡Gracias por la tarjeta, Ana! 🎄 ¡Feliz Navidad!')}`,
    )
    expect(linkRespuesta({ de: '', telefono: '' }, 'X')).toBe(
      `https://api.whatsapp.com/send?text=${encodeURIComponent('¡Gracias por la tarjeta! 🎄 X')}`,
    )
  })

  it('no usa wa.me, que rompe los emojis al redirigir', () => {
    const link = linkRespuesta({ de: 'Ana', telefono: '519' }, '🎄')
    expect(link).not.toContain('wa.me')
    expect(decodeURIComponent(new URL(link).searchParams.get('text')!)).toContain('🎄')
  })
})
