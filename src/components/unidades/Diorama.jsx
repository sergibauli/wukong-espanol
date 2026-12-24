// v34 · El mundo de una unidad. En la lista se ve al otro lado de una puerta de luna de oro, en un muro de laca, y sus objetos salen del
// marco hacia delante; en la entrada (`dentro`) ya se ha cruzado la puerta y el paisaje llena la pantalla.
// El paisaje se pinta una vez en lienzos (paisajes.js); marco y objetos son imágenes (arte.js). Todo se mueve con transform y opacity.
// El sitio lo decide el CSS: la puerta y las piezas van dentro del elemento [data-hueco] de la escena, apoyadas en su borde inferior.
import * as React from "react";
import { rutaEdificio, rutaMarco } from "./arte.js";
import { composicion } from "./composiciones.js";
import { pintarPaisaje } from "./paisajes.js";
import { Pieza } from "./Pieza.jsx";

export const quieto = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// Lienzos ya pintados: volver a una pantalla o a un nivel no los repinta
const hechos = new Map();
function lienzoDe(clave, pintar) {
  let c = hechos.get(clave);
  if (c) hechos.delete(clave);
  else pintar((c = document.createElement("canvas")));
  hechos.set(clave, c);
  let peso = 0;
  for (const x of hechos.values()) peso += x.width * x.height;
  for (const [k, x] of hechos) {
    if (peso < 14e6 || k === clave) break;
    if (x.isConnected) continue;
    peso -= x.width * x.height;
    x.width = x.height = 1;
    hechos.delete(k);
  }
  return c;
}
const poner = (el, c) => el && el.firstChild !== c && el.replaceChildren(c);

// La puerta mide 260 unidades de lado: el oro llega a 129 del centro y el hueco, a 98
const ORO = 258 / 260, OJO = 196 / 260;
const medir = (raiz, dentro) => {
  const a = raiz.getBoundingClientRect(), h = raiz.parentElement.querySelector("[data-hueco]")?.getBoundingClientRect();
  if (!a.width || !a.height || !h) return null;
  const x = Math.round(h.left - a.left + h.width / 2), suelo = Math.round(h.bottom - a.top), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(a.width), H = Math.round(a.height);
  if (dentro) return { W, H, x, suelo, dpr, k: Math.round(Math.min(h.width / 600, h.height / 352) * 1000) / 1000 };
  const lado = Math.round(Math.min(h.height / ORO, h.width / 1.02)), k = Math.round(Math.min(h.width / 600, (lado * 1.34) / 600) * 1000) / 1000;
  return { W, H, x, suelo, dpr, lado, k, cy: Math.round(suelo - (lado * ORO) / 2) };
};

export const Diorama = React.memo(function Diorama({ unidad, nivel, dentro = false }) {
  const raiz = React.useRef(null);
  const capas = React.useRef({});
  const puerta = React.useRef(null);
  const [vista, setVista] = React.useState({ unidad, nivel, vuelta: 0 });
  const [m, setM] = React.useState(null);
  const [quieta, setQuieta] = React.useState(false);

  React.useLayoutEffect(() => {
    const mira = () => setM((antes) => {
      const x = medir(raiz.current, dentro);
      return x && JSON.stringify(x) !== JSON.stringify(antes) ? x : antes;
    });
    mira();
    let t = 0;
    const ro = new ResizeObserver(() => (clearTimeout(t), (t = setTimeout(mira, 60))));
    ro.observe(raiz.current);
    const h = raiz.current.parentElement.querySelector("[data-hueco]");
    if (h) ro.observe(h);
    return () => (clearTimeout(t), ro.disconnect());
  }, [dentro]);

  // ---- Cambiar de mundo: el aro gira, las hojas se cierran, se cambia todo detrás y se abren en otro sitio ----
  const turno = React.useRef(0);
  React.useEffect(() => {
    if (unidad === vista.unidad && nivel === vista.nivel) return undefined;
    const yo = ++turno.current, sigo = () => yo === turno.current && raiz.current;
    const cambia = () => setVista((v) => ({ unidad, nivel, vuelta: v.vuelta + 1 }));
    const p = puerta.current;
    if (dentro || quieto() || !p?.animate || document.hidden) return cambia();
    raiz.current.dataset.fase = "cambia";
    const hojas = [...p.querySelectorAll(".un34p-hoja")], fuera = () => `translate3d(-101%, 0, 0)`;
    const corre = (abre) => hojas.map((h, i) => {
      const ya = getComputedStyle(h).transform;
      h.getAnimations().forEach((a) => a.cancel());
      return h.animate([{ transform: abre ? "none" : ya === "none" ? fuera() : ya }, { transform: abre ? fuera() : "none" }], { duration: abre ? 560 : 230, easing: abre ? "cubic-bezier(.6,0,.15,1)" : "cubic-bezier(.4,0,.6,1)", fill: "both" });
    });
    corre(false);
    p.querySelector(".un34p-puerta__oro").animate([{ transform: "rotate(0)" }, { transform: "rotate(90deg)" }], { duration: 900, easing: "cubic-bezier(.5,0,.1,1)" });
    vuela(unidad, raiz.current, p);
    (async () => {
      await espera(280);
      if (!sigo()) return;
      cambia();
      await espera(60);
      if (!sigo()) return;
      delete raiz.current.dataset.fase;
      corre(true);
    })();
    return undefined;
  }, [unidad, nivel]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => void turno.current++, []);

  // ---- El paisaje, pintado en el acto: tres planos (y la orla de cerca, solo dentro) ----
  const comp = composicion(vista.unidad);
  React.useLayoutEffect(() => {
    if (!m) return undefined;
    const n = vista.nivel, d = m.lado && Math.round(m.lado * OJO);
    const p = dentro ? m : { W: d, H: d, k: Math.round(m.k * 920) / 1000, x: d / 2, suelo: Math.round(d * 0.93) };
    const q = Math.min(m.dpr, dentro && m.W >= 700 ? 1.15 : 1.5), talla = [p.W, p.H, p.k, p.x, p.suelo, q].join();
    const sinAstro = comp.escena.some(([k]) => /^(sol|luna|fugaz|cohete)/.test(k));
    const pinta = (capa, semilla) => poner(capas.current[capa], lienzoDe(`${dentro}${capa}|${n}|${capa === "orla" ? "" : comp.lugar}|${semilla}|${sinAstro}|${talla}`, (c) => pintarPaisaje(c, { m: p, nivel: n, lugar: comp.lugar, semilla, q, capa, sinAstro, ojo: !dentro })));
    pinta("lejos", vista.unidad % 4);
    pinta("medio", comp.lugar === "sala" ? vista.unidad % 3 : 2);
    pinta("cerca", vista.unidad % 4);
    if (!dentro) return undefined;
    const t = setTimeout(() => pinta("orla", 3), 0);
    return () => clearTimeout(t);
  }, [m, vista.nivel, vista.unidad, dentro]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Profundidad: con el ratón o al deslizar la página, cada plano se mueve según lo cerca que está ----
  React.useEffect(() => {
    const escena = raiz.current.parentElement;
    if (quieto()) return undefined;
    let mx = 0, my = 0, x = 0, y = 0, r = 0;
    const pinta = () => {
      x += (mx - x) * 0.09;
      y += (my - y) * 0.09;
      raiz.current?.querySelectorAll("[data-z]").forEach((el) => {
        const z = Number(el.dataset.z);
        el.style.transform = `translate3d(${(-x * z).toFixed(2)}px, ${(-y * z * 0.45).toFixed(2)}px, 0)`;
      });
      r = Math.abs(mx - x) + Math.abs(my - y) > 0.004 ? requestAnimationFrame(pinta) : 0;
    };
    const arranca = () => (r ||= requestAnimationFrame(pinta));
    if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
      const baja = () => {
        const c = escena.getBoundingClientRect();
        if (c.bottom < 0) return;
        my = Math.max(-1.4, Math.min(1.4, c.top / 260));
        arranca();
      };
      const y0 = escena.getBoundingClientRect().top;
      const f = () => (Math.abs(escena.getBoundingClientRect().top - y0) > 2 ? baja() : ((my = 0), arranca()));
      document.addEventListener("scroll", f, { passive: true, capture: true });
      return () => (cancelAnimationFrame(r), document.removeEventListener("scroll", f, { capture: true }));
    }
    const mover = (e) => {
      const c = escena.getBoundingClientRect();
      mx = ((e.clientX - c.left) / c.width - 0.5) * 2;
      my = ((e.clientY - c.top) / c.height - 0.5) * 2;
      arranca();
    };
    const sale = () => ((mx = my = 0), arranca());
    escena.addEventListener("pointermove", mover, { passive: true });
    escena.addEventListener("pointerleave", sale);
    return () => (cancelAnimationFrame(r), escena.removeEventListener("pointermove", mover), escena.removeEventListener("pointerleave", sale));
  }, []);

  // ---- Tocar un objeto o un personaje provoca su gesto ----
  React.useEffect(() => {
    const escena = raiz.current.parentElement;
    const toca = (e) => {
      if (quieto() || e.target.closest("a, button, input, .un34p-ficha, .un34p-portada")) return;
      const p = [...raiz.current.querySelectorAll(".un34p-pieza")]
        .sort((a, b) => b.style.zIndex - a.style.zIndex)
        .find((el) => {
          const c = el.getBoundingClientRect(), dx = (e.clientX - c.left) / c.width, dy = (e.clientY - c.top) / c.height;
          return dx > 0.18 && dx < 0.82 && dy > 0.08 && dy < 0.95;
        });
      if (!p) return;
      const propias = p.querySelector(".un34p-gesto.activo") ? p.getAnimations({ subtree: true }).filter((a) => a.animationName?.startsWith("un34p-g-")) : [];
      if (propias.length) return propias.forEach((a) => ((a.currentTime = a.effect.getComputedTiming().delay), a.play()));
      p.querySelector(".un34p-gesto").animate([{ transform: "none" }, { transform: "translateY(3%) scale(1.06, .92)", offset: 0.18 }, { transform: "translateY(-11%) scale(.96, 1.06) rotate(-3deg)", offset: 0.45 }, { transform: "scale(1.05, .94)", offset: 0.72 }, { transform: "none" }], { duration: 720, easing: "ease-in-out" });
    };
    escena.addEventListener("click", toca);
    return () => escena.removeEventListener("click", toca);
  }, []);

  // Fuera de pantalla o con la pestaña oculta, todo parado
  React.useEffect(() => {
    let fuera = false;
    const mira = () => setQuieta(fuera || document.hidden);
    const io = new IntersectionObserver(([e]) => ((fuera = !e.isIntersecting), mira()));
    io.observe(raiz.current);
    document.addEventListener("visibilitychange", mira);
    return () => (io.disconnect(), document.removeEventListener("visibilitychange", mira));
  }, []);

  const capa = (nombre, z) => <span key={nombre} className={`un34p-capa es-${nombre}`} data-z={z} ref={(el) => (capas.current[nombre] = el)} />;
  const patio = comp.lugar === "patio";
  const pabellon = patio && <img className="un34p-pabellon" src={rutaEdificio("pabellon")} alt="" data-z={dentro ? 8 : 9} draggable="false" />;
  const paisaje = (f) => (
    <>
      {capa("lejos", 4 * f)}
      <i className="un34p-luz" />
      <i className="un34p-niebla una" data-z={5 * f} />
      {dentro && pabellon}
      {capa("medio", 7 * f)}
      {dentro ? patio && <img className="un34p-puerta__oro" src={rutaMarco("puerta")} alt="" data-z={7 * f} draggable="false" /> : pabellon}
      <i className="un34p-niebla dos" data-z={9 * f} />
      {capa("cerca", 11 * f)}
    </>
  );
  const movil = m && m.W < 700, mov = (i) => [comp.accion, comp.ambiente].find((a) => a && [a[1]].flat().includes(i));
  return (
    <div className={`un34p-mundo ${dentro ? "es-dentro" : "es-fuera"} ${quieta ? "parada" : ""}`} data-nivel={vista.nivel} style={m && { "--k0": `${m.k}px`, "--suelo": `${m.suelo}px`, "--x": `${m.x}px`, "--lado": `${m.lado || 0}px`, "--cy": `${m.cy || 0}px`, "--puerta": `url("${rutaMarco("puerta")}")` }} ref={raiz} aria-hidden="true" translate="no">
      {dentro ? (
        <>
          {paisaje(1.5)}
          {!(vista.nivel === "B2" && /sala|teatro/.test(comp.lugar)) && capa("orla", 26)}
        </>
      ) : (
        <>
          <i className="un34p-muro" style={{ "--muro": `url("${rutaMarco("muro")}")` }} />
          <i className="un34p-piso" />
          {m && (
            <>
              <img className="un34p-puerta__reflejo" src={rutaMarco("puerta")} alt="" draggable="false" />
              <div className="un34p-puerta" ref={puerta} data-z="9">
                <div className="un34p-ojo">
                  {paisaje(1)}
                  {[[0.14, 0.2, -0.06], [0.7, 0.15, -0.09]].map(([x, w, y], i) => (
                    <img key={i} className="un34p-farol" src={rutaMarco("farol")} alt="" draggable="false" style={{ left: `${x * 100}%`, width: `${w * 100}%`, top: `${y * 100}%`, "--i": i }} />
                  ))}
                  <i className="un34p-ojo__borde" />
                  <img className="un34p-hoja izq" src={rutaMarco("hoja")} alt="" draggable="false" />
                  <img className="un34p-hoja der" src={rutaMarco("hoja")} alt="" draggable="false" />
                </div>
                <img className="un34p-puerta__oro" src={rutaMarco("puerta")} alt="" draggable="false" fetchPriority="high" />
                <i className="un34p-destello" />
              </div>
            </>
          )}
        </>
      )}
      {m && (
        <div className="un34p-piezas" key={`${vista.unidad}-${vista.vuelta}`} style={{ left: m.x - 300 * m.k, top: m.suelo - 350 * m.k + (dentro ? 0 : m.lado * 0.035), width: 600 * m.k, height: 400 * m.k }}>
          {comp.escena.map(([clave, x, y, k, extra], i) => {
            const aire = y < 300, z = extra?.z ?? (aire ? 0 : 1), a = mov(i);
            // las palabras, siempre delante
            return <Pieza key={i} clave={clave} x={x * m.k} y={y * m.k} k={k * m.k} i={i} mov={a?.[0]} orden={a ? [a[1]].flat().indexOf(i) : 0} aire={aire} giro={extra?.g} espejo={extra?.e} reflejo={!movil} prof={aire ? 20 + (i % 3) * 4 : 13 + Math.min(8, (y - 350) * 0.6) + z * 2} capa={(/^(globo|palabra)/.test(clave) ? 900 : 100) + z * 200 + (y > 300 ? Math.round(y) - 300 : 0)} />;
          })}
        </div>
      )}
    </div>
  );
});

// El objeto del medallón elegido vuela hasta la puerta
function vuela(unidad, raiz, puerta) {
  const med = document.querySelector(`.un34p-unidad[data-numero="${unidad}"] .un34p-med img`);
  if (!med) return;
  const a = med.getBoundingClientRect(), b = raiz.getBoundingClientRect(), c = puerta.getBoundingClientRect();
  if (a.bottom < 0 || a.top > innerHeight) return;
  const v = med.cloneNode();
  v.className = "un34p-vuela";
  Object.assign(v.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(v);
  const dx = c.left + c.width / 2 - a.left - a.width / 2, dy = Math.max(b.top + 80, c.top + c.height * 0.55) - a.top - a.height / 2;
  v.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.45}px, ${dy * 0.85}px) scale(1.9)`, opacity: 1, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(3)`, opacity: 0 }], { duration: 560, easing: "cubic-bezier(.4,0,.3,1)" }).finished.finally(() => v.remove());
}
