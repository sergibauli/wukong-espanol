// v47 · Viaje del Rey Mono · música de fondo (scripts/musica-viaje.py). Se descarga solo si el sonido y la música están encendidos,
// empieza con el primer toque (los navegadores no dejan antes), se funde entre temas y baja sola mientras suena una palabra en español.
import * as React from "react";
import { audioActual } from "../../../components/lesson/fx.js";
import { useSound } from "../../../lib/sound.jsx";

const TEMAS = { camino: 24 * 4 * 60 / 92, victoria: 32, duelo: 16 * 4 * 60 / 148 }, MARGEN = 0.5, VOLUMEN = { camino: 0.26, victoria: 0.36, duelo: 0.34 }, CAPA = { duelo: "duelo-ataque" }; // bucle en segundos, sin los márgenes del mp3
let ctx = null, salida = null, hueco = null, quiere = null, suena = null, fin = 0, reloj = 0; const buferes = {};

const hablando = () => { const a = audioActual(); return Boolean((a && !a.paused && !a.ended) || window.speechSynthesis?.speaking); };
function vigilar() { if (ctx && salida) salida.gain.setTargetAtTime(document.hidden ? 0 : hablando() ? 0.22 : 1, ctx.currentTime, hablando() ? 0.06 : 0.35); }
const despertar = () => { if (ctx && ctx.state !== "running") ctx.resume?.().catch?.(() => {}); };

async function cargar(tema) {
  const r = await fetch(`./juegos/viaje/musica/${tema}.mp3`); if (!r.ok) throw new Error(String(r.status));
  const datos = await r.arrayBuffer(); return new Promise((ok, no) => ctx.decodeAudioData(datos, ok, no)); // con retrollamadas: el Safari antiguo no devuelve promesa
}
function callar(s, seg) { if (!s) return; for (const x of [s, s.capa]) if (x) { x.v.gain.setTargetAtTime(0, ctx.currentTime, seg / 3); try { x.f.stop(ctx.currentTime + seg * 1.6); } catch { /* ya parada */ } } }
let brio = 0;
/** La capa del ataque suena siempre, muda y al mismo compás; `avivar` la sube cuando sopla un dragón o chocan los campos. */
async function ponerCapa(s) {
  const n = CAPA[s.tema]; try { const datos = await (buferes[n] ||= cargar(n)); if (suena !== s || !ctx) return; const f = ctx.createBufferSource(), v = ctx.createGain(), va = (ctx.currentTime + 0.05 - s.t0) % TEMAS[s.tema]; f.buffer = datos; f.loop = true; f.loopStart = MARGEN; f.loopEnd = MARGEN + TEMAS[s.tema]; v.gain.value = 0; f.connect(v).connect(salida); f.start(ctx.currentTime + 0.05, MARGEN + va); s.capa = { f, v }; avivar(brio); } catch { delete buferes[n]; }
}
/** `x`, de 0 a 1: cuánta batalla hay en la música. */
export function avivar(x) { brio = x; const c = suena?.capa; if (c && ctx) c.v.gain.setTargetAtTime(x * 0.42, ctx.currentTime, x ? 0.08 : 0.5); }
/** La música se aparta un instante para que se oiga el golpe, y vuelve. `seg`: lo que tarda en volver. */
export function agachar(seg = 0.5) { if (!ctx || !hueco) return; const t = ctx.currentTime, g = hueco.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.12, t, 0.015); g.setTargetAtTime(1, t + seg * 0.45, seg * 0.35); }
async function poner(tema) {
  clearTimeout(fin); quiere = tema;
  if (suena?.tema === tema) return;
  if (!tema) { callar(suena, 0.9); suena = null; clearInterval(reloj); reloj = 0; fin = setTimeout(() => { if (!quiere) { ctx?.close?.().catch?.(() => {}); ctx = salida = hueco = null; for (const k in buferes) delete buferes[k]; } }, 4000); return; }
  try {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); salida = ctx.createGain(); hueco = ctx.createGain(); salida.connect(hueco).connect(ctx.destination); }
    despertar(); const b = (buferes[tema] ||= cargar(tema)), datos = await b; if (quiere !== tema || !ctx || suena?.tema === tema) return;
    const f = ctx.createBufferSource(), v = ctx.createGain(); f.buffer = datos; f.loop = true; f.loopStart = MARGEN; f.loopEnd = MARGEN + TEMAS[tema]; v.gain.value = 0; v.gain.setTargetAtTime(VOLUMEN[tema], ctx.currentTime, tema === "camino" ? 0.8 : 0.15); f.connect(v).connect(salida); f.start(0, MARGEN);
    callar(suena, tema === "duelo" ? 0.35 : 0.8); const s = (suena = { tema, f, v, t0: ctx.currentTime }); if (CAPA[tema]) ponerCapa(s); reloj ||= setInterval(vigilar, 120);
  } catch { delete buferes[tema]; /* sin música se juega igual */ }
}

/** Mantiene sonando `tema` ("camino", "duelo", "victoria" o null) mientras la pantalla esté puesta. */
export function useMusica(tema) {
  const { soundEnabled, musicEnabled } = useSound(), va = soundEnabled && musicEnabled ? tema : null;
  React.useEffect(() => { let fuera = false; const toque = () => { quitar(); if (!fuera) poner(va); }, tipos = ["pointerup", "keydown"], quitar = () => tipos.forEach((t) => window.removeEventListener(t, toque, true)); if (!va) { if (quiere) poner(null); } else if (ctx?.state === "running" || navigator.userActivation?.hasBeenActive) poner(va); else tipos.forEach((t) => window.addEventListener(t, toque, true)); window.addEventListener("pointerup", despertar, true); return () => { fuera = true; quitar(); window.removeEventListener("pointerup", despertar, true); }; }, [va]);
  React.useEffect(() => () => { const antes = quiere; if (antes) setTimeout(() => { if (!montadas) poner(null); }, 400); }, []);
  React.useEffect(() => { montadas++; return () => { montadas--; }; }, []); // de la entrada a la partida la música no se corta
}
let montadas = 0;
