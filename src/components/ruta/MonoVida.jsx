import * as React from "react";
import { LIENZO, NUBE, cargarFigura, pintarNube, pintarOla } from "./MonoPintor.jsx";
import { ponerTransform } from "./camara3d.js";

export const sinMovimiento = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const copiar = (destino, origen) => {
  if (!destino) return;
  destino.width = origen.width;
  destino.height = origen.height;
  destino.getContext("2d").drawImage(origen, 0, 0);
};

/** El personaje: dos juegos de lienzos (cuerpo, cabeza, párpados) para fundir de una pose a otra sin saltos de tamaño */
export function FiguraMono({ pose = "saluda", className = "" }) {
  const raiz = React.useRef(null);
  const activo = React.useRef(-1);
  React.useLayoutEffect(() => {
    let vale = true;
    cargarFigura(pose)
      .then((figura) => {
        if (!vale || !raiz.current) return;
        const juegos = raiz.current.children;
        const siguiente = activo.current === 0 ? 1 : 0;
        const nuevo = juegos[siguiente];
        const [cuerpo, cabeza] = nuevo.children;
        copiar(cuerpo, figura.cuerpo);
        copiar(cabeza.children[0], figura.cabeza);
        copiar(cabeza.children[1], figura.parpados);
        cabeza.style.transformOrigin = figura.cuello;
        nuevo.className = `rt34-mono-juego ${activo.current < 0 ? "fija" : "entra"}`;
        const viejo = juegos[activo.current];
        activo.current = siguiente;
        if (!viejo) return;
        // La pose vieja se queda debajo hasta que la nueva ha entrado del todo: con prisa o sin ella, nunca falta el mono
        viejo.className = "rt34-mono-juego fija";
        const retirar = () => activo.current === siguiente && (viejo.className = "rt34-mono-juego sale");
        const entrada = nuevo.getAnimations()[0];
        if (entrada) entrada.finished.then(retirar, () => {});
        else retirar();
      })
      .catch(() => {});
    return () => (vale = false);
  }, [pose]);
  return (
    <span className={`rt34-mono-figura ${className}`} ref={raiz} aria-hidden="true">
      {[0, 1].map((i) => (
        <span className="rt34-mono-juego sale" key={i}>
          <canvas width={LIENZO.ancho} height={LIENZO.alto} />
          <span className="rt34-mono-cabeza">
            <canvas width={LIENZO.ancho} height={LIENZO.alto} />
            <canvas className="rt34-mono-parpados" width={LIENZO.ancho} height={LIENZO.alto} />
          </span>
        </span>
      ))}
    </span>
  );
}

/** Una capa de la nube: «atras», «delante» o «jiron» */
export function CapaNube({ capa }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => copiar(ref.current, pintarNube()[capa]), [capa]);
  return <canvas ref={ref} width={NUBE.ancho} height={NUBE.alto} aria-hidden="true" />;
}

/** Ola de la celebración: «tinta» o «color» */
export function CapaOla({ capa }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => copiar(ref.current, pintarOla()[capa]), [capa]);
  return <canvas ref={ref} className={capa} aria-hidden="true" />;
}

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/*
  Vida del mono: muelles con masa para el cuerpo, la cabeza y la nube.
  Una sola rAF que se duerme cuando todo está en su sitio; la respiración, el flotar y el parpadeo son CSS (sin JS),
  y saltos y volteretas, WAAPI. Con el viaje, `tarea` mete su paso en la misma rAF.
*/
export function crearVida(raiz) {
  const $ = (clase) => raiz.querySelector(`.${clase}`);
  const piezas = {
    giro: $("rt34-mono-giro"),
    acrobacia: $("rt34-mono-acrobacia"),
    inclina: $("rt34-mono-inclina"),
    cabezas: [...raiz.querySelectorAll(".rt34-mono-cabeza")],
    nubes: [...raiz.querySelectorAll(".rt34-mono-nube")],
    vapores: [...raiz.querySelectorAll(".rt34-mono-nube > canvas")],
    sombra: $("rt34-mono-sombra"),
    destello: $("rt34-mono-destello"),
    baston: $("rt34-mono-baston"),
    toque: $("rt34-mono-toque"),
  };
  // nombre: [rigidez, amortiguación]
  const muelle = (k, c) => ({ v: 0, vel: 0, obj: 0, k, c });
  const m = {
    lean: muelle(70, 9), // inclinación del cuerpo
    cara: muelle(95, 13), // hacia dónde mira
    alza: muelle(95, 13),
    y: muelle(120, 13), // retraso del cuerpo al desplazar la página
    nx: muelle(55, 8), // la nube se rezaga
    ny: muelle(70, 8),
    nr: muelle(48, 6.5), // y se ladea
  };
  let lado = 1; // 1 = mira a la izquierda (como el dibujo), −1 = a la derecha
  let raf = 0;
  let antes = 0;
  let tarea = null;
  let visible = false;
  let vivo = true;
  let puntero = null;
  let centro = null;
  let ultimoY = window.scrollY;
  let hayScroll = false;
  let relojMirada = 0;
  let relojGesto = 0;
  let alGesto = null;
  const quieto = sinMovimiento();

  const escribir = () => {
    const t = m;
    ponerTransform(piezas.inclina, `translate3d(0,${t.y.v.toFixed(2)}px,0) rotate(${(lado * t.lean.v).toFixed(2)}deg)`);
    const cabeza = `translate3d(${(lado * t.cara.v * 2.6).toFixed(2)}px,${(t.alza.v * 2).toFixed(2)}px,0) rotate(${(lado * t.cara.v * 4.2).toFixed(2)}deg)`;
    for (const c of piezas.cabezas) ponerTransform(c, cabeza);
    const nube = `translate3d(${(lado * t.nx.v).toFixed(2)}px,${t.ny.v.toFixed(2)}px,0) rotate(${(lado * t.nr.v).toFixed(2)}deg)`;
    for (const n of piezas.nubes) ponerTransform(n, nube);
  };
  const paso = (ahora) => {
    raf = 0;
    if (!vivo) return;
    const dt = Math.min(0.034, antes ? (ahora - antes) / 1000 : 0.016);
    antes = ahora;
    // Lecturas primero
    if (hayScroll) {
      hayScroll = false;
      const y = window.scrollY;
      const d = limitar(y - ultimoY, -90, 90);
      ultimoY = y;
      centro = null;
      m.y.v = limitar(m.y.v + d * 0.16, -16, 16);
      m.ny.v = limitar(m.ny.v + d * 0.27, -20, 24);
      m.nr.vel = limitar(m.nr.vel - d * 1.5, -110, 110);
      m.lean.vel = limitar(m.lean.vel + d * 0.5, -50, 50);
    }
    if (puntero && !tarea) {
      if (!centro) {
        const r = piezas.toque.getBoundingClientRect();
        centro = [r.left + r.width / 2, r.top + r.height * 0.36];
      }
      const dx = puntero[0] - centro[0];
      const dy = puntero[1] - centro[1];
      const lejos = Math.hypot(dx, dy) || 1;
      const fuerza = Math.min(1, lejos / 160);
      m.cara.obj = (dx / lejos) * fuerza;
      m.alza.obj = (dy / lejos) * fuerza;
      m.lean.obj = (dx / lejos) * fuerza * 3.4;
      m.nx.obj = -(dx / lejos) * fuerza * 2.5;
    }
    let sigue = false;
    if (tarea) sigue = tarea(ahora) || Boolean(tarea);
    for (const s of Object.values(m)) {
      s.vel += ((s.obj - s.v) * s.k - s.vel * s.c) * dt;
      s.v += s.vel * dt;
      if (Math.abs(s.obj - s.v) > 0.015 || Math.abs(s.vel) > 0.05) sigue = true;
      else {
        s.v = s.obj;
        s.vel = 0;
      }
    }
    escribir();
    if (sigue) raf = requestAnimationFrame(paso);
    else antes = 0;
  };
  const despertar = () => {
    if (!raf && vivo && (visible || tarea)) raf = requestAnimationFrame(paso);
  };

  const animar = (nodo, claves, opciones) => (quieto ? null : nodo?.animate?.(claves, opciones));
  // La nube cede con el peso y devuelve el empujón
  const hundir = (fuerza = 1, retraso = 0) => {
    for (const v of piezas.vapores)
      animar(v, [{ transform: "scale(1,1)" }, { transform: `scale(${1 + 0.09 * fuerza},${1 - 0.17 * fuerza}) translateY(${4 * fuerza}%)`, offset: 0.24 }, { transform: `scale(${1 - 0.035 * fuerza},${1 + 0.06 * fuerza})`, offset: 0.55 }, { transform: "scale(1,1)" }], { duration: 620, delay: retraso, easing: "ease-out" });
  };
  const saltar = (alto = 0.24, duracion = 720) => {
    const T = piezas.toque.offsetWidth;
    const y = (k) => `translateY(${(-T * k).toFixed(1)}px)`;
    animar(
      piezas.acrobacia,
      [
        { transform: `${y(0)} scale(1,1)`, easing: "ease-out" },
        { transform: `${y(-0.02)} scale(1.09,.88)`, offset: 0.17, easing: "cubic-bezier(.2,.7,.4,1)" },
        { transform: `${y(alto)} scale(.95,1.07)`, offset: 0.46, easing: "cubic-bezier(.6,0,.8,.4)" },
        { transform: `${y(0)} scale(.98,1.04)`, offset: 0.7, easing: "ease-out" },
        { transform: `${y(-0.015)} scale(1.08,.9)`, offset: 0.79, easing: "ease-in-out" },
        { transform: `${y(0)} scale(1,1)` },
      ],
      { duration: duracion },
    );
    animar(piezas.sombra, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0.65, transform: "scale(.84)", offset: 0.46 }, { opacity: 1, transform: "scale(1.05)", offset: 0.76 }, { opacity: 1, transform: "scale(1)" }], { duration: duracion });
    hundir(0.7);
    hundir(1.1, duracion * 0.69);
  };
  const voltereta = () => {
    const T = piezas.toque.offsetWidth;
    const p = (y, r, sx = 1, sy = 1) => `translateY(${(-T * y).toFixed(1)}px) rotate(${r}deg) scale(${sx},${sy})`;
    animar(
      piezas.acrobacia,
      [
        { transform: p(0, 0), easing: "ease-out" },
        { transform: p(-0.03, 0, 1.12, 0.84), offset: 0.18, easing: "cubic-bezier(.2,.7,.5,1)" },
        { transform: p(0.5, -170, 0.92, 0.98), offset: 0.48, easing: "cubic-bezier(.5,0,.8,.5)" },
        { transform: p(0, -360, 0.98, 1.04), offset: 0.74, easing: "ease-out" },
        { transform: p(-0.02, -360, 1.13, 0.85), offset: 0.82, easing: "ease-in-out" },
        { transform: p(0.01, -360, 0.98, 1.03), offset: 0.91 },
        { transform: p(0, -360) },
      ],
      { duration: 1150 },
    );
    animar(piezas.sombra, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0.45, transform: "scale(.7)", offset: 0.48 }, { opacity: 1, transform: "scale(1.08)", offset: 0.78 }, { opacity: 1, transform: "scale(1)" }], { duration: 1150 });
    hundir(1);
    hundir(1.4, 850);
  };
  const girarBaston = () => {
    animar(
      piezas.baston,
      [
        { opacity: 0, transform: "rotate(0deg) scale(.4)" },
        { opacity: 1, transform: "rotate(-300deg) scale(1)", offset: 0.2 },
        { opacity: 1, transform: "rotate(-1500deg) scale(1)", offset: 0.82 },
        { opacity: 0, transform: "rotate(-1720deg) scale(.5)" },
      ],
      { duration: 1250, easing: "cubic-bezier(.4,.1,.5,1)" },
    );
    m.lean.vel -= 26 * lado;
    m.nr.vel += 30 * lado;
    hundir(0.6);
    despertar();
  };
  // Celebración: salta con el bastón en alto y lo descarga a los `golpe` ms (de ahí sale la ola de color)
  const golpear = (golpe = 400) => {
    if (quieto || tarea) return;
    programar(12000);
    alGesto?.("serio", 1500);
    const T = piezas.toque.offsetWidth;
    const total = golpe * 2.6;
    const en = (ms) => ms / total;
    const p = (y, r, sx = 1, sy = 1) => `translateY(${(-T * y).toFixed(1)}px) rotate(${r}deg) scale(${sx},${sy})`;
    animar(
      piezas.acrobacia,
      [
        { transform: p(0, 0), easing: "ease-out" },
        { transform: p(-0.05, 5, 1.12, 0.84), offset: en(golpe * 0.28), easing: "cubic-bezier(.15,.8,.4,1)" },
        { transform: p(0.52, 14, 0.94, 1.1), offset: en(golpe * 0.72), easing: "cubic-bezier(.7,0,1,.7)" },
        { transform: p(0, -15, 1.04, 0.98), offset: en(golpe), easing: "ease-out" },
        { transform: p(-0.05, -12, 1.14, 0.82), offset: en(golpe * 1.2), easing: "ease-in-out" },
        { transform: p(0.02, 2, 0.98, 1.03), offset: en(golpe * 1.8) },
        { transform: p(0, 0) },
      ],
      { duration: total },
    );
    animar(
      piezas.baston,
      [
        { opacity: 0, transform: "rotate(40deg) scale(.5)" },
        { opacity: 1, transform: "rotate(95deg) scale(1.1)", offset: en(golpe * 0.6), easing: "cubic-bezier(.7,0,1,.8)" },
        { opacity: 1, transform: "rotate(-32deg) scale(1.25)", offset: en(golpe) },
        { opacity: 1, transform: "rotate(-26deg) scale(1.2)", offset: en(golpe * 1.7) },
        { opacity: 0, transform: "rotate(-20deg) scale(.8)" },
      ],
      { duration: total },
    );
    hundir(0.8);
    hundir(1.7, golpe);
    animar(piezas.destello, [{ opacity: 0.9, transform: "scale(.25,.12)" }, { opacity: 0, transform: "scale(1.7,.7)" }], { duration: 560, delay: golpe, easing: "cubic-bezier(.16,1,.3,1)" });
  };
  let golpeEn = 0; // si llega en pleno viaje, se descarga al aterrizar
  const alGolpe = (ev) => {
    const ms = ev.detail?.golpe || 400;
    golpeEn = performance.now() + ms;
    if (!tarea) golpear(ms);
  };
  window.addEventListener("rt34-golpe", alGolpe);
  const saludar = () => {
    saltar(0.13, 620);
    animar(piezas.inclina.firstElementChild, [0, -6, 5, -5, 3, 0].map((g) => ({ transform: `rotate(${g}deg)` })), { duration: 1100, delay: 520, easing: "ease-in-out" });
  };
  const aterrizar = () => {
    m.nx.obj = 0;
    m.lean.obj = 0;
    const resto = golpeEn - performance.now();
    golpeEn = 0;
    if (resto > 90) {
      tarea = null;
      golpear(resto);
      return;
    }
    m.ny.vel += 150;
    animar(piezas.destello, [{ opacity: 0.95, transform: "scale(.25,.12)" }, { opacity: 0, transform: "scale(1.5,.6)" }], { duration: 620, easing: "cubic-bezier(.16,1,.3,1)" });
    hundir(1.5);
    saludar();
    despertar();
  };

  // Gestos propios, solo si lleva un rato quieto y a la vista
  let turno = 0;
  const GESTOS = ["mira", "guino", "baston", "mira", "voltereta", "guino"];
  const pararGestos = () => clearTimeout(relojGesto);
  const programar = (espera = 5200 + Math.random() * 4200) => {
    pararGestos();
    if (quieto || !visible || !vivo) return;
    relojGesto = setTimeout(() => {
      if (tarea || document.hidden) return programar();
      const gesto = GESTOS[turno++ % GESTOS.length];
      hacer(gesto);
      programar();
    }, espera);
  };
  const hacer = (gesto) => {
    if (gesto === "voltereta") voltereta();
    else if (gesto === "baston") {
      alGesto?.("serio", 1350);
      setTimeout(() => vivo && girarBaston(), 130);
    } else if (gesto === "guino") alGesto?.("guino", 900);
    else {
      m.cara.obj = -1;
      m.lean.obj = -2.5;
      setTimeout(() => {
        m.cara.obj = 0.9;
        m.lean.obj = 2.5;
        despertar();
      }, 800);
      setTimeout(() => {
        m.cara.obj = m.lean.obj = 0;
        despertar();
      }, 1700);
      despertar();
    }
  };

  const alMover = (ev) => {
    if (ev.pointerType && ev.pointerType !== "mouse") return;
    puntero = [ev.clientX, ev.clientY];
    clearTimeout(relojMirada);
    relojMirada = setTimeout(() => {
      puntero = null;
      m.cara.obj = m.alza.obj = m.lean.obj = m.nx.obj = 0;
      despertar();
    }, 2600);
    despertar();
  };
  const alScroll = () => {
    if (!hayScroll) {
      hayScroll = true;
      despertar();
    }
  };
  const ojo =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          raiz.classList.toggle("dormido", !visible);
          ultimoY = window.scrollY;
          if (visible) programar();
          else pararGestos();
        });
  if (ojo) ojo.observe(piezas.toque);
  else visible = true;
  const raton = !quieto && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  if (!quieto) window.addEventListener("scroll", alScroll, { passive: true });
  if (raton) window.addEventListener("pointermove", alMover, { passive: true });

  return {
    saltar,
    saludar,
    aterrizar,
    hacer,
    /** Hacia dónde mira: 1 = derecha de la pantalla, −1 = izquierda (el dibujo original mira a la izquierda) */
    mirar(sentido) {
      lado = -sentido;
      piezas.giro.style.transform = `scaleX(${lado})`;
    },
    /** Postura del viaje: grados de inclinación y rezago de la nube */
    volar(grados, rezago) {
      m.lean.obj = grados;
      m.nx.obj = rezago;
      m.nr.obj = grados * 0.7;
      m.cara.obj = limitar(-rezago / 8, -1, 1);
    },
    posar() {
      for (const s of Object.values(m)) s.obj = 0;
      despertar();
    },
    /** Paso del viaje dentro de la misma rAF (null al acabar) */
    set tarea(fn) {
      tarea = fn;
      if (fn) despertar();
    },
    set alGesto(fn) {
      alGesto = fn;
    },
    aplazarGestos: () => programar(9000),
    destruir() {
      vivo = false;
      cancelAnimationFrame(raf);
      clearTimeout(relojMirada);
      pararGestos();
      ojo?.disconnect();
      window.removeEventListener("rt34-golpe", alGolpe);
      window.removeEventListener("scroll", alScroll);
      window.removeEventListener("pointermove", alMover);
    },
  };
}
