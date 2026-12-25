// v37 · Palabra desordenada: une el cardumen (cardumen.js), la escena 3D (escena.js) y los botones reales de cada letra.
// Los botones van encima de cada carpa: tocar, arrastrar, teclado y lector de pantalla funcionan igual con y sin WebGL.
import * as React from "react";
import { sinMovimiento } from "../../../components/juegos/JuegoFx.jsx";
import { Cardumen } from "./cardumen.js";
import { son } from "./sonidos.js";

class Mando {
  constructor() { this.quieto = sinMovimiento(); this.c = new Cardumen(this.quieto); this.poza = null; this.botones = new Map(); this.plano = false; this.antes = 0; this.hasta = 0; this.lento = 0; this.dpr = Math.min(1.75, window.devicePixelRatio || 1); }
  /** `caja`: el nodo de la partida · `lienzo`: donde va el canvas */
  montar(caja, lienzo, alCambiar) {
    this.caja = caja; this.lienzo = lienzo; this.alCambiar = alCambiar; this.viva = true;
    this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(caja); this.medir();
    const bucle = (ms) => { if (!this.viva) return; this.id = requestAnimationFrame(bucle); const dt = Math.min(0.1, (ms - this.antes) / 1000); this.antes = ms; if (document.hidden || this.manual || (this.quieto && ms > this.hasta)) return; this.ritmo(dt); this.fotograma(dt); };
    this.id = requestAnimationFrame(bucle);
    if (import.meta.env.DEV) window.__poza = this;
  }
  desmontar() { this.viva = false; cancelAnimationFrame(this.id); this.ro?.disconnect(); this.quitarEscena(); this.cual = null; }
  quitarEscena() { this.poza?.soltar(); this.poza = null; this.lienzo?.querySelector("canvas")?.remove(); }
  despertar(ms = 700) { this.hasta = performance.now() + ms; }
  /** Aparato justo de fuerza: baja la nitidez antes que la fluidez */
  ritmo(dt) { this.lento = this.lento * 0.95 + (dt > 0.03 ? 1 : 0) * 0.05; if (this.lento > 0.7 && this.dpr > 0.8 && this.poza?.lista && !this.quieto) { this.dpr = Math.max(0.75, this.dpr * 0.75); this.lento = 0; this.medir(); } }

  async pedirEscena(cual) {
    this.cual = cual; this.quitarEscena(); this.alCambiar?.({ cual, lista: false });
    try {
      const { Poza } = await import("./escena.js"); if (!this.viva || this.cual !== cual) return;
      const l = document.createElement("canvas"); this.lienzo.append(l);
      this.poza = new Poza(l, { cual, quieto: this.quieto, alListo: () => { this.medir(); if (this.c.peces.length) this.poza.poblar(this.c); this.despertar(); this.fotograma(0.016); this.alCambiar?.({ lista: true, plano: false }); }, alFallar: () => this.sinGrafica() });
      this.medir();
    } catch { this.sinGrafica(); }
  }
  sinGrafica() { this.quitarEscena(); this.plano = true; this.alCambiar?.({ plano: true, lista: true }); this.medir(); }

  medir() {
    if (!this.viva) return; const b = this.caja.getBoundingClientRect(), w = b.width, h = b.height; if (!w || !h) return; this.b = b; const cual = w / h > 1 ? "ancho" : "alto";
    if (cual !== this.cual) { this.pedirEscena(cual); }
    const bajo = h <= 520 && w > h, V = cual === "ancho" ? [1920, 1200] : [1080, 1620], s = Math.max(w / V[0], h / V[1]), H = V[1] * s, W = V[0] * s, ancla = bajo ? 0.66 : 0.5, oy = (h - H) * ancla, ox = (w - W) / 2;
    if (this.poza && cual === this.cual) this.poza.medir(w, h, this.dpr, ancla);
    const F = FILA[cual], y = oy + F.y * H, abajo = (this.caja.querySelector(".pd-acciones")?.getBoundingClientRect().top - b.top || h * 0.9) - (bajo ? 2 : 34), n = Math.max(3, this.c.peces.length || 6);
    const medio = Math.min(w / 2 - 6, F.b * W), x0 = w / 2 - medio, x1 = w / 2 + medio, alto = Math.max(60, abajo - y);
    let r = Math.min(w > 700 ? 36 : 30, Math.sqrt((2 * medio * alto * 0.7) / n) / 2.35, alto / 3.6); r = Math.max(22, r);
    this.c.medir({ zona: { x0, y0: Math.min(y + r * 1.7, abajo - r * 2.3), x1, y1: abajo - 4 }, fila: { cx: w / 2, y, ancho: Math.min(w - 14, F.f * W * 2) }, r });
    this.caja.style.setProperty("--pd-fila", `${y}px`); this.caja.style.setProperty("--pd-roca", `${oy + F.roca * H}px`); this.caja.style.setProperty("--pd-lado", `${F.lado * W}px`); this.caja.style.setProperty("--pd-r", `${r}px`); this.caja.style.setProperty("--pd-pinta", `${ox}px ${oy}px / ${W}px ${H}px`);
    this.poza?.colocarAros(); this.despertar();
  }
  palabra(letras) { this.c.soltar(letras); this.medir(); if (this.poza?.lista) this.poza.poblar(this.c); this.despertar(1200); }
  ordenar(orden) { this.c.ordenar(orden, (p) => { this.poza?.onda(p.x, p.y, 0.8); if (!this.mudo) son.llega(orden.length); }); this.despertar(); }
  fotograma(dt) {
    this.c.paso(dt); this.poza?.paso(dt);
    for (const p of this.c.peces) { const e = this.botones.get(p.id); if (e) { e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; e.style.setProperty("--r", p.r.toFixed(1)); if (this.plano) e.style.setProperty("--a", `${(p.ang + Math.PI / 2).toFixed(2)}rad`); } }
  }
}
// Medidas de cada pintura (en partes de su ancho o alto): fila de letras, orilla, media fila, altura de la pared y separación de los botones
const FILA = { ancho: { y: 0.605, b: 0.35, f: 0.3, roca: 0.4, lado: 0.185 }, alto: { y: 0.655, b: 0.4, f: 0.36, roca: 0.475, lado: 0.215 } };

export function usePoza() { const ref = React.useRef(null); if (!ref.current) ref.current = new Mando(); return ref.current; }

/** Fondo: la escena. Mientras llega (o sin WebGL) se ve la misma pintura quieta. */
export function LienzoPoza({ mando }) {
  const ref = React.useRef(null), [e, setE] = React.useState({ cual: window.innerWidth > window.innerHeight ? "ancho" : "alto" });
  React.useEffect(() => { const caja = ref.current.closest(".jp34-partida, .pd-entrada"); mando.montar(caja, ref.current, (x) => { setE((a) => ({ ...a, ...x })); if ("plano" in x) caja.toggleAttribute("data-plano", x.plano); }); return () => mando.desmontar(); }, [mando]);
  return <div ref={ref} className={`pd-lienzo${e.lista ? " es-lista" : ""}`} style={{ backgroundImage: `url(${import.meta.env.BASE_URL}juegos/desordenada/poza-${e.cual}-0.webp)` }} />;
}

/** Una carpa por letra: tocar = poner o quitar · arrastrar = elegir el sitio */
export function Carpas({ mando, letras, orden, activa, onPoner, onQuitar, onMover }) {
  const mano = React.useRef(null);
  const punto = (e) => { const b = mando.caja.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const baja = (id) => (e) => { if (!activa || (e.pointerType === "mouse" && e.button)) return; const q = punto(e); mano.current = { id, x: q.x, y: q.y, va: false }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const mueve = (e) => { const m = mano.current; if (!m) return; const q = punto(e), p = mando.c.peces.find((x) => x.id === m.id); if (!p) return; if (!m.va && Math.hypot(q.x - m.x, q.y - m.y) > 9) { m.va = true; p.viaje = null; p.estado = "mano"; p.hueco = -1; son.coge(); } if (m.va) { p.mx = q.x; p.my = q.y; mando.despertar(); if (!m.o || Math.hypot(q.x - m.o.x, q.y - m.o.y) > 46) { m.o = q; mando.poza?.onda(q.x, q.y, 0.5); } } };
  const sube = (e) => {
    const m = mano.current; mano.current = null; if (!m?.va) return; m.acaba = true; ultimo.current = performance.now();
    const q = punto(e), p = mando.c.peces.find((x) => x.id === m.id), c = mando.c, resto = orden.filter((k) => k !== m.id); p.estado = "libre"; p.rumbo = p.ang;
    const enFila = e.type !== "pointercancel" && Math.abs(q.y - c.fila.y) < c.r * 2.1; mando.poza?.onda(q.x, q.y, 1.1);
    if (enFila) { const i = Math.max(0, Math.min(resto.length, Math.round((q.x - c.hueco(0).x) / c.fila.paso))); const nuevo = [...resto.slice(0, i), m.id, ...resto.slice(i)]; onMover(nuevo); mando.ordenar(nuevo); }
    else { onMover(resto); mando.ordenar(resto); Object.assign(p, c.dentro(p.x, p.y)); if (mando.quieto) c.colocarQuietas(); }
  };
  const ultimo = React.useRef(0);
  return (
    <div className="pd-carpas" onPointerDown={(e) => { if (e.target !== e.currentTarget) return; const q = punto(e); mando.poza?.onda(q.x, q.y, 1.3); mando.c.susto(q.x, q.y); son.gota(); }}>
      {letras.map((letra, id) => {
        const puesta = orden.indexOf(id);
        return (
          <button key={id} type="button" className={`pd-letra${puesta >= 0 ? " es-puesta" : ""}`} ref={(n) => { if (n) mando.botones.set(id, n); else mando.botones.delete(id); }} disabled={!activa}
            onPointerDown={baja(id)} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={sube}
            onClick={() => { if (performance.now() - ultimo.current < 250) return; puesta >= 0 ? onQuitar(id) : onPoner(id); }}
            aria-label={puesta >= 0 ? `Letra ${letra}, puesto ${puesta + 1}. Quitar · 移除` : `Letra ${letra} · 字母`}><span translate="no">{letra}</span></button>
        );
      })}
    </div>
  );
}

/** Entrada: las carpas forman solas una palabra y saltan la cascada, una y otra vez */
const MUESTRA = ["HOLA", "AGUA", "AMIGO", "FLOR", "SALTO"];
export function EntradaPoza() {
  const mando = usePoza(), [n, setN] = React.useState(0), palabra = MUESTRA[n % MUESTRA.length];
  React.useEffect(() => {
    mando.mudo = true; let vale = true; const espera = (ms) => new Promise((ok) => setTimeout(ok, ms)), orden = [...palabra].map((_, i) => i);
    (async () => {
      mando.palabra([...palabra]);
      if (mando.quieto) { mando.ordenar(orden); return; }
      await espera(2400);
      for (let i = 1; i <= orden.length && vale; i++) { mando.ordenar(orden.slice(0, i)); await espera(420); }
      await espera(1100); if (!vale) return;
      await espera((document.hidden ? 0 : mando.poza?.lista && mando.poza.saltar(orden)) || 1500); await espera(1300);
      if (vale) setN((v) => v + 1);
    })();
    return () => { vale = false; };
  }, [mando, palabra]);
  return <div className="pd-entrada" aria-hidden="true"><LienzoPoza mando={mando} /></div>;
}
