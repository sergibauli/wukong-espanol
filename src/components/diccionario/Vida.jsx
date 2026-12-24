import * as React from "react";
import { esMovilLigero, pedirLatido, soltarLatido } from "../../lib/latido.js";
import { sinMovimiento } from "../herramientas/comun.jsx";

// Lo que se mueve en cada mundo, en un lienzo 2D ligero (30 por segundo, parado si no se ve).
// A1 luciérnagas y hojas de bambú · A2 farolillos que suben · B1 nieve · B2 fuegos artificiales. Solo adorno.
const azar = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

/** Mota de luz ya dibujada: pintar una imagen cuesta mucho menos que un degradado por mota. */
const luces = new Map();
function luz(color) {
  if (!luces.has(color)) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    c.width = c.height = 64;
    [[0, "#fff"], [0.18, color], [1, `${color}00`]].forEach(([p, k]) => g.addColorStop(p, k));
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    luces.set(color, c);
  }
  return luces.get(color);
}
const brillo = (x, color, px, py, r, a) => ((x.globalAlpha = Math.max(0, Math.min(1, a))), x.drawImage(luz(color), px - r, py - r, r * 2, r * 2));

/** Bandada que cruza el cielo: grullas blancas en la nieve, pájaros oscuros en el bambú. */
function aves(x, L, O, t, blancas) {
  for (let i = 0; i < 7; i++) {
    const v = 0.021 + (i % 3) * 0.0012, u = ((t * v + (i < 4 ? 0 : 0.52) - i * 0.021 + 0.3) % 1.3) - 0.15, e = L * (0.011 + (i % 3) * 0.0022) * (blancas ? 1.35 : 1);
    const px = u * L, py = O * (0.26 + (i < 4 ? 0 : 0.13) + Math.abs((i % 4) - 1.5) * 0.028 + Math.sin(t * 0.5 + i) * 0.012), a = Math.sin(t * (blancas ? 4.2 : 7) + i * 1.3) * (0.5 + 0.5 * Math.sin(t * 0.6 + i));
    x.save();
    x.translate(px, py);
    x.globalAlpha = blancas ? 0.95 : 0.7;
    x.fillStyle = blancas ? "#ffffff" : "#174a3c";
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(e * 0.25, 0);
      x.quadraticCurveTo(s * e * 0.5, -e * (0.25 + a * 0.75), s * e * 1.35, -e * (0.05 + a * 0.95));
      x.quadraticCurveTo(s * e * 0.55, -e * (0.02 + a * 0.45), -e * 0.25, e * 0.05);
      x.fill();
    }
    x.beginPath();
    x.ellipse(0, 0, e * 0.62, e * 0.11, 0, 0, TAU);
    x.fill();
    if (blancas) (x.beginPath(), x.ellipse(e * 0.85, -e * 0.04, e * 0.4, e * 0.045, -0.08, 0, TAU), x.fill());
    x.restore();
  }
}

const MUNDO = {
  A1: {
    nace: () => [
      ...Array.from({ length: 20 }, () => ({ x: azar(0, 1), y: azar(0.35, 0.95), f: azar(0, TAU), v: azar(0.5, 1.1) })),
      ...Array.from({ length: 9 }, () => ({ hoja: 1, x: azar(0, 1.1), y: azar(-0.1, 1), f: azar(0, TAU), v: azar(0.7, 1.3) })),
    ],
    pinta(x, L, m, t) {
      for (const p of m) {
        if (p.hoja) {
          const y = ((p.y + t * 0.05 * p.v) % 1.15) - 0.07, px = (p.x + Math.sin(t * 0.7 * p.v + p.f) * 0.05 - y * 0.12) * L;
          x.save();
          x.globalAlpha = 0.95;
          x.translate(px, y * L);
          x.rotate(Math.sin(t * 1.4 * p.v + p.f) * 1.1 + 0.6);
          x.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.1 * p.v + p.f)));
          x.fillStyle = "#c9e07a";
          x.beginPath();
          x.moveTo(-L * 0.02, 0);
          x.quadraticCurveTo(0, -L * 0.009, L * 0.024, 0);
          x.quadraticCurveTo(0, L * 0.009, -L * 0.02, 0);
          x.fill();
          x.restore();
        } else brillo(x, "#f4ff8a", (p.x + Math.sin(t * 0.3 * p.v + p.f) * 0.06) * L, (p.y + Math.cos(t * 0.4 * p.v + p.f * 2) * 0.05) * L, L * 0.02, 0.35 + 0.65 * Math.sin(t * 1.6 * p.v + p.f));
      }
    },
  },
  A2: {
    nace: () => Array.from({ length: 24 }, (_, i) => ({ x: azar(0.02, 0.98), y: azar(0, 1), z: 0.22 + 0.6 * (i / 24) ** 1.6, f: azar(0, TAU) })),
    pinta(x, L, m, t) {
      for (const p of m) {
        const y = 1.05 - ((p.y + t * 0.02 * p.z) % 1.2), px = (p.x + Math.sin(t * 0.35 + p.f) * 0.018) * L, py = y * L, r = L * 0.026 * p.z, a = Math.min(1, (1.02 - y) * 6) * (0.55 + 0.45 * p.z);
        brillo(x, "#ff9a3c", px, py, r * 3, a * 0.6);
        x.globalAlpha = a;
        x.fillStyle = "#ffb552";
        x.beginPath();
        x.moveTo(px - r * 0.62, py + r * 0.8);
        x.bezierCurveTo(px - r * 1.25, py - r * 0.5, px - r * 0.8, py - r * 1.15, px, py - r * 1.15);
        x.bezierCurveTo(px + r * 0.8, py - r * 1.15, px + r * 1.25, py - r * 0.5, px + r * 0.62, py + r * 0.8);
        x.fill();
        brillo(x, "#ffe9a0", px, py + r * 0.45, r * 1.1, a * (0.8 + 0.2 * Math.sin(t * 7 + p.f)));
      }
    },
  },
  B1: {
    nace: () => Array.from({ length: 60 }, () => ({ x: azar(0, 1), y: azar(0, 1), z: azar(0.3, 1), f: azar(0, TAU) })),
    pinta(x, L, m, t) {
      for (const p of m) {
        const y = ((p.y + t * 0.045 * p.z) % 1.06) - 0.03;
        brillo(x, "#f3faff", (((p.x + t * 0.012 * p.z + Math.sin(t * 0.6 + p.f) * 0.02) % 1) + 0) * L, y * L, L * 0.011 * p.z, 0.95);
      }
    },
  },
  B2: {
    nace: () => ({ sale: 0.3, chispas: [], oro: Array.from({ length: 16 }, () => ({ x: azar(0, 1), y: azar(0, 1), z: azar(0.4, 1), f: azar(0, TAU) })) }),
    pinta(x, L, m, t, dt) {
      if (t > m.sale) {
        m.sale = t + azar(0.9, 2.1);
        const cx = azar(0.1, 0.9), cy = azar(0.08, 0.22), color = ["#ffd45e", "#ff7a5c", "#fff1c0", "#ff9ed0", "#8ff0c8"][Math.floor(azar(0, 5))], n = 110, R = azar(0.1, 0.17);
        for (let i = 0; i < n; i++) m.chispas.push({ x: cx, y: cy, a: (i / n) * TAU, R: R * (i % 3 ? azar(0.82, 1) : azar(0.35, 0.62)), t0: t, color });
      }
      x.lineCap = "round";
      m.chispas = m.chispas.filter((c) => t - c.t0 < 1.9);
      for (const c of m.chispas) {
        const u = (t - c.t0) / 1.9, e = 1 - (1 - u) ** 3, e0 = 1 - (1 - Math.max(0, u - 0.16)) ** 3, cae = u * u * 0.09, px = (c.x + Math.cos(c.a) * c.R * e) * L, py = (c.y + Math.sin(c.a) * c.R * e + cae) * L;
        x.globalAlpha = (1 - u) * 0.8;
        x.strokeStyle = c.color;
        x.lineWidth = L * 0.0013;
        x.beginPath();
        x.moveTo((c.x + Math.cos(c.a) * c.R * e0) * L, (c.y + Math.sin(c.a) * c.R * e0 + cae * 0.8) * L);
        x.lineTo(px, py);
        x.stroke();
        brillo(x, c.color, px, py, L * 0.0048 * (1.2 - u), (1 - u) * 1.5 * (u > 0.55 ? 0.5 + 0.5 * Math.sin(t * 40 + c.a * 90) : 1));
      }
      for (const p of m.oro) brillo(x, "#ffd45e", (p.x + Math.sin(t * 0.4 + p.f) * 0.03) * L, (1 - ((p.y + t * 0.03 * p.z) % 1)) * L, L * 0.012 * p.z, 0.5 + 0.5 * Math.sin(t * 2 + p.f));
    },
  },
};

export function Vida({ mundo }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current, x = el.getContext("2d"), M = MUNDO[mundo] || MUNDO.A2, m = M.nace();
    if (sinMovimiento()) return;
    let antes = 0, t = 0, L = 0, visto = true;
    // En el móvil el lienzo es más ancho que la pantalla: con menos puntos se ve igual (son motas de luz) y cuesta la mitad
    const mide = () => {
      const n = Math.min(1500, Math.round(el.offsetWidth * (esMovilLigero() ? 0.75 : Math.min(1.25, window.devicePixelRatio || 1))));
      if (n && n !== L) L = el.width = el.height = n;
    };
    const paso = (ahora) => {
      pedirLatido(paso);
      const dt = ahora - antes;
      if (dt < 30 || document.hidden || !visto || !L) return;
      antes = ahora;
      t += Math.min(dt, 80) / 1000;
      x.globalAlpha = 1;
      x.clearRect(0, 0, L, L);
      const O = (0.62 * el.parentElement.clientHeight * L) / el.offsetWidth; // la orilla
      if (mundo === "A1" || mundo === "B1") aves(x, L, O, t, mundo === "B1");
      M.pinta(x, L, m, t);
      // Lo que brilla en el cielo se refleja en el agua
      if (mundo === "A2" || mundo === "B2") {
        x.save();
        x.globalCompositeOperation = "destination-over";
        x.globalAlpha = 0.34;
        x.beginPath();
        x.rect(0, O, L, L - O);
        x.clip();
        x.translate(Math.sin(t * 1.6) * L * 0.0015, O * 1.62);
        x.scale(1, -0.62);
        x.drawImage(el, 0, 0, L, O, 0, 0, L, O);
        x.restore();
      }
    };
    const ro = new ResizeObserver(mide), io = new IntersectionObserver(([e]) => (visto = e.isIntersecting));
    ro.observe(el);
    io.observe(el);
    mide();
    pedirLatido(paso);
    return () => (soltarLatido(paso), ro.disconnect(), io.disconnect());
  }, [mundo]);
  return <canvas ref={ref} className="bt34-vida" width="1" height="1" aria-hidden="true" />;
}

/** Estela de oro que sigue a `el` mientras vuela y estalla en el tesoro de la ficha al llegar. */
export function estela(caja, el, ms) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), W = (c.width = window.innerWidth), H = (c.height = window.innerHeight), t0 = performance.now(), ps = [];
  c.className = "bt34-estela";
  caja.append(c);
  const echa = (px, py, n, v, g) => {
    for (let i = 0; i < n; i++) { const a = azar(0, TAU), k = azar(0.2, 1) * v; ps.push({ x: px, y: py, vx: Math.cos(a) * k, vy: Math.sin(a) * k - g, r: azar(3, 10), t: 0, d: azar(0.45, 1.05), c: Math.random() < 0.7 ? "#ffcf5a" : "#ff9a4a" }); }
  };
  let antes = t0, llego = false;
  const paso = (ahora) => {
    const dt = Math.min(50, ahora - antes) / 1000, u = (ahora - t0) / ms;
    antes = ahora;
    if (u < 1 && el?.isConnected) { const b = el.getBoundingClientRect(); echa(b.left + b.width / 2, b.top + b.height * 0.7, 5, 50, 0); }
    else if (!llego) { llego = true; const b = caja.querySelector(".bt34-tesoro")?.getBoundingClientRect(); if (b) echa(b.left + b.width / 2, b.top + b.height / 2, 60, 330, 60); }
    x.clearRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter";
    for (let i = ps.length; i--; ) {
      const p = ps[i];
      p.t += dt;
      if (p.t > p.d) { ps.splice(i, 1); continue; }
      p.vx *= 0.96; p.vy = p.vy * 0.96 + 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      brillo(x, p.c, p.x, p.y, p.r * (1.3 - p.t / p.d), 1 - p.t / p.d);
    }
    if (caja.isConnected && (ps.length || !llego)) requestAnimationFrame(paso);
    else c.remove();
  };
  requestAnimationFrame(paso);
}
