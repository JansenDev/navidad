let escuchando = false

/**
 * Inclinar el teléfono mueve la nieve hacia ese lado. Funciona sin pedir nada en Android;
 * en iPhone el navegador exige un permiso, así que ahí la nieve solo se mueve con el viento.
 */
export function escucharInclinacion(alInclinar: (valor: number) => void): void {
  if (escuchando) return
  escuchando = true
  addEventListener('deviceorientation', (e) => {
    if (e.gamma === null || e.beta === null) return
    const angulo = screen.orientation?.angle ?? 0
    const lateral = angulo === 90 ? e.beta : angulo === 270 || angulo === -90 ? -e.beta : angulo === 180 ? -e.gamma : e.gamma
    alInclinar(Math.max(-1, Math.min(1, lateral / 40)))
  })
}
