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

// Grullas en cuña que cruzan el cielo: cada una aletea a su ritmo y planea a ratos; la guía va delante
function hacerBandada(n) {
  const sitio = Array.from({ length: n }, (_, i) => ({ x: -Math.ceil(i / 2) * 1.75, y: (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.62, f: azar(0, 6.28), v: azar(0.92, 1.08) }));
  const salida = performance.now() / 1000 - 9;
  return (g, w, h, s, px, py) => {
    const u = Math.max(15, Math.min(26, w / 36)), vuelta = w / 26 + 14; // un paso cada medio minuto largo
    const t = (s - salida) % vuelta, cx = t * 26 - u * 2, cy = h * (0.2 - 0.07 * (cx / w)) + Math.sin(s * 0.4) * 4;
    g.lineCap = g.lineJoin = "round";
    for (const a of sitio) {
      const x = cx + a.x * u - px * 8, y = cy + a.y * u + Math.sin(s * 0.9 + a.f) * 2 - py * 5;
      if (x < -u || x > w + u) continue;
      const planea = Math.max(0, Math.sin(s * 0.35 + a.f)) ** 3;
      const ala = Math.sin(s * 4.6 * a.v + a.f) * (1 - planea * 0.85) - 0.18, punta = Math.sin(s * 4.6 * a.v + a.f - 0.75) * (1 - planea * 0.85) - 0.1;
      g.save();
      g.translate(x, y + ala * 1.6);
      g.rotate(-0.08);
      g.scale(u / 20, u / 20);
      // patas y cuello estirados: es lo que distingue a una grulla volando
      g.strokeStyle = "#2a2226";
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(-5, 0.4);
      g.lineTo(-13, 1.3);
      g.stroke();
      for (const lado of [0.72, 1]) {
        const c = lado === 1 ? "#ffffff" : "#d9dde0";
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(4, -0.6);
        g.quadraticCurveTo(3, ala * 7 * lado - 1, 0, ala * 9 * lado);
        g.lineTo(-3.4, ala * 8.4 * lado);
        g.quadraticCurveTo(-3, ala * 3, -4.5, 0.4);
        g.fill();
        g.fillStyle = "#2a2226"; // las plumas de fuera, negras
        g.beginPath();
        g.moveTo(0.2, ala * 8.8 * lado);
        g.quadraticCurveTo(-1, (ala * 9 + punta * 4) * lado, -4.4, (ala * 9 + punta * 7) * lado);
        g.lineTo(-3.6, ala * 8 * lado);
        g.fill();
        if (lado < 1) {
          g.fillStyle = "#fff";
          g.beginPath();
          g.ellipse(0, 0, 5.6, 1.7, 0, 0, 6.3);
          g.fill();
          g.strokeStyle = "#fff";
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(4.6, -0.3);
          g.quadraticCurveTo(8, -0.2, 11.2, -1.1);
          g.stroke();
          g.fillStyle = "#c8202c";
          g.fillRect(10.8, -2, 1.5, 0.9);
          g.strokeStyle = "#2a2226";
          g.lineWidth = 0.6;
          g.beginPath();
          g.moveTo(12, -1.1);
          g.lineTo(14.6, -0.9);
          g.stroke();
        }
      }
      g.restore();
    }
  };
}

/** El clima de un nivel sobre un lienzo. nieve: 0 donde ya nieva toda la web · aves: grullas de paso (no en el examen) · recorrido: píxeles que se mueve el fondo · zona: ref cuyo padre recibe el ratón */
export function useClima(nivel, fondo, lienzo, { nieve = 1, aves = 0, recorrido = 14, zona } = {}) {
  React.useEffect(() => {
    const c = lienzo.current, g = c?.getContext("2d"), sala = zona ? zona.current?.parentElement : fondo.current?.parentElement;
    if (!g || !sala || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clima = CLIMA[nivel] || CLIMA.A2;
    const img = { copo: PINTA.copo(), [clima.extra]: PINTA[clima.extra]() };
    const bandada = aves ? hacerBandada(aves) : null;
    let w = 0, h = 0, cosas = [], cuadro = 0, espera = 0, antes = 0, mx = 0, my = 0, px = 0, py = 0;

    const medir = () => {
      const nw = c.clientWidth, nh = c.clientHeight;
      // El teclado del móvil cambia el alto: no se vuelve a sembrar por eso
      if (!nw || !nh || (nw === w && Math.abs(nh - h) < 2)) return;
      const sembrar = nw !== w;
      w = c.width = nw;
      h = c.height = nh;
      if (!sembrar) return;
      const n = Math.round(Math.min(190, Math.max(64, (w * h) / 6500)) * clima.nieve * nieve);
      cosas = [...Array.from({ length: w < 600 ? Math.ceil(clima.n / 2) : clima.n }, () => nueva(clima.extra, w, h, true)), ...Array.from({ length: n }, () => nueva("copo", w, h, true))];
    };
    // El fotograma se pide con un temporizador: a 30 por segundo de verdad, sin despertar a la página en los otros 30
    const paso = (ahora) => {
      espera = setTimeout(() => (cuadro = requestAnimationFrame(paso)), 20);
      const dt = Math.min(0.06, (ahora - antes) / 1000), s = ahora / 1000;
      antes = ahora;
      if (Math.abs(mx - px) + Math.abs(my - py) > 0.002) {
        px += (mx - px) * 0.07;
        py += (my - py) * 0.07;
        fondo.current.style.translate = `${(-px * recorrido).toFixed(2)}px ${(-py * recorrido * 0.57).toFixed(2)}px`;
      }
      const racha = clima.viento * (1 + 0.8 * Math.sin(s * 0.23));
      g.clearRect(0, 0, w, h);
      bandada?.(g, w, h, s, px, py);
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
    const parar = () => (clearTimeout(espera), cancelAnimationFrame(cuadro));
    const andar = () => {
      parar();
      if (document.hidden) return;
      antes = performance.now();
      cuadro = requestAnimationFrame(paso);
    };
    // El ratón mueve el paisaje y lleva la luz por el botón que tiene debajo
    const mover = (e) => {
      if (e.pointerType !== "mouse") return;
      const caja = sala.getBoundingClientRect();
      mx = ((e.clientX - caja.left) / caja.width) * 2 - 1;
      my = ((e.clientY - caja.top) / caja.height) * 2 - 1;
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
      parar();
      ojo.disconnect();
      sala.removeEventListener("pointermove", mover);
      document.removeEventListener("visibilitychange", andar);
    };
  }, [nivel, fondo, lienzo, nieve, aves, recorrido, zona]);
}

export function Ambiente({ nivel }) {
  const fondo = React.useRef(null);
  const lienzo = React.useRef(null);
  useClima(nivel, fondo, lienzo);
  return (
    <>
      <div ref={fondo} className="de34n-fondo" aria-hidden="true" />
      <canvas ref={lienzo} className="de34n-clima" aria-hidden="true" />
    </>
  );
}
