import * as React from "react";

// La nube Kinto-un (筋斗云): marca la sección abierta. Hay una por barra y VUELA de una sección a otra.
// El icono de la sección se posa encima (lo levanta el CSS de cada barra). Montura = nube de detrás + medalla + volutas de delante.
const u = (n) => `url(#mk34-${n})`;

// Voluta 祥云: espiral de un solo trazo dentro de cada bucle
const Voluta = ({ x, y, e = 1, d = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${e * d} ${e})`} fill="none" strokeLinecap="round">
    <path d="M-11 4.5A11.3 11.3 0 1 1 8.6 7.6C5.5 11 .3 9.7-.9 6.2-2 3 .3.1 3.2.5 5.3.8 6 3 4.6 4.2" stroke="#a8641a" strokeWidth="1.9" />
    <path d="M-9.5 2.5A9.8 9.8 0 0 1 2-7.5" stroke="#fffdf0" strokeWidth="1.7" />
  </g>
);

export const Nube = React.memo(function Nube({ className = "", ...resto }) {
  return (
    <svg className={`mk34-nube ${className}`} viewBox="0 0 100 50" aria-hidden="true" focusable="false" {...resto}>
      <g fill={u("nube-at")} stroke="#7a3f10" strokeWidth="1.5">
        <circle cx="29" cy="19" r="11" />
        <circle cx="70" cy="18" r="12" />
        <circle cx="50" cy="15" r="12" />
      </g>
      <Delante />
    </svg>
  );
});

// Volutas de delante: silueta (contorno), relleno y espirales
function Delante() {
  return (
    <>
      <path d="M6 40.5C1 41-1 37.5-5 38.5M9 46C3 48-1 44.5-8 46.5" fill="none" stroke="#ffe08a" strokeWidth="2.2" strokeLinecap="round" className="mk34-nube__cola" />
      <path d="M14 47C4 47 2.5 35.5 12 33.5 11 22.5 25 17.5 32 25 35.5 13.5 55 11.5 61 23 68.5 15.5 84 20.5 83.5 32 93 30.5 98 36 96.5 41.5 95.5 45.5 92 47 87 47Z" fill={u("nube")} stroke="#8a4d12" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M15 44.5h71c4 0 7-1 7.8-3.5" fill="none" stroke="#b5701c" strokeOpacity=".6" strokeWidth="2.2" strokeLinecap="round" />
      <Voluta x={48} y={29} e={1.08} />
      <Voluta x={74} y={33} e={0.8} d={-1} />
      <Voluta x={23} y={34} e={0.78} />
      <path d="M88.5 41.5c3 .3 4.5-3 2-4.3M9 41.3c-2.2-1-1.6-3.9.7-4" fill="none" stroke="#a8641a" strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

const Montura = React.memo(function Montura() {
  return (
    <svg className="mk34-montura" viewBox="0 0 100 74" aria-hidden="true" focusable="false">
      <ellipse cx="50" cy="69" rx="38" ry="5" fill={u("sombra")} />
      <g fill={u("nube-at")} stroke="#7a3f10" strokeWidth="1.5">
        <path d="M22 62C4 62 2 46 11 42 8 31 22 24 31 32v30Z" />
        <path d="M78 62c18 0 21-15 12-20 4-12-11-20-21-11v31Z" />
      </g>
      <path d="M13 46c-2.5-6 5-10.5 9-5.5 2.5 3.5-1 7-3.5 5M88 45c2.5-6-5-11-9.5-6-2.5 3.5 1 7 3.5 5" fill="none" stroke="#7a3f10" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M10.5 38.5c.5-5 6-8 11-7.5M75.5 28.5c5-1.5 11 1 13 5.5" fill="none" stroke="#fff0b8" strokeOpacity=".8" strokeWidth="1.5" strokeLinecap="round" />
      {/* Medalla: canto, aro de oro, foso y esmalte de laca */}
      <circle cx="50" cy="29.5" r="26.5" fill="#5c2508" />
      <circle cx="50" cy="28" r="26" fill={u("oro")} stroke="#6b310c" strokeWidth="1" />
      <circle cx="50" cy="28" r="23.5" fill="none" stroke="#8a4d12" strokeOpacity=".65" strokeWidth="2.2" strokeDasharray="1.3 2.2" />
      <circle cx="50" cy="28" r="20.8" fill={u("oro-inv")} />
      <circle cx="50" cy="28" r="19.2" fill={u("noche")} />
      <path d="M27.5 22.5A23.3 23.3 0 0 1 45 5.8" fill="none" stroke="#fffdf0" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M68 41.5A22.8 22.8 0 0 1 59 49" fill="none" stroke="#fff0b8" strokeOpacity=".7" strokeWidth="1.7" strokeLinecap="round" />
      <g transform="translate(6 38) scale(.88 .72)">
        <path d="M6 40.5C1 41-1 37.5-5 38.5M9 46C3 48-1 44.5-8 46.5" fill="none" stroke="#ffe08a" strokeWidth="2.4" strokeLinecap="round" className="mk34-nube__cola" />
        <path d="M14 47C4 47 1 34 10 30 10 19 24 15 31 25.5 36 19.5 47 19 51 25.5 56 19 66 19.5 70 26 76.5 15.5 91 20 90 31 99 34 97 47 86 47Z" fill={u("nube")} stroke="#8a4d12" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M15 44.5h70c4 0 6-1 7-3.5" fill="none" stroke="#b5701c" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round" />
        <Voluta x={21} y={33} e={0.86} />
        <Voluta x={79} y={33} e={0.86} d={-1} />
        <path d="M37 40.5c-3-5 1.5-11.5 7-10 4.5 1.3 4.5 7.5.3 7.5-2.8 0-3-3.3-1-3.6M64.5 40.5c3-5-1.5-11.5-7-10-4.5 1.3-4.5 7.5-.3 7.5 2.8 0 3-3.3 1-3.6" fill="none" stroke="#a8641a" strokeWidth="1.9" strokeLinecap="round" />
      </g>
    </svg>
  );
});

const quieto = () => {
  try {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};
// Sale con impulso, se pasa un poco del sitio y vuelve
const curva = (t) => {
  const v = Math.pow(t, 0.82);
  const base = v < 0.5 ? 4 * v * v * v : 1 - Math.pow(2 - 2 * v, 3) / 2;
  return base + (t > 0.55 ? 0.05 * Math.sin((Math.PI * (t - 0.55)) / 0.45) : 0);
};

/**
 * Indicador de sección. Va dentro de la barra (position: relative/fixed); busca en ella `[data-mk34-activo="1"]` y se
 * centra en su `[data-mk34-pie]` (el hueco del icono). `clave` = sección activa: al cambiar, vuela.
 */
export function NubeKinton({ clave, vertical = false }) {
  const ref = React.useRef(null);
  const estado = React.useRef({ x: null, y: null, vuelo: null, raf: 0 });

  // Sitio de la sección activa, medido en la barra sin contar transformaciones
  const medir = React.useCallback(() => {
    const barra = ref.current?.parentElement;
    const pie = barra?.querySelector('[data-mk34-activo="1"] [data-mk34-pie]');
    if (!pie) return null;
    let x = pie.offsetWidth / 2, y = pie.offsetHeight / 2;
    for (let n = pie; n && n !== barra; n = n.offsetParent) (x += n.offsetLeft), (y += n.offsetTop);
    return { x, y };
  }, []);
  const poner = (p) => {
    const e = estado.current;
    e.x = p.x;
    e.y = p.y;
    ref.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
  };

  React.useLayoutEffect(() => {
    const el = ref.current;
    const e = estado.current;
    const destino = clave ? medir() : null;
    el.classList.toggle("is-fuera", !destino);
    if (!destino) return undefined;
    // Primera vez, o con movimiento reducido: aparece en su sitio
    if (e.x === null || quieto() || !el.animate) {
      poner(destino);
      return undefined;
    }
    // En el siguiente fotograma: si hay una transición de pantalla en marcha, el vuelo empieza cuando ya se ve
    e.raf = requestAnimationFrame(() => {
      const fin = medir() || destino;
      let x0 = e.x, y0 = e.y;
      if (e.vuelo?.playState === "running") {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        x0 = m.m41;
        y0 = m.m42;
      }
      e.vuelo?.cancel();
      const dx = fin.x - x0, dy = fin.y - y0, largo = Math.hypot(dx, dy);
      poner(fin);
      if (largo < 2) return;
      const dura = Math.min(520, 380 + largo * 0.32);
      const lado = vertical ? Math.sign(dy) : Math.sign(dx);
      const arco = Math.min(vertical ? 16 : 22, 8 + largo * 0.06);
      const pasos = 16;
      const cuadros = Array.from({ length: pasos + 1 }, (_, i) => {
        const t = i / pasos, k = curva(t), alto = Math.sin(Math.PI * t);
        const x = x0 + dx * k + (vertical ? alto * arco : 0);
        const y = y0 + dy * k - (vertical ? 0 : alto * arco);
        const giro = vertical ? alto * lado * 9 : -alto * lado * 13 * (1 - t * 0.5);
        return { offset: t, transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${giro.toFixed(2)}deg) scale(${(1 + alto * 0.08).toFixed(3)})` };
      });
      e.vuelo = el.animate(cuadros, { duration: dura, easing: "linear" });
      // El icono de la sección viaja dentro de la medalla; el de la barra espera escondido
      const barra = el.parentElement, hueco = el.querySelector(".mk34-pasajero");
      const icono = barra.querySelector('[data-mk34-activo="1"] .wkm-ic');
      if (icono) {
        hueco.replaceChildren(icono.cloneNode(true));
        barra.dataset.mk34Vuela = "";
        const vuelo = e.vuelo;
        const posar = () => {
          if (e.vuelo !== vuelo && e.vuelo?.playState === "running") return;
          hueco.replaceChildren();
          delete barra.dataset.mk34Vuela;
        };
        vuelo.onfinish = posar;
        vuelo.oncancel = posar;
      }
      // Estela: tres jirones que se quedan atrás y se deshacen
      el.querySelectorAll(".mk34-estela").forEach((j, i) => {
        j.getAnimations().forEach((a) => a.cancel());
        const atras = 20 + i * 15;
        const tx = vertical ? 4 - i * 5 : -lado * atras, ty = vertical ? -lado * atras : 6 + i * 3;
        j.animate(
          [
            { opacity: 0, transform: `translate(0, 6px) scale(.9)` },
            { opacity: 0.85 - i * 0.2, transform: `translate(${tx * 0.8}px, ${ty}px) scale(${0.85 - i * 0.17})`, offset: 0.35 },
            { opacity: 0, transform: `translate(${tx * 1.35}px, ${ty + 5}px) scale(${0.4 - i * 0.08})` },
          ],
          { duration: dura * 0.95, delay: 30 + i * 35, easing: "ease-out", fill: "backwards" },
        );
      });
    });
    return () => cancelAnimationFrame(e.raf);
  }, [clave, vertical, medir]);

  // La barra cambia de tamaño (girar el móvil, plegar el menú): se recoloca sin volar
  React.useEffect(() => {
    const barra = ref.current?.parentElement;
    if (!barra || typeof ResizeObserver === "undefined") return undefined;
    const ojo = new ResizeObserver(() => {
      const p = medir();
      if (!p || (Math.abs(p.x - estado.current.x) < 0.5 && Math.abs(p.y - estado.current.y) < 0.5)) return;
      estado.current.vuelo?.cancel();
      poner(p);
    });
    ojo.observe(barra);
    return () => ojo.disconnect();
  }, [medir]);

  return (
    <span className="mk34-kinton" ref={ref} aria-hidden="true">
      <Nube className="mk34-estela" />
      <Nube className="mk34-estela" />
      <Nube className="mk34-estela" />
      <Montura />
      <span className="mk34-pasajero" />
    </span>
  );
}
