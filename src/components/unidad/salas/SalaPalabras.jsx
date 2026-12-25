// v38 · Palabras: la rueda de tipos, que se pasa con el dedo, y la lista completa. Todo sale en español: un toque lo escucha y
// un doble toque da la vuelta al bloque (o destapa la fila). El botón «Traducción» lo enseña todo a la vez.
import * as React from "react";
import { PointerIcon, Volume2Icon } from "lucide-react";
import { speak } from "../../lesson/fx.js";
import { BotonTraduccion, useVerTraduccion } from "../Traduccion.jsx";
import { PieSala, Segmentos } from "./PieSala.jsx";
import { Rueda } from "../palabras/Rueda.jsx";
import { fotoDe, letraDe, objetoDe } from "../palabras/piezas.js";

// Tecla de la caja de tipos (v38): el objeto en pequeño y la palabra; al elegirla se hunde y la rueda gira hasta ella
/** Lo que ocupa la palabra más larga, en em de la serif negrita: con eso la letra se ajusta a la tecla y no se parte. */
const largoDe = (t) => Math.max(...t.split(/[\s/-]+/).map((x) => [...x].reduce((n, c) => n + (/[mw]/i.test(c) ? 0.93 : /[iíljtfr¡!.,]/.test(c) ? 0.42 : /\p{Lu}/u.test(c) ? 0.72 : 0.59), 0)), 1).toFixed(2);
function Tecla({ v, activa, conEjemplo, onElegir }) {
  const pieza = objetoDe(v.espanol, v.chino), li = React.useRef(null);
  const [falla, setFalla] = React.useState(false);
  React.useEffect(() => {
    if (!activa) return;
    const b = li.current, ul = b.parentElement, a = b.getBoundingClientRect(), c = ul.getBoundingClientRect();
    if (a.top < c.top + 8 || a.bottom > c.bottom - 8) ul.scrollTo({ top: ul.scrollTop + a.top - c.top - c.height / 2 + a.height / 2, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [activa]);
  return (
    <li ref={li} className={activa ? "on" : ""}>
      <button type="button" data-doble="" data-larguisima={largoDe(v.espanol) > 8 || undefined} aria-pressed={onElegir ? activa : undefined} onClick={() => (speak(v.espanol), onElegir?.())}>
        <span className="un38p-mini" aria-hidden="true">{pieza && !falla ? <img src={fotoDe(pieza.nombre, "-mini")} alt="" width="58" height="58" loading="lazy" decoding="async" draggable="false" onError={() => setFalla(true)} /> : <i translate="no">{letraDe(v.espanol)}</i>}</span>
        <span style={{ "--larga": largoDe(v.espanol) }}>
          <b lang="es">{v.espanol}</b>
          <small className="zhx" lang="zh">
            {v.chino}
          </small>
          {conEjemplo && v.ejemplo && <q lang="es">{v.ejemplo}</q>}
        </span>
        <Volume2Icon size={18} aria-hidden="true" />
      </button>
    </li>
  );
}

// Mazo y lista a la vez solo si la sala tiene sitio: con el menú lateral abierto puede ser tan estrecha como un teléfono
function useAncho(ref, minimo, inicial) {
  const [ancho, setAncho] = React.useState(inicial);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const medir = () => setAncho(el.clientWidth >= minimo);
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(el);
    return () => ojo.disconnect();
  }, []);
  return ancho;
}

export function SalaPalabras({ vocabulario, siguiente }) {
  const cuerpo = React.useRef(null);
  const amplio = useAncho(cuerpo, 620, false);
  const [vista, setVista] = React.useState("mazo");
  const verZh = useVerTraduccion();
  const [i, setI] = React.useState(0);
  const total = vocabulario.length;
  React.useEffect(() => {
    const teclas = (e) => {
      if (e.defaultPrevented || !/^Arrow(Left|Right)$/.test(e.key) || e.target.closest?.("input, textarea, [role=tablist], .tres") || document.documentElement.classList.contains("lp-abierta")) return;
      e.preventDefault();
      setI((x) => Math.min(total - 1, Math.max(0, x + (e.key === "ArrowRight" ? 1 : -1))));
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, [total]);
  if (!total) return <><p className="un34u-vacio">Esta clase no tiene palabras nuevas · 本课没有新词</p><PieSala accion={{ es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir }} /></>;
  const conMazo = amplio || vista === "mazo";
  const conLista = amplio || vista === "lista";
  const fin = i >= total - 1 || !conMazo;
  return (
    <>
      <div className="un34u-herramientas">
        {!amplio && (
          <Segmentos
            etiqueta="Vista · 显示方式"
            valor={vista}
            onCambio={setVista}
            opciones={[
              { id: "mazo", es: "Tarjetas", zh: "卡片" },
              { id: "lista", es: "Lista", zh: "列表" },
            ]}
          />
        )}
        {amplio && (
          <p className="un34u-gesto">
            <PointerIcon size={18} aria-hidden="true" />
            <span>
              <b>Toca</b> para escuchar · <b>doble toque</b> para ver la traducción <i lang="zh">双击看翻译</i>
            </span>
          </p>
        )}
        <BotonTraduccion />
      </div>
      <div ref={cuerpo} className={`un34u-cuerpo un34u-palabras un38p ${amplio ? "dos" : vista}`}>
        {conMazo && <Rueda lista={vocabulario} i={i} setI={setI} verZh={verZh} />}
        {conLista && (
          <ul className="un38p-teclas">
            {vocabulario.map((v, j) => (
              <Tecla key={v.id || v.espanol} v={v} activa={amplio && i === j} conEjemplo={!amplio} onElegir={amplio ? () => setI(j) : undefined} />
            ))}
          </ul>
        )}
      </div>
      <PieSala
        atras={conMazo ? { ir: () => setI(i - 1), off: i === 0, etiqueta: "Palabra anterior · 上一个词" } : null}
        centro={
          conMazo && (
            <>
              <b>
                {i + 1}
                <i>/{total}</i>
              </b>
              <span className="un34u-hilo" aria-hidden="true">
                <i style={{ transform: `scaleX(${(i + 1) / total})` }} />
              </span>
            </>
          )
        }
        accion={fin ? { es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir } : { es: "Siguiente", zh: "下一个", ir: () => setI(i + 1) }}
      />
    </>
  );
}
