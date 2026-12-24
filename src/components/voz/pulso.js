// v34 · Qué suena ahora mismo y con qué fuerza. Todo sale del audio de verdad: la envolvente se calcula del MP3 y la
// posición, del elemento <audio>. Con la voz del sistema (speechSynthesis) se sabe que habla, pero no con qué fuerza: nivel = null.
import * as React from "react";
import { audioActual } from "../lesson/fx.js";
import { elementoAudioExamen } from "../../lib/audioExamen.jsx";

export const POR_SEGUNDO = 60;
const guardadas = new Map();

/** Fuerza (0–1) de una onda, POR_SEGUNDO valores por segundo, normalizada a su máximo. */
export function envolventeDe(buffer) {
  const x = buffer.getChannelData(0), paso = buffer.sampleRate / POR_SEGUNDO, n = Math.max(1, Math.floor(x.length / paso));
  const o = new Float32Array(n);
  let max = 1e-4;
  for (let i = 0; i < n; i++) {
    let s = 0;
    const a = Math.floor(i * paso), b = Math.min(x.length, Math.floor((i + 1) * paso));
    for (let j = a; j < b; j++) s += x[j] * x[j];
    o[i] = Math.sqrt(s / Math.max(1, b - a));
    if (o[i] > max) max = o[i];
  }
  for (let i = 0; i < n; i++) o[i] /= max;
  return { valores: o, duracion: buffer.duration };
}

const Fuera = typeof window !== "undefined" && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
/** Decodifica un audio (ArrayBuffer) sin abrir la salida de sonido. */
export const decodificar = (datos) => new Promise((ok, mal) => {
  if (!Fuera) return mal(new Error("sin Web Audio"));
  const p = new Fuera(1, 1, 44100).decodeAudioData(datos, ok, mal); // Safari antiguo solo admite las dos funciones
  p?.catch?.(() => {});
});

/** Envolvente de un audio por su URL (MP3 de la app o blob: de una grabación). Promesa de { valores, duracion } o null. */
export function envolvente(url) {
  if (!guardadas.has(url)) {
    if (guardadas.size > 80) guardadas.delete(guardadas.keys().next().value);
    const p = fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then(decodificar).then(envolventeDe);
    const q = p.then((v) => (q.listo = v)).catch(() => null); // un fallo no se reintenta en cada fotograma
    guardadas.set(url, q);
  }
  return guardadas.get(url);
}

const elementoSonando = () => {
  for (const a of [audioActual(), elementoAudioExamen()]) if (a && !a.paused && !a.ended && a.duration > 0.05 && !a.src.startsWith("data:")) return a;
  return null;
};

/**
 * Lectura de este instante, para llamarla en cada fotograma: { sonando, nivel, avance, url }.
 * nivel 0–1 (null si no se puede saber: voz del sistema o MP3 aún sin decodificar) · avance 0–1 o null.
 */
export function leerPulso() {
  const a = elementoSonando();
  if (a) {
    const e = envolvente(a.src).listo;
    const i = e ? Math.min(e.valores.length - 1, Math.floor(a.currentTime * POR_SEGUNDO)) : 0;
    return { sonando: true, nivel: e ? e.valores[i] : null, avance: Math.min(1, a.currentTime / a.duration), url: a.src };
  }
  const s = typeof window !== "undefined" && window.speechSynthesis;
  return { sonando: !!(s && s.speaking && !s.paused), nivel: null, avance: null, url: null };
}

/** ¿Está sonando una voz de la app? Se mira 10 veces por segundo y solo repinta al cambiar. */
export function useSonando() {
  const [si, setSi] = React.useState(false);
  React.useEffect(() => {
    const id = setInterval(() => setSi(leerPulso().sonando), 100);
    return () => clearInterval(id);
  }, []);
  return si;
}

/** Fuerza (0–1) del micrófono a partir de un AnalyserNode ya conectado. */
export function nivelMicro(analizador, memoria = nivelMicro) {
  const n = analizador.fftSize;
  if (!memoria.datos || memoria.datos.length !== n) memoria.datos = new Uint8Array(n);
  analizador.getByteTimeDomainData(memoria.datos);
  let s = 0;
  for (const v of memoria.datos) s += (v - 128) ** 2;
  return Math.min(1, (Math.sqrt(s / n) / 128) * 4);
}
