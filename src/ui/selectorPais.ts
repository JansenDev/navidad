import { bandera, buscarPais, filtrarPaises, PAIS_INICIAL, PAISES, type Pais } from '../lib/paises'

/**
 * Selector de país con bandera y buscador: un botón que abre una lista filtrable.
 * Se maneja con mouse, toque o teclado (flechas, Enter y Escape).
 */
export class SelectorPais {
  private actual: Pais
  private resultados: Pais[] = PAISES
  private activo = 0
  private readonly boton = document.createElement('button')
  private readonly banderaBoton = document.createElement('span')
  private readonly codigoBoton = document.createElement('span')
  private readonly panel = document.createElement('div')
  private readonly buscador = document.createElement('input')
  private readonly lista = document.createElement('ul')

  constructor(
    raiz: HTMLElement,
    iso: string | null | undefined,
    private readonly alCambiar: (pais: Pais) => void,
  ) {
    this.actual = buscarPais(iso) ?? buscarPais(PAIS_INICIAL)!
    const id = raiz.id || 'pais'

    this.boton.type = 'button'
    this.boton.className = 'pais-boton'
    this.boton.setAttribute('aria-haspopup', 'listbox')
    this.boton.setAttribute('aria-expanded', 'false')
    this.boton.setAttribute('aria-controls', `${id}-panel`)
    this.banderaBoton.className = 'bandera'
    this.banderaBoton.setAttribute('aria-hidden', 'true')
    this.codigoBoton.className = 'pais-codigo'
    const flecha = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    flecha.setAttribute('viewBox', '0 0 24 24')
    flecha.setAttribute('aria-hidden', 'true')
    flecha.innerHTML = '<path d="M6 9l6 6 6-6"/>'
    this.boton.append(this.banderaBoton, this.codigoBoton, flecha)

    this.panel.className = 'pais-panel'
    this.panel.id = `${id}-panel`
    this.panel.hidden = true
    this.buscador.type = 'text'
    this.buscador.className = 'pais-buscar'
    this.buscador.placeholder = 'Buscar país o código'
    this.buscador.autocomplete = 'off'
    this.buscador.spellcheck = false
    this.buscador.setAttribute('role', 'combobox')
    this.buscador.setAttribute('aria-expanded', 'true')
    this.buscador.setAttribute('aria-autocomplete', 'list')
    this.buscador.setAttribute('aria-controls', `${id}-lista`)
    this.buscador.setAttribute('aria-label', 'Buscar país')
    this.lista.className = 'pais-lista'
    this.lista.id = `${id}-lista`
    this.lista.setAttribute('role', 'listbox')
    this.lista.setAttribute('aria-label', 'Países')
    this.panel.append(this.buscador, this.lista)
    raiz.append(this.boton, this.panel)

    this.boton.addEventListener('click', () => (this.panel.hidden ? this.abrir() : this.cerrar()))
    this.buscador.addEventListener('input', (evento) => {
      // Buscar un país no cambia la tarjeta: que no llegue al formulario.
      evento.stopPropagation()
      this.resultados = filtrarPaises(this.buscador.value)
      this.activo = 0
      this.pintarLista()
    })
    this.buscador.addEventListener('keydown', (evento) => this.teclado(evento))
    this.lista.addEventListener('click', (evento) => {
      const opcion = (evento.target as HTMLElement).closest<HTMLElement>('[data-iso]')
      const pais = opcion && buscarPais(opcion.dataset.iso)
      if (pais) this.elegir(pais)
    })
    document.addEventListener('pointerdown', (evento) => {
      if (!this.panel.hidden && !raiz.contains(evento.target as Node)) this.cerrar(false)
    })
    this.pintarBoton()
  }

  get pais(): Pais {
    return this.actual
  }

  private abrir(): void {
    this.panel.hidden = false
    this.boton.setAttribute('aria-expanded', 'true')
    this.buscador.value = ''
    this.resultados = PAISES
    this.activo = Math.max(0, PAISES.indexOf(this.actual))
    this.pintarLista()
    // El país elegido queda al centro de la lista.
    const elegido = this.lista.querySelector<HTMLElement>('.activo')
    if (elegido) this.lista.scrollTop = elegido.offsetTop - this.lista.offsetTop - (this.lista.clientHeight - elegido.offsetHeight) / 2
    this.buscador.focus({ preventScroll: true })
    // Si la lista queda bajo el borde de la pantalla (típico en el celular), la página baja hasta mostrarla.
    requestAnimationFrame(() => {
      if (this.panel.getBoundingClientRect().bottom > window.innerHeight - 8) this.panel.scrollIntoView({ block: 'end', behavior: 'smooth' })
    })
  }

  private cerrar(devolverFoco = true): void {
    this.panel.hidden = true
    this.boton.setAttribute('aria-expanded', 'false')
    if (devolverFoco) this.boton.focus()
  }

  private elegir(pais: Pais): void {
    const cambio = pais !== this.actual
    this.actual = pais
    this.pintarBoton()
    this.cerrar()
    if (cambio) this.alCambiar(pais)
  }

  private teclado(evento: KeyboardEvent): void {
    const mover = (paso: number) => {
      if (!this.resultados.length) return
      this.activo = (this.activo + paso + this.resultados.length) % this.resultados.length
      this.marcarActivo()
    }
    if (evento.key === 'ArrowDown') mover(1)
    else if (evento.key === 'ArrowUp') mover(-1)
    else if (evento.key === 'Enter') {
      const pais = this.resultados[this.activo]
      if (pais) this.elegir(pais)
    } else if (evento.key === 'Escape') this.cerrar()
    else if (evento.key === 'Tab') this.cerrar(false)
    else return
    evento.preventDefault()
  }

  private pintarBoton(): void {
    this.banderaBoton.textContent = bandera(this.actual.iso)
    this.codigoBoton.textContent = `+${this.actual.codigo}`
    this.boton.setAttribute('aria-label', `País: ${this.actual.nombre} (+${this.actual.codigo}). Cambiar país`)
    this.boton.title = `${this.actual.nombre} (+${this.actual.codigo})`
  }

  private pintarLista(): void {
    const fragmento = document.createDocumentFragment()
    if (!this.resultados.length) {
      const vacio = document.createElement('li')
      vacio.className = 'pais-vacio'
      vacio.textContent = 'No encontré ese país'
      fragmento.append(vacio)
    }
    this.resultados.forEach((pais, i) => {
      const opcion = document.createElement('li')
      opcion.id = `${this.lista.id}-${pais.iso}`
      opcion.dataset.iso = pais.iso
      opcion.setAttribute('role', 'option')
      opcion.setAttribute('aria-selected', String(pais === this.actual))
      if (i === this.activo) opcion.classList.add('activo')
      const banderaOpcion = document.createElement('span')
      banderaOpcion.className = 'bandera'
      banderaOpcion.setAttribute('aria-hidden', 'true')
      banderaOpcion.textContent = bandera(pais.iso)
      const nombre = document.createElement('span')
      nombre.className = 'pais-nombre'
      nombre.textContent = pais.nombre
      const codigo = document.createElement('span')
      codigo.className = 'pais-codigo'
      codigo.textContent = `+${pais.codigo}`
      opcion.append(banderaOpcion, nombre, codigo)
      fragmento.append(opcion)
    })
    this.lista.replaceChildren(fragmento)
    this.marcarActivo()
  }

  private marcarActivo(): void {
    this.lista.querySelector('.activo')?.classList.remove('activo')
    const pais = this.resultados[this.activo]
    const opcion = pais ? document.getElementById(`${this.lista.id}-${pais.iso}`) : null
    if (!opcion) {
      this.buscador.removeAttribute('aria-activedescendant')
      return
    }
    opcion.classList.add('activo')
    this.buscador.setAttribute('aria-activedescendant', opcion.id)
    // Se desplaza solo la lista (scrollIntoView movería también la página).
    const arriba = opcion.offsetTop - this.lista.offsetTop
    if (arriba < this.lista.scrollTop) this.lista.scrollTop = arriba
    else if (arriba + opcion.offsetHeight > this.lista.scrollTop + this.lista.clientHeight) {
      this.lista.scrollTop = arriba + opcion.offsetHeight - this.lista.clientHeight
    }
  }
}
