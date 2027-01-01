// v65 · El choque del duelo, lo que va sobre los personajes: la energía que acude a quien ataca, el vuelo de su bola y el golpe que revienta en el otro.
// Un lienzo 2D, igual con WebGL y sin él. Nunca una raya de uno a otro: al dueño le horroriza.
import * as React from "react";
import { matiz } from "./cuerpo.js";
import { crearCamara, dentro, hora, nace } from "./camara.js";

const TAU = Math.PI * 2, azar = (a, b) => a + Math.random() * (b - a), suave = (v) => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };
// De lo más caliente a lo que se apaga. 0, fuego; 1, hielo
export const TONOS = [["255,244,206", "255,186,64", "255,98,14", "170,24,8"], ["236,250,255", "118,212,255", "40,128,255", "26,44,190"]];
export const brasa = (rgb) => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.28, `rgba(${rgb},.5)`); g.addColorStop(0.62, `rgba(${rgb},.12)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
let sellos = null, humos = null, anillos = null;
/** El aro de la onda: blando por dentro, vivo en el filo y más fuerte por unos lados que por otros. */
const anillo = (t) => { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = 256; x.globalCompositeOperation = "lighter"; for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, fu = 0.45 + 0.35 * Math.sin(a * 2 + 1) + 0.2 * Math.sin(a * 5), px = 128 + Math.cos(a) * 102, py = 128 + Math.sin(a) * 102; for (const [r, al, q] of [[22, 0.1, 2], [9, 0.22, 1], [3.5, 0.4, 0]]) { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${t[q]},${al * fu})`); g.addColorStop(1, `rgba(${t[q]},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); } } return c; };
/** Una bocanada: varias manchas blandas a distinta altura, con la luz arriba. [fuego: ceniza; hielo: vaho] */
const bocanada = ([claro, hondo]) => { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = 96; for (let i = 0; i < 15; i++) { const an = i * 2.4, d = 4 + (i % 5) * 5.4, r = 12 + (i * 7) % 11, px = 48 + Math.cos(an) * d, py = 48 + Math.sin(an) * d, g = x.createRadialGradient(px - r * 0.2, py - r * 0.3, 0, px, py, r), t = py < 46 ? claro : hondo; g.addColorStop(0, `rgba(${t},.5)`); g.addColorStop(1, `rgba(${t},0)`); x.fillStyle = g; x.fillRect(0, 0, 96, 96); } return c; };
const HUMO = [["150,112,92", "52,30,28"], ["232,244,255", "120,160,214"]], PIEDRA = [["#a4604a", "#3a1a16"], ["#cfe6ff", "#3b64a8"]];
/** Las bolas vienen pintadas sobre negro: lo negro pasa a ser transparente, una sola vez por dibujo. */
const LIMPIAS = new WeakMap(), limpia = (o) => { if (!LIMPIAS.has(o)) { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = o.width; c.height = o.height; x.drawImage(o, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const m = Math.max(p[i], p[i + 1], p[i + 2]) || 1; p[i + 3] = (p[i + 3] * m) / 255; p[i] = (p[i] * 255) / m; p[i + 1] = (p[i + 1] * 255) / m; p[i + 2] = (p[i + 2] * 255) / m; } x.putImageData(d, 0, 0); LIMPIAS.set(o, c); } return LIMPIAS.get(o); };

/** El aura de cada uno, en partes de la pantalla. */
const AURA = (alto) => (alto ? [[0.31, 0.75], [0.72, 0.34]] : [[0.21, 0.62], [0.8, 0.4]]);
export const CHOQUE = 2300; // ms hasta que da en quien pierde
export const DEVUELTO = 300; // lo que tarda de más el golpe que rebota en el espejo
/** La bola con el color girado `g` grados: el lienzo entero lleva un hue-rotate en el ataque que decide, y ella ya es del color de quien la lanza. */
const tenida = (c, g) => { if (!g) return c; const o = document.createElement("canvas"), x = o.getContext("2d"), m = matiz(g); o.width = c.width; o.height = c.height; x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, o.width, o.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const [r, v, a] = [p[i], p[i + 1], p[i + 2]]; for (let k = 0; k < 3; k++) p[i + k] = m[k] * r + m[k + 3] * v + m[k + 6] * a; } x.putImageData(d, 0, 0); return o; };
const SALE = 1.93; // s en que sueltan la bola (cuerpo.js), por si nadie avisa

/** `luce`: 0 las rondas de en medio, 1 el primer ataque, 2 el que decide el duelo. `ligera`: equipo justo, con la mitad de partículas y sin humo. `quita`: el daño que hace. Lleva también la cámara (camara.js).
 *  Solo ataca quien ha sacado más; el otro se cubre. `val`: lo que ha sacado cada uno. `rompe`: su bola sube y se deshace (gana el loto, o el daño lo hace el bastón o el rayo). `calla`: no hace daño. `devuelve`: la bola que gana rebota en el espejo del otro y vuelve a quien la tiró. */
export function Ataque({ val: [va, vb], calla = false, rompe = false, devuelve = false, para = false, luce = 0, ligera = false, gira = 0, quita = 1 }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    const c = lienzo.current, frente = c.closest(".vj-camara"), x = c.getContext("2d"), W = c.clientWidth, H = c.clientHeight, u = Math.min(W, H) / 400, t0 = nace(), px = ([a, b]) => [a * W, b * H];
    let e = 1, floja = ligera; const densidad = () => { e = Math.min(floja ? 1 : 2, window.devicePixelRatio || 1); c.width = Math.round(W * e); c.height = Math.round(H * e); }; densidad(); humos ||= HUMO.map(bocanada); anillos ||= TONOS.map(anillo); const camara = crearCamara(frente); sellos ||= TONOS.map((t) => t.map(brasa)); const S = sellos, P = [], [A, B] = AURA(W < H * 0.9).map(px), gana = va > vb ? 0 : 1, g = 0.7 + Math.max(va, vb) * 0.075 + (quita > 1 ? 0.25 : 0) + (luce === 2 ? 0.4 : 0), FIN = (CHOQUE + (devuelve ? DEVUELTO : 0)) / 1000;
    const centro = (q, alto = 0.5) => { const n = frente.querySelector(q), r = n && dentro(frente, n.getBoundingClientRect()); return r?.width ? [r.left + r.width / 2, r.top + r.height * alto] : null; };
    const pecho = (k) => { const n = frente.querySelector(`.vj-duelo__lado.es-${k ? "der" : "izq"} .vj-cuerpo`), p = n && centro(`.vj-duelo__lado.es-${k ? "der" : "izq"} .vj-cuerpo`, 0.56); return p ? [p[0] + (k ? -0.13 : 0.13) * n.clientHeight, p[1]] : k ? B : A; }, quien = devuelve ? gana : 1 - gana; let meta = pecho(quien);
    // Con escudo, la bola se estrella en la cúpula, en el lado que mira a quien ataca
    const cupula = () => { const n = frente.querySelector(".vj-poder.es-escudo"), p = n && centro(".vj-poder.es-escudo", 0.5), o = pecho(gana); if (!p) return pecho(quien); const an = Math.atan2(o[1] - p[1], o[0] - p[0]), R = n.clientHeight * 0.34; return [p[0] + Math.cos(an) * R, p[1] + Math.sin(an) * R]; }, rumbo = () => { const o = pecho(gana), q = pecho(quien); return Math.atan2(o[1] - q[1], o[0] - q[0]); };
    // La bola de quien ataca: sale de sus manos y va derecha al rival. Con un poder del cielo o el loto no hay bola que cruce: se deshace en luz
    let bola = null;
    const suelta = (k, t, d) => { if (bola || k !== gana) return; const p = pecho(k), q = pecho(1 - k); c.style.zIndex = 4; bola = { k, t0: t, de: d ? [d.x, d.y] : [p[0] + (q[0] - p[0]) * 0.18, p[1] + (q[1] - p[1]) * 0.18], r: Math.min(d?.r || 26 * u, 30 * u), foto: d?.foto && tenida(limpia(d.foto), gira), cola: d?.cola };
      aros.push({ p: bola.de, t: 0, r: 120 * u, vida: 0.34 }); for (let i = 0; i < (floja ? 14 : 34); i++) { const an = Math.atan2(q[1] - p[1], q[0] - p[0]) + azar(-0.8, 0.8), v = azar(120, 520) * u; echa(k, bola.de, Math.cos(an) * v, Math.sin(an) * v, azar(4, 13) * u, azar(0.2, 0.5), { frena: 3.2 }); } };
    const alTirar = (ev) => { ev.preventDefault(); suelta(ev.detail.k, (hora() - t0) / 1000, ev.detail); }; frente.addEventListener("vj-tiro", alTirar);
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
      pinta(S[b.k][0], p, R * 1.05, 0.75); if (!quieta) b.an = an; if (!floja && Math.random() < 0.5) humo(b.k, p, azar(-12, 12) * u, azar(-26, 4) * u, azar(12, 20) * u, 0.55, 0.3); if (Math.random() < 0.85) echa(b.k, p, (g[0] - p[0]) * 9 + azar(-90, 90) * u, (g[1] - p[1]) * 9 + azar(-90, 90) * u, azar(3, 6) * u, azar(0.3, 0.6), { esquirla: true, frena: 2, cae: 260 * u, gira: azar(-9, 9) }); if (Math.random() < 0.7) echa(b.k, p, (g[0] - p[0]) * 6 + azar(-60, 60) * u, (g[1] - p[1]) * 6 + azar(-60, 60) * u, azar(5, 12) * u, azar(0.2, 0.42), { frena: 3 });
    };
    const echa = (k, p, vx, vy, r, vida, o) => P.push({ k, x: p[0], y: p[1], vx, vy, r, vida, t: 0, giro: azar(0, TAU), ...o });
    const pinta = (s, p, rad, al) => { if (al <= 0) return; x.globalAlpha = Math.min(1, al); x.drawImage(s, p[0] - rad, p[1] - rad, rad * 2, rad * 2); };
    const humo = (k, p, vx, vy, r, vida, al = 0.34) => P.push({ k, x: p[0], y: p[1], vx, vy, r, vida, al, t: 0, giro: azar(0, TAU), gira: azar(-0.7, 0.7), humo: true, frena: 1.9 });
    const piedra = (k, p, vx, vy, r, vida, suelo, cae = 1150 * u) => P.push({ k, x: p[0], y: p[1], vx, vy, r, vida, suelo, cae, t: 0, giro: azar(0, TAU), gira: azar(-11, 11), piedra: [0, 1, 2, 3, 4].map((n) => [(n / 5) * TAU + azar(-0.3, 0.3), azar(0.6, 1.1)]), frena: 0.3 });
    const aros = [], pies = (k) => centro(`.vj-duelo__lado.es-${k ? "der" : "izq"} .vj-cuerpo`, 0.96) || (k ? B : A);
    /** Una onda en el aire: un aro blando de luz que se abre y se deshace. */
    const onda = (o) => { const v = o.t / o.vida, R = o.r * (1 - (1 - v) ** 3) * 1.25; x.globalCompositeOperation = "lighter"; x.globalAlpha = 0.85 * (1 - v) ** 1.4; x.save(); x.translate(o.p[0], o.p[1]); x.rotate(o.r); x.drawImage(anillos[gana], -R, -R, R * 2, R * 2); x.restore(); };
    // Lo que mira la cámara: a quien carga, a la bola en su vuelo y a quien la recibe; y vuelve
    const cielo = rompe === "cielo", loto = rompe && !cielo, corto = (z) => 1 + (z - 1) * (floja ? 0.6 : 1), ACERCA = [1.3, 1.5, 1.7][luce], SIGUE = [1.2, 1.28, 1.42][luce], DA = ([1.34, 1.5, 1.85][luce] + (quita > 1 ? 0.12 : 0)) * (loto ? 0.94 : 1), VUELVE = luce === 2 ? 1.35 : loto ? 0.9 : 0.5, medio = [W / 2, H / 2], golpea = !loto && rompe !== "falla" ? (para ? 0.8 : 1) * (quita > 1 ? 1.35 : 1) * [0.85, 1, 1.7][luce] : 0;
    const mira = (dt, t, w) => {
      if (w > VUELVE) camara.dados(true); if (w > VUELVE) return camara.lleva(dt, medio, 1, 4.6); if (w >= 0) { const s = floja ? 0.5 : 1, am = 15 * u * golpea * s * Math.exp(-w * 6.5), an = rumbo(), f = w * 46; return camara.lleva(dt, loto ? pecho(gana) : cielo ? pecho(1 - gana) : meta, corto(loto ? 1.3 : DA), 20, -Math.cos(an) * am * Math.cos(f) + am * 0.35 * Math.sin(f * 1.7), -Math.sin(an) * am * Math.cos(f) + am * 0.35 * Math.cos(f * 1.3)); }
      if (loto || t < SALE) { if (cielo && t > 1.75) return camara.lleva(dt, pecho(1 - gana), corto(SIGUE), 7); const s = Math.min(1, t / SALE), o = pecho(gana), salta = !loto && t > 1.42; return camara.lleva(dt, salta ? [o[0], o[1] - 0.1 * H] : o, corto(ACERCA * (salta ? 0.86 : 0.94 + 0.12 * s * s)), 7, floja ? 0 : 2.2 * u * s * s * Math.sin(t * 61), floja ? 0 : 1.6 * u * s * s * Math.sin(t * 73)); } // tiembla con la energía que junta
      const p = cielo ? pecho(1 - gana) : (bola && donde(bola, t + 0.05)) || (devuelve ? pecho(1 - gana) : meta); return camara.lleva(dt, p, corto(SIGUE), 13);
    };
    let r = 0, antes = performance.now(), dado = false, toque = 0, cayo = false, ha = 0, media = 0.016, cuadros = 0;
    const paso = (ahora) => {
      const pasa = Math.max(0, (ahora - antes) / 1000), real = Math.min(0.05, pasa), t = Math.max(0, hora(ahora) - t0) / 1000, dt = Math.max(0, Math.min(0.06, t - ha)); antes = ahora; ha = t;
      if (pasa < 0.4) media += (pasa - media) * 0.12; if (!floja && ++cuadros > 14 && media > 0.034) { floja = true; densidad(); } // va a tirones: a la versión ligera sobre la marcha
      if (t > SALE + 0.05) suelta(gana, t);
      x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; x.lineCap = x.lineJoin = "round";
      if (t < FIN) {
        if (t < SALE - 0.1) { const k = gana; // la energía que acude a cada uno; el resplandor lo pone su propio cuerpo (cuerpo.js)
          const s = t / SALE, m = pecho(k); pinta(S[k][2], m, (50 + 95 * s) * u, 0.12 + 0.3 * s * s); if (!floja && Math.random() < 0.35) { const f = pies(k); piedra(k, [f[0] + azar(-70, 70) * u, f[1]], azar(-14, 14) * u, azar(-150, -60) * u * (0.5 + s), azar(2.5, 6.5) * u, azar(0.5, 0.9), null, -40 * u); }
          for (let i = 0; i < (floja ? 1 : 2 + 2 * s); i++) { const an = azar(0, TAU), d = azar(80, 150 + 60 * s) * u, o = m; echa(k, [o[0] + Math.cos(an) * d, o[1] + Math.sin(an) * d], -Math.cos(an) * d * 2.6, -Math.sin(an) * d * 2.6, azar(5, 14) * u, 0.36, { frena: 0.2 }); } }
        if (bola) vuela(bola, t);
      } else if (!dado) { // el golpe
        dado = true; toque = ahora; meta = para ? cupula() : pecho(quien); const de = () => gana, menos = calla ? 0 : floja ? 0.45 : 1, hacia = para ? rumbo() : 0, abre = () => (para ? hacia + azar(-1.25, 1.25) : azar(0, TAU));
        for (let i = 0; i < 64 * g * menos; i++) { const an = abre(), v = azar(150, 640) * u * g, lejos = azar(8, 70) * u * g; echa(de(i), [meta[0] + Math.cos(an) * lejos, meta[1] + Math.sin(an) * lejos], Math.cos(an) * v, Math.sin(an) * v, (de(i) ? azar(3, 10) : azar(9, 24)) * u * g, azar(0.25, 0.7), { frena: 3.8 }); }
        for (let i = 0; i < 40 * g * menos; i++) { const an = abre(), v = azar(200, 700) * u * g, lejos = azar(6, 48) * u * g; echa(de(i), [meta[0] + Math.cos(an) * lejos, meta[1] + Math.sin(an) * lejos], Math.cos(an) * v, Math.sin(an) * v - 130 * u, azar(3, 8) * u, azar(0.5, 1.05), { esquirla: true, frena: 1.5, cae: 800 * u, gira: azar(-14, 14) }); }
        if (!calla) { aros.push({ p: meta, t: 0, r: (para ? 130 : 190) * u * g, vida: 0.42 }); if (luce === 2) aros.push({ p: meta, t: -0.16, r: 330 * u, vida: 0.6 }); }
        if (golpea && !para) { const f = pies(quien), n = (floja ? 7 : 16) * g; for (let i = 0; i < n; i++) piedra(quien, [f[0] + azar(-70, 70) * u, f[1] + azar(-26, 14) * u], azar(-260, 260) * u * g, azar(-560, -190) * u * g, azar(2.5, 8.5) * u * g, azar(0.8, 1.35), f[1] + azar(4, 26) * u); // la roca salta
          if (!floja) for (let i = 0; i < 9 * g; i++) { const l = i % 2 ? 1 : -1; humo(gana, [f[0] + l * azar(25, 70) * u, f[1] - azar(0, 30) * u], l * azar(30, 150) * u, azar(-70, -14) * u, azar(20, 40) * u * g, azar(0.9, 1.5)); } } // el humo sale por los lados: a quien recibe se le ve
      }
      const w = dado ? (ahora - toque) / 1000 : -1; mira(real, t, w);
      if (dado && !cayo && golpea && !para && t - FIN > 0.44) { cayo = true; const f = pies(quien); for (let i = 0; i < (floja ? 6 : 16); i++) { const l = i % 2 ? 1 : -1; humo(quien, [f[0] + l * azar(4, 34) * u, f[1] + azar(-4, 8) * u], l * azar(60, 210) * u, azar(-46, -6) * u, azar(12, 26) * u, azar(0.5, 0.95), 0.4); } } // cae con todo su peso
      if (dado && luce === 2 && !calla && w < 0.62) { x.globalCompositeOperation = "lighter"; const v = w / 0.62; for (let i = 0; i < 15; i++) { const a = i * 2.399, L = (70 + 95 * Math.abs(Math.sin(i * 5.1))) * u * (0.5 + v), an = 0.05 + 0.04 * Math.sin(i * 3.3); x.globalAlpha = 0.5 * (1 - v) ** 1.5; x.fillStyle = `rgb(${TONOS[gana][i % 3 ? 1 : 0]})`; x.beginPath(); x.moveTo(meta[0] + Math.cos(a) * 26 * u, meta[1] + Math.sin(a) * 26 * u); x.lineTo(meta[0] + Math.cos(a - an) * L, meta[1] + Math.sin(a - an) * L); x.lineTo(meta[0] + Math.cos(a + an) * L, meta[1] + Math.sin(a + an) * L); x.fill(); } } // destellos cortos: nunca llegan al otro
      for (let i = aros.length - 1; i >= 0; i--) { const o = aros[i]; o.t += Math.max(dt, real * 0.4); if (o.t >= o.vida) aros.splice(i, 1); else if (o.t > 0) onda(o); }
      if (dado && !calla) { const w = t - FIN, on = Math.min(1, w / 0.5), d = 1 - (1 - on) ** 3, k = gana; const h = Math.max(0, 1 - (ahora - toque) / (luce === 2 ? 150 : 95)); for (const [q, m] of [[2, 210], [1, 96], [0, 34]]) pinta(S[k][q], meta, m * u * (para ? 0.72 : k ? 0.55 : 1) * (0.8 + d * 0.4), h ** 0.7); pinta(S[k][2], meta, (k ? 100 : 170) * u, 0.6 - w / 0.45); /* el fogonazo llena el sitio de la bola en el mismo instante */
// equipo justo: la onda, a trazos (la buena es la lámina `onda`, detrás del personaje, en Duelo.jsx); corre por la roca, vista de lado y con el filo roto, no como un círculo de compás
        x.lineCap = "butt"; if (on < 1 && !para && floja) for (const [m, lw, n, q] of [[1, 6, k, 1], [0.82, 2.4, gana, 5], [0.55, 1.4, k, 9]]) { const R = 230 * u * d * m, cy = meta[1] + 62 * u; for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, b = a + TAU / 71, z = (v) => 1 + 0.07 * Math.sin(v * 5 + q) + 0.05 * Math.sin(v * 13 - q * 2) + 0.03 * Math.sin(v * 29 + q); const fu = 0.35 + 0.65 * Math.abs(Math.sin(a * 3.5 + q)); x.globalAlpha = (1 - on) ** 1.4 * fu; x.strokeStyle = `rgb(${TONOS[n][fu > 0.8 ? 0 : 1]})`; x.lineWidth = lw * u * fu * (1 - on * 0.7); x.beginPath(); x.moveTo(meta[0] + Math.cos(a) * R * z(a), cy + Math.sin(a) * R * 0.3 * z(a)); x.lineTo(meta[0] + Math.cos(b) * R * z(b), cy + Math.sin(b) * R * 0.3 * z(b)); x.stroke(); } }
      }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; const v = p.t / p.vida; if (v >= 1) { P[i] = P[P.length - 1]; P.pop(); continue; }
        const fr = Math.exp(-dt * p.frena); p.vx *= fr; p.vy = p.vy * fr + (p.cae ?? (p.humo ? -14 * u : (p.k ? 30 : -90) * u)) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.humo) { p.giro += p.gira * dt; const s = p.r * (0.7 + 1.5 * v); x.globalCompositeOperation = "source-over"; x.globalAlpha = p.al * Math.min(1, v * 7) * (1 - v) ** 1.3; x.save(); x.translate(p.x, p.y); x.rotate(p.giro); x.drawImage(humos[p.k], -s, -s, s * 2, s * 2); x.restore(); x.globalCompositeOperation = "lighter"; continue; }
        if (p.piedra) { p.giro += p.gira * dt; if (p.suelo != null && p.y > p.suelo && p.vy > 0) { p.y = p.suelo; p.vy *= -0.36; p.vx *= 0.55; p.gira *= 0.4; } x.globalCompositeOperation = "source-over"; x.globalAlpha = Math.min(1, (1 - v) * 3, v * 9 + (p.suelo != null ? 1 : 0)); for (const [d, tono] of [[0, PIEDRA[p.k][1]], [-0.26, PIEDRA[p.k][0]]]) { x.fillStyle = tono; x.beginPath(); for (const [a, m] of p.piedra) x.lineTo(p.x + Math.cos(a + p.giro) * p.r * m * (1 + d) + d * p.r * 0.5, p.y + Math.sin(a + p.giro) * p.r * m * (1 + d) + d * p.r); x.fill(); } x.globalCompositeOperation = "lighter"; continue; }
        if (p.esquirla) { p.giro += p.gira * dt; const s = p.r * (1 - v * 0.5); if (!p.k) { const q = Math.min(1, Math.hypot(p.vx, p.vy) / (420 * u)), an = Math.atan2(p.vy, p.vx); x.save(); x.translate(p.x, p.y); x.rotate(an); x.scale(1 + 3.4 * q, 0.62); pinta(S[0][v < 0.45 ? 1 : 2], [0, 0], s * 1.5, 1 - v); pinta(S[0][0], [0, 0], s * 0.62, (1 - v) * 1.2); x.restore(); } // brasa que vuela y deja estela
          else { // cristal de hielo: dos caras, una a la luz y otra en sombra, y un destello al girar
            const punta = [[0, 2], [1.7, 0.62], [Math.PI, 1.5], [4.5, 0.55]].map(([n, m]) => [p.x + Math.cos(p.giro + n) * s * m, p.y + Math.sin(p.giro + n) * s * m]), luz = Math.abs(Math.cos(p.giro * 1.3)); x.globalCompositeOperation = "source-over";
            for (const [i, tono] of [[1, `rgba(${190 + 60 * luz | 0},${232 + 20 * luz | 0},255,`], [3, `rgba(${40 + 50 * luz | 0},${120 + 60 * luz | 0},235,`]]) { const g = x.createLinearGradient(...punta[0], ...punta[2]); g.addColorStop(0, `${tono}.95)`); g.addColorStop(1, `${tono}.35)`); x.globalAlpha = 1 - v; x.fillStyle = g; x.beginPath(); x.moveTo(...punta[0]); x.lineTo(...punta[i]); x.lineTo(...punta[2]); x.fill(); }
            x.globalCompositeOperation = "lighter"; pinta(S[1][0], punta[0], s * 1.6 * luz, (1 - v) * luz * 0.7); } }
        else pinta(S[p.k][v < 0.12 ? 0 : v < 0.4 ? 1 : v < 0.75 ? 2 : 3], [p.x, p.y], p.r * (0.7 + v * 0.7), (1 - v) * 0.6); }
      x.globalAlpha = 1; if (!dado || P.length || w < VUELVE + 1.3) r = requestAnimationFrame(paso); else x.clearRect(0, 0, W, H);
    };
    r = requestAnimationFrame(paso); return () => { cancelAnimationFrame(r); camara.soltar(); frente.removeEventListener("vj-tiro", alTirar); };
  }, [va, vb, calla, rompe, devuelve, para]); // `luce`, `ligera` y `quita` no cambian dentro de un ataque
  return <canvas ref={lienzo} className="vj-ataque" aria-hidden="true" />;
}
