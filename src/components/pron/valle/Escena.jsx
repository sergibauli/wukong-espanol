// El valle: las montañas de la voz del profesor (línea de oro) y las del alumno (roca), con el Rey Mono volando sobre la que suena.
import * as React from "react";
import { leerPulso } from "../../voz/pulso.js";
import { enVivo, fotos, pintar } from "./montes.js";
import { POR_S } from "../analisis.js";

/**
 * modelo / mia: { voz, aire, a, b, dura, largo } o null · suena: "" | "modelo" | "mia" · audioMio: ref del <audio> propio
 * grabando + vivo: puntos en directo · tono: "bien" | "arregla" | "oido" | "" · senal: qué se marca
 */
export function Escena({ modelo, mia, suena, audioMio, grabando, vivo, tono, senal, golpes, quieto, pie }) {
  const lienzo = React.useRef(null), mono = React.useRef(null), brote = React.useRef({ de: null, t: 0 }), pos = React.useRef({ x: 0.9, y: null });
  React.useEffect(() => {
    const c = lienzo.current;
    let raf = 0, antes = performance.now(), parado = false;
    if (tono === "bien" && mia && brote.current.de !== mia) brote.current = { de: mia, t: 0 };
    const cuadro = (ahora) => {
      raf = 0;
      if (parado) return;
      const dt = Math.min(0.1, (ahora - antes) / 1000);
      antes = ahora;
      const directo = grabando ? enVivo(vivo.current) : null, suya = directo || mia, margen = 0.045;
      const total = Math.max((modelo?.dura || 0) * (directo ? 1.15 : 1), suya?.dura || 0, 0.42) + margen * 2;
      const conMargen = (o) => o && { ...o, a: o.a - margen * POR_S, dura: o.dura + margen };
      const pulso = suena === "modelo" ? leerPulso() : null;
      const am = pulso && modelo && pulso.avance !== null ? pulso.avance * modelo.largo - modelo.a / POR_S + margen : null;
      const au = suena === "mia" && audioMio.current && mia ? audioMio.current.currentTime - mia.a / POR_S + margen : null;
      if (brote.current.de === mia && mia) brote.current.t += dt;
      const crece = tono === "bien" && brote.current.de === mia ? (quieto ? 1 : Math.min(1, brote.current.t / 1.3)) : 0;
      const r = pintar(c, { modelo: conMargen(modelo), mia: conMargen(suya), total, avanceModelo: am, avanceMia: au, brote: crece, golpes, senal, mal: tono === "arregla", t: ahora / 1000, quieto });
      if (r && mono.current) {
        const t = directo ? Math.min(total, directo.dura + margen) : au ?? am, cual = directo || au !== null ? "mia" : "modelo", p = pos.current;
        const mx = t === null || t === undefined || t < 0 ? 0.93 : Math.min(0.97, t / total), my = t === null || t === undefined || t < 0 ? r.H * (r.W > 700 ? 0.5 : 0.36) : Math.min(r.H * 0.7, r.cima(cual, t)) - 6;
        const k = p.y === null || quieto ? 1 : 1 - Math.exp(-dt * (t === null ? 4 : 13));
        p.x += (mx - p.x) * k; p.y = p.y === null ? my : p.y + (my - p.y) * k;
        const vaiven = quieto ? 0 : Math.sin(ahora / 620) * 4;
        mono.current.style.transform = `translate3d(${(p.x * r.W).toFixed(1)}px, ${(p.y + vaiven).toFixed(1)}px, 0)`;
      }
      if (!quieto || directo || suena) raf = requestAnimationFrame(cuadro);
    };
    const sigue = () => { if (!raf && !parado) (antes = performance.now()), (raf = requestAnimationFrame(cuadro)); };
    const alOcultar = () => { parado = document.hidden; if (parado) (cancelAnimationFrame(raf), (raf = 0)); else sigue(); };
    sigue();
    const ro = new ResizeObserver(sigue), F = fotos(), todas = [F.roca, F.nube, ...F.pinos];
    ro.observe(c);
    todas.forEach((i) => i.addEventListener("load", sigue));
    document.addEventListener("visibilitychange", alOcultar);
    return () => { parado = true; cancelAnimationFrame(raf); ro.disconnect(); todas.forEach((i) => i.removeEventListener("load", sigue)); document.removeEventListener("visibilitychange", alOcultar); };
  }, [modelo, mia, suena, grabando, tono, senal, golpes, quieto]);
  return (
    <div className="ve35-montes">
      <canvas ref={lienzo} role="img" aria-label={pie} />
      <div className="ve35-mono" ref={mono} aria-hidden="true"><i /><img src="./theme/bienvenida/mono.webp" alt="" draggable="false" /></div>
      <i className="ve35-bruma" aria-hidden="true" />
    </div>
  );
}
