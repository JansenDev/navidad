import { normalizar } from './texto'

export interface Destinatario {
  /** Cómo se le nombra en la tarjeta: «Mamá», «mi amor». */
  nombre: string
  /** Formas de escribirlo en el link. Da igual mayúsculas y tildes: «mama», «MAMÁ» y «Mamá» son lo mismo. */
  alias: string[]
  mensaje: string
  /** Idea de sorpresa que el creador muestra como ejemplo. No se usa sola: el regalo solo trae lo que se escribe. */
  sorpresa: string
  /** Si es true, siempre se muestra `nombre` (por ejemplo «mi amor» aunque el link diga «novia»). */
  nombreFijo?: boolean
  /**
   * Foto opcional, guardada en public/fotos/ (por ejemplo «mama.jpg»). Aparece al abrir el regalo.
   * Ojo: el repositorio es público, así que cualquiera podría verla.
   */
  foto?: string
}

export const DESTINATARIOS: Destinatario[] = [
  {
    nombre: 'Mamá',
    alias: ['mamá', 'mami', 'mamita', 'madre', 'ma', 'mom', 'mamacita'],
    mensaje:
      'Gracias por cada abrazo, cada consejo y cada plato que sabe a hogar. Todo lo bueno que tengo empezó contigo.\n\nQue esta Navidad te devuelva un poquito de todo el amor que repartes, y que el año nuevo venga lleno de salud, risas y tiempo juntos. Te quiero muchísimo.',
    sorpresa: 'Vale por un día entero sin cocinar: esta vez te consiento yo.',
  },
  {
    nombre: 'Papá',
    alias: ['papá', 'papi', 'papito', 'padre', 'pa', 'dad'],
    mensaje:
      'Gracias por enseñarme con el ejemplo, por estar siempre aunque no lo digas con palabras y por cada esfuerzo para que nunca nos faltara nada.\n\nQue esta Navidad te encuentre rodeado de los tuyos y que el año que viene te regale salud y muchos motivos para sonreír. Te quiero, papá.',
    sorpresa: 'Vale por una tarde juntos: tú eliges el plan.',
  },
  {
    nombre: 'Abuela',
    alias: ['abuela', 'abuelita', 'abue', 'nona', 'yaya', 'lela'],
    mensaje:
      'Tus historias, tu cocina y tus abrazos son de las cosas más bonitas de mi vida. Gracias por tanto cariño y por ser el corazón de la familia.\n\nQue esta Navidad te llene de alegría y que el año nuevo te traiga salud y muchos momentos con todos nosotros. ¡Te quiero mucho, abuelita!',
    sorpresa: 'Vale por una visita larga, con cafecito y conversación.',
  },
  {
    nombre: 'Abuelo',
    alias: ['abuelo', 'abuelito', 'tata', 'nono', 'yayo', 'lelo'],
    mensaje:
      'Gracias por tus consejos, tus historias de siempre y esa calma que nos das a todos. Eres un ejemplo para mí.\n\nQue esta Navidad la pases feliz, rodeado de la familia, y que el año nuevo te dé salud y muchas alegrías. ¡Te quiero mucho, abuelito!',
    sorpresa: 'Vale por una tarde escuchando tus historias (aunque ya me las sepa).',
  },
  {
    nombre: 'Hermana',
    alias: ['hermana', 'hermanita', 'hermanis', 'sis', 'ñaña', 'manita'],
    mensaje:
      'Gracias por ser mi cómplice de toda la vida: por las risas, por las peleas que ya ni recordamos y por estar siempre.\n\nQue esta Navidad sea tan bonita como tú y que el año que viene te cumpla todo lo que te propongas. ¡Te quiero, hermanita!',
    sorpresa: 'Vale por una salida a donde tú quieras. Yo invito.',
  },
  {
    nombre: 'Hermano',
    alias: ['hermano', 'hermanito', 'bro', 'ñaño', 'manito', 'brother'],
    mensaje:
      'Gracias por las risas, por los secretos guardados y por saber que siempre puedo contar contigo.\n\nQue esta Navidad la pases increíble y que el año nuevo venga cargado de buenas noticias, salud y éxitos. ¡Te quiero, hermano!',
    sorpresa: 'Vale por una comida. Yo invito (esta vez sí).',
  },
  {
    nombre: 'Tía',
    alias: ['tía', 'tita', 'tiita'],
    mensaje:
      'Gracias por tu cariño de siempre, por tus consejos y por hacer cada reunión más alegre.\n\nQue esta Navidad te llene de paz y que el año nuevo te traiga salud, amor y muchos motivos para celebrar. ¡Un abrazo enorme, tía!',
    sorpresa: 'Vale por una tarde de chisme y cafecito.',
  },
  {
    nombre: 'Tío',
    alias: ['tío', 'tito', 'tiito'],
    mensaje:
      'Gracias por las risas, por las anécdotas y por estar siempre presente.\n\nQue esta Navidad la disfrutes con los tuyos y que el año nuevo te traiga salud, trabajo y muchas alegrías. ¡Un abrazo grande, tío!',
    sorpresa: 'Vale por una parrillada juntos.',
  },
  {
    nombre: 'Prima',
    alias: ['prima', 'primita'],
    mensaje:
      'Crecer contigo fue de lo mejor: travesuras, risas y mil recuerdos.\n\nQue esta Navidad sea preciosa y que el año que viene te traiga todo lo que sueñas. ¡Un abrazo enorme, prima!',
    sorpresa: 'Vale por una salida de primas y primos.',
  },
  {
    nombre: 'Primo',
    alias: ['primo', 'primito'],
    mensaje:
      'Gracias por tantos recuerdos, partidos y risas.\n\nQue esta Navidad la pases genial y que el año nuevo venga con éxitos y buenas noticias. ¡Un abrazo, primo!',
    sorpresa: 'Vale por una revancha en lo que tú elijas.',
  },
  {
    nombre: 'Hija',
    alias: ['hija', 'hijita', 'mija', 'princesa'],
    mensaje:
      'Eres lo más bonito que tengo. Verte crecer es mi mayor orgullo y mi mayor alegría.\n\nQue esta Navidad te llene de magia y que el año nuevo te traiga sueños cumplidos. Siempre voy a estar aquí para ti. Te quiero con todo mi corazón.',
    sorpresa: 'Vale por un día de lo que tú quieras, conmigo.',
  },
  {
    nombre: 'Hijo',
    alias: ['hijo', 'hijito', 'mijo', 'campeón'],
    mensaje:
      'Eres mi orgullo más grande. Gracias por llenar mi vida de alegría.\n\nQue esta Navidad te traiga mucha felicidad y que el año nuevo te acerque a todo lo que sueñas. Siempre voy a estar contigo. Te quiero con todo mi corazón.',
    sorpresa: 'Vale por un día de lo que tú quieras, conmigo.',
  },
  {
    nombre: 'mi amor',
    nombreFijo: true,
    alias: ['esposa', 'mi esposa', 'mujer', 'wife', 'mi reina', 'reina'],
    mensaje:
      'Gracias por elegirme cada día, por tu paciencia, por tu risa y por hacer de nuestra casa un hogar. Contigo todo es más bonito, también la Navidad.\n\nQue este año que empieza sigamos construyendo juntos todo lo que soñamos. Te amo.',
    sorpresa: 'Vale por un desayuno en la cama.',
  },
  {
    nombre: 'mi amor',
    nombreFijo: true,
    alias: ['esposo', 'mi esposo', 'marido', 'husband', 'mi rey', 'rey'],
    mensaje:
      'Gracias por estar a mi lado en todo, por tu apoyo, por tu paciencia y por hacerme reír incluso en los días difíciles. Contigo todo es más bonito, también la Navidad.\n\nQue el año que viene sigamos sumando sueños cumplidos juntos. Te amo.',
    sorpresa: 'Vale por un desayuno en la cama.',
  },
  {
    nombre: 'mi amor',
    nombreFijo: true,
    alias: ['mi amor', 'amor', 'novia', 'novio', 'mi novia', 'mi novio', 'cielo', 'mi cielo', 'mi vida', 'bebé', 'baby', 'amorcito', 'corazón'],
    mensaje:
      'Esta Navidad ya tengo el mejor regalo: tenerte a mi lado. Gracias por cada momento, cada risa y cada abrazo.\n\nQue el año nuevo nos traiga muchas aventuras juntos. Te quiero muchísimo.',
    sorpresa: 'Vale por una cita sorpresa planeada por mí.',
  },
  {
    nombre: 'Amiga',
    alias: ['amiga', 'amiguita', 'bff', 'mejor amiga', 'comadre'],
    mensaje:
      'Gracias por las risas, por las charlas eternas y por estar en las buenas y en las malas. Eres de esas personas que hacen la vida más bonita.\n\nQue esta Navidad te llene de alegría y que el año nuevo te traiga todo lo que mereces, que es muchísimo. ¡Te quiero, amiga!',
    sorpresa: 'Vale por una salida de amigas, con postre incluido.',
  },
  {
    nombre: 'Amigo',
    alias: ['amigo', 'pana', 'compa', 'parcero', 'causa', 'cuate', 'broder', 'compadre', 'mejor amigo'],
    mensaje:
      'Gracias por las risas, por las aventuras y por estar siempre que hace falta. Los amigos así son familia.\n\nQue esta Navidad la pases increíble y que el año nuevo venga lleno de éxitos y buenos momentos. ¡Un abrazo, amigo!',
    sorpresa: 'Vale por una ronda. Yo invito.',
  },
  {
    nombre: 'Suegra',
    alias: ['suegra', 'suegrita'],
    mensaje:
      'Gracias por recibirme con tanto cariño en su familia.\n\nQue esta Navidad la pase rodeada de amor y que el año nuevo le traiga salud y muchas alegrías. ¡Un abrazo muy fuerte!',
    sorpresa: 'Vale por un almuerzo preparado por mí.',
  },
  {
    nombre: 'Suegro',
    alias: ['suegro', 'suegrito'],
    mensaje:
      'Gracias por abrirme las puertas de su familia y por su cariño.\n\nQue esta Navidad la pase muy feliz y que el año nuevo le traiga salud y prosperidad. ¡Un abrazo muy fuerte!',
    sorpresa: 'Vale por un almuerzo preparado por mí.',
  },
  {
    nombre: 'Sobrina',
    alias: ['sobrina', 'sobrinita'],
    mensaje:
      'Verte crecer es una alegría enorme.\n\nQue esta Navidad venga llena de regalos, risas y magia, y que el año nuevo te traiga muchos sueños cumplidos. ¡Te quiero mucho!',
    sorpresa: 'Vale por un helado del tamaño que quieras.',
  },
  {
    nombre: 'Sobrino',
    alias: ['sobrino', 'sobrinito'],
    mensaje:
      'Verte crecer es una alegría enorme.\n\nQue esta Navidad venga llena de regalos, risas y magia, y que el año nuevo te traiga muchos sueños cumplidos. ¡Te quiero mucho!',
    sorpresa: 'Vale por un helado del tamaño que quieras.',
  },
  {
    nombre: 'Madrina',
    alias: ['madrina', 'madrinita'],
    mensaje:
      'Gracias por tu cariño, por tus consejos y por estar siempre pendiente de mí.\n\nQue esta Navidad te llene de paz y alegría, y que el año nuevo te traiga salud y bendiciones. ¡Un abrazo enorme!',
    sorpresa: 'Vale por una visita con postre incluido.',
  },
  {
    nombre: 'Padrino',
    alias: ['padrino', 'padrinito'],
    mensaje:
      'Gracias por tu cariño, por tus consejos y por estar siempre pendiente de mí.\n\nQue esta Navidad te llene de paz y alegría, y que el año nuevo te traiga salud y bendiciones. ¡Un abrazo enorme!',
    sorpresa: 'Vale por una visita con postre incluido.',
  },
  {
    nombre: 'Familia',
    alias: ['familia', 'todos', 'family', 'familia querida', 'mi familia'],
    mensaje:
      'Gracias por ser mi lugar seguro, por las risas en la mesa y por quererme tal como soy. No hay mejor regalo que tenerlos.\n\nQue esta Navidad estemos juntos de corazón y que el año nuevo nos traiga salud, unión y muchas alegrías. ¡Los quiero mucho!',
    sorpresa: 'Vale por una foto de todos juntos en estas fiestas.',
  },
  {
    nombre: 'Equipo',
    alias: ['equipo', 'team', 'compañeros', 'compañeras', 'oficina', 'colegas'],
    mensaje:
      'Gracias por el esfuerzo, la paciencia y las risas de este año. Da gusto trabajar con ustedes.\n\n¡Felices fiestas, y que el año nuevo venga con descanso, salud y éxitos para todos!',
    sorpresa: 'Vale por un café la próxima reunión.',
  },
]

/** Mensaje para cualquier nombre que no esté en la lista (o sin nombre). */
export const MENSAJE_GENERAL =
  'Que esta Navidad llegue llena de paz, alegría y momentos bonitos con las personas que más quieres. Gracias por ser parte de mi vida.\n\n¡Te deseo un año nuevo lleno de salud, amor y sueños cumplidos!'

/** Ideas de sorpresa para el ejemplo del creador (nunca se ponen solas en la tarjeta). */
export const SORPRESAS = [
  'Vale por un abrazo de los que duran.',
  'Vale por un café y una buena conversación.',
  'Vale por una foto juntos en estas fiestas.',
  'Vale por un deseo: tú me dices cuál.',
  'Vale por una tarde de películas con palomitas.',
  'Vale por un postre, del que tú elijas.',
]

const indice = new Map<string, Destinatario>()
// Primero los alias; después los nombres que no choquen con un alias (por ejemplo, «mi amor» lo usan tres entradas).
for (const destinatario of DESTINATARIOS) for (const alias of destinatario.alias) indice.set(normalizar(alias), destinatario)
for (const destinatario of DESTINATARIOS) {
  const clave = normalizar(destinatario.nombre)
  if (!indice.has(clave)) indice.set(clave, destinatario)
}

export function buscarDestinatario(nombre: string): Destinatario | undefined {
  const clave = normalizar(nombre)
  return clave ? indice.get(clave) : undefined
}

/** Nombres para sugerir en el creador de tarjetas. */
export const NOMBRES_SUGERIDOS = [...new Set(DESTINATARIOS.map((d) => d.nombre))]
