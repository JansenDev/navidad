# Tarjeta de Navidad

Tarjeta de Navidad animada: sobre que se abre, nieve, villancicos, árbol con luces y un mensaje distinto según el link.

**Web:** https://jansendev.github.io/navidad/ · **Creador de tarjetas:** https://jansendev.github.io/navidad/crear.html

## Links

| Link | Qué muestra |
| --- | --- |
| `?para=Mama` | Mensaje para mamá (da igual mayúsculas y tildes: `mama`, `MAMÁ`, `mami`…) |
| `?para=Mama&de=Jhonatan` | Lo mismo, con «De: Jhonatan» en el sobre y la firma |
| `?para=tia%20rosa` | Mensaje de tía con el nombre «Tía Rosa» |
| `?para=Carlos` | Mensaje general con el nombre de Carlos |
| `&tema=aurora` / `&tema=dorado` | Otro estilo (por defecto, `clasico`) |
| `&cancion=paz` | Villancico: `jingle` (por defecto), `paz`, `deseamos`, `falala` |
| `&c=…` | Mensaje, sorpresa y WhatsApp propios (lo arma el creador de tarjetas) |

Nombres con mensaje propio: mamá, papá, abuela, abuelo, hermana, hermano, tía, tío, prima, primo, hija, hijo, esposa, esposo,
novia/novio/amor (dice «mi amor»), amiga, amigo, suegra, suegro, sobrina, sobrino, madrina, padrino, familia y equipo.
Se cambian o agregan en `src/lib/destinatarios.ts`.

## Qué tiene

- Sobre con el nombre que se abre al tocarlo (ese toque también enciende la música: los navegadores no dejan sonar audio sin uno), seguido de unos segundos de fuegos artificiales en el cielo, detrás de la carta (la tarjeta aparece después de los primeros estallidos y los cohetes buscan las zonas que la tarjeta no tapa).
- Nieve que se junta en el suelo y se mueve con el viento (en Android, también con la inclinación del celular).
- Cuatro villancicos de dominio público tocados por el navegador como caja de música (sin archivos de audio). El villancico se elige en el link; la tarjeta no tiene botones de música para no distraer del mensaje.
- Árbol que se enciende luz por luz; tocarlo cuelga adornos con campanita; la estrella gira.
- Regalo bajo el árbol con una sorpresa («Vale por…») escrita en el creador: se menea cada pocos segundos hasta que lo abren. Si no se escribe sorpresa, el regalo queda de adorno: no se menea ni se abre.
- Mensaje que se escribe letra por letra.
- Cuenta regresiva a Navidad; el 25 dice «¡Hoy es Navidad!»; del 26 al 31 cambia a «¡Feliz Año Nuevo!» con cuenta al 1 de enero y, a medianoche, fuegos artificiales.
- Un solo botón, «Responder por WhatsApp», con un agradecimiento ya escrito.
- Creador de tarjetas con vista previa, QR descargable y envío por WhatsApp. El WhatsApp de quien envía se escribe con un selector de país con bandera y buscador (Perú por defecto), así el código de país se agrega solo.

El mensaje del creador va dentro del link en `c=` para que no se lea en la vista previa del chat. No está cifrado: quien tenga el link puede leerlo.

### Foto en el regalo (opcional)

Pon la imagen en `public/fotos/` y agrega `foto: 'mama.jpg'` a la persona en `src/lib/destinatarios.ts`.
El repositorio es público: cualquiera podría ver esa foto.

## Créditos

Las banderas en Windows usan la fuente «Twemoji Country Flags» del paquete `country-flag-emoji-polyfill` (código MIT);
los dibujos son de [Twemoji](https://github.com/twitter/twemoji), con licencia [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173/navidad/
npm test
npm run build
```

Vite + TypeScript sin framework. Cada push a `main` corre las pruebas y publica en GitHub Pages (flujo «Publicar web»).
