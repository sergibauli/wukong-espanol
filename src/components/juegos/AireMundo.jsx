import * as React from "react";
import { sinMovimiento } from "../herramientas/comun.jsx";

// Lo que flota en el mundo elegido del centro de juegos: brasas, burbujas, pétalos, faroles… Un solo lienzo, a 30 imágenes por segundo (20 en el teléfono) y parado cuando no se ve.
const TAU = Math.PI * 2;
const azar = (a, b) => a + Math.random() * (b - a);
// cuantas: en PC (el teléfono pinta la mitad) · vx/vy: rumbo por segundo en tantos de pantalla · r: radio · tintes · forma
const AIRES = {
  brasas: { cuantas: 46, vx: [-0.02, 0.03], vy: [-0.2, -0.07], r: [1, 3.4], tintes: ["#ffd27a", "#ff8a2a", "#ff4a12"], forma: "luz", vaiven: 14 },
  burbujas: { cuantas: 34, vx: [-0.01, 0.01], vy: [-0.13, -0.04], r: [2, 11], tintes: ["#d6f6ff"], forma: "burbuja", vaiven: 10 },
  petalos: { cuantas: 30, vx: [-0.06, -0.02], vy: [0.03, 0.09], r: [4, 9], tintes: ["#ffc4d6", "#ff9dbd", "#ffe3ec"], forma: "petalo", vaiven: 22 },
  hojas: { cuantas: 24, vx: [-0.05, -0.01], vy: [0.03, 0.08], r: [6, 12], tintes: ["#9fe066", "#5fb53c", "#d4f59a"], forma: "hoja", vaiven: 26 },
  luciernagas: { cuantas: 34, vx: [-0.02, 0.02], vy: [-0.02, 0.02], r: [1.6, 4], tintes: ["#eaff8a", "#b8ff9a"], forma: "luz", vaiven: 26, late: true },
  faroles: { cuantas: 16, vx: [-0.008, 0.012], vy: [-0.045, -0.015], r: [4, 11], tintes: ["#ffb84a", "#ff8a3a", "#ffd98a"], forma: "farol", vaiven: 8 },
  motas: { cuantas: 40, vx: [-0.015, 0.02], vy: [-0.03, -0.006], r: [1, 3], tintes: ["#fff0c0", "#ffd98a"], forma: "luz", vaiven: 12, late: true },
  confeti: { cuantas: 30, vx: [-0.02, 0.02], vy: [0.04, 0.1], r: [3, 6], tintes: ["#ff4d6a", "#ffc83d", "#3dd6ff", "#6be08a", "#fff2c8"], forma: "papel", vaiven: 14 },
  velocidad: { cuantas: 26, vx: [-1.5, -0.6], vy: [0, 0], r: [1, 2.4], tintes: ["#5ff5ff", "#ff5fd2", "#ffffff"], forma: "estela", vaiven: 0 },
  tinta: { cuantas: 20, vx: [-0.02, 0.02], vy: [-0.03, 0.02], r: [3, 12], tintes: ["#1a2024", "#2e3a40"], forma: "tinta", vaiven: 16 },
};

const halos = new Map();
function halo(tinte) {
  if (halos.has(tinte)) return halos.get(tinte);
  const c = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
  const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.16, tinte);
  g.addColorStop(0.4, `${tinte}55`);
  g.addColorStop(1, `${tinte}00`);
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  halos.set(tinte, c);
  return c;
}

const FORMAS = {
  luz: (x, p) => x.drawImage(halo(p.tinte), -p.r * 4, -p.r * 4, p.r * 8, p.r * 8),
  burbuja: (x, p) => {
    x.lineWidth = Math.max(1, p.r * 0.14);
    x.strokeStyle = p.tinte;
    x.beginPath();
    x.arc(0, 0, p.r, 0, TAU);
    x.stroke();
    x.beginPath();
    x.arc(-p.r * 0.35, -p.r * 0.4, p.r * 0.2, 0, TAU);
    x.fillStyle = "#fff";
    x.fill();
  },
  petalo: (x, p, t) => {
    x.rotate(p.giro * t + p.fase);
    x.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(t * 1.3 + p.fase)));
    x.fillStyle = p.tinte;
    x.beginPath();
    x.moveTo(-p.r, 0);
    x.bezierCurveTo(-p.r * 0.4, -p.r, p.r * 0.8, -p.r * 0.8, p.r, 0);
    x.bezierCurveTo(p.r * 0.8, p.r * 0.8, -p.r * 0.4, p.r, -p.r, 0);
    x.fill();
  },
  hoja: (x, p, t) => {
    x.rotate(p.giro * t + p.fase);
    x.fillStyle = p.tinte;
    x.beginPath();
    x.moveTo(-p.r * 1.5, 0);
    x.quadraticCurveTo(0, -p.r * 0.5, p.r * 1.5, 0);
    x.quadraticCurveTo(0, p.r * 0.5, -p.r * 1.5, 0);
    x.fill();
  },
  farol: (x, p) => {
    x.drawImage(halo(p.tinte), -p.r * 4, -p.r * 4, p.r * 8, p.r * 8);
    x.fillStyle = p.tinte;
    x.beginPath();
    x.ellipse(0, 0, p.r, p.r * 1.12, 0, 0, TAU);
    x.fill();
    x.fillStyle = "#fff6d8aa";
    x.beginPath();
    x.ellipse(0, p.r * 0.2, p.r * 0.45, p.r * 0.7, 0, 0, TAU);
    x.fill();
    x.fillStyle = "#7a2a10";
    x.fillRect(-p.r * 0.45, -p.r * 1.25, p.r * 0.9, p.r * 0.2);
    x.fillRect(-p.r * 0.45, p.r * 1.05, p.r * 0.9, p.r * 0.2);
  },
  papel: (x, p, t) => {
    x.rotate(p.giro * t + p.fase);
    x.scale(1, Math.cos(t * 2.2 + p.fase));
    x.fillStyle = p.tinte;
    x.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2);
  },
  estela: (x, p) => {
    const l = p.r * 70;
    const g = x.createLinearGradient(0, 0, l, 0);
    g.addColorStop(0, p.tinte);
    g.addColorStop(1, `${p.tinte}00`);
    x.fillStyle = g;
    x.fillRect(0, -p.r / 2, l, p.r);
  },
  tinta: (x, p) => {
    x.fillStyle = p.tinte;
    x.beginPath();
    x.arc(0, 0, p.r, 0, TAU);
    x.fill();
    x.beginPath();
    x.arc(p.r * 1.3, p.r * 0.5, p.r * 0.35, 0, TAU);
    x.fill();
  },
};

export function AireMundo({ tipo }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const lienzo = ref.current;
    const aire = AIRES[tipo];
    if (!lienzo || !aire || sinMovimiento()) return undefined;
    const x = lienzo.getContext("2d");
    const pocas = matchMedia("(max-width: 767px)").matches || (navigator.deviceMemory || 8) <= 3;
    const paso = pocas ? 50 : 33;
    let w = 0, h = 0, marco = 0, reloj = 0, antes = 0, visible = true;
    const medir = () => {
      const d = pocas ? 1 : Math.min(1.5, devicePixelRatio || 1);
      w = lienzo.clientWidth;
      h = lienzo.clientHeight;
      lienzo.width = Math.max(1, w * d);
      lienzo.height = Math.max(1, h * d);
      x.setTransform(d, 0, 0, d, 0, 0);
    };
    const cosas = Array.from({ length: Math.round(aire.cuantas * (pocas ? 0.45 : 1)) }, () => {
      const cerca = Math.random() ** 2; // las de cerca, más grandes y más rápidas: dan fondo
      return { x: Math.random(), y: Math.random(), vx: azar(...aire.vx) * (0.6 + cerca), vy: azar(...aire.vy) * (0.6 + cerca), r: aire.r[0] + (aire.r[1] - aire.r[0]) * cerca, tinte: aire.tintes[Math.floor(Math.random() * aire.tintes.length)], fase: azar(0, TAU), giro: azar(-1.2, 1.2), alfa: 0.45 + 0.5 * cerca };
    });
    const pinta = (ahora) => {
      reloj = setTimeout(() => (marco = requestAnimationFrame(pinta)), paso - 12); // entre imagen e imagen, el móvil descansa
      const dt = Math.min(0.1, (ahora - antes) / 1000);
      antes = ahora;
      const t = ahora / 1000;
      x.clearRect(0, 0, w, h);
      for (const p of cosas) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const fx = aire.forma === "estela" ? 0.25 : 0.08;
        if (p.x < -fx) p.x = 1 + fx;
        if (p.x > 1 + fx) p.x = -fx;
        if (p.y < -0.08) p.y = 1.08;
        if (p.y > 1.08) p.y = -0.08;
        x.save();
        x.globalAlpha = p.alfa * (aire.late ? 0.55 + 0.45 * Math.sin(t * 1.7 + p.fase) : 1);
        x.translate(p.x * w + Math.sin(t * 0.8 + p.fase) * aire.vaiven, p.y * h);
        FORMAS[aire.forma](x, p, t);
        x.restore();
      }
    };
    const seguir = () => {
      cancelAnimationFrame(marco);
      clearTimeout(reloj);
      if (visible && !document.hidden) marco = requestAnimationFrame(pinta);
    };
    const ojo = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      seguir();
    });
    const talla = new ResizeObserver(medir);
    medir();
    ojo.observe(lienzo);
    talla.observe(lienzo);
    document.addEventListener("visibilitychange", seguir);
    return () => {
      cancelAnimationFrame(marco);
      clearTimeout(reloj);
      ojo.disconnect();
      talla.disconnect();
      document.removeEventListener("visibilitychange", seguir);
    };
  }, [tipo]);
  return <canvas ref={ref} className="jc41-aire" aria-hidden="true" />;
}
