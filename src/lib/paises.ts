import { normalizar, soloDigitos } from './texto'

export interface Pais {
  /** Código ISO de dos letras («PE»). */
  iso: string
  nombre: string
  /** Código telefónico sin «+» («51»). */
  codigo: string
}

// ISO|nombre|código. Los países que comparten el +1 (EE. UU., Canadá, Caribe) llevan el código de área en el número.
const DATOS = `
AF|Afganistán|93;AL|Albania|355;DE|Alemania|49;AD|Andorra|376;AO|Angola|244;AG|Antigua y Barbuda|1;
SA|Arabia Saudita|966;DZ|Argelia|213;AR|Argentina|54;AM|Armenia|374;AW|Aruba|297;AU|Australia|61;
AT|Austria|43;AZ|Azerbaiyán|994;BS|Bahamas|1;BD|Bangladés|880;BB|Barbados|1;BH|Baréin|973;BE|Bélgica|32;
BZ|Belice|501;BJ|Benín|229;BY|Bielorrusia|375;BO|Bolivia|591;BA|Bosnia y Herzegovina|387;BW|Botsuana|267;
BR|Brasil|55;BN|Brunéi|673;BG|Bulgaria|359;BF|Burkina Faso|226;BI|Burundi|257;BT|Bután|975;CV|Cabo Verde|238;
KH|Camboya|855;CM|Camerún|237;CA|Canadá|1;QA|Catar|974;TD|Chad|235;CL|Chile|56;CN|China|86;CY|Chipre|357;
VA|Ciudad del Vaticano|39;CO|Colombia|57;KM|Comoras|269;CG|Congo|242;CD|Congo (Rep. Dem.)|243;
KP|Corea del Norte|850;KR|Corea del Sur|82;CI|Costa de Marfil|225;CR|Costa Rica|506;HR|Croacia|385;CU|Cuba|53;
CW|Curazao|599;DK|Dinamarca|45;DM|Dominica|1;EC|Ecuador|593;EG|Egipto|20;SV|El Salvador|503;
AE|Emiratos Árabes Unidos|971;ER|Eritrea|291;SK|Eslovaquia|421;SI|Eslovenia|386;ES|España|34;
US|Estados Unidos|1;EE|Estonia|372;SZ|Esuatini|268;ET|Etiopía|251;PH|Filipinas|63;FI|Finlandia|358;FJ|Fiyi|679;
FR|Francia|33;GA|Gabón|241;GM|Gambia|220;GE|Georgia|995;GH|Ghana|233;GD|Granada|1;GR|Grecia|30;
GT|Guatemala|502;GN|Guinea|224;GQ|Guinea Ecuatorial|240;GW|Guinea-Bisáu|245;GY|Guyana|592;HT|Haití|509;
HN|Honduras|504;HK|Hong Kong|852;HU|Hungría|36;IN|India|91;ID|Indonesia|62;IQ|Irak|964;IR|Irán|98;
IE|Irlanda|353;IS|Islandia|354;MH|Islas Marshall|692;SB|Islas Salomón|677;IL|Israel|972;IT|Italia|39;
JM|Jamaica|1;JP|Japón|81;JO|Jordania|962;KZ|Kazajistán|7;KE|Kenia|254;KG|Kirguistán|996;KI|Kiribati|686;
KW|Kuwait|965;LA|Laos|856;LS|Lesoto|266;LV|Letonia|371;LB|Líbano|961;LR|Liberia|231;LY|Libia|218;
LI|Liechtenstein|423;LT|Lituania|370;LU|Luxemburgo|352;MK|Macedonia del Norte|389;MG|Madagascar|261;
MY|Malasia|60;MW|Malaui|265;MV|Maldivas|960;ML|Malí|223;MT|Malta|356;MA|Marruecos|212;MU|Mauricio|230;
MR|Mauritania|222;MX|México|52;FM|Micronesia|691;MD|Moldavia|373;MC|Mónaco|377;MN|Mongolia|976;
ME|Montenegro|382;MZ|Mozambique|258;MM|Myanmar|95;NA|Namibia|264;NR|Nauru|674;NP|Nepal|977;
NI|Nicaragua|505;NE|Níger|227;NG|Nigeria|234;NO|Noruega|47;NZ|Nueva Zelanda|64;OM|Omán|968;
NL|Países Bajos|31;PK|Pakistán|92;PW|Palaos|680;PS|Palestina|970;PA|Panamá|507;PG|Papúa Nueva Guinea|675;
PY|Paraguay|595;PE|Perú|51;PL|Polonia|48;PT|Portugal|351;PR|Puerto Rico|1;GB|Reino Unido|44;
CF|República Centroafricana|236;CZ|República Checa|420;DO|República Dominicana|1;RW|Ruanda|250;
RO|Rumania|40;RU|Rusia|7;WS|Samoa|685;KN|San Cristóbal y Nieves|1;SM|San Marino|378;
VC|San Vicente y las Granadinas|1;LC|Santa Lucía|1;ST|Santo Tomé y Príncipe|239;SN|Senegal|221;
RS|Serbia|381;SC|Seychelles|248;SL|Sierra Leona|232;SG|Singapur|65;SY|Siria|963;SO|Somalia|252;
LK|Sri Lanka|94;ZA|Sudáfrica|27;SD|Sudán|249;SS|Sudán del Sur|211;SE|Suecia|46;CH|Suiza|41;SR|Surinam|597;
TH|Tailandia|66;TW|Taiwán|886;TZ|Tanzania|255;TJ|Tayikistán|992;TL|Timor Oriental|670;TG|Togo|228;
TO|Tonga|676;TT|Trinidad y Tobago|1;TN|Túnez|216;TM|Turkmenistán|993;TR|Turquía|90;TV|Tuvalu|688;
UA|Ucrania|380;UG|Uganda|256;UY|Uruguay|598;UZ|Uzbekistán|998;VU|Vanuatu|678;VE|Venezuela|58;
VN|Vietnam|84;YE|Yemen|967;DJ|Yibuti|253;ZM|Zambia|260;ZW|Zimbabue|263`

export const PAISES: Pais[] = DATOS.split(';')
  .map((fila) => fila.trim())
  .filter(Boolean)
  .map((fila) => {
    const [iso, nombre, codigo] = fila.split('|')
    return { iso, nombre, codigo }
  })
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

export const PAIS_INICIAL = 'PE'

export function buscarPais(iso: string | null | undefined): Pais | undefined {
  return PAISES.find((p) => p.iso === iso)
}

/** Bandera emoji a partir del código ISO: «PE» → 🇵🇪. */
export function bandera(iso: string): string {
  return String.fromCodePoint(...[...iso.toUpperCase()].map((letra) => 0x1f1e6 + letra.charCodeAt(0) - 65))
}

/** Filtra por nombre (sin importar tildes), por código ISO o por código telefónico («+51», «51»). */
export function filtrarPaises(texto: string): Pais[] {
  const consulta = normalizar(texto)
  if (!consulta) return PAISES
  const digitos = soloDigitos(texto)
  const porNombre = (p: Pais) => normalizar(p.nombre)
  const empieza = PAISES.filter((p) => porNombre(p).startsWith(consulta) || p.iso.toLowerCase() === consulta)
  const contiene = PAISES.filter((p) => !empieza.includes(p) && porNombre(p).includes(consulta))
  const porCodigo = digitos && digitos === consulta ? PAISES.filter((p) => p.codigo.startsWith(digitos)) : []
  // Con un código exacto («51»), ese país va primero.
  porCodigo.sort((a, b) => Number(b.codigo === digitos) - Number(a.codigo === digitos))
  return [...new Set([...porCodigo, ...empieza, ...contiene])]
}

/**
 * Número completo para WhatsApp (solo dígitos, con código de país).
 * Si el número empieza con «+», ya viene con su código y se respeta tal cual.
 * Se quita el 0 inicial que en muchos países se marca dentro del país.
 */
export function unirTelefono(codigo: string, numero: string): string {
  if (numero.trim().startsWith('+')) return soloDigitos(numero)
  const local = soloDigitos(numero, 20).replace(/^0+/, '')
  return local ? soloDigitos(codigo + local) : ''
}
