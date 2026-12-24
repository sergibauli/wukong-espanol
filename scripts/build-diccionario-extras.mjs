// Datos de apoyo del diccionario, sacados solo de lo que ya hay en el proyecto:
//  - artículo (género y número): del artículo que acompaña a la palabra en los ejemplos del diccionario y en las lecciones. Si no hay
//    pruebas claras, la palabra se queda sin género (la ficha no lo enseña). Lo único puesto a mano es A_MANO.
//  - pinyin sin tonos de cada traducción, para poder buscar «nihao» o «nh».
// Uso: node scripts/build-diccionario-extras.mjs [--ver]   → src/data/diccionarios/extras.json
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { pinyin } from "pinyin-pro";

const DATOS = new URL("../src/data/", import.meta.url);
const todas = [];
for (const n of ["a1", "a2", "b1", "b2"]) todas.push(...(await import(new URL(`diccionarios/${n}Dictionary.js`, DATOS)))[`${n}Dictionary`]);

const leer = (dir) => readdirSync(new URL(dir, DATOS)).map((f) => readFileSync(new URL(dir + f, DATOS), "utf8")).join("\n");
const texto = [todas.map((w) => w.exampleEs).join("\n"), leer("modulos/"), leer("plus/")].join("\n");

const FEM = new Set(["la", "las", "una", "unas"]);
const cuenta = new Map(); // «casa» → { m, f }
for (const [, art, pal] of texto.matchAll(/(?<![\p{L}])(el|la|los|las|un|una|unos|unas)\s+(\p{L}+)/giu)) {
  const k = pal.toLowerCase();
  const c = cuenta.get(k) || { m: 0, f: 0, s: 0, p: 0 };
  c[/s$/i.test(art) ? "p" : "s"]++;
  c[FEM.has(art.toLowerCase()) ? "f" : "m"]++;
  cuenta.set(k, c);
}

// Temas cuyas palabras son adjetivos, saludos, números o colores: el artículo de delante no sería el suyo
const SIN_GENERO = /adjetivos|saludos|números|colores|descripción de personas|nacionalidades/i;
const PERSONAS = /(ista|ante|ente|crata|atra)s?$/;
const NO_NOMBRE = /^(a|al|de|del|en|con|sin|por|para|muy|más|menos|no|se|me|te|que|y|o|bien|mal|todo|toda|cada|dar|buen|buena|gran|primer|primera|segundo|segunda|tercer|último|última|alto|alta|bajo|baja|libre|mismo|misma|otro|otra|mejor|peor|mayor|menor)$/;
const DUDOSAS = new Set(["cercanías"]); // «los Cercanías» son los trenes: el artículo no es el de la palabra
const TONICA = /^h?[aá]/; // «el agua»: el artículo engaña
const genero = {};
for (const w of todas) {
  const k = w.es.toLowerCase();
  if (genero[k] || DUDOSAS.has(k) || SIN_GENERO.test(w.theme) || /的$/.test(w.zh)) continue;
  const [p, ...resto] = k.split(" ");
  if (NO_NOMBRE.test(p) || (!resto.length && /(ar|er|ir|ír)(se)?$/.test(p) && !/^(el|un) /i.test(w.exampleEs))) continue;
  const c = cuenta.get(p);
  if (!c) continue;
  if (TONICA.test(p) && c.m && /a$/.test(p)) continue;
  const { m, f } = c, plural = c.p > c.s;
  const EL = plural ? "los" : "el", LA = plural ? "las" : "la";
  if (PERSONAS.test(p) && m && f) genero[k] = `${EL} / ${LA}`;
  else if (f === 0 && m >= 1) genero[k] = EL;
  else if (m === 0 && f >= 1) genero[k] = LA;
  else if (m >= f * 12) genero[k] = EL;
  else if (f >= m * 12) genero[k] = LA;
}

// Nombres de A1 y A2 que los textos no dejan claros (solo salen en plural, con «mi»… o acaban como un verbo). Revisados a mano.
const A_MANO = {
  el: "nombre señor abuelo tío primo esposo novio viudo gemelo jabón gel cojín pollo marisco calamar color bronce raya:la tono arcoíris estampado pantalón suéter collar cuero poliéster párpado labio pulgar anular talón músculo riñón amanecer bochorno freno mosquito cangrejo maestro ingeniero albañil bar alérgeno rotulador ocio videojuego wifi minibar buffet check-in check-out almacén país idioma viajero aspecto cumpleaños corte masaje máster alquiler sello desacuerdo buscador streaming alioli vinagre mejillón pincho churro cava temor enfado cariño residuo envase ciudadano refugiado voluntario voleibol desorden blog podcast meme complemento textil biocombustible coral cimiento ventanal diputado mito pirata zodiaco monopatín peaje",
  la: "señora señorita tía prima compañera mujer sábana pera mandarina fresa zanahoria espinaca prenda corbata ceja pestaña uña pierna estrella llovizna farola vía serpiente mosca hormiga alumna goma promoción bandera obligación sugerencia apariencia altura complexión vitamina electricidad app gamba albóndiga croqueta felicidad envidia decepción vergüenza preocupación compasión deforestación titulación fraternidad prestación conspiración superstición caravana",
  los: "gemelos guantes",
  las: "medias chanclas",
  "el / la": "adolescente joven artista policía colega guía espectador:el",
  "el/f": "agua aula", // femeninas con «el» por empezar en a tónica
};
const ENTRADAS = new Set(todas.map((w) => w.es.toLowerCase()));
for (const [art, lista] of Object.entries(A_MANO))
  for (const x of lista.split(" ")) {
    const [k, otro] = x.split(":");
    if (ENTRADAS.has(k)) genero[k] = otro || art;
  }

const py = {};
for (const w of todas) if (!py[w.zh]) py[w.zh] = pinyin(w.zh, { toneType: "none", type: "array", nonZh: "removed", v: true }).join(" ").trim().toLowerCase();

writeFileSync(new URL("diccionarios/extras.json", DATOS), JSON.stringify({ articulo: genero, pinyin: py }));
console.log(`género: ${Object.keys(genero).length} · pinyin: ${Object.keys(py).length}`);
if (process.argv.includes("--ver")) {
  const una = Object.entries(genero).filter(([k]) => !k.includes(" "));
  console.log("RARAS f sin -a/-ión/-dad:", una.filter(([k, g]) => /^las?$/.test(g) && !/(a|ión|dad|tad|tud|as)$/.test(k)).map((x) => x[0]).join(" "));
  console.log("RARAS m en -a/-ión/-dad:", una.filter(([k, g]) => /^(el|los)$/.test(g) && /(a|ión|dad|tad|tud|as)$/.test(k)).map((x) => x[0]).join(" "));
  console.log("PLURAL:", una.filter(([, g]) => /s$/.test(g)).map((x) => x.reverse().join(" ")).join(", "));
  console.log("MF:", una.filter(([, g]) => g.includes("/")).map((x) => x[0]).join(" "));
  console.log("m en -o con pareja en -a:", una.filter(([k, g]) => /^(el|los)$/.test(g) && /o$/.test(k) && cuenta.get(k.slice(0, -1) + "a")).map((x) => x[0]).join(" "));
  console.log("m resto:", una.filter(([k, g]) => /^(el|los)$/.test(g) && !/[oa]$/.test(k)).map((x) => x[0]).join(" "));
  console.log("f en -a:", una.filter(([k, g]) => /^las?$/.test(g) && /a$/.test(k)).map((x) => x[0]).join(" "));
}
