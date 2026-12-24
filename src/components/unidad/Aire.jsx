// v34 · Lo que flota en el mundo de la guía, en un lienzo: nieve en Pekín, arena y brasas en el desierto, fuegos y estrellas
// en Shanghái, pétalos y luciérnagas en Guilin; y farolillos que suben en todos. También mueve la cámara (--mx, --my).
// 30 fotogramas por segundo como mucho; se para con la pestaña oculta y no arranca con movimiento reducido.
import * as React from "react";

const azar = (a, b) => a + Math.random() * (b - a);

// Cada dibujo se pinta una vez y luego solo se copia
function dibujo(w, h, pintar) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  pintar(c.getContext("2d"), w, h);
  return c;
}
const luz = (color, r = 32) =>
  dibujo(r * 2, r * 2, (g) => {
    const d = g.createRadialGradient(r, r, 0, r, r, r);
    d.addColorStop(0, "#fff");
    d.addColorStop(0.18, color);
    d.addColorStop(1, "transparent");
    g.fillStyle = d;
    g.fillRect(0, 0, r * 2, r * 2);
  });
const petalo = (a, b) =>
  dibujo(40, 40, (g) => {
    const d = g.createLinearGradient(6, 6, 34, 34);
    d.addColorStop(0, a);
    d.addColorStop(1, b);
    g.fillStyle = d;
    g.beginPath();
    g.moveTo(20, 3);
    g.bezierCurveTo(37, 10, 35, 30, 20, 37);
    g.bezierCurveTo(5, 30, 3, 10, 20, 3);
    g.fill();
  });
const farolillo = () =>
  dibujo(120, 150, (g) => {
    const halo = g.createRadialGradient(60, 78, 8, 60, 78, 60);
    halo.addColorStop(0, "rgba(255,170,60,.75)");
    halo.addColorStop(1, "transparent");
    g.fillStyle = halo;
    g.fillRect(0, 0, 120, 150);
    const papel = g.createLinearGradient(0, 40, 0, 106);
    papel.addColorStop(0, "#e2571d");
    papel.addColorStop(0.6, "#ffa63d");
    papel.addColorStop(1, "#fff1b8");
    g.fillStyle = papel;
    g.beginPath();
    g.moveTo(42, 104);
    g.bezierCurveTo(26, 72, 34, 42, 60, 40);
    g.bezierCurveTo(86, 42, 94, 72, 78, 104);
    g.closePath();
    g.fill();
    g.fillStyle = "#fff7d0";
    g.beginPath();
    g.ellipse(60, 104, 18, 4, 0, 0, 7);
    g.fill();
  });

const MUNDOS = {
  A1: { n: 90, nuevo: () => ({ t: azar(3, 13), vy: azar(0.5, 1.5), vx: azar(-0.2, 0.3), d: 0 }), sellos: () => [luz("rgba(255,255,255,.75)", 16)] },
  A2: { n: 70, nuevo: () => ({ t: azar(4, 18), vy: azar(-0.7, 0.15), vx: azar(0.8, 2.6), d: 1 }), sellos: () => [luz("rgba(255,196,92,.8)", 16), luz("rgba(255,120,50,.8)", 16)] },
  B1: { n: 60, nuevo: () => ({ t: azar(4, 13), vy: azar(-0.25, 0.05), vx: azar(-0.1, 0.1), d: 1 }), sellos: () => [luz("rgba(190,215,255,.85)", 16), luz("rgba(255,214,130,.9)", 16)], fuegos: true },
  B2: { n: 46, nuevo: (i) => (i % 3 ? { t: azar(12, 27), vy: azar(0.5, 1.2), vx: azar(-0.9, -0.2), giro: azar(0, 6), d: 0, s: i % 2 } : { t: azar(16, 30), vy: azar(-0.3, 0.3), vx: azar(-0.3, 0.3), d: 1, s: 2 }), sellos: () => [petalo("#ffd9e6", "#f28bb0"), petalo("#fff3f7", "#ffb7cf"), luz("rgba(214,255,120,.9)", 16)] },
};

export function Aire({ nivel }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const c = lienzo.current;
    const escena = c.parentElement;
    const g = c.getContext("2d");
    const mundo = MUNDOS[nivel];
    const sellos = mundo.sellos();
    const farol = farolillo();
    const chispas = mundo.fuegos ? ["rgba(255,205,96,.95)", "rgba(255,112,150,.95)", "rgba(120,220,255,.95)"].map((x) => luz(x, 10)) : null;
    let w = 0;
    let h = 0;
    const medir = () => {
      w = c.width = c.clientWidth;
      h = c.height = c.clientHeight;
    };
    const ojo = new ResizeObserver(medir);
    ojo.observe(c);
    medir();
    const cuantos = Math.round(mundo.n * Math.min(1, Math.max(0.45, w / 1100)));
    const motas = Array.from({ length: cuantos }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, f: azar(0, 6), s: i % sellos.length, ...mundo.nuevo(i) }));
    const faroles = Array.from({ length: w > 700 ? 9 : 5 }, () => ({ x: Math.random(), y: Math.random(), t: azar(26, 74), f: azar(0, 6) }));
    let fuegos = [];
    let proximo = 40;
    let raton = [0, 0];
    let camara = [0, 0];
    const mover = (e) => (raton = [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5]);
    window.addEventListener("pointermove", mover, { passive: true });
    let id = 0;
    let antes = 0;
    let n = 0;
    const pintar = (ahora) => {
      id = requestAnimationFrame(pintar);
      if (ahora - antes < 32) return;
      antes = ahora;
      n++;
      const viento = Math.sin(n / 95) + Math.sin(n / 37) * 0.4;
      camara = [camara[0] + (raton[0] * 1.4 + Math.sin(n / 150) * 0.6 - camara[0]) * 0.05, camara[1] + (raton[1] - camara[1]) * 0.05];
      escena.style.setProperty("--mx", camara[0].toFixed(3));
      escena.style.setProperty("--my", camara[1].toFixed(3));
      g.clearRect(0, 0, w, h);
      for (const p of faroles) {
        p.y -= 0.0002 * (p.t / 26);
        if (p.y < -0.15) Object.assign(p, { y: 1.1, x: Math.random() });
        g.globalAlpha = 0.8 + Math.sin(n / 9 + p.f) * 0.15;
        g.drawImage(farol, p.x * w + Math.sin(n / 80 + p.f) * 16 - camara[0] * p.t, p.y * h, p.t, p.t * 1.25);
      }
      for (const p of motas) {
        p.x += p.vx + viento * 0.35 * (p.t / 12);
        p.y += p.vy;
        if (p.y > h + 30) p.y = -30;
        else if (p.y < -30) p.y = h + 30;
        if (p.x > w + 30) p.x = -30;
        else if (p.x < -30) p.x = w + 30;
        g.globalAlpha = p.d ? 0.35 + 0.6 * Math.abs(Math.sin(n / 24 + p.f)) : 0.9;
        if (p.giro !== undefined) {
          const a = p.giro + n / 26;
          g.setTransform(Math.cos(a), Math.sin(a) * 0.6, -Math.sin(a), Math.cos(a) * 0.6, p.x, p.y);
          g.drawImage(sellos[p.s], -p.t / 2, -p.t / 2, p.t, p.t);
          g.setTransform(1, 0, 0, 1, 0, 0);
        } else g.drawImage(sellos[p.s], p.x - camara[0] * p.t, p.y, p.t, p.t);
      }
      if (chispas) {
        if (--proximo < 0) {
          proximo = azar(45, 120);
          const [x, y, s] = [azar(0.08, 0.92) * w, azar(0.06, 0.36) * h, Math.floor(azar(0, 3))];
          const total = w > 700 ? 44 : 26;
          for (let i = 0; i < total; i++) {
            const a = (i / total) * 6.283;
            const v = azar(2.2, 5.4) * (w > 700 ? 1.2 : 0.8);
            fuegos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, s });
          }
        }
        fuegos = fuegos.filter((p) => p.vida > 0);
        for (const p of fuegos) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.955;
          p.vy = p.vy * 0.955 + 0.045;
          p.vida -= 0.017;
          g.globalAlpha = Math.max(0, p.vida);
          g.drawImage(chispas[p.s], p.x - 8, p.y - 8, 16, 16);
        }
      }
      g.globalAlpha = 1;
    };
    const visible = () => {
      cancelAnimationFrame(id);
      if (!document.hidden) id = requestAnimationFrame(pintar);
    };
    document.addEventListener("visibilitychange", visible);
    visible();
    return () => {
      cancelAnimationFrame(id);
      ojo.disconnect();
      window.removeEventListener("pointermove", mover);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [nivel]);
  return <canvas className="un34m-aire" ref={lienzo} />;
}
