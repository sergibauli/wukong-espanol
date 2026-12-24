// Paisaje vivo del nivel detrás del rollo: los fondos 3D de la sala de examen, con agua que ondea, luz que respira, clima y grullas de paso.
// Las imágenes salen de scripts/sala-arte/paisajes.py.
import * as React from "react";
import { useClima } from "../examen/nueva/Ambiente.jsx";

const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CON_AGUA = ["A1", "A2", "B1"];
const AVES = { A1: 0, A2: 0, B1: 5, B2: 3 };

// El agua: la misma pintura, en tiras que se corren de lado; más ancho el vaivén cuanto más cerca
function useAgua(ref, src) {
  React.useEffect(() => {
    const c = ref.current;
    if (!c || !src || quieto()) return;
    const g = c.getContext("2d"), im = new Image();
    let cuadro = 0, antes = 0, arriba = 0, visible = true;
    const paso = (ahora) => {
      cuadro = requestAnimationFrame(paso);
      if (ahora - antes < 40) return;
      antes = ahora;
      const { width: w, height: h } = c, s = ahora / 1000, alto = 3;
      g.clearRect(0, 0, w, h);
      for (let y = arriba; y < h; y += alto) {
        const cerca = (y - arriba) / (h - arriba);
        const x = (Math.sin(y * (0.34 - cerca * 0.2) - s * 1.9) + 0.6 * Math.sin(y * 0.11 + s * 1.1)) * (0.8 + cerca * 3.4);
        g.drawImage(im, 0, y, w, alto, x, y, w, alto);
      }
    };
    const andar = () => {
      cancelAnimationFrame(cuadro);
      if (visible && !document.hidden && im.naturalWidth) cuadro = requestAnimationFrame(paso);
    };
    im.onload = () => {
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      // primera fila con agua, para no pintar el cielo
      g.drawImage(im, 0, 0);
      const px = g.getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < px.length; i += 4) if (px[i] > 8) { arriba = Math.floor(i / 4 / c.width); break; }
      andar();
    };
    im.src = src;
    const ojo = new IntersectionObserver(([e]) => { visible = e.isIntersecting; andar(); });
    ojo.observe(c);
    document.addEventListener("visibilitychange", andar);
    return () => {
      im.onload = null;
      cancelAnimationFrame(cuadro);
      ojo.disconnect();
      document.removeEventListener("visibilitychange", andar);
    };
  }, [ref, src]);
}

export function PaisajeNivel({ nivel }) {
  const base = `${import.meta.env.BASE_URL}theme/sala/${nivel.toLowerCase()}`;
  const caja = React.useRef(null), tierra = React.useRef(null), agua = React.useRef(null), clima = React.useRef(null);
  useClima(nivel, tierra, clima, { nieve: 0, aves: AVES[nivel] || 0, recorrido: 12, zona: caja });
  useAgua(agua, CON_AGUA.includes(nivel) ? `${base}/agua.webp` : null);
  return (
    <div ref={caja} className="de34paisaje" data-nivel={nivel} aria-hidden="true">
      <div ref={tierra} className="de34paisaje-tierra">
        <img src={`${base}/paisaje.webp`} alt="" decoding="async" fetchPriority="high" onLoad={(e) => e.currentTarget.animate?.({ opacity: [0, 1] }, quieto() ? 0 : 250)} />
        <canvas ref={agua} className="de34paisaje-agua" />
      </div>
      <div className="de34paisaje-luz" />
      <canvas ref={clima} />
      <div className="de34paisaje-suelo" />
    </div>
  );
}
