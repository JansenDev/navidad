import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const pagina = (archivo: string) => fileURLToPath(new URL(archivo, import.meta.url))

// Se publica en GitHub Pages en /navidad/. Dos páginas: la tarjeta y el creador de links.
export default defineConfig({
  base: '/navidad/',
  build: {
    target: 'es2022',
    rolldownOptions: {
      input: { tarjeta: pagina('./index.html'), crear: pagina('./crear.html') },
    },
  },
})
