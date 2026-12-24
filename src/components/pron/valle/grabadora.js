// Grabar con un toque: se abre el micrófono, se para sola al acabar de hablar y devuelve la voz analizada.
// Guarda el sonido en crudo (no depende de MediaRecorder ni de sus formatos) y nada sale del aparato.
import * as React from "react";
import { analizar, aWav, bajar, HZ, instante } from "../analisis.js";

export const hayMicro = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && !!(window.AudioContext || window.webkitAudioContext);
const CALLADO = 0.75, TOPE = 12; // s
const PROCESO = `registerProcessor("ve35-mic", class extends AudioWorkletProcessor { process(e) { const c = e[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; } });`;

/**
 * ¿Se ha perdido sonido por el camino? (equipo ahogado). Dos señales: huecos de cero exacto en medio de la voz,
 * y que el reloj haya corrido más que el sonido recibido. Con sonido perdido no se juzga: se pide repetir.
 */
function perdido(todo, hz, llegadas) {
  let huecos = 0;
  for (let i = 0; i < todo.length; ) {
    if (todo[i] !== 0) { i++; continue; }
    let j = i;
    while (j < todo.length && todo[j] === 0) j++;
    if (j - i >= 120 && j - i < hz * 0.5) {
      const pico = (a, b) => { let m = 0; for (let k = Math.max(0, a); k < Math.min(todo.length, b); k++) m = Math.max(m, Math.abs(todo[k])); return m; };
      if (pico(i - 90, i) > 0.03 && pico(j, j + 90) > 0.03) huecos += (j - i) / hz;
    }
    i = j;
  }
  // retraso mínimo de los trozos al principio y al final: si crece, faltan trozos
  const n = llegadas.length, corte = llegadas[n - 1]?.[0] ?? 0, min = (f) => llegadas.reduce((m, [ms, s]) => (f(ms) ? Math.min(m, ms / 1000 - s) : m), Infinity), a = min((ms) => ms < llegadas[0][0] + 500), b = min((ms) => ms > corte - 700);
  // ya se hablaba cuando se abrió el micrófono: falta el principio, que es justo lo que se juzga
  const nivel = (x, y) => { let m = 0; for (let k = Math.max(0, x | 0); k < Math.min(todo.length, y | 0); k++) m = Math.max(m, Math.abs(todo[k])); return m; };
  const inicio = nivel(hz * 0.005, hz * 0.05), antes = inicio > 0.02 && inicio > nivel(0, todo.length) * 0.15 && inicio > nivel(todo.length - hz * 0.25, todo.length) * 2.5;
  return { huecos, faltan: Math.max(0, b - a), antes };
}

/**
 * { fase: "lista"|"pidiendo"|"grabando"|"pensando", aviso, vivo (ref: { t, puntos: [{ t, fuerza, sonora }] }), grabar(esperado s), parar, cancelar }
 * onLista({ url, analisis, dura }) al terminar.
 */
export function useGrabadora(onLista) {
  const [fase, setFase] = React.useState("lista"), [aviso, setAviso] = React.useState(null);
  const vivo = React.useRef({ t: 0, puntos: [], habla: false }), g = React.useRef(null), listo = React.useRef(onLista), montada = React.useRef(true);
  listo.current = onLista;

  const cerrar = () => {
    const x = g.current;
    g.current = null;
    if (!x) return;
    clearInterval(x.reloj);
    clearTimeout(x.tarda);
    x.flujo?.getTracks().forEach((t) => t.stop());
    x.nodo?.disconnect?.();
    x.ctx?.close?.().catch?.(() => {});
  };
  React.useEffect(() => {
    montada.current = true;
    return () => ((montada.current = false), cerrar());
  }, []);

  const juntar = (trozos) => {
    const o = new Float32Array(trozos.reduce((s, t) => s + t.length, 0));
    let p = 0;
    for (const t of trozos) o.set(t, p), (p += t.length);
    return o;
  };
  const parar = () => {
    const x = g.current;
    if (!x || x.fin) return;
    x.fin = true;
    setFase("pensando");
    // el último trozo todavía viene de camino
    setTimeout(() => {
      if (g.current !== x) return; // cancelada: ya es otra palabra u otra toma
      const todo = juntar(x.trozos), hz = x.ctx.sampleRate;
      const roto = perdido(todo, hz, x.llegadas || [[0, 0]]);
      if (import.meta.env.DEV) (window.__roto = roto);
      cerrar();
      if (!montada.current) return;
      const analisis = analizar(bajar(todo, hz));
      if (import.meta.env.DEV && analisis) window.__roto.voz = Array.from(analisis.voz.slice(analisis.a, analisis.b)).filter((_, i) => i % 4 === 0).map((v) => Math.round(v * 9)).join("");
      setFase("lista");
      if (!analisis) return setAviso({ tipo: "nada", titulo: ["No te he oído", "没听到声音"], es: "Acércate al micrófono y dilo más fuerte.", zh: "没有录到声音，请靠近麦克风，大声一点。" });
      if (roto.antes) return setAviso({ tipo: "nada", titulo: ["Empieza un poco después", "稍等再说"], es: "Has empezado un poco pronto. Espera a ver «Te escucho» y dilo.", zh: "说得早了一点。等看到“正在听”再说。" });
      if (roto.huecos > 0.02 || roto.faltan > 0.06) return setAviso({ tipo: "nada", titulo: ["Se ha cortado el sonido", "声音中断"], es: "El sonido se ha cortado y así no puedo juzgarlo. Dilo otra vez.", zh: "声音断断续续，没法判断，请再说一次。" });
      listo.current?.({ url: URL.createObjectURL(aWav(todo, hz)), analisis });
    }, 90);
  };
  const cancelar = () => (cerrar(), setFase("lista"));

  const grabar = async (esperado = 1) => {
    if (g.current) return;
    setAviso(null);
    setFase("pidiendo");
    const x = { trozos: [], cola: [] };
    g.current = x;
    // el navegador pregunta y nadie contesta: se explica, y el tambor sirve para cancelar
    x.tarda = setTimeout(() => g.current === x && setAviso({ tipo: "espera", es: "Falta tu permiso: busca el aviso del navegador y pulsa «Permitir».", zh: "请在浏览器弹出的提示中点“允许”使用麦克风。" }), 6000);
    try {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      x.ctx = new Contexto(); // dentro del toque: iOS lo exige
      x.flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
      if (g.current !== x) return x.flujo.getTracks().forEach((t) => t.stop());
      clearTimeout(x.tarda);
      setAviso(null);
      await Promise.race([x.ctx.resume?.(), new Promise((f) => setTimeout(f, 3000))]);
      const fuente = x.ctx.createMediaStreamSource(x.flujo), mudo = x.ctx.createGain(), entra = (c) => { x.trozos.push(c); x.n = (x.n || 0) + c.length; (x.llegadas ??= []).push([performance.now(), x.n / x.ctx.sampleRate]); };
      mudo.gain.value = 0;
      try {
        if (!x.ctx.audioWorklet) throw new Error("antiguo");
        const url = URL.createObjectURL(new Blob([PROCESO], { type: "text/javascript" }));
        await x.ctx.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
        x.nodo = new AudioWorkletNode(x.ctx, "ve35-mic");
        x.nodo.port.onmessage = (e) => entra(e.data);
      } catch {
        x.nodo = x.ctx.createScriptProcessor(2048, 1, 1);
        x.nodo.onaudioprocess = (e) => entra(e.inputBuffer.getChannelData(0).slice(0));
      }
      if (g.current !== x) return undefined;
      fuente.connect(x.nodo).connect(mudo).connect(x.ctx.destination);
      const v = (vivo.current = { t: 0, puntos: [], habla: false, pico: 0.02 }), hz = x.ctx.sampleRate;
      let leidos = 0, resto = new Float32Array(0), suelo = 0.02, ultima = 0;
      x.reloj = setInterval(() => {
        // lo que ha llegado desde la última vez
        const nuevos = x.trozos.slice(leidos);
        if (nuevos.length) {
          leidos = x.trozos.length;
          const c = bajar(juntar(nuevos), hz), unido = new Float32Array(resto.length + c.length);
          unido.set(resto), unido.set(c, resto.length);
          resto = unido.slice(-900);
          v.t += c.length / HZ;
          const q = instante(resto);
          v.pico = Math.max(v.pico, q.fuerza);
          if (v.t < 0.25) suelo = Math.min(0.03, Math.max(0.004, q.fuerza));
          else if (!v.habla) suelo = Math.min(suelo, Math.max(0.003, q.fuerza * 1.5));
          const alto = q.fuerza > Math.max(0.014, suelo * 3, v.pico * 0.09);
          if (alto) (ultima = v.t), v.habla || ((v.habla = true), (v.desde = Math.max(0, v.t - 0.06)));
          v.puntos.push({ t: v.t, fuerza: alto ? q.fuerza : 0, sonora: q.sonora });
        }
        if (!v.t && performance.now() - x.abierto > 4000) { cerrar(); setFase("lista"); return setAviso({ tipo: "sin", es: "El micrófono no envía sonido. Prueba con otro o revisa el permiso.", zh: "麦克风没有声音，请检查权限或换一个。" }); }
        if ((v.habla && v.t - ultima > (esperado < 0.8 ? 0.5 : CALLADO)) || (!v.habla && v.t > 6) || v.t > Math.min(TOPE, 6 + esperado * 3)) parar();
      }, 33);
      x.abierto = performance.now();
      setFase("grabando");
    } catch (e) {
      if (g.current !== x) return;
      cerrar();
      if (!montada.current) return;
      setFase("lista");
      setAviso(e?.name === "NotAllowedError" || e?.name === "SecurityError"
        ? { tipo: "permiso", es: "Permítelo en los ajustes del navegador o del móvil y vuelve a tocar el tambor. Mientras, escucha y repite en voz alta.", zh: "请在浏览器或手机设置中允许使用麦克风，再点一次鼓。也可以先听，再大声跟读。" }
        : { tipo: "sin", es: "No encuentro ningún micrófono. Puedes escuchar y repetir en voz alta.", zh: "找不到麦克风。你可以先听，再大声跟读。" });
    }
  };
  return { fase, aviso, setAviso, vivo, grabar, parar, cancelar };
}

// Reconocimiento de voz del navegador, solo como segunda opinión: en China casi nunca está disponible.
const Reconocedor = () => (typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null);
export const hayReconocimiento = () => !!Reconocedor();
/** En el ordenador puede escuchar a la vez que se graba; en el móvil los dos se pelean por el micrófono. */
export const reconoceALaVez = () => hayReconocimiento() && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
/** Promesa de [transcripciones] o null (sin servicio, sin red, sin voz). `mando.parar()` lo cierra. */
export function reconocer(mando = {}) {
  const SR = Reconocedor();
  if (!SR) return Promise.resolve(null);
  return new Promise((listo) => {
    try {
      const r = new SR(), tope = setTimeout(() => { try { r.abort(); } catch { /* ya cerrado */ } listo(null); }, 15000), fin = (v) => (clearTimeout(tope), listo(v));
      Object.assign(r, { lang: "es-ES", interimResults: false, maxAlternatives: 5, continuous: false });
      r.onresult = (e) => fin([...e.results[0]].map((a) => a.transcript));
      r.onerror = () => fin(null);
      r.onend = () => fin(null);
      mando.parar = () => { try { r.stop(); } catch { /* ya cerrado */ } };
      mando.cortar = () => { fin(null); try { r.abort(); } catch { /* ya cerrado */ } };
      r.start();
    } catch {
      listo(null);
    }
  });
}
