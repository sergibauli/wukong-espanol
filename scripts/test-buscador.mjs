// Pruebas del buscador del diccionario con los datos reales. Uso: npm run test:diccionario
import { readFileSync } from "node:fs";
import { buscarPalabras, reunir } from "../src/lib/buscadorDiccionario.js";
const D = new URL("../src/data/diccionarios/", import.meta.url);
const tomos = [];
for (const n of ["a1", "a2", "b1", "b2"]) tomos.push([n.toUpperCase(), (await import(new URL(`${n}Dictionary.js`, D)))[`${n}Dictionary`]]);
const entradas = reunir(tomos);
console.log(`${entradas.length} palabras`);
const { pinyin } = JSON.parse(readFileSync(new URL("extras.json", D)));
let mal = 0;
const es = (l, n = 8) => l.slice(0, n).map((e) => e.es);
function prueba(q, donde, espera) {
  const t = performance.now(), r = buscarPalabras(entradas, q, pinyin), ms = performance.now() - t;
  const lista = es(r[donde]), ok = espera === null ? !r.directas.length && !r.parecidas.length && !r.enEjemplos.length : lista.includes(espera);
  if (!ok) mal++;
  console.log(`${ok ? "ok " : "MAL"} «${q}» → ${donde}: ${lista.slice(0, 5).join(", ") || "—"} (${ms.toFixed(1)} ms)`);
}
prueba("jardin", "directas", "jardín");
prueba("JARDÍN", "directas", "jardín");
prueba("el jardín", "directas", "jardín");
prueba("médico", "directas", "médico");
prueba("espana", "directas", "España");
prueba("花园", "directas", "jardín");
prueba("你好", "directas", "hola");
prueba("nihao", "directas", "hola");
prueba("ni hao", "directas", "hola");
prueba("huayuan", "directas", "jardín");
prueba("ola", "directas", "hola");
prueba("jradin", "parecidas", "jardín");
prueba("kasa", "directas", "casa");
prueba("restorante", "parecidas", "restaurante");
prueba("vibliotec", "parecidas", "biblioteca");
prueba("ospital", "directas", "hospital");
prueba("despierto", "enEjemplos", "despertarse");
prueba("xqzwk", "directas", null);
prueba("(((", "directas", null);
prueba("c", "directas", "casa");
for (const [q, x] of [["lüyou", "turismo"], ["lvse", "verde"], ["luse", "verde"], ["nüren", "mujer"], ["nuer", "hija"]]) prueba(q, "directas", x);
prueba("tren", "parecidas", "entrenar");
for (const [q, si] of [["pero", 0], ["soy", 0], ["voy", 0], ["porque", 0], ["muy", 0], ["perro", 1], ["ola", 1], ["nihao", 1], ["花园", 1], ["cas", 1]])
  if (buscarPalabras(entradas, q, pinyin).segura !== !!si) (mal++, console.log(`MAL «${q}» segura debe ser ${!!si}`));
for (const e of entradas) if (e.usos.some((u, i) => e.usos.some((x, j) => i !== j && x.zh === u.zh))) (mal++, console.log("MAL acepción repetida", e.es));
if (es(buscarPalabras(entradas, "ola", pinyin).directas, 1)[0] !== "hola") (mal++, console.log("MAL «ola» no da hola la primera"));
if (es(buscarPalabras(entradas, "casa", pinyin).directas, 1)[0] !== "casa") (mal++, console.log("MAL «casa» no sale la primera"));
console.log(mal ? `${mal} fallos` : "todo bien");
process.exit(mal ? 1 : 0);
