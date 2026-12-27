// v65 · El choque del duelo, lo que va sobre los personajes: la energía que acude a quien ataca, el vuelo de su bola y el golpe que revienta en el otro.
// Un lienzo 2D, igual con WebGL y sin él. Nunca una raya de uno a otro: al dueño le horroriza.
import * as React from "react";

const TAU = Math.PI * 2, azar = (a, b) => a + Math.random() * (b - a), suave = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
// De lo más caliente a lo que se apaga. 0, fuego; 1, hielo
export const TONOS = [["255,244,206", "255,186,64", "255,98,14", "170,24,8"], ["236,250,255", "118,212,255", "40,128,255", "26,44,190"]];
export const brasa = (rgb) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.28, `rgba(${rgb},.5)`); g.addColorStop(0.62, `rgba(${rgb},.12)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
let sellos = null; 
/** Las bolas vienen pintadas sobre negro: lo negro pasa a ser transparente, una sola vez por dibujo. */
const LIMPIAS = new WeakMap(), limpia = (o) => { if (!LIMPIAS.has(o)) { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = o.width; c.height = o.height; x.drawImage(o, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]) || 1; p[i + 3] = (p[i + 3] * m) / 255; p[i] = (p[i] * 255) / m; p[i + 1] = (p[i + 1] * 255) / m; p[i + 2] = (p[i + 2] * 255) / m; } x.putImageData(d, 0, 0); LIMPIAS.set(o, c); } return LIMPIAS.get(o); };

/** El aura de cada uno, en partes de la pantalla. */
const AURA = (alto) => (alto ? [[0.31, 0.75], [0.72, 0.34]] : [[0.21, 0.62], [0.8, 0.4]]);
export const CHOQUE = 2300; // ms hasta que da en quien pierde
export const DEVUELTO = 300; // lo que tarda de más el golpe que rebota en el espejo
const SALE = 1.93; // s en que sueltan la bola (cuerpo.js), por si nadie avisa

/** Solo ataca quien ha sacado más; el otro se cubre. `val`: lo que ha sacado cada uno. `rompe`: su bola sube y se deshace (gana el loto, o el daño lo hace el bastón o el rayo). `calla`: no hace daño. `devuelve`: la bola que gana rebota en el espejo del otro y vuelve a quien la tiró. */
export function Ataque({ val: [va, vb], calla = false, rompe = false, devuelve = false, para = false }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    const c = lienzo.current, frente = c.closest(".vj-frente"), x = c.getContext("2d"), W = c.clientWidth, H = c.clientHeight, e = Math.min(2, window.devicePixelRatio || 1), u = Math.min(W, H) / 400, t0 = performance.now(), px = ([a, b]) => [a * W, b * H];
    c.width = Math.round(W * e); c.height = Math.round(H * e); sellos ||= TONOS.map((t) => t.map(brasa)); const S = sellos, P = [], [A, B] = AURA(W < H * 0.9).map(px), gana = va > vb ? 0 : 1, fuerza = [0.72 + va * 0.075, 0.72 + vb * 0.075], FIN = (CHOQUE + (devuelve ? DEVUELTO : 0)) / 1000;
    const centro = (q, alto = 0.5) => { const n = frente.querySelector(q), r = n?.getBoundingClientRect(), f = frente.getBoundingClientRect(); return r?.width ? [r.left - f.left + r.width / 2, r.top - f.top + r.height * alto] : null; };
    const pecho = (k) => { const n = frente.querySelector(`.vj-duelo__lado.es-${k ? "der" : "izq"} .vj-cuerpo`), p = n && centro(`.vj-duelo__lado.es-${k ? "der" : "izq"} .vj-cuerpo`, 0.56); return p ? [p[0] + (k ? -0.13 : 0.13) * n.clientHeight, p[1]] : k ? B : A; }, quien = devuelve ? gana : 1 - gana; let meta = pecho(quien);
    // Con escudo, la bola se estrella en la cúpula, en el lado que mira a quien ataca
    const cupula = () => { const n = frente.querySelector(".vj-poder.es-escudo"), p = n && centro(".vj-poder.es-escudo", 0.5), o = pecho(gana); if (!p) return pecho(quien); const an = Math.atan2(o[1] - p[1], o[0] - p[0]), R = n.clientHeight * 0.34; return [p[0] + Math.cos(an) * R, p[1] + Math.sin(an) * R]; }, rumbo = () => { const o = pecho(gana), q = pecho(quien); return Math.atan2(o[1] - q[1], o[0] - q[0]); };
    // La bola de quien ataca: sale de sus manos y va derecha al rival. Con un poder del cielo o el loto no hay bola que cruce: se deshace en luz
    let bola = null;
    const suelta = (k, t, d) => { if (bola || k !== gana) return; const p = pecho(k), q = pecho(1 - k); c.style.zIndex = 4; bola = { k, t0: t, de: d ? [d.x, d.y] : [p[0] + (q[0] - p[0]) * 0.18, p[1] + (q[1] - p[1]) * 0.18], r: Math.min(d?.r || 26 * u, 30 * u), foto: d?.foto && limpia(d.foto), cola: d?.cola };
      for (let i = 0; i < 26; i++) { const an = Math.atan2(q[1] - p[1], q[0] - p[0]) + azar(-0.8, 0.8), v = azar(120, 520) * u; echa(k, bola.de, Math.cos(an) * v, Math.sin(an) * v, azar(4, 13) * u, azar(0.2, 0.5), { frena: 3.2 }); } };
    const alTirar = (ev) => { ev.preventDefault(); suelta(ev.detail.k, (performance.now() - t0) / 1000, ev.detail); }; frente.addEventListener("vj-tiro", alTirar);
    const abierta = W < H * 0.9 ? 30 * u : 0, entre = (a, b, s, comba = 0) => [a[0] + (b[0] - a[0]) * s + (comba ? (gana ? -1 : 0) * abierta * Math.sin(Math.PI * Math.min(1, s * 1.15)) : 0), a[1] + (b[1] - a[1]) * s - Math.sin(Math.PI * s) * comba];
    const donde = (b, t) => {
      const da = CHOQUE / 1000, tope = devuelve ? centro(".vj-poder.es-espejo") || pecho(1 - b.k) : para ? cupula() : meta, s = Math.max(0, (t - b.t0) / (da - b.t0)); if (rompe === "cielo") { return s < 0.62 ? entre(b.de, [b.k ? Math.min(b.de[0], W * 0.24) : W * (abierta ? 0.34 : 0.5), -30 * u], (s / 0.62) ** 1.3) : null; } if (rompe) return s < 0.5 ? entre(b.de, [b.de[0] + (b.k ? 26 : -34) * u, b.de[1] - 170 * u], s * 2) : null;
      if (t < da) return entre(b.de, tope, s ** 1.35, 22 * u); if (!devuelve || t >= FIN) return null;
      return entre(tope, meta, Math.max(0, (t - da - 0.09) / (FIN - da - 0.09)) ** 1.35, 34 * u); // un instante quieta en el cristal, y de vuelta
    };
    const vuela = (b, t) => {
      const p = donde(b, t); if (!p) return; const g = donde(b, t - 0.02) || p, rebote = CHOQUE / 1000 + 0.09, vuelve = devuelve && t > rebote, an = Math.atan2(p[1] - g[1], p[0] - g[0]), quieta = Math.hypot(p[0] - g[0], p[1] - g[1]) < 0.5, R = b.r * (rompe === "cielo" ? 1.25 - 0.95 * suave(((t - b.t0) / (CHOQUE / 1000 - b.t0) - 0.34) / 0.26) : rompe ? 1 - 0.75 * Math.min(1, ((t - b.t0) / (CHOQUE / 1000 - b.t0)) * 2) ** 2 : 1 + 0.6 * Math.min(1, (t - b.t0) / 0.35)) * (vuelve ? 1.25 : 1);
      for (let i = 13; i > 0; i--) { const z = t - i * 0.0105, q = z > (vuelve ? rebote : b.t0) && donde(b, z); if (q) pinta(S[b.k][i < 5 ? 1 : i < 10 ? 2 : 3], q, R * (2.1 - i * 0.12), 0.34 * (1 - i / 14)); }
      pinta(S[b.k][2], p, R * 3.3, 0.55); pinta(S[b.k][1], p, R * 1.9, 0.7);
      if (b.foto) { x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.save(); x.translate(p[0], p[1]); if (b.cola) { const [kx, ky, kr, ka] = b.cola, w = R / kr, h = (w * b.foto.height) / b.foto.width; x.rotate((quieta ? b.an ?? an : an) + ka); x.drawImage(b.foto, -kx * w, -ky * h, w, h); } else { x.rotate(t * 7); x.drawImage(b.foto, -R * 1.36, -R * 1.36, R * 2.72, R * 2.72); } x.restore(); x.globalCompositeOperation = "lighter"; }
      pinta(S[b.k][0], p, R * 1.05, 0.75); if (!quieta) b.an = an; if (Math.random() < 0.7) echa(b.k, p, (g[0] - p[0]) * 6 + azar(-60, 60) * u, (g[1] - p[1]) * 6 + azar(-60, 60) * u, azar(5, 12) * u, azar(0.2, 0.42), { frena: 3 });
    };
    const echa = (k, p, vx, vy, r, vida, o) => P.push({ k, x: p[0], y: p[1], vx, vy, r, vida, t: 0, giro: azar(0, TAU), ...o });
    const pinta = (s, p, rad, al) => { if (al <= 0) return; x.globalAlpha = Math.min(1, al); x.drawImage(s, p[0] - rad, p[1] - rad, rad * 2, rad * 2); };
    let r = 0, antes = t0, dado = false;
    const paso = (ahora) => {
      const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000)), ms = Math.max(0, ahora - t0), t = ms / 1000; antes = ahora; if (t > SALE + 0.05) suelta(gana, t);
      x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; x.lineCap = x.lineJoin = "round";
      if (t < FIN) {
        if (t < SALE - 0.1) { const k = gana, o = k ? B : A; // la energía que acude a cada uno; el resplandor lo pone su propio cuerpo (cuerpo.js)
          for (let i = 0; i < 2; i++) { const an = azar(0, TAU), d = azar(80, 150) * u; echa(k, [o[0] + Math.cos(an) * d, o[1] + Math.sin(an) * d], -Math.cos(an) * d * 2.6, -Math.sin(an) * d * 2.6, azar(5, 14) * u, 0.36, { frena: 0.2 }); } }
        if (bola) vuela(bola, t);
      } else if (!dado) { // el golpe
        dado = true; if (calla) { x.clearRect(0, 0, W, H); return; } meta = para ? cupula() : pecho(quien); const de = () => gana, g = fuerza[gana], hacia = para ? rumbo() : 0, abre = () => (para ? hacia + azar(-1.25, 1.25) : azar(0, TAU));
        for (let i = 0; i < 64; i++) { const an = abre(), v = azar(150, 640) * u * g; echa(de(i), meta, Math.cos(an) * v, Math.sin(an) * v, (de(i) ? azar(3, 10) : azar(9, 24)) * u * g, azar(0.25, 0.7), { frena: 3.8 }); }
        for (let i = 0; i < 34; i++) { const an = abre(), v = azar(200, 640) * u * g; echa(de(i), meta, Math.cos(an) * v, Math.sin(an) * v - 130 * u, azar(3, 8) * u, azar(0.5, 1.05), { esquirla: true, frena: 1.5, cae: 800 * u, gira: azar(-14, 14) }); }
      }
      if (dado) { const w = t - FIN, on = Math.min(1, w / 0.5), d = 1 - (1 - on) ** 3, k = gana; const h = Math.max(0, 1 - w / 0.09); for (const [q, m] of [[2, 210], [1, 130], [0, 72]]) pinta(S[k][q], meta, m * u * (para ? 0.72 : k ? 0.55 : 1) * (0.8 + d * 0.4), h ** 0.7); pinta(S[k][2], meta, (k ? 100 : 170) * u, 0.6 - w / 0.45); /* el fogonazo llena el sitio de la bola en el mismo instante */
// la onda corre por la roca, vista de lado y con el filo roto, no como un círculo de compás
        x.lineCap = "butt"; if (on < 1 && !para) for (const [m, lw, n, q] of [[1, 6, k, 1], [0.82, 2.4, gana, 5], [0.55, 1.4, k, 9]]) { const R = 230 * u * d * m, cy = meta[1] + 62 * u; for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, b = a + TAU / 71, z = (v) => 1 + 0.07 * Math.sin(v * 5 + q) + 0.05 * Math.sin(v * 13 - q * 2) + 0.03 * Math.sin(v * 29 + q); const fu = 0.35 + 0.65 * Math.abs(Math.sin(a * 3.5 + q)); x.globalAlpha = (1 - on) ** 1.4 * fu; x.strokeStyle = `rgb(${TONOS[n][fu > 0.8 ? 0 : 1]})`; x.lineWidth = lw * u * fu * (1 - on * 0.7); x.beginPath(); x.moveTo(meta[0] + Math.cos(a) * R * z(a), cy + Math.sin(a) * R * 0.3 * z(a)); x.lineTo(meta[0] + Math.cos(b) * R * z(b), cy + Math.sin(b) * R * 0.3 * z(b)); x.stroke(); } }
      }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; const v = p.t / p.vida; if (v >= 1) { P[i] = P[P.length - 1]; P.pop(); continue; }
        const fr = Math.exp(-dt * p.frena); p.vx *= fr; p.vy = p.vy * fr + (p.cae || (p.k ? 30 : -90) * u) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.esquirla) { p.giro += p.gira * dt; const s = p.r * (1 - v * 0.5); if (!p.k) { const q = Math.min(1, Math.hypot(p.vx, p.vy) / (420 * u)), an = Math.atan2(p.vy, p.vx); x.save(); x.translate(p.x, p.y); x.rotate(an); x.scale(1 + 3.4 * q, 0.62); pinta(S[0][v < 0.45 ? 1 : 2], [0, 0], s * 1.5, 1 - v); pinta(S[0][0], [0, 0], s * 0.62, (1 - v) * 1.2); x.restore(); } // brasa que vuela y deja estela
          else { // cristal de hielo: dos caras, una a la luz y otra en sombra, y un destello al girar
            const punta = [[0, 2], [1.7, 0.62], [Math.PI, 1.5], [4.5, 0.55]].map(([n, m]) => [p.x + Math.cos(p.giro + n) * s * m, p.y + Math.sin(p.giro + n) * s * m]), luz = Math.abs(Math.cos(p.giro * 1.3)); x.globalCompositeOperation = "source-over";
            for (const [i, tono] of [[1, `rgba(${190 + 60 * luz | 0},${232 + 20 * luz | 0},255,`], [3, `rgba(${40 + 50 * luz | 0},${120 + 60 * luz | 0},235,`]]) { const g = x.createLinearGradient(...punta[0], ...punta[2]); g.addColorStop(0, `${tono}.95)`); g.addColorStop(1, `${tono}.35)`); x.globalAlpha = 1 - v; x.fillStyle = g; x.beginPath(); x.moveTo(...punta[0]); x.lineTo(...punta[i]); x.lineTo(...punta[2]); x.fill(); }
            x.globalCompositeOperation = "lighter"; pinta(S[1][0], punta[0], s * 1.6 * luz, (1 - v) * luz * 0.7); } }
        else pinta(S[p.k][v < 0.12 ? 0 : v < 0.4 ? 1 : v < 0.75 ? 2 : 3], [p.x, p.y], p.r * (0.7 + v * 0.7), (1 - v) * 0.6); }
      x.globalAlpha = 1; if (!dado || P.length) r = requestAnimationFrame(paso); else x.clearRect(0, 0, W, H);
    };
    r = requestAnimationFrame(paso); return () => { cancelAnimationFrame(r); frente.removeEventListener("vj-tiro", alTirar); };
  }, [va, vb, calla, rompe, devuelve, para]);
  return <canvas ref={lienzo} className="vj-ataque" aria-hidden="true" />;
}
