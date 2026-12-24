// Comprueba los dioramas de las unidades: están las del catálogo, sus piezas existen y no hay dos dioramas iguales.
//   node scripts/verificar-composiciones.mjs
import fs from "node:fs";
import { COMPOSICIONES } from "../src/components/unidades/composiciones.js";
import { PIEZAS, pieza } from "../src/components/unidades/piezas.js";
const catalogo = JSON.parse(fs.readFileSync(new URL("../src/data/modulos/catalog.json", import.meta.url)));
const fallos = [], vistos = new Map(), usadas = new Set();
const LUGARES = ["patio", "campo", "ciudad", "mar", "sala", "teatro", "cielo"];
for (const { numero, titulo } of catalogo) {
  const c = COMPOSICIONES[numero];
  if (!c) { fallos.push(`Falta la unidad ${numero} (${titulo})`); continue; }
  if (!LUGARES.includes(c.lugar)) fallos.push(`${numero}: lugar «${c.lugar}»`);
  for (const [clave] of [...c.escena, ...c.mini]) {
    if (clave.startsWith("pj:")) {
      if (!fs.existsSync(new URL(`../public/dialogo/pj-${clave.slice(3)}.webp`, import.meta.url))) fallos.push(`${numero}: no hay personaje «${clave}»`);
      continue;
    }
    try { pieza(clave); usadas.add(clave.split(":")[0]); } catch (e) { fallos.push(`${numero}: ${e.message}`); }
  }
  const firma = c.mini.map(([k]) => k).sort().join("+");
  if (vistos.has(firma)) fallos.push(`${numero} y ${vistos.get(firma)} tienen el mismo diorama pequeño (${firma})`);
  vistos.set(firma, numero);
}
const sobran = Object.keys(PIEZAS).filter((p) => !usadas.has(p));
if (sobran.length) console.log("Piezas sin usar:", sobran.join(", "));
console.log(fallos.length ? fallos.join("\n") : `${catalogo.length} unidades, ${usadas.size} piezas distintas. Todo en orden.`);
process.exit(fallos.length ? 1 : 0);
