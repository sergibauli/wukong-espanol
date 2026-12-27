// v65 · El choque del duelo, lo que va sobre los personajes: el aura con que cargan mientras fuego y hielo se empujan (campo.js) y el golpe que revienta
// en quien pierde; en el empate estalla en medio. Un lienzo 2D, igual con WebGL y sin él. Nunca una raya de uno a otro: al dueño le horroriza.
import * as React from "react";

const TAU = Math.PI * 2, azar = (a, b) => a + Math.random() * (b - a), suave = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
// De lo más caliente a lo que se apaga. 0, fuego; 1, hielo
export const TONOS = [["255,244,206", "255,186,64", "255,98,14", "170,24,8"], ["236,250,255", "118,212,255", "40,128,255", "26,44,190"]];
export const brasa = (rgb) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.28, `rgba(${rgb},.5)`); g.addColorStop(0.62, `rgba(${rgb},.12)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
let sellos = null;

/** El aura de cada uno y dónde le dan, en partes de la pantalla. */
const SITIOS = (alto) => (alto ? { aura: [[0.36, 0.7], [0.64, 0.35]], cuerpo: [[0.31, 0.76], [0.69, 0.33]] } : { aura: [[0.21, 0.55], [0.79, 0.55]], cuerpo: [[0.21, 0.6], [0.79, 0.6]] });
export const CHOQUE = 1500; // ms hasta que da en quien pierde, o estalla el empate

/** `val`: lo que ha sacado cada uno. */
export function Ataque({ val: [va, vb] }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    const c = lienzo.current, x = c.getContext("2d"), W = c.clientWidth, H = c.clientHeight, e = Math.min(2, window.devicePixelRatio || 1), u = Math.min(W, H) / 400, t0 = performance.now(), sitio = SITIOS(W < H * 0.9), px = ([a, b]) => [a * W, b * H];
    c.width = Math.round(W * e); c.height = Math.round(H * e); sellos ||= TONOS.map((t) => t.map(brasa)); const S = sellos, P = [], A = px(sitio.aura[0]), B = px(sitio.aura[1]), gana = va === vb ? null : va > vb ? 0 : 1, fuerza = [0.72 + va * 0.075, 0.72 + vb * 0.075];
    const meta = gana == null ? [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] : px(sitio.cuerpo[1 - gana]);
    const echa = (k, p, vx, vy, r, vida, o) => P.push({ k, x: p[0], y: p[1], vx, vy, r, vida, t: 0, giro: azar(0, TAU), ...o });
    const pinta = (s, p, rad, al) => { if (al <= 0) return; x.globalAlpha = Math.min(1, al); x.drawImage(s, p[0] - rad, p[1] - rad, rad * 2, rad * 2); };
    const chispazo = (k, p, largo, ang, ancho) => { x.beginPath(); x.moveTo(...p); let [a, b] = p, d = 0; for (let i = 1; i <= 9; i++) { d += azar(-0.55, 0.55); a += Math.cos(ang + d) * (largo / 9); b += Math.sin(ang + d) * (largo / 9); x.lineTo(a, b); } x.globalAlpha = 0.28; x.strokeStyle = `rgb(${TONOS[k][2]})`; x.lineWidth = ancho * 5; x.stroke(); x.globalAlpha = 0.95; x.strokeStyle = "#fff"; x.lineWidth = ancho; x.stroke(); };
    let r = 0, antes = t0, dado = false;
    const paso = (ahora) => {
      const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000)), ms = Math.max(0, ahora - t0), t = ms / 1000; antes = ahora;
      x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; x.lineCap = x.lineJoin = "round";
      if (ms < CHOQUE) {
        const carga = suave(ms / 700), late = 1 + 0.09 * Math.sin(ms * 0.05);
        for (const k of [0, 1]) { const o = k ? B : A, g = u * fuerza[k] * late; pinta(S[k][3], o, (60 + 130 * carga) * g, 0.7); pinta(S[k][2], o, (34 + 84 * carga) * g, 0.7); // un aura detrás de cada uno, y la energía que acude
          for (let i = 0; i < 2; i++) { const an = azar(0, TAU), d = azar(80, 150) * u; echa(k, [o[0] + Math.cos(an) * d, o[1] + Math.sin(an) * d], -Math.cos(an) * d * 2.6, -Math.sin(an) * d * 2.6, azar(5, 14) * u, 0.36, { frena: 0.2 }); } }
      } else if (!dado) { // el golpe, o el estallido del empate
        dado = true; const quien = (i) => (gana == null ? i % 2 : gana), g = gana == null ? 1 : fuerza[gana];
        for (let i = 0; i < 64; i++) { const an = azar(0, TAU), v = azar(150, 640) * u * g; echa(quien(i), meta, Math.cos(an) * v, Math.sin(an) * v, azar(9, 26) * u * g, azar(0.25, 0.7), { frena: 3.8 }); }
        for (let i = 0; i < 34; i++) { const an = azar(0, TAU), v = azar(200, 640) * u * g; echa(quien(i), meta, Math.cos(an) * v, Math.sin(an) * v - 130 * u, azar(3, 8) * u, azar(0.5, 1.05), { esquirla: true, frena: 1.5, cae: 800 * u, gira: azar(-14, 14) }); }
      }
      if (dado) { const w = t - CHOQUE / 1000, on = Math.min(1, w / 0.5), d = 1 - (1 - on) ** 3, k = gana ?? 0; pinta(S[k][0], meta, 120 * u * (0.7 + d * 0.5), 1 - w / 0.13); pinta(S[k][2], meta, 170 * u, 0.6 - w / 0.45);
        for (const [m, lw, n] of [[1, 5, k], [0.7, 2.2, gana ?? 1]]) if (on < 1) { x.globalAlpha = (1 - on) ** 1.3; x.beginPath(); x.arc(meta[0], meta[1], 190 * u * d * m, 0, TAU); x.strokeStyle = `rgb(${TONOS[n][1]})`; x.lineWidth = lw * u * (1 - on * 0.7); x.stroke(); }
        if (w < 0.7) for (let i = 0; i < 3; i++) if (Math.random() < 0.7) { const an = azar(0, TAU); chispazo(gana ?? i % 2, [meta[0] + Math.cos(an) * 30 * u, meta[1] + Math.sin(an) * 40 * u], azar(50, 110) * u, an, 1.2 * u); } }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; const v = p.t / p.vida; if (v >= 1) { P[i] = P[P.length - 1]; P.pop(); continue; }
        const fr = Math.exp(-dt * p.frena); p.vx *= fr; p.vy = p.vy * fr + (p.cae || (p.k ? 30 : -90) * u) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.esquirla) { p.giro += p.gira * dt; const s = p.r * (1 - v * 0.5); x.globalAlpha = 1 - v; x.fillStyle = `rgb(${TONOS[p.k][v < 0.3 ? 0 : 1]})`; x.beginPath(); for (const [n, m] of [[0, 1.9], [1.8, 0.7], [Math.PI, 1.5], [4.4, 0.6]]) x.lineTo(p.x + Math.cos(p.giro + n) * s * m, p.y + Math.sin(p.giro + n) * s * m); x.fill(); }
        else pinta(S[p.k][v < 0.12 ? 0 : v < 0.4 ? 1 : v < 0.75 ? 2 : 3], [p.x, p.y], p.r * (0.7 + v * 0.7), (1 - v) * 0.6); }
      x.globalAlpha = 1; if (!dado || P.length) r = requestAnimationFrame(paso); else x.clearRect(0, 0, W, H);
    };
    r = requestAnimationFrame(paso); return () => cancelAnimationFrame(r);
  }, [va, vb]);
  return <canvas ref={lienzo} className="vj-ataque" aria-hidden="true" />;
}
