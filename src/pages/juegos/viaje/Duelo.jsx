// v48 · Viaje del Rey Mono · el reto 战 es un duelo de dados a pantalla completa, sin preguntas: el estadio de jade del dueño, cada rival con su aura de color,
// el rayo que parte el cielo entre los dos y el sello que cae de golpe. Los dados son los de la montaña 3D
// (Montana.arena): su lienzo, transparente, queda entre DueloEscena (detrás) y DueloFrente (delante).
import * as React from "react";
import { HEROES, QUIEN } from "./personajes.js";

const AURA = { jade: "255,214,226", oro: "255,176,48", laca: "255,226,110", hoja: "120,232,120", lapis: "110,200,255" };
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const dibujo = (color, pose) => `./juegos/viaje/personajes/${QUIEN[color]}-${pose}.webp`;

/** Vida del estadio (duelo-estadio.webp, colocado en el CSS): el fuego de los dos dragones y la luz que corre por el aro del suelo. */
function estadio(x, W, H, t, alto) {
  const e = alto ? (H * 1.3) / 1080 : Math.max(W / 1920, H / 1080), ox = (W - 1920 * e) * (alto ? 0.505 : 0.5), oy = (H - 1080 * e) * (alto ? 1 : 0.8), X = (a) => ox + a * 1920 * e, Y = (a) => oy + a * 1080 * e;
  for (const [sx, k] of [[0.175, 0], [0.823, 9]]) for (let i = 0; i < 16; i++) { const h = Math.sin(i * 53.3 + k) * 0.5 + 0.5, v = (t * (0.45 + h * 0.5) + i * 0.173) % 1, r = (26 + h * 34) * e * (1 - v * 0.7), px = X(sx + (h - 0.5) * 0.075 * (1 - v) + Math.sin(t * 3 + i) * 0.004), py = Y(0.56 - v * 0.42), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,205,110,${0.42 * Math.sin(v * Math.PI)})`); g.addColorStop(1, "rgba(255,130,40,0)"); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r * 0.6, r * 1.5, 0, 0, 7); x.fill(); }
  x.lineCap = "round"; for (let i = 0; i < 3; i++) for (let n = 0; n < 14; n++) { const a = t * 1.1 + i * 2.094 - n * 0.055; x.strokeStyle = `rgba(190,255,238,${0.6 * (1 - n / 14) ** 2})`; x.lineWidth = (11 - n * 0.5) * e; x.beginPath(); x.ellipse(X(0.507), Y(0.795), 0.40 * 1920 * e, 0.172 * 1080 * e, 0, a, a + 0.06); x.stroke(); }
}

/** Energía de los dos lados y el rayo del centro. `gana`: null, 0 (izquierda) o 1; `turno`: quién tira. */
function pintar(x, W, H, t, a, b, { gana, turno, cartel, viva }, alto) {
  x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; const u = Math.min(W, H) / 400; if (!cartel && gana == null && !viva) estadio(x, W, H, t, alto);
  // Dónde está cada uno y por dónde pasa la línea que los separa
  const sitio = alto ? [[W * 0.3, H * 0.76], [W * 0.7, H * 0.42]] : [[W * 0.25, H * 0.62], [W * 0.75, H * 0.62]], corte = alto ? [[0, H * 0.66], [W, H * 0.51]] : [[W * 0.56, 0], [W * 0.44, H]];
  [a, b].forEach((c, i) => {
    if (gana != null && gana !== i) return; const [cx, cy] = sitio[i], f = gana === i ? 1.5 : turno === i ? 1.2 : turno == null ? 1 : 0.7, R = (alto ? H * 0.2 : H * 0.42) * f, g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(${c},.55)`); g.addColorStop(0.5, `rgba(${c},.18)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(cx - R, cy - R, R * 2, R * 2);
    for (let k = 0; k < 34; k++) { // llamas del aura que suben
      const h = Math.sin(k * 91.7 + i * 7) * 0.5 + 0.5, v = (t * (0.7 + h * 0.8) + h * 5 + k * 0.137) % 1, px = cx + (Math.sin(k * 37.1 + i) * 0.72 + Math.sin(t * 3 + k) * 0.05) * R * (1 - v * 0.35), py = cy + R * 0.62 - v * R * 1.7, l = (10 + h * 30) * u * f; const q = x.createLinearGradient(0, py - l, 0, py + l); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.6, `rgba(${c},${0.75 * Math.sin(v * Math.PI)})`); q.addColorStop(1, `rgba(255,255,255,0)`); x.fillStyle = q; x.beginPath(); x.ellipse(px, py, (1.2 + h * 2.2) * u, l, 0, 0, 7); x.fill();
    }
  });
  if (gana != null || t < 0.42) return;
  const [[x0, y0], [x1, y1]] = corte, n = 26, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny), paso = Math.floor(t * 15), az = (k) => { const s = Math.sin(k * 127.1 + paso * 311.7) * 43758.5; return s - Math.floor(s) - 0.5; }, entra = Math.min(1, (t - 0.42) / 0.12), pulso = 0.75 + 0.25 * Math.sin(t * 40);
  for (const [r, semilla, ancho] of [[1, 0, 1], [1.7, 50, 0.45], [2.3, 90, 0.3]]) {
    const linea = () => { x.beginPath(); for (let i = 0; i <= n * entra; i++) { const k = i / n, d = (az(i + semilla) * 26 + az(Math.floor(i / 4) + semilla + 20) * 34) * u * r * Math.sin(Math.PI * Math.min(1, k * 1.05 + 0.02)); x.lineTo(x0 + (x1 - x0) * k + (nx / L) * d, y0 + (y1 - y0) * k + (ny / L) * d); } x.stroke(); };
    x.lineJoin = "round"; x.strokeStyle = `rgba(150,120,255,${0.16 * pulso})`; x.lineWidth = 26 * u * ancho; linea(); x.strokeStyle = `rgba(255,214,130,${0.5 * pulso})`; x.lineWidth = 8 * u * ancho; linea(); x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 2.6 * u * ancho; linea();
  }
}

/** El estadio vivo (vídeo del dueño, en bucle): horizontal o vertical. Si no arranca, se queda el dibujo. */
function Arena({ alListo }) {
  const v = React.useRef(null), [va, pon] = React.useState(false), [alto] = React.useState(() => innerWidth < innerHeight * 0.9);
  React.useEffect(() => { const x = v.current; let fuera = false; x.muted = true; x.play().then(() => { if (!fuera) { pon(true); alListo(); } }).catch(() => {}); return () => { fuera = true; x.pause(); }; }, [alListo]);
  return <video ref={v} className={`vj-duelo__arena${va ? " es-lista" : ""}`} src={`./juegos/viaje/cine-arena-${alto ? "v" : "h"}.mp4`} muted loop playsInline preload="auto" />;
}

/** El dragón en llamas detrás de quien gana (azul si gana el rival). Si no arranca, se queda el estadio. */
function Gloria({ src, azul }) {
  const v = React.useRef(null), [va, pon] = React.useState(false);
  React.useEffect(() => { const x = v.current; x.muted = true; x.play().then(() => pon(true)).catch(() => {}); return () => x.pause(); }, []);
  return <video ref={v} className={`vj-duelo__gloria${azul ? " es-azul" : ""}${va ? " es-lista" : ""}`} src={src} muted loop playsInline preload="auto" />;
}

/** Detrás de los dados 3D: el estadio y los dos rivales.
 *  `d`: { a, b, fase: cartel | tira | sale | empate | fin, turno (0 o 1), val: [de a, de b], ronda, ganador?, burla? } con `a` quien reta. */
export function DueloEscena({ d }) {
  const lienzo = React.useRef(null), hay = d.ganador != null, gana = !hay ? null : d.ganador === d.a.id ? 0 : 1, ahora = React.useRef(null), viva = React.useRef(false), avisa = React.useCallback(() => { viva.current = true; }, []), { fase, turno } = d; ahora.current = { get viva() { return viva.current; }, gana, cartel: fase === "cartel", turno: fase === "tira" || fase === "sale" ? turno : null };
  React.useEffect(() => {
    const c = lienzo.current, x = c.getContext("2d"), e = Math.min(1.5, window.devicePixelRatio || 1); let r = 0; const t0 = performance.now();
    const paso = (t) => { const W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * e) || c.height !== Math.round(H * e)) { c.width = Math.round(W * e); c.height = Math.round(H * e); } x.setTransform(e, 0, 0, e, 0, 0); pintar(x, W, H, quieto() ? 1.2 : (t - t0) / 1000, AURA[d.a.color], AURA[d.b.color], ahora.current, W < H * 0.9); if (!quieto()) r = requestAnimationFrame(paso); };
    r = requestAnimationFrame(paso); return () => cancelAnimationFrame(r);
  }, [d.a.color, d.b.color]);
  const lado = (j, k, i) => {
    const pose = hay ? (gana === i ? (d.burla && d[i ? "b" : "a"].color !== "laca" ? "rie" : "triunfo") : "triste") : fase === "empate" ? "piensa" : fase === "tira" && turno !== i ? "frente" : fase === "sale" ? (turno === i ? "salto" : "frente") : "lanza";
    return (
      <div className={`vj-duelo__lado es-${k}${hay ? (gana === i ? " es-gana" : " es-pierde") : fase === "tira" ? (turno === i ? " es-tira" : " es-espera") : ""}`} style={{ "--aura": AURA[j.color] }}>
        <i className="vj-duelo__risco" /><img src={dibujo(j.color, pose)} alt="" />
      </div>
    );
  };
  const cine = React.useMemo(() => (quieto() ? null : `./juegos/viaje/cine-gloria.mp4`), []);
  return (
    <div className={`vj-duelo es-${fase}`} aria-hidden="true">
      <i className="vj-duelo__estadio" />
      {!quieto() && <Arena alListo={avisa} />}
      {hay && cine && <Gloria src={cine} azul={gana === 1} />}
      {["izq", "der"].map((k, i) => <i key={k} className={`vj-duelo__franja es-${k}`} style={{ "--aura": AURA[(i ? d.b : d.a).color] }} />)}
      <canvas ref={lienzo} />
      {lado(d.a, "izq", 0)}{lado(d.b, "der", 1)}
    </div>
  );
}

const NUMERO = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis"];
/** Delante de los dados: el sello, los nombres, lo que ha sacado cada uno y a quién le toca. */
export function DueloFrente({ d }) {
  const { fase, turno } = d, quien = turno ? d.b : d.a, g = d.ganador === d.a.id ? d.a : d.b, tu = (j) => j.nombre === "Tú";
  const lema = fase === "cartel" ? ["Duelo de dados", "骰子对决"] : fase === "tira" ? (quien.cpu ? [`Tira ${quien.nombre}…`, "对手掷骰子"] : tu(quien) ? ["¡Tira tu dado!", "掷你的骰子！"] : [`¡Tira, ${quien.nombre}!`, "轮到你掷！"]) : fase === "empate" ? ["¡Empate! Otra vez", "平局！再来一次"] : fase === "fin" ? (tu(g) ? ["¡Ganas el duelo! +3", "你赢了！前进3格"] : [`¡Gana ${g.nombre}! +3`, "赢了！前进3格"]) : null;
  return (
    <div className={`vj-frente es-${fase}`} role="status">
      {(fase === "cartel" || fase === "empate") && <><span className="vj-duelo__vs" key={fase + d.ronda} translate="no" aria-hidden="true"><b>{fase === "cartel" ? "战" : "平"}</b></span><i className="vj-duelo__golpe" key={`g${fase}${d.ronda}`} /></>}
      {fase === "fin" && <i className="vj-duelo__golpe" />}
      {lema && <p className={`vj-duelo__lema es-turno${d.turno ?? ""}`} key={lema[0]}><b>{lema[0]}</b><span lang="zh-CN">{lema[1]}</span></p>}
      {[d.a, d.b].map((j, i) => <p key={i} className={`vj-duelo__nombre es-${i ? "der" : "izq"}`} style={{ "--aura": AURA[j.color] }}><b>{j.nombre}</b><span>{HEROES[j.color].mote}</span></p>)}
      {[0, 1].map((i) => d.val[i] && <p key={`v${i}${d.ronda}`} className={`vj-duelo__num es-${i ? "der" : "izq"}${fase === "fin" ? (d.val[i] > d.val[1 - i] ? " es-gana" : " es-pierde") : ""}`}><b>{d.val[i]}</b><span>{NUMERO[d.val[i]]}</span></p>)}
    </div>
  );
}
