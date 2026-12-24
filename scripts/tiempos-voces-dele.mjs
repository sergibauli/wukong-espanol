// Cuándo empieza cada palabra en los MP3 de los exámenes: public/audio/dele-tiempos/<examen>.json, un fichero
// pequeño por examen que solo se descarga al abrir el texto del audio (src/components/examen/TranscripcionViva.jsx).
//   { "<clave del MP3>": [inicio de la 1.ª palabra, y luego la diferencia con la anterior…, final de la última] }  (centésimas)
// Palabras = textoHablado(texto).split(" "): la clave del MP3 sale de ese mismo texto, así que no se pueden desparejar.
//
// Los tiempos los saca scripts/tiempos-voces-dele.py, que coloca el texto ya conocido sobre el sonido con Vosk (Apache 2.0):
//   python3 -m venv DIR/venv && DIR/venv/bin/pip install vosk num2words
//   (descomprimir https://alphacephei.com/vosk/models/vosk-model-small-es-0.42.zip en DIR)
//   node scripts/tiempos-voces-dele.mjs DIR/venv/bin/python DIR/vosk-model-small-es-0.42 [--todo]
// Reanudable: solo calcula los MP3 que faltan (--todo los rehace). Ejecútalo tras generar voces nuevas.
// Sin tiempos la app no falla: reparte las palabras por su longitud.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { h as segmentosDeClips, j as segmentosDeGuion } from "../src/lib/oficial-loader.js";
import { claveOficial, clavePractica, turnosDeAudio, turnosPractica } from "../src/lib/vocesDele.js";

const [python, modelo] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const todo = process.argv.includes("--todo");
const SALIDA = "public/audio/dele-tiempos";
const indice = new Set(JSON.parse(fs.readFileSync("src/data/audio-index-dele.json", "utf8")));
const reparto = JSON.parse(fs.readFileSync("src/data/reparto-dele.json", "utf8"));

const examenes = new Map(); // examen → Map(clave → texto)
const anadir = (examen, turnos) => {
  if (!examenes.has(examen)) examenes.set(examen, new Map());
  for (const t of turnos) if (t.clave && indice.has(t.clave)) examenes.get(examen).set(t.clave, t.texto);
};
const modulo = async (ruta) => Object.values(await import(pathToFileURL(path.resolve(ruta)).href))[0];

const oficiales = [];
for (const nivel of ["a1", "a2", "b1", "b2"]) oficiales.push(...(await modulo(`src/data/oficial/oficial-${nivel}.js`)));
for (const f of fs.readdirSync("src/data/oficial/nuevos").filter((n) => n.endsWith(".json"))) oficiales.push(JSON.parse(fs.readFileSync(`src/data/oficial/nuevos/${f}`, "utf8")));
for (const examen of oficiales) {
  const clave = claveOficial(examen.nivel, examen.modelo);
  const leer = (segmentos) => segmentos.forEach((s) => anadir(clave, turnosDeAudio(s.texto, reparto[clave])));
  const recorrer = (objeto) => {
    if (!objeto || typeof objeto !== "object") return;
    if (Array.isArray(objeto)) return objeto.forEach(recorrer);
    const clips = segmentosDeClips(objeto.clips);
    if (clips.length) leer(clips);
    else if (typeof objeto.guion === "string") leer(segmentosDeGuion(objeto.guion));
    if (typeof objeto.textoAudio === "string") leer([{ texto: objeto.textoAudio }]);
    if (typeof objeto.guionAudio === "string") leer(segmentosDeGuion(objeto.guionAudio));
    Object.values(objeto).forEach(recorrer);
  };
  recorrer(examen.pruebas || examen);
}
for (const nivel of ["A1", "A2", "B1", "B2"]) {
  for (const sufijo of ["", "-extra", "-extra2", "-extra3", "-extra4", "-extra5"]) {
    const ruta = `src/data/examenes/${nivel.toLowerCase()}-exams${sufijo}.js`;
    if (!fs.existsSync(ruta)) continue;
    for (const examen of await modulo(ruta)) {
      const clave = clavePractica(nivel, examen.id);
      if (examen.level === nivel && examen.listening?.transcription && reparto[clave]) anadir(clave, turnosPractica(examen.listening.transcription, reparto[clave]));
    }
  }
}

const hechos = {};
if (!todo && fs.existsSync(SALIDA)) for (const f of fs.readdirSync(SALIDA)) Object.assign(hechos, JSON.parse(fs.readFileSync(`${SALIDA}/${f}`, "utf8")));
const faltan = new Map();
for (const locuciones of examenes.values()) for (const [clave, texto] of locuciones) if (!hechos[clave]) faltan.set(clave, texto);
console.log(`${examenes.size} exámenes · faltan ${faltan.size} MP3`);
if (faltan.size) {
  if (!python || !modelo) throw new Error("Uso: node scripts/tiempos-voces-dele.mjs PYTHON MODELO_VOSK [--todo]");
  const r = spawnSync(python, ["scripts/tiempos-voces-dele.py", modelo], { input: JSON.stringify([...faltan]), maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "inherit"] });
  if (r.status !== 0) throw new Error("falló tiempos-voces-dele.py");
  Object.assign(hechos, JSON.parse(r.stdout.toString()));
}
fs.rmSync(SALIDA, { recursive: true, force: true });
fs.mkdirSync(SALIDA, { recursive: true });
let bytes = 0;
for (const [examen, locuciones] of examenes) {
  const datos = Object.fromEntries([...locuciones.keys()].filter((c) => hechos[c]).map((c) => [c, hechos[c]]));
  if (!Object.keys(datos).length) continue;
  const texto = JSON.stringify(datos);
  bytes += texto.length;
  fs.writeFileSync(`${SALIDA}/${examen}.json`, texto);
}
console.log(`${SALIDA}: ${(bytes / 1024).toFixed(0)} KB en total, ${(bytes / 1024 / examenes.size).toFixed(1)} KB por examen`);
