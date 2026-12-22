type ConPermiso = { requestPermission?: () => Promise<'granted' | 'denied'> }

let escuchando = false

/**
 * En iPhone hay que pedir permiso para leer el giroscopio, y solo dentro de un toque.
 * En Android y en computadores no hace falta.
 */
export function pedirPermisoMovimiento(): Promise<boolean> {
  const orientacion = window.DeviceOrientationEvent as unknown as ConPermiso | undefined
  const movimiento = window.DeviceMotionEvent as unknown as ConPermiso | undefined
  if (!orientacion?.requestPermission && !movimiento?.requestPermission) return Promise.resolve(true)
  // Las dos llamadas salen ya, en el mismo toque; esperar a una antes de la otra haría fallar la segunda.
  const pedidos = [orientacion?.requestPermission?.(), movimiento?.requestPermission?.()]
  return Promise.all(pedidos.map((p) => p?.catch(() => 'denied' as const)))
    .then((respuestas) => respuestas.some((r) => r === 'granted'))
    .catch(() => false)
}

export function necesitaPermiso(): boolean {
  return typeof (window.DeviceOrientationEvent as unknown as ConPermiso | undefined)?.requestPermission === 'function'
}

/** Inclinar el teléfono mueve la nieve; sacudirlo la levanta como en una bola de nieve. */
export function escucharMovimiento(alInclinar: (valor: number) => void, alSacudir: () => void): void {
  if (escuchando) return
  escuchando = true
  addEventListener('deviceorientation', (e) => {
    if (e.gamma === null || e.beta === null) return
    const angulo = screen.orientation?.angle ?? 0
    const lateral = angulo === 90 ? e.beta : angulo === 270 || angulo === -90 ? -e.beta : angulo === 180 ? -e.gamma : e.gamma
    alInclinar(Math.max(-1, Math.min(1, lateral / 40)))
  })

  let previo: [number, number, number] | null = null
  let golpes = 0
  let ultimoGolpe = 0
  let ultimaSacudida = 0
  addEventListener('devicemotion', (e) => {
    const a = e.accelerationIncludingGravity
    if (!a || a.x === null || a.y === null || a.z === null) return
    const actual: [number, number, number] = [a.x, a.y, a.z]
    if (previo) {
      const cambio = Math.abs(actual[0] - previo[0]) + Math.abs(actual[1] - previo[1]) + Math.abs(actual[2] - previo[2])
      const ahora = performance.now()
      if (cambio > 28) {
        golpes = ahora - ultimoGolpe < 600 ? golpes + 1 : 1
        ultimoGolpe = ahora
        if (golpes >= 2 && ahora - ultimaSacudida > 1200) {
          ultimaSacudida = ahora
          golpes = 0
          alSacudir()
        }
      }
    }
    previo = actual
  })
}
