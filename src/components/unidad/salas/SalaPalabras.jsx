// v34 · Palabras: un mazo que se pasa con el dedo y la lista completa. Todo sale en español: un toque lo escucha y
// un doble toque gira la tarjeta (o destapa la fila). El botón «Traducción» lo enseña todo a la vez.
import * as React from "react";
import { PointerIcon, RotateCwIcon, Volume2Icon } from "lucide-react";
import { speak } from "../../lesson/fx.js";
import { Emoji3D } from "../../ui/Emoji3D.jsx";
import { emojiDe, sinArticulo } from "../emojiPalabra.js";
import { BotonTraduccion, useVerTraduccion } from "../Traduccion.jsx";
import { PieSala, Segmentos } from "./PieSala.jsx";
import { Rueda } from "../palabras/Rueda.jsx";
import { LISTAS } from "../palabras/reparto.js";
import { fotoDe, letraDe, objetoDe } from "../palabras/piezas.js";

function Dibujo({ palabra, zh, size }) {
  const emoji = emojiDe(palabra, zh);
  return emoji ? (
    <span className="un34u-carta__dibujo">
      <Emoji3D emoji={emoji} size={size} />
    </span>
  ) : (
    <span className="un34u-tipo" style={{ "--s": `${size}px` }} translate="no" aria-hidden="true">
      {sinArticulo(palabra).charAt(0).toUpperCase()}
    </span>
  );
}

function Carta({ v, i, total, girada, verZh, onTocar, onGirar, viva }) {
  return (
    <div className={`un34u-carta ${girada ? "girada" : ""}`}>
      <div className="un34u-carta__giro">
        <button type="button" className="un34u-carta__cara" onClick={onTocar} tabIndex={viva && !girada ? 0 : -1} aria-hidden={girada} aria-label={`${v.espanol}. Escuchar · 听发音`}>
          <em>
            {i + 1}/{total}
          </em>
          <Dibujo palabra={v.espanol} zh={v.chino} size={viva === "grande" ? 132 : 112} />
          <b>{v.espanol}</b>
          {verZh && <small lang="zh">{v.chino}</small>}
          <span className="un34u-carta__pista" aria-hidden="true">
            <Volume2Icon size={20} />
          </span>
        </button>
        <div className="un34u-carta__cara dorso" aria-hidden={!girada}>
          <button type="button" className="un34u-carta__vuelta" onClick={onTocar} tabIndex={girada ? 0 : -1}>
            <strong lang="zh">{v.chino}</strong>
            <b>{v.espanol}</b>
          </button>
          {v.ejemplo && (
            <button type="button" className="un34u-carta__ejemplo" onClick={() => speak(v.ejemplo)} tabIndex={girada ? 0 : -1}>
              <Volume2Icon size={18} aria-hidden="true" />
              <span>{v.ejemplo}</span>
            </button>
          )}
        </div>
      </div>
      {viva && (
        <button type="button" className="un34u-carta__girar" onClick={onGirar} aria-pressed={girada} aria-label="Girar la tarjeta · 翻面">
          <RotateCwIcon size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Mazo({ lista, i, setI, verZh }) {
  const [girada, setGirada] = React.useState(false);
  const encima = React.useRef(null);
  const gesto = React.useRef(null);
  const arrastrado = React.useRef(false);
  React.useEffect(() => setGirada(false), [i, verZh]);
  const toque = React.useRef(0);
  const girar = () => setGirada((g) => !g);
  const pasar = (d) => {
    const el = encima.current;
    const j = i + d;
    if (j < 0 || j >= lista.length) return el?.animate([{ transform: el.style.transform || "none" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,1.4,.4,1)" });
    if (!el?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setI(j);
    // La carta de arriba sale volando; la siguiente ya estaba debajo
    el.animate([{ transform: el.style.transform || "none", opacity: 1 }, { transform: `translate3d(${-d * 120}%, 6%, 0) rotate(${-d * 16}deg)`, opacity: 0 }], { duration: 230, easing: "cubic-bezier(.4,0,.8,.6)" }).finished.then(() => setI(j), () => {});
  };
  const v = lista[i];
  return (
    <div
      className="un34u-mazo"
      onPointerDown={(e) => {
        arrastrado.current = false;
        gesto.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        const g = gesto.current;
        if (!g || !encima.current) return;
        const dx = e.clientX - g.x;
        if (!arrastrado.current && Math.abs(dx) < 8) return;
        if (!arrastrado.current) {
          arrastrado.current = true;
          e.currentTarget.setPointerCapture?.(g.id);
        }
        encima.current.style.transform = `translate3d(${dx}px, ${Math.abs(dx) * 0.05}px, 0) rotate(${dx * 0.045}deg)`;
      }}
      onPointerUp={(e) => {
        const g = gesto.current;
        gesto.current = null;
        if (!g || !arrastrado.current) return;
        const dx = e.clientX - g.x;
        if (Math.abs(dx) > 70) pasar(dx < 0 ? 1 : -1);
        else pasar(-999);
        if (encima.current) encima.current.style.transform = "";
      }}
      onPointerCancel={() => {
        gesto.current = null;
        if (encima.current) encima.current.style.transform = "";
      }}
      onClickCapture={(e) => {
        if (arrastrado.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {[2, 1].map((d) =>
        lista[i + d] ? (
          <div key={lista[i + d].id || lista[i + d].espanol} className={`un34u-mazo__carta debajo-${d}`} aria-hidden="true">
            <Carta v={lista[i + d]} i={i + d} total={lista.length} verZh={verZh} />
          </div>
        ) : null,
      )}
      <div key={v.id || v.espanol} className="un34u-mazo__carta" ref={encima}>
        <Carta
          v={v}
          i={i}
          total={lista.length}
          girada={girada}
          verZh={verZh}
          viva
          onGirar={girar}
          onTocar={() => {
            // Un toque se oye; dos seguidos giran la tarjeta
            const ahora = Date.now();
            const doble = ahora - toque.current < 340;
            toque.current = doble ? 0 : ahora;
            doble ? girar() : speak(v.espanol);
          }}
        />
      </div>
    </div>
  );
}

function Fila({ v, activa, conEjemplo, onElegir }) {
  return (
    <li className={activa ? "on" : ""}>
      <button
        type="button"
        data-doble=""
        onClick={() => {
          speak(v.espanol);
          onElegir?.();
        }}
      >
        <Dibujo palabra={v.espanol} zh={v.chino} size={40} />
        <span>
          <b>{v.espanol}</b>
          <small className="zhx" lang="zh">
            {v.chino}
          </small>
          {conEjemplo && v.ejemplo && <q>{v.ejemplo}</q>}
        </span>
        <Volume2Icon size={18} aria-hidden="true" />
      </button>
    </li>
  );
}

// Tecla de la caja de tipos (v38): el objeto en pequeño y la palabra; al elegirla se hunde y la rueda gira hasta ella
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
      <button type="button" data-doble="" aria-pressed={onElegir ? activa : undefined} onClick={() => (speak(v.espanol), onElegir?.())}>
        <span className="un38p-mini" aria-hidden="true">{pieza && !falla ? <img src={fotoDe(pieza.nombre, "-mini")} alt="" width="58" height="58" loading="lazy" decoding="async" draggable="false" onError={() => setFalla(true)} /> : <i translate="no">{letraDe(v.espanol)}</i>}</span>
        <span>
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

export function SalaPalabras({ vocabulario, siguiente, numero }) {
  const nueva = LISTAS.includes(numero); // unidades con todos sus objetos pintados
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
      <div ref={cuerpo} className={`un34u-cuerpo un34u-palabras ${nueva ? "un38p" : ""} ${amplio ? "dos" : vista}`}>
        {conMazo && nueva && <Rueda lista={vocabulario} i={i} setI={setI} verZh={verZh} />}
        {conMazo && !nueva && <Mazo lista={vocabulario} i={i} setI={setI} verZh={verZh} />}
        {conLista && nueva && (
          <ul className="un38p-teclas">
            {vocabulario.map((v, j) => (
              <Tecla key={v.id || v.espanol} v={v} activa={amplio && i === j} conEjemplo={!amplio} onElegir={amplio ? () => setI(j) : undefined} />
            ))}
          </ul>
        )}
        {conLista && !nueva && (
          <ul className="un34u-lista">
            {vocabulario.map((v, j) => (
              <Fila key={v.id || v.espanol} v={v} activa={amplio && i === j} conEjemplo={!amplio} onElegir={amplio ? () => setI(j) : undefined} />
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
