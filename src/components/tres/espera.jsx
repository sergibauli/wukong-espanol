// Imagen de espera de una pieza 3D: la propia pieza, fotografiada en su primer fotograma (scripts/esperas-3d.mjs), en el mismo
// sitio y al mismo tamaño que tendrá el lienzo, para que el cambio a 3D no se note. Se activa con <Objeto espera={…}>:
//
//   espera="nombre"                     public/theme/esperas/nombre.webp, centrada y tan alta como el lienzo
//   espera={(caja) => … }               según el hueco; caja = { w, h, quieto, raiz } (px) y devuelve
//                                       { nombre, alto?, dx?, dy?, capa? } o null (nada: solo el fundido)
//
// - alto: px que ocupa la imagen (por defecto h) · dx, dy: px desde el centro · capa: SVG encima, en unidades de alto = 1000
// - quieto: movimiento reducido o sin WebGL. Pide la pose final; sin WebGL la imagen se queda.
// - si la cámara cambia de distancia con la proporción de la caja, repite aquí su cuenta (ver components/dele/esperasDele.jsx)
import * as React from "react";
import MEDIDAS from "./esperas.json";

export const urlEspera = (nombre) => `${import.meta.env.BASE_URL}theme/esperas/${nombre}.webp`;
export const medidasEspera = (nombre) => MEDIDAS[nombre];

const pedidas = new Map();
/** Deja descargada una imagen de espera antes de que haga falta (p. ej. la de la pantalla siguiente). */
export function adelantarEspera(nombre) {
  if (pedidas.has(nombre)) return;
  const i = new Image();
  i.src = urlEspera(nombre);
  pedidas.set(nombre, i);
}

function Foto({ plan, quieto, raiz }) {
  const marco = React.useRef(null);
  const [caja, setCaja] = React.useState(null);
  React.useLayoutEffect(() => {
    const m = marco.current;
    const medir = () => setCaja((c) => (c && c.w === m.clientWidth && c.h === m.clientHeight ? c : { w: m.clientWidth, h: m.clientHeight }));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(m);
    return () => ro.disconnect();
  }, []);
  let p = null;
  if (caja?.w && caja.h) p = typeof plan === "string" ? { nombre: plan } : plan({ ...caja, quieto, raiz: raiz.current });
  const m = p && MEDIDAS[p.nombre];
  const alto = p?.alto || caja?.h || 0;
  return (
    <span ref={marco} className="tres-espera" aria-hidden="true">
      {m && (
        <span key={p.nombre} className="tres-espera__foto" style={{ width: (alto * m.an) / 1000, height: alto, transform: `translate(-50%, -50%) translate(${p.dx || 0}px, ${p.dy || 0}px)` }}>
          <img src={urlEspera(p.nombre)} alt="" decoding="sync" fetchPriority="high" draggable="false" onLoad={(e) => e.currentTarget.parentNode.classList.add("lista")} ref={(i) => i?.complete && i.naturalWidth && i.parentNode.classList.add("lista")} />
          {p.capa && <svg viewBox={`0 0 ${m.an} 1000`} translate="no">{p.capa}</svg>}
        </span>
      )}
    </span>
  );
}
/** Ya en 3D se queda como está: no hay que pedir más fotos aunque cambien los valores. */
export const Espera = React.memo(Foto, (_, b) => b.listo);
