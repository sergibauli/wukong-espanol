// v34 · Graba y compara: la onda del modelo arriba y la del alumno debajo, en espejo, con el mismo reloj y empezando las dos
// donde empieza la voz. Todo es audio real (envolvente del MP3 y del micrófono). No puntúa la pronunciación.
import * as React from "react";
import { MicIcon, RepeatIcon, SquareIcon, UserRoundIcon, Volume2Icon } from "lucide-react";
import { envolvente, leerPulso, nivelMicro, POR_SEGUNDO } from "./pulso.js";

export const hayMicro = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
const segundos = (s) => `${s.toFixed(2).replace(".", ",")} s`;

/** [inicio, fin] en segundos de la parte con voz: fuera los silencios de los lados. */
function tramoDeVoz({ valores: x }) {
  const orden = [...x].sort((a, b) => a - b), umbral = Math.min(0.35, Math.max(0.07, orden[Math.floor(orden.length * 0.15)] * 2.5));
  let a = 0, b = x.length - 1;
  while (a < b && x[a] < umbral) a++;
  while (b > a && x[b] < umbral) b--;
  return [a / POR_SEGUNDO, (b + 1) / POR_SEGUNDO];
}
const conTramo = (e, url) => { const [a, b] = tramoDeVoz(e); return { url, valores: e.valores, a, b, dura: b - a }; };

/** Onda del modelo de este texto: null (aún no ha sonado) · "sistema" (voz del navegador, sin onda) · { url, valores, a, b, dura } */
export function useModelo(texto, sonando) {
  const [modelo, setModelo] = React.useState(null);
  React.useEffect(() => setModelo(null), [texto]);
  React.useEffect(() => {
    if (modelo || sonando !== texto) return undefined;
    let vivo = true;
    const id = setInterval(() => {
      const p = leerPulso();
      if (!p.sonando) return;
      clearInterval(id);
      if (!p.url) setModelo("sistema");
      else envolvente(p.url).then((e) => vivo && setModelo(e ? conTramo(e, p.url) : "sistema"));
    }, 60);
    return () => ((vivo = false), clearInterval(id));
  }, [texto, sonando, modelo]);
  return modelo;
}

/** <ComparaOndas texto="ba" modelo={useModelo(texto, voz.texto)} voz={useVoz()} /> */
export function ComparaOndas({ texto, modelo, voz }) {
  const [fase, setFase] = React.useState("lista"); // lista → pidiendo → grabando → lista
  const [mia, setMia] = React.useState(null);
  const [aviso, setAviso] = React.useState("");
  const [suena, setSuena] = React.useState(""); // "" | "modelo" | "mia"
  const lienzo = React.useRef(null);
  const g = React.useRef({}); // lo abierto: { flujo, ctx, mr, analizador, niveles, desde, tope }
  const audio = React.useRef(null);
  const vivo = React.useRef(true);
  const serie = React.useRef(0);
  const onda = modelo && modelo !== "sistema" ? modelo : null;

  const cerrar = React.useCallback(() => {
    const x = g.current;
    g.current = {};
    clearTimeout(x.tope);
    x.flujo?.getTracks().forEach((t) => t.stop());
    x.ctx?.close?.().catch?.(() => {});
  }, []);
  const callar = React.useCallback(() => {
    serie.current++;
    if (audio.current) audio.current.pause();
    audio.current = null;
    setSuena("");
    voz.parar();
  }, [voz.parar]);
  React.useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
      serie.current++;
      audio.current?.pause();
      const mr = g.current.mr;
      if (mr && mr.state !== "inactive") mr.stop();
      cerrar();
    };
  }, [cerrar]);
  React.useEffect(() => () => mia && URL.revokeObjectURL(mia.url), [mia]);

  const grabar = async () => {
    callar();
    setAviso("");
    setFase("pidiendo");
    const x = {};
    try {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      x.ctx = Contexto ? new Contexto() : null; // dentro del toque: iOS lo exige
      x.flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!vivo.current) throw new Error("cerrado");
      if (x.ctx) {
        x.ctx.resume?.();
        x.analizador = x.ctx.createAnalyser();
        x.analizador.fftSize = 1024;
        x.ctx.createMediaStreamSource(x.flujo).connect(x.analizador);
      }
      const trozos = [];
      x.mr = new MediaRecorder(x.flujo);
      x.mr.ondataavailable = (e) => e.data?.size && trozos.push(e.data);
      x.mr.onstop = async () => {
        const pico = x.niveles.reduce((m, [, n]) => Math.max(m, n), 0);
        cerrar();
        if (!vivo.current) return;
        const url = URL.createObjectURL(new Blob(trozos, { type: x.mr.mimeType || trozos[0]?.type || "" }));
        const e = await envolvente(url);
        if (!vivo.current) return URL.revokeObjectURL(url);
        setFase("lista");
        if (x.analizador && pico < 0.025) {
          URL.revokeObjectURL(url);
          setAviso("No se ha oído nada. Acércate al micrófono · 没有录到声音，请靠近麦克风");
        } else setMia(e ? conTramo(e, url) : { url, a: 0, b: Infinity, dura: 0 });
      };
      x.niveles = [];
      x.desde = performance.now();
      x.tope = setTimeout(() => x.mr.state === "recording" && x.mr.stop(), Math.min(20, Math.max(4, (onda?.dura || 1.5) * 2.5 + 2)) * 1000);
      g.current = x;
      x.mr.start();
      setMia(null);
      setFase("grabando");
    } catch (e) {
      x.flujo?.getTracks().forEach((t) => t.stop());
      x.ctx?.close?.().catch?.(() => {});
      if (!vivo.current) return;
      setFase("lista");
      setAviso(e?.name === "NotAllowedError" ? "Permite el micrófono en el navegador para grabarte · 请在浏览器中允许使用麦克风" : "No se puede usar el micrófono · 无法使用麦克风");
    }
  };
  const parar = () => g.current.mr?.state === "recording" && g.current.mr.stop();

  const oirMia = () =>
    new Promise((listo) => {
      const yo = serie.current, a = new Audio(mia.url);
      audio.current = a;
      const fin = () => (clearInterval(id), a.pause(), yo === serie.current && setSuena(""), listo());
      const id = setInterval(() => (yo !== serie.current || a.ended || a.currentTime > mia.b + 0.12) && fin(), 40);
      setSuena("mia");
      a.currentTime = Math.max(0, mia.a - 0.06);
      a.play().catch(fin);
    });
  const oirModelo = async () => {
    const yo = serie.current;
    setSuena("modelo");
    const entera = await voz.hablar(texto, 0.85);
    if (yo === serie.current) setSuena("");
    return entera && yo === serie.current;
  };
  const tocar = async (que) => {
    const otra = que === suena;
    callar();
    if (otra) return;
    if (que === "mia") return oirMia();
    if ((await oirModelo()) && que === "dos") oirMia();
  };

  // Dibujo: barras desde el eje, el modelo hacia arriba y tu voz hacia abajo
  React.useEffect(() => {
    const c = lienzo.current, p = c?.getContext("2d");
    if (!p) return undefined;
    let raf = 0;
    const barras = (o, signo, color, apagado, total, W, H, x0, avance) => {
      const eje = H / 2, alto = H / 2 - 30, n = Math.floor((W - x0 * 2) / 5);
      for (let i = 0; i < n; i++) {
        const t0 = (i / n) * total, t1 = ((i + 1) / n) * total;
        if (t0 > o.dura) break;
        const en = (t) => { const k = (o.a + t) * POR_SEGUNDO, j = Math.floor(k), v = o.valores; return (v[j] || 0) + ((v[j + 1] ?? v[j] ?? 0) - (v[j] || 0)) * (k - j); };
        let m = en((t0 + t1) / 2);
        for (let k = Math.ceil((o.a + t0) * POR_SEGUNDO); k <= (o.a + t1) * POR_SEGUNDO && k < o.valores.length; k++) m = Math.max(m, o.valores[k]);
        const h = Math.max(2, m ** 0.8 * alto);
        p.fillStyle = avance === null || t0 <= avance ? color : apagado;
        p.beginPath();
        p.roundRect ? p.roundRect(x0 + i * 5, signo > 0 ? eje - 3 - h : eje + 3, 3, h, 1.5) : p.rect(x0 + i * 5, signo > 0 ? eje - 3 - h : eje + 3, 3, h);
        p.fill();
      }
    };
    const pintar = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, x0 = 14, x = g.current;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) (c.width = Math.round(W * dpr)), (c.height = Math.round(H * dpr));
      p.setTransform(dpr, 0, 0, dpr, 0, 0);
      p.clearRect(0, 0, W, H);
      p.fillStyle = "rgba(255,226,190,.22)";
      p.fillRect(x0, H / 2 - 0.5, W - x0 * 2, 1);
      let directo = null;
      if (fase === "grabando" && x.analizador) {
        const t = (performance.now() - x.desde) / 1000, v = new Float32Array(Math.ceil(t * POR_SEGUNDO) + 1);
        x.niveles.push([t, nivelMicro(x.analizador)]);
        let k = 0;
        for (let i = 0; i < v.length; i++) { while (k < x.niveles.length - 1 && x.niveles[k][0] * POR_SEGUNDO < i) k++; v[i] = Math.min(1, x.niveles[k][1] * 1.4); }
        directo = { valores: v, a: 0, dura: t };
      }
      const de = directo || (mia?.valores ? mia : null), total = Math.max(onda?.dura || 0, de?.dura || 0, 0.4) * 1.03;
      let am = null, au = null;
      if (suena === "modelo" && onda) { const q = leerPulso(); am = q.avance === null ? 0 : q.avance * (onda.valores.length / POR_SEGUNDO) - onda.a; }
      if (suena === "mia" && audio.current) au = audio.current.currentTime - mia.a;
      if (onda) barras(onda, 1, "#f6cf6c", "rgba(246,207,108,.36)", total, W, H, x0, am);
      if (de) barras(de, -1, directo ? "#ff8d78" : "#a9e3c2", "rgba(169,227,194,.36)", total, W, H, x0, au);
      const cur = am ?? au;
      if (cur !== null && cur >= 0) { p.fillStyle = "#fff6e4"; p.fillRect(x0 + Math.min(1, cur / total) * (W - x0 * 2), 28, 2, H - 56); }
      if (fase === "grabando" || suena) raf = requestAnimationFrame(pintar);
    };
    pintar();
    const ro = new ResizeObserver(() => !raf && pintar());
    ro.observe(c);
    return () => (cancelAnimationFrame(raf), ro.disconnect());
  }, [onda, mia, fase, suena]);

  const grabando = fase === "grabando";
  const resumen = `${onda ? `Modelo: ${segundos(onda.dura)}. ` : ""}${mia?.dura ? `Tu voz: ${segundos(mia.dura)}.` : ""}`;
  return (
    <div className="vz34-pr-compara">
      <div className="vz34-pr-ondas">
        <canvas ref={lienzo} role="img" aria-label={`Ondas de sonido. ${resumen} · 声波对比`} />
        <p className="is-modelo">
          <b>Modelo · 示范</b> {onda ? segundos(onda.dura) : ""}
        </p>
        <p className="is-mia">
          <b>Tu voz · 你的声音</b> {mia?.dura ? segundos(mia.dura) : ""}
        </p>
        {!onda && <span className="is-arriba">{modelo === "sistema" ? "Aquí suena la voz del sistema: no hay onda que dibujar · 系统语音，无法显示声波" : "Escucha el modelo para ver su onda · 先听示范"}</span>}
        {!mia && !grabando && <span className="is-abajo">{aviso || "Grábate y saldrá aquí · 录音后显示在这里"}</span>}
        {mia && !mia.valores && <span className="is-abajo">Puedes oírte, pero este navegador no deja dibujar la onda · 可以播放，但无法显示声波</span>}
      </div>
      <div className="vz34-pr-tocar" role="group" aria-label="Comparar · 对比">
        <button type="button" className={suena === "modelo" ? "is-on" : ""} disabled={fase !== "lista"} onClick={() => tocar("modelo")}>
          <Volume2Icon size={18} aria-hidden="true" /> Modelo <small>示范</small>
        </button>
        <button type="button" className={suena === "mia" ? "is-on" : ""} disabled={!mia || fase !== "lista"} onClick={() => tocar("mia")}>
          <UserRoundIcon size={18} aria-hidden="true" /> Mi voz <small>我的</small>
        </button>
        <button type="button" disabled={!mia || fase !== "lista"} onClick={() => tocar("dos")}>
          <RepeatIcon size={18} aria-hidden="true" /> Las dos <small>连着听</small>
        </button>
      </div>
      <button type="button" className={`vz34-pr-graba${grabando ? " is-on" : ""}`} disabled={fase === "pidiendo"} onClick={grabando ? parar : grabar}>
        {grabando ? <SquareIcon size={20} fill="currentColor" aria-hidden="true" /> : <MicIcon size={22} aria-hidden="true" />}
        {grabando ? "Parar · 停止" : fase === "pidiendo" ? "Abriendo el micrófono… · 正在打开麦克风" : mia ? "Grabar otra vez · 重录" : "Grabar · 录音"}
      </button>
      <p className="vz34-pr-nota" role="status">
        {aviso && mia ? aviso : "Compara el ritmo y la fuerza. La app no puntúa tu pronunciación · 比较节奏和力度，应用不会给发音打分"}
      </p>
    </div>
  );
}
