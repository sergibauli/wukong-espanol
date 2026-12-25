// v38 · En qué escenario sale el vocabulario de la guía: comida (vaporera), ropa (perchero) o casa (ventanas). Si a una palabra le falta su objeto, sale el armario de cajones.
// Arte: scripts/guia-arte/escenarios.py (muebles y habitaciones) y scripts/palabras-arte/ropa.py, comida.py y despensa.py (los objetos, que también usa la sala Palabras)
import { piezaDe } from "../palabras/piezas.js";
import { sinArticulo } from "../emojiPalabra.js";

const CUARTOS = {
  "salón / sala de estar": "salon", salón: "salon", cocina: "cocina", "dormitorio / habitación": "dormitorio", dormitorio: "dormitorio", habitación: "dormitorio", baño: "bano", comedor: "comedor", "estudio / despacho": "estudio",
  "terraza / balcón": "terraza", jardín: "jardin", garaje: "garaje", sótano: "sotano", trastero: "trastero", "recibidor / entrada": "recibidor", pasillo: "pasillo", lavadero: "lavadero", buhardilla: "buhardilla", ático: "atico",
};
// Muebles y aparatos: salen dentro de una sala vacía, tras la misma ventana
const MUEBLES = {
  sofá: "sofa", sillón: "sillon", "mesa de centro": "mesacentro", estantería: "estanteria", "televisión / tele": "television", lámpara: "lampara", alfombra: "alfombra", cuadro: "cuadro", cortinas: "cortina", "equipo de música": "equipomusica",
  "nevera / frigorífico": "nevera", congelador: "congelador", horno: "horno", microondas: "microondas", lavavajillas: "lavavajillas", lavadora: "lavadora", secadora: "secadora", "fogones / cocina": "fogon", fregadero: "fregadero", mesa: "mesa", sillas: "silla", armario: "ropero",
  cama: "cama", "mesilla / mesita de noche": "mesilla", cómoda: "comoda", espejo: "espejo", "lámpara de mesilla": "lampara_mesa", ropero: "ropero", ducha: "ducha", bañera: "banera", lavabo: "lavabo", "inodoro / váter": "inodoro", toallas: "toalla", "secador de pelo": "secador",
};
const ROPA = {
  camiseta: "camiseta", camisa: "camisa", blusa: "blusa", "jersey / suéter": "jersey", chaqueta: "chaqueta", abrigo: "abrigo", "americana / saco": "americana", sudadera: "sudadera", chaleco: "chaleco", kimono: "kimono",
  pantalón: "pantalon", "vaqueros / jeans": "vaqueros", "pantalón corto": "pantaloncorto", falda: "falda", vestido: "vestido", mono: "mono", leggins: "leggins",
  calzoncillos: "calzoncillos", bragas: "bragas", "sujetador / sostén": "sujetador", "camiseta interior": "interior", pijama: "pijama", albornoz: "albornoz",
  zapatos: "zapatos", "zapatillas deportivas": "deportivas", botas: "botas", sandalias: "sandalias", chanclas: "chanclas", "zapatos de tacón": "tacones", "zapatos de vestir": "zapatosvestir",
  bufanda: "bufanda", guantes: "guantes", gorro: "gorro", orejeras: "orejeras", chaquetón: "chaqueton", "camiseta de manga corta": "mangacorta", bañador: "banador", bikini: "bikini", "gafas de sol": "gafassol", sombrero: "sombrero",
  corbata: "corbata", pajarita: "pajarita", pañuelo: "panuelo", "gorro / gorra": "gorra", cinturón: "cinturon", "gafas / gafas de sol": "gafassol", "gafas de ver": "gafas", pendientes: "pendientes", collar: "collar", pulsera: "pulsera", anillo: "anillo", reloj: "relojpulsera",
  bolso: "bolso", mochila: "mochila", cartera: "cartera", monedero: "monedero", paraguas: "paraguas", chubasquero: "chubasquero",
};
const COMIDA = {
  "carne de res / ternera": "carne", cerdo: "cerdo", cordero: "cordero", pavo: "pavo", conejo: "conejo", salmón: "salmon", atún: "atun", sardinas: "sardinas", "gambas / camarones": "gambas", mejillones: "mejillones", pulpo: "pulpo",
  leche: "leche", queso: "queso", yogur: "yogur", mantequilla: "mantequilla", nata: "nata", harina: "harina", cereales: "cereales", ajo: "ajo", pimiento: "pimiento", pepino: "pepino", brócoli: "brocoli", espinacas: "espinacas", "patata / papa": "patata",
  "plátano / banana": "platano", melón: "melon", piña: "pina", pera: "pera", cereza: "cereza", limón: "limon", legumbres: "legumbres", lentejas: "lentejas", garbanzos: "garbanzos",
  "café con leche": "cafeconleche", "café solo": "cafesolo", "té verde": "teverde", "té negro": "tenegro", manzanilla: "manzanilla", "chocolate caliente": "chocolate", "agua con gas": "aguacongas", "agua sin gas": "aguasingas",
  "zumo de naranja": "zumonaranja", "zumo de manzana": "zumomanzana", refresco: "refresco", "coca-cola": "cola", "vino tinto": "vinotinto", "vino blanco": "vinoblanco", "vino rosado": "vinorosado", cava: "cava",
};
// Lo que sale humeando al levantar la tapa
const CALIENTE = new Set("pollo carne cerdo cordero pavo conejo pescado gambas mejillones pan arroz pasta huevos sopa cafe tetera cafeconleche cafesolo teverde tenegro manzanilla chocolate legumbres desayuno cena cuenco".split(" "));
const plato = (es) => {
  const nombre = COMIDA[es] || piezaDe(es)?.nombre;
  return nombre ? { nombre, humea: CALIENTE.has(nombre) } : null;
};
// Lo que cuelga de una percha; lo demás va con cordón o se posa
const PERCHA = new Set("camiseta camisa blusa jersey chaqueta abrigo americana sudadera chaleco kimono vestido mono pijama albornoz interior chaqueton mangacorta chubasquero".split(" "));
// Lo que se posa en una bandeja colgante
const BANDEJA = new Set("zapatos deportivas botas sandalias chanclas tacones zapatosvestir gafassol sombrero gorro orejeras gorra gafas anillo bolso mochila cartera monedero relojpulsera paraguas".split(" "));
const llave = (es) => sinArticulo(String(es).trim().toLowerCase().replace(/\s*\/\s*/g, " / "));
const de = {
  casa: (es) => (CUARTOS[llave(es)] ? { cuarto: CUARTOS[llave(es)] } : MUEBLES[llave(es)] && { cuarto: "vacio", nombre: MUEBLES[llave(es)] }),
  ropa: (es) => ROPA[llave(es)] && { nombre: ROPA[llave(es)], percha: PERCHA.has(ROPA[llave(es)]), bandeja: BANDEJA.has(ROPA[llave(es)]) },
  comida: (es) => plato(llave(es)),
};
/** { tema, objetos: { palabra: { nombre, … } } } o null. Se mira grupo a grupo: en un mismo punto puede haber prendas (perchero) y verbos (cajones). */
export function escenarioDe(items) {
  if (items.length < 3) return null;
  for (const tema of Object.keys(de)) {
    const objetos = Object.fromEntries(items.map(({ es }) => [es, de[tema](es)]));
    if (items.every(({ es }) => objetos[es])) return { tema, objetos };
  }
  return null;
}
export const TEXTOS = {
  cajones: { nombre: "Cajón", vistos: ["cajones abiertos", "已打开的抽屉"], abre: ["Di la palabra y abre el cajón", "先说出西语，再打开抽屉"], pregunta: ["¿En qué cajón está?", "它在哪个抽屉里？"], no: ["Ahí no está: mira otra etiqueta", "不在这里，再看看"], antes: "Cajones anteriores · 上一组", mas: "Más cajones · 下一组" },
  comida: { nombre: "Vaporera", vistos: ["platos descubiertos", "已揭开"], abre: ["Di la palabra y levanta la tapa", "先说出西语，再揭开蒸笼"], pregunta: ["¿En qué vaporera está?", "它在哪个蒸笼里？"], no: ["Ahí no está: mira otra etiqueta", "不在这里，再看看"], antes: "Platos anteriores · 上一组", mas: "Más platos · 下一组" },
  ropa: { nombre: "Percha", vistos: ["prendas vistas", "已看过"], abre: ["Di la palabra y gira la prenda", "先说出西语，再点衣服"], pregunta: ["¿Qué prenda es?", "是哪一件？"], no: ["Esa no es: prueba otra", "不是这件，再试试"], antes: "Prendas anteriores · 上一组", mas: "Más prendas · 下一组" },
  casa: { nombre: "Ventana", vistos: ["ventanas abiertas", "已打开的窗户"], abre: ["Di la palabra y abre la ventana", "先说出西语，再打开窗户"], pregunta: ["¿Tras qué ventana está?", "在哪扇窗户后面？"], no: ["Ahí no está: mira otra ventana", "不在这里，再看看"], antes: "Ventanas anteriores · 上一组", mas: "Más ventanas · 下一组" },
};
