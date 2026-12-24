// Comprueba las tareas de relacionar de la prueba auditiva con enunciados.json ya aplicado: node scripts/verificar-enunciados-dele.mjs
import fs from "node:fs";
import path from "node:path";
import { aplicarEnunciados } from "./enunciados-dele.mjs";
import { h as deClips, j as deGuion } from "../src/lib/oficial-loader.js";

const DIR = path.resolve(import.meta.dirname, "../src/data/oficial");
const datos = JSON.parse(fs.readFileSync(path.join(DIR, "enunciados.json"), "utf8"));
const plano = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\[[^\]]*\]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const examenes = [];
for (const n of ["a1", "a2", "b1", "b2"]) examenes.push(...Object.values(await import(path.join(DIR, `oficial-${n}.js`))).find(Array.isArray));
for (const f of fs.readdirSync(path.join(DIR, "nuevos")).filter((x) => x.endsWith(".json"))) examenes.push(JSON.parse(fs.readFileSync(path.join(DIR, "nuevos", f), "utf8")));

const fallos = [];
const usados = new Set();
const letrasCorrectas = {};
let tareas = 0;
for (const original of examenes) {
  const codigo = original.codigo || `${original.nivel}-${String(original.modelo).padStart(2, "0")}`;
  const examen = aplicarEnunciados(original, datos);
  if (datos[codigo]) usados.add(codigo);
  for (const t of examen.pruebas.find((p) => p.prueba === 2).tareas) {
    const letras = t.items?.[0]?.opciones || [];
    if (letras.length < 8 || !letras.every((l) => /^[A-L]$/.test(l))) continue;
    tareas++;
    const id = `${codigo} T${t.num}`;
    const textos = new Map((t.parejas || []).map((p) => [p.corresponde, p.enunciado]));
    const sin = letras.filter((l) => !textos.get(l)?.trim() || /^mensaje \d+$/i.test(textos.get(l)));
    if (sin.length) fallos.push(`${id}: letras sin texto ${sin.join("")}`);
    if (new Set([...textos.values()].map(plano)).size !== letras.length) fallos.push(`${id}: opciones repetidas`);
    if (new Set(t.items.map((i) => i.correcta)).size !== t.items.length || t.items.some((i) => !(i.correcta >= 0))) fallos.push(`${id}: clave repetida o vacía`);
    const audios = (t.clips?.length ? deClips(t.clips) : deGuion(t.guion)).map((a) => plano(a.texto));
    if (audios.length === t.items.length) t.items.forEach((i, n) => { if (!audios[n].includes(plano(i.fraseSoporte))) fallos.push(`${id}: la frase de apoyo ${n + 1} no está en su audio`); });
    t.items.forEach((i) => {
      if (/\b(enunciado|opci[oó]n|letra) [A-L]\b/.test(i.justificacion || "")) fallos.push(`${id}: la explicación ${i.num} cita una letra`);
      if (datos[codigo]?.[t.num]) letrasCorrectas[letras[i.correcta]] = (letrasCorrectas[letras[i.correcta]] || 0) + 1;
    });
    const clave = examen.claves?.auditiva?.find((c) => c.tarea === t.num);
    if (clave?.items.some((c, n) => c.correcta !== t.items[n].correcta)) fallos.push(`${id}: claves distintas de los ítems`);
  }
}
for (const c of Object.keys(datos)) if (!usados.has(c)) fallos.push(`${c}: no existe ese modelo`);
console.log(`${tareas} tareas de relacionar · fallos: ${fallos.length} · reparto de letras correctas:`, JSON.stringify(letrasCorrectas));
fallos.slice(0, 60).forEach((f) => console.log(" -", f));
process.exit(fallos.length ? 1 : 0);
