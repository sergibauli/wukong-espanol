// Reparto de voces SOLO para los modelos oficiales que aún no tienen (p. ej. simulacros nuevos creados sin clave
// de Fish Audio), con voces de España de Piper (modelos abiertos rhasspy/piper-voices) y variantes de tono.
// No toca los repartos existentes (y por tanto ningún MP3 ya generado).
//   node scripts/reparto-dele-piper.mjs > /tmp/lista.json
//   python3 scripts/voces-dele-piper.py /tmp/lista.json <carpeta con es_ES-davefx-medium.onnx y es_ES-sharvard-medium.onnx>
import fs from "node:fs";
import path from "node:path";
import { j as segmentosDeGuion, h as segmentosDeClips } from "../src/lib/oficial-loader.js";
import { turnosDeAudio, anuncioAudio, necesidadesDeAudio, claveOficial, fnv1a } from "../src/lib/vocesDele.js";

// Voces Piper (ver VOCES en voces-dele-piper.py): 3 de hombre y 3 de mujer (variantes de tono de las de España)
const VOCES = { hombre: ["pv-h1", "pv-h2", "pv-h3"], mujer: ["pv-m1", "pv-m2", "pv-m3"] };

const RUTA_REPARTO = "src/data/reparto-dele.json";
const reparto = JSON.parse(fs.readFileSync(RUTA_REPARTO, "utf8"));
const carpeta = path.resolve("src/data/oficial/nuevos");
// Opcional: códigos concretos (node scripts/reparto-dele-piper.mjs A1-24 A2-25); sin argumentos, todos los que no tienen reparto
const solo = new Set(process.argv.slice(2));
const examenes = fs
  .readdirSync(carpeta)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(carpeta, f), "utf8")));

// Mismos grupos de audio que reparto-dele.mjs / verificar-audios-dele.mjs
function audiosOficiales(examen) {
  const grupos = [];
  const recorrer = (objeto) => {
    if (!objeto || typeof objeto !== "object") return;
    if (Array.isArray(objeto)) return objeto.forEach(recorrer);
    if (typeof objeto.guion === "string") {
      const clips = segmentosDeClips(objeto.clips);
      const items = (objeto.items || []).filter((item) => item.textoAudio).map((item, i) => ({ etiqueta: `Audio ${i + 1}`, texto: item.textoAudio }));
      grupos.push(clips.length ? clips : items.length ? items : segmentosDeGuion(objeto.guion));
      if (clips.length || items.length) grupos.push(segmentosDeGuion(objeto.guion));
    }
    if (typeof objeto.guionAudio === "string") grupos.push(segmentosDeGuion(objeto.guionAudio));
    for (const [clave, valor] of Object.entries(objeto)) if (clave !== "guion" && clave !== "guionAudio") recorrer(valor);
  };
  recorrer(examen.pruebas || examen);
  return grupos;
}

const locuciones = new Map();
const anadir = (turno) => turno.clave && turno.texto && locuciones.set(turno.clave, { voz: turno.voz, texto: turno.texto, clave: turno.clave });
const nuevos = [];
examenes.forEach((examen, indice) => {
  const clave = claveOficial(examen.nivel, examen.modelo);
  if (reparto[clave] || (solo.size && !solo.has(examen.codigo))) return;
  const grupos = audiosOficiales(examen);
  const necesita = { hombre: 0, mujer: 0 };
  for (const grupo of grupos)
    for (const segmento of grupo) {
      const n = necesidadesDeAudio(segmento.texto);
      necesita.hombre = Math.max(necesita.hombre, n.hombre);
      necesita.mujer = Math.max(necesita.mujer, n.mujer);
    }
  // Orden distinto por examen (determinista) para que no suenen todos igual
  const orden = (sexo) => [...VOCES[sexo]].sort((a, b) => fnv1a(clave + a).localeCompare(fnv1a(clave + b)));
  const hombres = orden("hombre");
  const mujeres = orden("mujer");
  const narradorEsMujer = indice % 2 === 1;
  const narrador = narradorEsMujer ? mujeres.pop() : hombres.pop();
  const tomar = (lista, n) => Array.from({ length: Math.max(1, n) }, (_, i) => lista[i % lista.length]);
  reparto[clave] = { narrador, hombres: tomar(hombres, necesita.hombre), mujeres: tomar(mujeres, necesita.mujer) };
  nuevos.push(clave);
  for (const grupo of grupos)
    grupo.forEach((segmento, i) => {
      turnosDeAudio(segmento.texto, reparto[clave]).forEach(anadir);
      const numero = (String(segmento.etiqueta || "").match(/\d+/) || [])[0];
      anadir(anuncioAudio(`Audio ${numero || i + 1}.`, reparto[clave]));
      anadir(anuncioAudio(`Audio ${i + 1}.`, reparto[clave]));
    });
});

fs.writeFileSync(RUTA_REPARTO, JSON.stringify(reparto));
const lista = [...locuciones.values()];
console.error(`Reparto nuevo para: ${nuevos.join(", ") || "ninguno"} · ${lista.length} locuciones · ${lista.reduce((s, t) => s + t.texto.length, 0)} caracteres`);
process.stdout.write(JSON.stringify(lista));
