// v34 · Chispas por delante de la guía: donde se toca una ficha y donde se marca un punto como leído. Finas y breves,
// para no tapar lo que se lee.
import * as React from "react";
import { azar, luz } from "./mundoDibujos.js";

const COLORES = { A1: "255,120,96", A2: "255,176,84", B1: "255,128,210", B2: "150,240,170" };

export const Aire = React.memo(function Aire({ nivel, guion }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const c = lienzo.current;
    const G = guion.current;
    const g = c.getContext("2d");
    const tonos = ["255,206,96", COLORES[String(nivel).toUpperCase()] || COLORES.A1].map((x) => luz(`rgba(${x},.95)`, 16));
    let vivas = [];
    let id = 0;
    let antes = 0;
    let q = 1;
    const vuelta = (ahora) => {
      const dt = Math.min(0.1, (ahora - antes) / 1000);
      antes = ahora;
      g.setTransform(q, 0, 0, q, 0, 0);
      g.clearRect(0, 0, c.clientWidth, c.clientHeight);
      g.globalCompositeOperation = "lighter";
      for (const p of vivas) {
        const roce = Math.exp(-dt * 3.4);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= roce;
        p.vy = p.vy * roce + 150 * dt;
        p.vida -= dt / p.dura;
        g.globalAlpha = Math.max(0, Math.min(1, p.vida * 2));
        g.drawImage(p.d, p.x - p.t / 2, p.y - p.t / 2, p.t, p.t);
      }
      vivas = vivas.filter((p) => p.vida > 0);
      if (vivas.length) id = requestAnimationFrame(vuelta);
      else {
        id = 0;
        c.style.display = "none";
        c.width = c.height = 1;
      }
    };
    // tipo: "toque" (una ficha) o "fiesta" (punto leído, algo más amplia)
    G.brotar = (tipo, cx, cy) => {
      if (document.hidden) return;
      if (!id) {
        c.style.display = "block";
        q = Math.min(window.devicePixelRatio || 1, 1.5);
        c.width = Math.round(c.clientWidth * q);
        c.height = Math.round(c.clientHeight * q);
      }
      const r = c.getBoundingClientRect();
      const cuantas = tipo === "fiesta" ? 22 : 12;
      for (let i = 0; i < cuantas; i++) {
        const a = (i / cuantas) * 6.283 + azar(-0.2, 0.2);
        const v = azar(90, tipo === "fiesta" ? 340 : 240);
        vivas.push({ d: tonos[i % 3 ? 1 : 0], x: cx - r.left, y: cy - r.top, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: azar(5, 11), dura: azar(0.4, 0.75), vida: 1 });
      }
      if (!id) {
        antes = performance.now();
        id = requestAnimationFrame(vuelta);
      }
    };
    return () => {
      cancelAnimationFrame(id);
      G.brotar = null;
    };
  }, [nivel, guion]);
  return <canvas className="un34m-aire" ref={lienzo} aria-hidden="true" />;
});
