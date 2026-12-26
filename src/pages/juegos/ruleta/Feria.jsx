// v36 · Ruleta de palabras · la feria de los farolillos (元宵灯会): el río de noche que se va encendiendo con cada palabra,
// la guirnalda con un farolillo por palabra, la suelta final y la rueda plana para equipos sin WebGL.
import * as React from "react";
import { puede3d } from "../../../components/tres/index.jsx";
import { useSound } from "../../../lib/sound.jsx";
import { abrir, silenciar } from "./sonidos.js";
import { sinMovimiento } from "../../../components/juegos/JuegoFx.jsx";
import "../../../styles/v36-juegos-ruleta.css";
import "../../../styles/v40-juegos-ruleta-fuego.css";

const TAU = Math.PI * 2;
function azar(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const arte = (n) => `${import.meta.env.BASE_URL}juegos/ruleta/${n}.webp`;
const Vista = ({ v, ...resto }) => <picture {...resto}><source media="(max-aspect-ratio: 1/1)" srcSet={arte(`feria-alto-${v}`)} /><img src={arte(`feria-ancho-${v}`)} alt="" draggable="false" /></picture>;

/**
 * Fondo vivo: el canal de la feria, modelado en Blender (scripts/juegos-arte/feria.py) dos veces con la misma cámara, casi a oscuras y encendido.
 * `luz` 0–1: cuántas palabras van; cada una funde un poco más la feria encendida y suelta más farolillos al cielo.
 */
export const Feria = React.memo(function Feria({ luz = 0 }) {
  const ref = React.useRef(null), meta = React.useRef(luz); meta.current = luz;
  React.useEffect(() => {
    if (sinMovimiento()) return;
    const c = ref.current, x = c.getContext("2d"), z = azar(21), im = [1, 2].map((k) => Object.assign(new Image(), { src: arte(`farol-${k}`) }));
    const l = Array.from({ length: 22 }, (_, i) => ({ x: z(), y: z(), r: 0.5 + z() ** 2 * 1.5, v: 0.6 + z() * 0.8, f: z() * TAU, k: i % 6 === 5 ? 1 : 0 })).sort((a, b) => a.r - b.r);
    let W = 0, H = 0, viva = true, antes = 0, id = 0;
    const pinta = (ms) => {
      if (!W) return; x.clearRect(0, 0, W, H); const u = Math.min(W, H) / 100, t = ms / 1000, alto = H * 0.56, n = 5 + Math.round(meta.current * 17);
      for (let i = 0; i < n; i++) {
        const o = l[(i * 7) % 22], q = (((o.y - t * 0.011 * o.v) % 1) + 1) % 1, k = Math.min(1, q * 4, (1 - q) * 4), r = u * 1.7 * o.r, cx = o.x * W + Math.sin(t * 0.3 + o.f) * u * 2, cy = q * alto, g = im[o.k]; if (!g.complete || !g.naturalWidth) continue;
        x.save(); x.globalCompositeOperation = "lighter"; const h = x.createRadialGradient(cx, cy, 0, cx, cy, r * 3); h.addColorStop(0, "rgba(255,150,60,.4)"); h.addColorStop(1, "transparent"); x.globalAlpha = k; x.fillStyle = h; x.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6);
        x.globalCompositeOperation = "source-over"; x.translate(cx, cy); x.rotate(Math.sin(t * 0.8 + o.f) * 0.09); x.drawImage(g, -r, -r * 1.12, r * 2, r * 2.24); x.restore();
      }
    };
    const bucle = (ms) => { if (!viva) return; id = requestAnimationFrame(bucle); if (document.hidden || ms - antes < 32) return; antes = ms; pinta(ms); };
    const ro = new ResizeObserver(() => { const b = c.getBoundingClientRect(), k = Math.min(1.5, devicePixelRatio || 1); W = c.width = Math.round(b.width * k); H = c.height = Math.round(b.height * k); }); ro.observe(c);
    id = requestAnimationFrame(bucle);
    return () => { viva = false; cancelAnimationFrame(id); ro.disconnect(); };
  }, []);
  return <div className="rf-feria" aria-hidden="true"><Vista v={0} /><Vista v={1} style={{ opacity: 0.22 + 0.78 * luz }} /><canvas ref={ref} /></div>;
});

/** Un farolillo por palabra: el de cada palabra acabada se enciende (rosa si hubo fallos). */
export const Guirnalda = React.forwardRef(function Guirnalda({ total, hechas }, ref) {
  return (
    <ol className="rf-guirnalda" ref={ref} style={{ "--n": total }} aria-label={`Farolillos encendidos: ${hechas.length} de ${total} · 已点亮 ${hechas.length}/${total}`}>
      {Array.from({ length: total }, (_, i) => { const h = hechas[i]; return <li key={i} className={h ? `es-encendido${h.conFallos ? " es-rosa" : ""}` : undefined} style={{ "--i": i, "--c": Math.sin((Math.PI * (i + 0.5)) / total) }} title={h ? `${h.es} · ${h.zh}` : undefined}><span /></li>; })}
    </ol>
  );
});

/** La palabra acabada se hace farolillo y sube hasta su sitio de la guirnalda. */
export function subirFarolillo({ texto, desde, hasta, alLlegar }) {
  const a = desde?.getBoundingClientRect(), b = hasta?.getBoundingClientRect();
  if (!a || !b || sinMovimiento()) return void alLlegar?.();
  const o = document.createElement("div"); o.className = "rf-vuela"; o.lang = "es"; o.translate = false; o.textContent = texto; document.body.append(o);
  const w = o.offsetWidth, h = o.offsetHeight, x0 = a.left + a.width / 2 - w / 2, y0 = Math.max(6, a.bottom - h * 0.86), x1 = b.left + b.width / 2 - w / 2, y1 = b.top + b.height / 2 - h / 2;
  const m = (x, y, s, r) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`;
  o.animate([{ transform: m(x0, y0 + 20, 0.5, 0), opacity: 0 }, { transform: m(x0, y0 - 14, 1, -2), opacity: 1, offset: 0.22 }, { transform: m(x0, y0 - 22, 1, 2), opacity: 1, offset: 0.48 }, { transform: m(x0 + (x1 - x0) * 0.6, y0 + (y1 - y0) * 0.75, 0.6, -5), opacity: 1, offset: 0.82 }, { transform: m(x1, y1, 0.18, 0), opacity: 0.4 }], { duration: 1700, delay: 850, fill: "backwards", easing: "ease-in-out" }).finished.catch(() => {}).then(() => { o.remove(); alLlegar?.(); });
}

/** Final: todos los farolillos se sueltan al cielo con su palabra. Un toque pasa al resultado. */
export function Suelta({ palabras, onFin }) {
  const l = palabras.slice(-12), ref = React.useRef(null);
  React.useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="rf-suelta" onClick={onFin}>
      {l.map((p, i) => <div key={p.es} className={`rf-suelta__farol${p.conFallos ? " es-rosa" : ""}`} style={{ "--i": i, "--a": i % 2, "--b": (i * 3) % 4, "--fila": Math.floor(i / 2) }} translate="no"><b lang="es">{p.es}</b><i lang="zh-CN">{p.zh}</i></div>)}
      <div className="rf-suelta__pie">
        <strong>¡Feria encendida! <i>灯会点亮了！</i></strong>
        <button type="button" className="jp34-accion" ref={ref}>Ver resultado · 查看成绩</button>
      </div>
    </div>
  );
}

/** Rueda dibujada: se ve mientras llega la 3D y es la que gira si no hay WebGL. */
const DEMO = ["你好", "谢谢", "朋友", "猫", "茶", "家", "太阳", "书", "龙", "月亮", "水", "花"].map((texto) => ({ texto }));
export function RuedaPlana({ sectores = DEMO, giro = null, apagada = false }) {
  const n = Math.max(3, sectores.length), w = 360 / n, vueltas = React.useRef(0), ultimo = React.useRef(null);
  if (giro && giro.id !== ultimo.current) { ultimo.current = giro.id; vueltas.current = (Math.floor(vueltas.current / 360) + 5) * 360 - giro.indice * w; }
  const p = (g, r) => { const a = ((g - 90) * Math.PI) / 180; return `${Math.cos(a) * r} ${Math.sin(a) * r}`; };
  return (
    <svg className={`rf-plana${apagada ? " es-apagada" : ""}`} viewBox="-112 -118 224 232" aria-hidden="true">
      <path d="M-58 106 L-30 60 H30 L58 106Z" fill="#7a1024" stroke="#e0a83c" strokeWidth="3" />
      <circle r="104" fill="#8f1228" stroke="#e0a83c" strokeWidth="5" />{Array.from({ length: 24 }, (_, i) => { const [a, b] = p(i * 15, 97).split(" "); return <circle key={i} cx={a} cy={b} r="3" fill="#fff0b8" />; })}
      <g style={{ transform: `rotate(${vueltas.current}deg)`, transition: giro && !sinMovimiento() ? `transform ${giro.ms}ms cubic-bezier(.12, .7, .14, 1)` : "none" }}>
        {Array.from({ length: n }, (_, i) => { const t = [...(sectores[i % sectores.length]?.texto || "转")].slice(0, 6), g = i * w; return <g key={i}><path d={`M0 0 L${p(g - w / 2, 90)} A90 90 0 0 1 ${p(g + w / 2, 90)}Z`} fill={["#b3152f", "#0f4a35", "#2a1712"][n % 3 === 1 && i === n - 1 ? 1 : i % 3]} stroke="#e0a83c" strokeWidth="1.5" /><g transform={`rotate(${g})`} fill="#ffe6a6" fontSize={Math.min(17, 46 / t.length, w * 1.2)} textAnchor="middle" fontFamily="STKaiti, KaiTi, 'Noto Serif SC', serif" fontWeight="700">{t.map((c, k) => <text key={k} y={-70 + k * Math.min(18, 50 / t.length)}>{c}</text>)}</g></g>; })}
      </g>
      <circle r="17" fill="#e0a83c" /><circle r="12" fill="#8f1228" /><path d="M-8 -116 H8 L0 -84Z" fill="#fff0b8" stroke="#8a5e10" strokeWidth="2" />
    </svg>
  );
}

/**
 * La feria en 3D a pantalla completa (feria3d.js) detrás del juego, y el mando: un botón transparente encima de la rueda.
 * Devuelve { capa, mando, api, lista }: `capa` va en el fondo, `mando` en el hueco de la rueda y `api.current` es la escena
 * (null si no hay WebGL, si aún carga o si ha fallado: entonces se ve la feria pintada con la rueda plana).
 * `activa`: solo se monta mientras hay partida. `encuadre()` → { sol, suelto } según la composición de cada momento; `clave` cambia cuando cambia la composición.
 */
export function useFeria3D({ activa = true, valores, luz, clave, encuadre, etiqueta, plana, onPulsar, onAviso }) {
  const lienzo = React.useRef(null), boton = React.useRef(null), api = React.useRef(null), ult = React.useRef({}), [estado, setEstado] = React.useState("espera"), { soundEnabled } = useSound();
  const [quieto] = React.useState(sinMovimiento); ult.current = { valores, encuadre, onAviso, onPulsar };
  React.useEffect(() => silenciar(!soundEnabled), [soundEnabled]);
  const medir = React.useCallback(() => {
    const e = api.current, a = boton.current?.getBoundingClientRect(), b = lienzo.current?.getBoundingClientRect(); if (!e || !a?.width || !b) return;
    e.encuadrar({ x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, ...ult.current.encuadre?.() });
  }, []);
  React.useEffect(() => {
    if (!activa) return undefined;
    if (!puede3d()) { setEstado("fallo"); return undefined; }
    let viva = true, escena = null, ro = null; const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); lienzo.current.append(c);
    const soltar = () => { ro?.disconnect(); escena?.cerrar(); c.remove(); if (api.current === escena) api.current = null; escena = null; };
    import("./feria3d.js").then(({ Feria3D }) => {
      if (!viva) return;
      escena = new Feria3D(c, { quieto, ruta: arte, caja: boton.current, valores: ult.current.valores, alPasar: (a) => ult.current.onAviso?.(a), alListo: () => viva && setEstado("listo"), alFallar: (e) => { if (!viva) return; if (e) console.warn("La feria se queda pintada:", e); setEstado("fallo"); soltar(); } });
      escena.destinoPapel = () => { const p = document.querySelector(".jp34-partida .jp34-pista__papel"), b = lienzo.current?.getBoundingClientRect(); if (!p || !b) return null; const q = p.getBoundingClientRect(); return { x: q.left - b.left + q.width / 2, y: q.top - b.top + q.height / 2, w: q.width }; };
      api.current = escena; if (import.meta.env.DEV) window.__feria = escena;
      ro = new ResizeObserver(() => { escena?.medir(); medir(); }); ro.observe(lienzo.current); ro.observe(boton.current); medir();
    }).catch((e) => { console.warn("La feria se queda pintada:", e); if (viva) { setEstado("fallo"); soltar(); } });
    return () => { viva = false; soltar(); setEstado("espera"); };
  }, [activa, quieto, medir]);
  React.useLayoutEffect(medir, [clave, estado, medir]);
  const firma = JSON.stringify(valores); React.useEffect(() => { api.current?.poner(ult.current.valores); }, [firma]);

  // arrastrar la rueda con el dedo o el ratón; un arrastre no cuenta como toque
  const d = React.useRef({}).current;
  const mando = (
    <button type="button" ref={boton} className="rf-mando" aria-label={etiqueta}
      onPointerDown={(e) => { if (e.button) return; abrir(); d.id = e.pointerId; d.x = d.ux = e.clientX; d.y = d.uy = e.clientY; d.t = e.timeStamp; d.movido = false; }}
      onPointerMove={(e) => {
        if (d.id !== e.pointerId) { if (e.pointerType === "mouse") api.current?.puntero((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); return; }
        if (!d.movido && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) { d.movido = true; e.currentTarget.setPointerCapture?.(e.pointerId); api.current?.arrastre("inicio", 0, 0); }
        if (d.movido) api.current?.arrastre("mueve", e.clientX - d.ux, e.clientY - d.uy, Math.max(1, e.timeStamp - d.t));
        d.ux = e.clientX; d.uy = e.clientY; d.t = e.timeStamp;
      }}
      onPointerUp={(e) => { if (d.id === e.pointerId && d.movido) api.current?.arrastre("fin", 0, 0, Math.max(1, e.timeStamp - d.t)); d.id = null; }}
      onPointerCancel={() => { if (d.movido) api.current?.arrastre("fin", 0, 0, 999); d.id = null; }}
      onPointerLeave={() => api.current?.puntero(0, 0)}
      onClick={(e) => { if (d.movido && e.detail) { d.movido = false; return; } abrir(); api.current?.pulsar(); onPulsar?.(); }}>
      {estado !== "listo" && <span className={`rf-mando__plana${estado === "espera" ? " es-espera" : ""}`} aria-hidden="true">{plana}</span>}
    </button>
  );
  const capa = <>{estado !== "listo" && <Feria luz={luz} />}<div className={`rf-tres${estado === "listo" ? " es-lista" : ""}`} ref={lienzo} aria-hidden="true" /></>;
  return { capa, mando, api, lista: estado === "listo" };
}

/** Entrada: la rueda en la orilla, con la feria a medio encender. Tocarla o arrastrarla la hace girar. */
const ENTRADA = { modo: "demo", luz: 0.55 };
export function MundoFeria() {
  const { capa, mando, lista } = useFeria3D({ valores: ENTRADA, luz: 0.5, clave: "entrada", etiqueta: "Ruleta de palabras: tócala para verla girar · 单词轮盘：点击转动", plana: <RuedaPlana /> });
  return <div className={`rf-mundo${lista ? " es-3d" : ""}`}>{capa}<div className="rf-mundo__rueda">{mando}</div></div>;
}
