// v34 · La puerta de luna, sobre su puente de mármol, y el tesoro de la unidad, que llega volando en una nube. En la entrada (`dentro`) ya se ha cruzado: queda el tesoro.
// El sitio lo decide el CSS: llena el elemento [data-hueco] de la escena. El reflejo y la espuma los pinta Lago.jsx (data-espejo).
import * as React from "react";
import { rutaMarco } from "./arte.js";
import { agita, carga } from "./Lago.jsx";
import { tesoro } from "./tesoros.js";

export const quieto = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const BASA = 0.17; // lo que asoma la basa por debajo de la puerta, en partes de su lado

export const Puerta = React.memo(function Puerta({ unidad, dentro = false }) {
  const raiz = React.useRef(null), puerta = React.useRef(null), pieza = React.useRef(null);
  const [vista, setVista] = React.useState(unidad), [fuera, setFuera] = React.useState(quieto), [m, setM] = React.useState(null);
  const te = tesoro(vista);

  React.useLayoutEffect(() => {
    const h = raiz.current.parentElement.querySelector("[data-hueco]");
    const mira = () => {
      const a = raiz.current.getBoundingClientRect(), b = h.getBoundingClientRect();
      const lado = Math.round(dentro ? Math.min(b.height, b.width * 0.8) : Math.min(b.height / (1 + BASA), b.width));
      const x = { x: Math.round(b.left - a.left + b.width / 2), suelo: Math.round(b.bottom - a.top), lado };
      setM((antes) => (JSON.stringify(antes) === JSON.stringify(x) ? antes : x));
    };
    mira();
    const ro = new ResizeObserver(mira);
    ro.observe(raiz.current);
    ro.observe(h);
    return () => ro.disconnect();
  }, [dentro]);

  // Llega cuando su imagen está lista
  React.useEffect(() => {
    if (quieto()) return undefined;
    let vivo = true;
    Promise.all([carga(te.foto).catch(() => 0), espera(dentro ? 260 : 520)]).then(() => {
      if (!vivo || !raiz.current) return;
      setFuera(true);
    });
    return () => (vivo = false);
  }, [te.foto, vista, dentro]);

  // Cambiar de unidad: el medallón cae al agua, las hojas se cierran, el tesoro se aleja y, al abrirse, llega el nuevo
  const turno = React.useRef(0);
  React.useEffect(() => {
    if (unidad === vista) return undefined;
    const yo = ++turno.current, sigo = () => yo === turno.current && raiz.current, p = puerta.current;
    if (dentro || quieto() || !p?.animate || document.hidden) return setVista(unidad);
    const hojas = [...p.querySelectorAll(".un34p-hoja")], lejos = "translate3d(-101%, 0, 0)";
    const corre = (abre) => hojas.forEach((h) => {
      const ya = getComputedStyle(h).transform;
      h.getAnimations().forEach((a) => a.cancel());
      h.animate([{ transform: abre ? "none" : ya === "none" ? lejos : ya }, { transform: abre ? lejos : "none" }], { duration: abre ? 620 : 260, easing: abre ? "cubic-bezier(.6,0,.15,1)" : "cubic-bezier(.4,0,.6,1)", fill: "both" });
    });
    carga(tesoro(unidad).foto).catch(() => 0);
    setFuera(false);
    corre(false);
    p.querySelector(".un34p-puerta__oro").animate([{ rotate: "0deg" }, { rotate: "90deg" }], { duration: 980, easing: "cubic-bezier(.5,0,.1,1)" });
    cae(unidad, p);
    (async () => {
      await espera(330);
      if (!sigo()) return;
      setVista(unidad);
      await espera(60);
      if (sigo()) corre(true);
    })();
    return undefined;
  }, [unidad]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => void turno.current++, []);

  // El tesoro mira hacia el ratón; tocarlo lo hace girar
  React.useEffect(() => {
    if (quieto()) return undefined;
    const escena = raiz.current.parentElement, fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const mover = (e) => {
      const c = escena.getBoundingClientRect();
      raiz.current?.style.setProperty("--rx", (((e.clientX - c.left) / c.width - 0.5) * 2).toFixed(3));
      raiz.current?.style.setProperty("--ry", (((e.clientY - c.top) / c.height - 0.5) * 2).toFixed(3));
    };
    const toca = (e) => {
      const c = pieza.current?.getBoundingClientRect();
      if (!c || e.target.closest("a, button, input") || e.clientX < c.left || e.clientX > c.right || e.clientY < c.top || e.clientY > c.bottom) return;
      pieza.current.animate([{ transform: "rotateY(0)" }, { transform: "rotateY(360deg)" }], { duration: 1300, easing: "cubic-bezier(.3,0,.1,1)" });
    };
    if (fino) escena.addEventListener("pointermove", mover, { passive: true });
    escena.addEventListener("click", toca);
    return () => (escena.removeEventListener("pointermove", mover), escena.removeEventListener("click", toca));
  }, []);

  const L = m && Math.round(m.lado * (dentro ? 0.8 : 0.6) * te.lado);
  const estilo = m && { "--x": `${m.x}px`, "--suelo": `${m.suelo}px`, "--lado": `${m.lado}px`, "--l": `${L}px`, "--pie": te.pie };
  return (
    <div className={`un34p-porton ${dentro ? "es-dentro" : ""}`} ref={raiz} style={estilo} aria-hidden="true" translate="no">
      {m && (
        <>
          {!dentro && (
            <div className="un34p-puerta" ref={puerta}>
              <i className="un34p-puerta__luz" />
              <div className="un34p-ojo">
                <img className="un34p-hoja izq" src={rutaMarco("hoja")} alt="" draggable="false" />
                <img className="un34p-hoja der" src={rutaMarco("hoja")} alt="" draggable="false" />
              </div>
              <img className="un34p-puerta__oro" data-espejo="puerta" src={rutaMarco("puerta")} alt="" draggable="false" fetchPriority="high" />
              <i className="un34p-destello" />
            </div>
          )}
          {!dentro && <img className="un34p-muelle" data-espejo="muelle" src={rutaMarco("muelle")} alt="" draggable="false" />}
          {!dentro && <i className="un34p-linea" data-espejo="linea" />}
          <div className={`un34p-tesoro ${te.agua ? "en-agua" : ""}`} data-fuera={fuera ? "" : undefined}>
            <span className="un34p-tesoro__vuela">
              <span className="un34p-tesoro__pieza" ref={pieza}>
                <img key={te.foto} src={te.foto} alt="" draggable="false" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
              </span>
              <img className="un34p-tesoro__nube" src={rutaMarco("nube")} alt="" draggable="false" />
            </span>
          </div>
        </>
      )}
    </div>
  );
});

// El medallón elegido salta al agua, al pie de la puerta
function cae(unidad, puerta) {
  const med = document.querySelector(`.un34p-unidad[data-numero="${unidad}"] .un34p-med img`);
  if (!med) return;
  const a = med.getBoundingClientRect(), c = puerta.getBoundingClientRect();
  if (a.bottom < 0 || a.top > innerHeight) return;
  const v = med.cloneNode();
  v.className = "un34p-vuela";
  Object.assign(v.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(v);
  const dx = c.left + c.width / 2 - a.left - a.width / 2, dy = c.bottom + c.height * 0.14 - a.top - a.height / 2;
  v.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.6}px, ${dy - 90}px) scale(1.5)`, opacity: 1, offset: 0.6 }, { transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0 }], { duration: 480, easing: "cubic-bezier(.4,0,.6,1)" }).finished.finally(() => (v.remove(), agita(c.left + c.width / 2, c.bottom + c.height * 0.15)));
}
