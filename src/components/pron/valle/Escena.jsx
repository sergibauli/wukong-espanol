// El valle: el mundo en 3D (mundo.js) y el Rey Mono volando sobre la voz que suena.
// Sin WebGL, con movimiento reducido o en un equipo muy lento, las mismas montañas en un lienzo plano (montes.js).
import * as React from "react";
import { leerPulso } from "../../voz/pulso.js";
import { enVivo, fotos, pintar } from "./montes.js";
import { POR_S } from "../analisis.js";

const MARGEN = 0.045;
const conMargen = (o) => o && { ...o, a: o.a - MARGEN * POR_S, dura: o.dura + MARGEN };

/**
 * modelo / mia: { voz, aire, a, b, dura, largo } o null · suena: "" | "modelo" | "mia" · audioMio: ref del <audio> propio
 * grabando + vivo: puntos en directo · tono: "bien" | "arregla" | "oido" | "" · senal: qué se marca · cumbre: sílaba dominada
 */
export function Escena({ modelo, mia, suena, audioMio, grabando, vivo, tono, senal, golpes, una, quieto, cumbre, fuegos = false, luces = 0, mapa = false, pie }) {
  const lienzo = React.useRef(null), hondo = React.useRef(null), mono = React.useRef(null), brote = React.useRef({ de: null, t: 0 }), pos = React.useRef({ x: null, y: null, g: 0 }), mundo = React.useRef(null), ahora_ = React.useRef({}), golpe = React.useRef(0), eco = React.useRef({ de: null, t: 9, punto: null, luz: 0 }), paseo = React.useRef({ u: 2, cual: 0, iba: false });
  const [plano, setPlano] = React.useState(quieto), [listo, setListo] = React.useState(false), en3d = listo && !plano;
  // con el mapa delante (que tiene su propio 3D) este mundo se baja más tarde y, ya listo, no se pinta
  const [pide, setPide] = React.useState(!mapa), tapado = React.useRef(0);
  React.useEffect(() => { if (pide) return undefined; if (!mapa) return void setPide(true); const id = setTimeout(() => setPide(true), 6000); return () => clearTimeout(id); }, [mapa, pide]);
  const bmodelo = React.useMemo(() => conMargen(modelo), [modelo]), bmia = React.useMemo(() => conMargen(mia), [mia]);
  ahora_.current = { latido: ahora_.current.latido, modelo: bmodelo, mia: bmia, suena, grabando, tono, senal, golpes, una, mapa };

  // el mundo 3D se baja aparte: mientras llega, el lienzo plano ya funciona
  React.useEffect(() => {
    if (quieto || !pide) return undefined;
    let vivoAqui = true;
    // red lenta o foto caída: a los 12 s se queda el lienzo plano, que ya funcionaba
    const tope = setTimeout(() => vivoAqui && !mundo.current?.listo && setPlano(true), 12000);
    import("./mundo.js").then(({ Mundo }) => {
      if (!vivoAqui || !hondo.current) return;
      try {
        mundo.current = new Mundo(hondo.current, { movil: matchMedia("(pointer: coarse)").matches, alFallar: () => vivoAqui && setPlano(true), alListo: () => vivoAqui && setListo(true) });
        if (import.meta.env.DEV) window.__valle = mundo.current;
      } catch { setPlano(true); }
    }).catch(() => vivoAqui && setPlano(true));
    const c = hondo.current, perdido = (e) => { e.preventDefault(); if (vivoAqui) setPlano(true); };
    c?.addEventListener("webglcontextlost", perdido);
    return () => { vivoAqui = false; clearTimeout(tope); setListo(false); c?.removeEventListener("webglcontextlost", perdido); mundo.current?.destruir(); mundo.current = null; };
  }, [quieto, pide]);
  React.useEffect(() => { if (plano) (mundo.current?.destruir(), (mundo.current = null)); }, [plano]);

  // el paisaje llega hasta los bordes: pasa por debajo de la cabecera y de los mandos
  React.useEffect(() => {
    const fx = hondo.current, valle = fx?.closest(".ve35-valle"), raiz = fx?.closest(".ve35");
    if (!raiz) return undefined;
    const pon = () => { const a = raiz.getBoundingClientRect(), b = valle.getBoundingClientRect(); fx.style.top = `${a.top - b.top}px`; fx.style.height = `${a.height}px`; };
    pon(); const ro = new ResizeObserver(pon); ro.observe(raiz); ro.observe(valle);
    return () => ro.disconnect();
  }, [plano]);

  // qué celebra el valle
  React.useEffect(() => { mundo.current?.cambiar(); }, [modelo]);
  React.useEffect(() => {
    if (!mia || !tono) return undefined;
    const id = setTimeout(() => { if (tono === "bien") mundo.current?.celebrar(); else if (tono === "logro") mundo.current?.animar(); else if (tono === "arregla") mundo.current?.tropezar(); }, 420);
    return () => clearTimeout(id);
  }, [mia, tono]);
  const sonaba = React.useRef("");
  React.useEffect(() => { if (sonaba.current === "mia" && !suena && mia && modelo) mundo.current?.encajar(); sonaba.current = suena; }, [suena]);
  React.useEffect(() => { if (cumbre) mundo.current?.celebrar(true); }, [cumbre]);

  React.useEffect(() => {
    const c = lienzo.current;
    let raf = 0, antes = performance.now(), parado = false;
    if (tono === "bien" && mia && brote.current.de !== mia) brote.current = { de: mia, t: 0 };
    // pase lo que pase en el 3D, la pantalla sigue con el lienzo plano
    const cuadro = (ahora) => { try { pinta(ahora); } catch (e) { if (!mundo.current) throw e; console.error(e); setPlano(true); } };
    const pinta = (ahora) => {
      raf = 0;
      if (parado) return;
      if (!ahora_.current.mapa) tapado.current = 0; else if (!tapado.current) tapado.current = ahora; else if (ahora - tapado.current > 700 && (!mundo.current || mundo.current.listo)) return void ((antes = ahora), (raf = requestAnimationFrame(cuadro)));
      // mientras se graba manda el micrófono: si el equipo va justo, se pinta un tercio
      if (grabando && mundo.current?.lento > 24 && ahora - antes < 60 + mundo.current.lento * 2.5) return void (raf = requestAnimationFrame(cuadro));
      const real = ahora - antes, dt = Math.min(0.1, real / 1000), e = ahora_.current;
      antes = ahora;
      const directo = grabando ? enVivo(vivo.current) : null, suya = directo ? conMargen(directo) : e.mia;
      const total = Math.max((modelo?.dura || 0) * (directo ? 1.15 : 1), (directo || mia)?.dura || 0, 0.42) + MARGEN * 2;
      const pulso = suena === "modelo" ? leerPulso() : null;
      // el eco: al terminar de hablar, el Rey Mono recorre la cresta del modelo, luego la tuya, y se para donde se separan
      const q = eco.current; if (q.de !== mia) (q.de = mia), (q.t = 0), (q.punto = null);
      const recorre = !!mia && !!modelo && !directo && !suena && !cumbre && !quieto && !!mundo.current && !plano && tono !== "bien" && q.t < 4.9; if (suena || directo) q.t = 9; else if (recorre) q.t += dt;
      const ecoM = recorre && q.t > 0.3 && q.t < 2.5 ? ((q.t - 0.3) / 2.2) * (modelo.dura + MARGEN) : null, ecoA = recorre && q.t >= 2.7 ? ((q.t - 2.7) / 2.2) * (mia.dura + MARGEN) : null;
      const am = ecoM !== null ? ecoM : pulso && modelo && pulso.avance !== null ? pulso.avance * modelo.largo - modelo.a / POR_S + MARGEN : null;
      const au = ecoA !== null ? ecoA : suena === "mia" && audioMio.current && mia ? audioMio.current.currentTime - mia.a / POR_S + MARGEN : null;
      const cual = directo || au !== null ? 1 : 0, t = directo ? Math.min(total, directo.dura + MARGEN) : au ?? am, suenaYa = t !== null && t >= 0, m = mundo.current;
      // el Rey Mono anda a su paso: una sílaba dura menos de medio segundo, pero él tarda 2 s en recorrer la cresta y la termina aunque ya no suene
      const w = paseo.current, meta = suenaYa ? Math.min(0.97, t / total) : 0.97; if (suenaYa && (!w.iba || w.cual !== cual)) (w.u = 0), (w.cual = cual);
      w.iba = suenaYa; if (w.u < 0.97) w.u = quieto ? meta : Math.min(meta, w.u + dt / 2); if (!suenaYa && w.u >= 0.97) w.u = 2;
      const vuela = w.u < 1, uMono = Math.min(0.97, w.u);
      let W, H, mx, my;
      if (m && !plano && (m.listo || (m.medir({ x: 0, y: 0, w: 9, h: 9 }), false))) {
        const sitio = c.parentElement, fx = hondo.current, caja = { x: sitio.offsetLeft - fx.offsetLeft, y: sitio.offsetTop - fx.offsetTop, w: c.clientWidth, h: c.clientHeight };
        if (m.medir(caja)) {
          const p = vivo.current?.puntos, ult = directo && p?.length ? Math.min(1, p[p.length - 1].fuerza / Math.max(0.09, vivo.current.pico)) : 0;
          const o = cual ? mia : modelo, nivel = directo ? ult : suenaYa && o ? o.voz[Math.round(o.a + (t - MARGEN) * POR_S)] || 0 : 0;
          m.cuadro(dt, { modelo: e.modelo, mia: suya, total, am, au, directo: !!directo, luces, animo: tono === "bien" ? 1 : tono === "logro" ? 0.4 : tono === "arregla" ? -0.8 : 0, golpes, una, nivel, mapa: e.mapa, noche: !!cumbre, fuegos, rotulo: c.closest(".ve35")?.querySelector(".ve35-letra") });
          // la sílaba late con la voz y la luz sale de la boca
          const raiz = c.closest(".ve35"), latido = Math.round(m.nivel * 20) / 20;
          if (raiz && latido !== e.latido) (e.latido = latido), raiz.style.setProperty("--voz", latido);
          if (nivel > 0.15 && (golpe.current -= dt) < 0) { golpe.current = 0.07; const b = raiz?.querySelector(".ve35-cabeza")?.getBoundingClientRect(), r0 = hondo.current.getBoundingClientRect(); if (b?.width) m.soplar(b.left - r0.left + b.width * 0.57, b.top - r0.top + b.height * 0.58, cual, Math.min(0.97, t / total), nivel); }
          if (m.medirRitmo(real) && !import.meta.env.DEV) setPlano(true);
          W = caja.w; H = caja.h;
          const avisa = !vuela && tono === "arregla" && mia && modelo && !directo; if (avisa && q.punto === null) q.punto = m.distinto(); if (avisa && (q.luz -= dt) < 0) (q.luz = 0.35), m.baliza(q.punto);
          const [px, py] = m.enPantalla(avisa ? 1 : vuela ? w.cual : cual, vuela ? uMono : avisa ? q.punto : 0.93);
          const brinco = !directo && !suena && (tono === "bien" || cumbre) ? m.brinco() : null;
          if (brinco) (mx = brinco[0] - caja.x), (my = brinco[1] - caja.y - 4); else (mx = px - caja.x), (my = vuela || avisa ? py - caja.y - 6   : H * (W > 700 ? 0.5 : 0.36));
        }
      } else {
        if (brote.current.de === mia && mia) brote.current.t += dt;
        const crece = tono === "bien" && brote.current.de === mia ? (quieto ? 1 : Math.min(1, brote.current.t / 1.3)) : 0;
        const r = pintar(c, { modelo: e.modelo, mia: suya, total, avanceModelo: am, avanceMia: au, brote: crece, golpes, una, senal, mal: tono === "arregla", t: ahora / 1000, quieto });
        if (r) { W = r.W; H = r.H; mx = (vuela ? uMono : 0.93) * W; my = vuela ? Math.min(H * 0.7, r.cima(w.cual ? "mia" : "modelo", uMono * total)) - 6 : H * (W > 700 ? 0.5 : 0.36); }
      }
      if (W && mono.current) {
        const p = pos.current, k = p.y === null || quieto ? 1 : m?.t - (m?.fiesta ?? -99) < 9 && !vuela ? 1 - Math.exp(-dt * 16) : 1 - Math.exp(-dt * (vuela ? 8 : 2.4)), x0 = p.x ?? mx;
        p.x = x0 + (mx - x0) * k; p.y = p.y === null ? my : p.y + (my - p.y) * k;
        const vx = (p.x - x0) / Math.max(dt, 0.008); p.g += (Math.max(-26, Math.min(26, vx * 0.05)) - p.g) * (1 - Math.exp(-dt * 7)); // se inclina al volar
        const vaiven = quieto ? 0 : Math.sin(ahora / 620) * 5;
        mono.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y + vaiven).toFixed(1)}px, 0) rotate(${p.g.toFixed(1)}deg)`;
      }
      if (!quieto || directo || suena || vuela) raf = requestAnimationFrame(cuadro);
    };
    const sigue = () => { if (!raf && !parado) (antes = performance.now()), (raf = requestAnimationFrame(cuadro)); };
    const alOcultar = () => { parado = document.hidden; if (parado) (cancelAnimationFrame(raf), (raf = 0)); else sigue(); };
    sigue();
    const ro = new ResizeObserver(sigue), F = fotos(), todas = [F.roca, F.nube, ...F.pinos];
    ro.observe(c);
    todas.forEach((i) => i.addEventListener("load", sigue));
    document.addEventListener("visibilitychange", alOcultar);
    return () => { parado = true; cancelAnimationFrame(raf); ro.disconnect(); todas.forEach((i) => i.removeEventListener("load", sigue)); document.removeEventListener("visibilitychange", alOcultar); };
  }, [modelo, mia, suena, grabando, tono, senal, golpes, una, quieto, plano, cumbre, fuegos, luces]);
  return (
    <>
      {!plano && <canvas className={`ve35-mundo${en3d ? " is-listo" : ""}`} ref={hondo} aria-hidden="true" />}
      <div className={`ve35-montes${en3d ? " is-tapado" : ""}`}>
        <canvas ref={lienzo} role="img" aria-label={pie} />
        <i className="ve35-bruma" aria-hidden="true" />
      </div>
      <div className="ve35-montes is-mono" aria-hidden="true">
        <div className={`ve35-mono${tono === "bien" || cumbre ? " is-fiesta" : tono === "arregla" ? " is-atento" : ""}`} ref={mono}><i /><img key={tono === "bien" || cumbre ? "f" : "n"} src="./theme/bienvenida/mono.webp" alt="" draggable="false" /></div>
      </div>
    </>
  );
}
