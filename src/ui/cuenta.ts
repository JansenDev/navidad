import { restante, type Fase } from '../lib/fechas'

const dos = (n: number) => String(n).padStart(2, '0')

/** Cuenta regresiva (o mensaje de fiesta) con cajitas que se actualizan cada segundo. */
export class Cuenta {
  private readonly titulo = document.createElement('p')
  private readonly cajas = document.createElement('div')
  private readonly fiesta = document.createElement('p')
  private readonly numeros: HTMLElement[] = []
  private readonly grande: HTMLElement
  private ultimoGrande = -1

  constructor(private readonly contenedor: HTMLElement, grande: HTMLElement) {
    this.grande = grande
    this.titulo.className = 'cuenta-titulo'
    this.cajas.className = 'cuenta-cajas'
    this.fiesta.className = 'cuenta-fiesta'
    for (const unidad of ['días', 'horas', 'min', 'seg']) {
      const caja = document.createElement('span')
      const numero = document.createElement('b')
      const nombre = document.createElement('small')
      nombre.textContent = unidad
      caja.append(numero, nombre)
      this.cajas.append(caja)
      this.numeros.push(numero)
    }
    contenedor.append(this.titulo, this.cajas, this.fiesta)
  }

  actualizar(fase: Fase, ahora: Date): void {
    if (fase.tipo === 'navidad' || fase.tipo === 'anio-nuevo') {
      this.contenedor.dataset.modo = 'fiesta'
      this.fiesta.textContent = fase.tipo === 'navidad' ? '🎄 ¡Hoy es Navidad! 🎄' : `🎆 ¡Bienvenido ${fase.anio}! 🎆`
      this.mostrarGrande(-1)
      return
    }
    this.contenedor.dataset.modo = 'cuenta'
    const falta = restante(ahora, fase.objetivo)
    this.titulo.textContent = fase.tipo === 'cuenta-navidad' ? 'Faltan para Navidad' : `Faltan para el ${fase.anio}`
    const valores = [falta.dias, falta.horas, falta.minutos, falta.segundos]
    valores.forEach((valor, i) => (this.numeros[i].textContent = i === 0 ? String(valor) : dos(valor)))
    this.cajas.setAttribute('aria-label', `${falta.dias} días, ${falta.horas} horas, ${falta.minutos} minutos y ${falta.segundos} segundos`)
    // Los últimos 10 segundos, número gigante en pantalla.
    this.mostrarGrande(falta.total > 0 && falta.total <= 10_000 ? Math.ceil(falta.total / 1000) : -1)
  }

  private mostrarGrande(numero: number): void {
    if (numero === this.ultimoGrande) return
    this.ultimoGrande = numero
    if (numero < 0) {
      this.grande.hidden = true
      return
    }
    this.grande.hidden = false
    this.grande.textContent = String(numero)
    this.grande.classList.remove('late')
    void this.grande.offsetWidth
    this.grande.classList.add('late')
  }
}
