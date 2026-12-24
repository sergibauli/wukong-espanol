import * as React from "react";

// Fondo vivo de la sala: el paisaje se mueve un poco con el ratón y delante nieva; cada nivel añade lo suyo.
// Lienzo 2D aparte (nada de WebGL), a 30 imágenes por segundo, parado si la pestaña no se ve y sin nada con movimiento reducido.
const CLIMA = {
  A1: { nieve: 0.45, extra: "luciernaga", n: 16, viento: 7 },
  A2: { nieve: 0.75, extra: "farol", n: 7, viento: 10 },
  B1: { nieve: 1, extra: "bruma", n: 4, viento: 16 },
  B2: { nieve: 1.1, extra: "chispa", n: 22, viento: 12 },
};
const azar = (a, b) => a + Math.random() * (b - a);

function dibujo(w, h, pinta) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  pinta(c.getContext("2d"), w, h);
  return c;
}
const halo = (color, medio) =>
  dibujo(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, color);
    r.addColorStop(medio, color.slice(0, 7) + "88");
    r.addColorStop(1, color.slice(0, 7) + "00");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  });
const PINTA = {
  copo: () => halo("#ffffff", 0.5),
  luciernaga: () => halo("#e9ff8a", 0.16),
  chispa: () => halo("#ffc658", 0.2),
  bruma: () => halo("#e8f6fa", 0.4),
  farol: () =>
    dibujo(72, 96, (g) => {
      const luz = g.createRadialGradient(36, 48, 4, 36, 48, 36);
      luz.addColorStop(0, "#ffb347aa");
      luz.addColorStop(1, "#ff7a1a00");
      g.fillStyle = luz;
      g.fillRect(0, 0, 72, 96);
      const papel = g.createLinearGradient(0, 26, 0, 72);
      papel.addColorStop(0, "#ff8a3c");
      papel.addColorStop(1, "#ffe9a8");
      g.fillStyle = papel;
      g.beginPath();
      g.moveTo(24, 34);
      g.quadraticCurveTo(36, 20, 48, 34);
      g.lineTo(45, 70);
      g.lineTo(27, 70);
      g.closePath();
      g.fill();
    }),
};

function nueva(tipo, w, h, primera) {
  const z = Math.random(); // 0 lejos · 1 cerca
  const p = { tipo, z, x: azar(0, w), y: azar(0, h), f: azar(0, 6.28), v: azar(0.6, 1.4) };
  if (tipo === "copo") return Object.assign(p, z > 0.94 ? { t: azar(24, 38), vy: azar(70, 95), a: 0.38, y: primera ? p.y : -20 } : { t: 5 + z * z * 13, vy: 20 + z * 50, a: 0.6 + z * 0.4, y: primera ? p.y : -20 });
  if (tipo === "farol") return Object.assign(p, { t: 20 + z * 34, vy: -(5 + z * 10), a: 0.55 + z * 0.4, y: primera ? p.y : h + 60 });
  if (tipo === "chispa") return Object.assign(p, { t: 4 + z * 7, vy: -(12 + z * 26), a: 0.9, y: primera ? p.y : h + 10 });
  if (tipo === "bruma") return Object.assign(p, { t: w * azar(0.6, 1), vy: 0, a: 0.16, y: h * azar(0.35, 0.8) });
  return Object.assign(p, { t: 9 + z * 12, vy: 0, a: 1, y: h * azar(0.3, 0.95) });
}

export function Ambiente({ nivel }) {
  const fondo = React.useRef(null);
  const lienzo = React.useRef(null);

  React.useEffect(() => {
    const c = lienzo.current, g = c?.getContext("2d"), sala = fondo.current?.parentElement;
    if (!g || !sala || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clima = CLIMA[nivel] || CLIMA.A2;
    const img = { copo: PINTA.copo(), [clima.extra]: PINTA[clima.extra]() };
    let w = 0, h = 0, cosas = [], cuadro = 0, antes = 0, mx = 0, my = 0, px = 0, py = 0;

    const medir = () => {
      const nw = c.clientWidth, nh = c.clientHeight;
      // El teclado del móvil cambia el alto: no se vuelve a sembrar por eso
      if (!nw || !nh || (nw === w && Math.abs(nh - h) < 2)) return;
      const sembrar = nw !== w;
      w = c.width = nw;
      h = c.height = nh;
      if (!sembrar) return;
      const n = Math.round(Math.min(190, Math.max(64, (w * h) / 6500)) * clima.nieve);
      cosas = [...Array.from({ length: w < 600 ? Math.ceil(clima.n / 2) : clima.n }, () => nueva(clima.extra, w, h, true)), ...Array.from({ length: n }, () => nueva("copo", w, h, true))];
    };
    const paso = (ahora) => {
      cuadro = requestAnimationFrame(paso);
      if (ahora - antes < 31) return;
      const dt = Math.min(0.06, (ahora - antes) / 1000), s = ahora / 1000;
      antes = ahora;
      if (Math.abs(mx - px) + Math.abs(my - py) > 0.002) {
        px += (mx - px) * 0.07;
        py += (my - py) * 0.07;
        fondo.current.style.translate = `${(-px * 14).toFixed(2)}px ${(-py * 8).toFixed(2)}px`;
      }
      const racha = clima.viento * (1 + 0.8 * Math.sin(s * 0.23));
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < cosas.length; i++) {
        const p = cosas[i];
        p.y += p.vy * dt;
        p.x += (p.tipo === "luciernaga" ? Math.sin(s * 0.5 * p.v + p.f) * 16 : racha * (0.3 + p.z) + Math.sin(s * p.v + p.f) * 12 * (p.tipo === "bruma" ? 0 : 1)) * dt;
        if (p.tipo === "luciernaga") p.y += Math.cos(s * 0.7 * p.v + p.f) * 10 * dt;
        const m = p.t;
        if (p.x > w + m) p.x = -m;
        else if (p.x < -m) p.x = w + m;
        if (p.y > h + 24 || p.y < -100) {
          cosas[i] = nueva(p.tipo, w, h);
          continue;
        }
        const tit = p.tipo === "luciernaga" || p.tipo === "chispa" ? 0.25 + 0.75 * Math.abs(Math.sin(s * p.v + p.f)) : 1;
        g.globalAlpha = p.a * tit;
        const x = p.x - px * p.z * 26, y = p.y - py * p.z * 14;
        const alto = p.tipo === "farol" ? p.t * 1.33 : p.tipo === "bruma" ? p.t * 0.28 : p.t;
        g.drawImage(img[p.tipo], x - p.t / 2, y - alto / 2, p.t, alto);
      }
      g.globalAlpha = 1;
    };
    const andar = () => {
      cancelAnimationFrame(cuadro);
      if (document.hidden) return;
      antes = performance.now();
      cuadro = requestAnimationFrame(paso);
    };
    // El ratón mueve el paisaje y lleva la luz por el botón que tiene debajo
    const mover = (e) => {
      if (e.pointerType !== "mouse") return;
      mx = (e.clientX / innerWidth) * 2 - 1;
      my = (e.clientY / innerHeight) * 2 - 1;
      const boton = e.target.closest?.("button");
      if (!boton) return;
      const r = boton.getBoundingClientRect();
      boton.style.setProperty("--lx", `${Math.round(e.clientX - r.left)}px`);
      boton.style.setProperty("--ly", `${Math.round(e.clientY - r.top)}px`);
    };
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(c);
    sala.addEventListener("pointermove", mover, { passive: true });
    document.addEventListener("visibilitychange", andar);
    andar();
    return () => {
      cancelAnimationFrame(cuadro);
      ojo.disconnect();
      sala.removeEventListener("pointermove", mover);
      document.removeEventListener("visibilitychange", andar);
    };
  }, [nivel]);

  return (
    <>
      <div ref={fondo} className="de34n-fondo" aria-hidden="true" />
      <canvas ref={lienzo} className="de34n-clima" aria-hidden="true" />
    </>
  );
}
