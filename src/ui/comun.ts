export function porId<T extends HTMLElement = HTMLElement>(id: string): T {
  const elemento = document.getElementById(id)
  if (!elemento) throw new Error(`Falta el elemento #${id}`)
  return elemento as T
}

let relojAviso = 0

/** Mensajito que aparece abajo unos segundos. */
export function avisar(texto: string): void {
  const aviso = document.getElementById('aviso')
  if (!aviso) return
  aviso.textContent = texto
  aviso.classList.add('visible')
  clearTimeout(relojAviso)
  relojAviso = window.setTimeout(() => aviso.classList.remove('visible'), 2600)
}

/** Estrellas del cielo, en posiciones al azar y titilando a destiempo. */
export function pintarEstrellas(contenedor: HTMLElement, cantidad: number): void {
  const fragmento = document.createDocumentFragment()
  for (let i = 0; i < cantidad; i++) {
    const estrella = document.createElement('span')
    const tam = 1 + Math.random() * 1.8
    estrella.style.cssText = `left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 70).toFixed(2)}%;width:${tam.toFixed(1)}px;height:${tam.toFixed(1)}px;animation-delay:${(Math.random() * 5).toFixed(2)}s;animation-duration:${(2.5 + Math.random() * 3).toFixed(2)}s`
    fragmento.append(estrella)
  }
  contenedor.append(fragmento)
}

/** Colores del confeti según el tema activo. */
export function coloresDelTema(): string[] {
  const estilos = getComputedStyle(document.documentElement)
  return [0, 1, 2, 3, 4].map((i) => estilos.getPropertyValue(`--adorno-${i}`).trim()).filter(Boolean)
}
