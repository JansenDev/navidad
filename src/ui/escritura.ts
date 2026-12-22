export interface Escritura {
  saltar(): void
}

/**
 * Escribe el texto letra por letra, con pausas en las comas y los puntos.
 * El espacio final se reserva desde el inicio (copia invisible) para que la tarjeta no salte al crecer.
 */
export function escribir(elemento: HTMLElement, texto: string, opciones: { instantaneo: boolean; alTerminar?: () => void }): Escritura {
  const letras = Array.from(texto)
  elemento.replaceChildren()
  const lector = document.createElement('span')
  lector.className = 'solo-lector'
  lector.textContent = texto
  const fantasma = document.createElement('span')
  fantasma.className = 'escritura-fantasma'
  fantasma.setAttribute('aria-hidden', 'true')
  fantasma.textContent = texto
  const visible = document.createElement('span')
  visible.className = 'escritura-visible'
  visible.setAttribute('aria-hidden', 'true')
  const escrito = document.createTextNode('')
  const cursor = document.createElement('span')
  cursor.className = 'escritura-cursor'
  visible.append(escrito, cursor)
  elemento.append(lector, fantasma, visible)

  let indice = 0
  let reloj = 0
  let terminado = false
  const terminar = () => {
    if (terminado) return
    terminado = true
    clearTimeout(reloj)
    escrito.data = texto
    cursor.remove()
    opciones.alTerminar?.()
  }
  const paso = () => {
    indice++
    escrito.data = letras.slice(0, indice).join('')
    if (indice >= letras.length) return terminar()
    const letra = letras[indice - 1]
    const pausa = letra === '\n' ? 380 : '.!?'.includes(letra) ? 320 : ',;:'.includes(letra) ? 150 : 26 + Math.random() * 22
    reloj = window.setTimeout(paso, pausa)
  }
  if (opciones.instantaneo || !letras.length) terminar()
  else reloj = window.setTimeout(paso, 250)
  return { saltar: terminar }
}
