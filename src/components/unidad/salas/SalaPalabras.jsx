// v34 · Palabras: un mazo que se pasa con el dedo (tocar = escuchar y girar), la lista completa y el modo repaso,
// que esconde el chino hasta que la tarjeta se gira.
import * as React from "react";
import { Volume2Icon, EyeIcon, EyeOffIcon, RotateCwIcon } from "lucide-react";
import { speak } from "../../lesson/fx.js";
import { Emoji3D } from "../../ui/Emoji3D.jsx";
import { emojiDe, sinArticulo } from "../emojiPalabra.js";
import { PieSala, Segmentos } from "./PieSala.jsx";

function Dibujo({ palabra, size }) {
  const emoji = emojiDe(palabra);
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

function Carta({ v, i, total, girada, repaso, onGirar, viva }) {
  return (
    <div className={`un34u-carta ${girada ? "girada" : ""}`}>
      <div className="un34u-carta__giro">
        <button type="button" className="un34u-carta__cara" onClick={onGirar} tabIndex={viva && !girada ? 0 : -1} aria-hidden={girada} aria-label={`${v.espanol}${repaso ? "" : ` · ${v.chino}`}. Escuchar y girar · 听发音并翻面`}>
          <em>
            {i + 1}/{total}
          </em>
          <Dibujo palabra={v.espanol} size={viva === "grande" ? 132 : 112} />
          <b>{v.espanol}</b>
          {repaso ? <small lang="zh">什么意思？</small> : <small lang="zh">{v.chino}</small>}
          <span className="un34u-carta__pista" aria-hidden="true">
            <Volume2Icon size={18} /> <RotateCwIcon size={16} />
          </span>
        </button>
        <div className="un34u-carta__cara dorso" aria-hidden={!girada}>
          <button type="button" className="un34u-carta__vuelta" onClick={onGirar} tabIndex={girada ? 0 : -1}>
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
    </div>
  );
}

function Mazo({ lista, i, setI, repaso }) {
  const [girada, setGirada] = React.useState(false);
  const encima = React.useRef(null);
  const gesto = React.useRef(null);
  const arrastrado = React.useRef(false);
  React.useEffect(() => setGirada(false), [i, repaso]);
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
            <Carta v={lista[i + d]} i={i + d} total={lista.length} repaso={repaso} />
          </div>
        ) : null,
      )}
      <div key={v.id || v.espanol} className="un34u-mazo__carta" ref={encima}>
        <Carta
          v={v}
          i={i}
          total={lista.length}
          girada={girada}
          repaso={repaso}
          viva
          onGirar={() => {
            speak(v.espanol);
            setGirada((g) => !g);
          }}
        />
      </div>
    </div>
  );
}

function Fila({ v, repaso, activa, conEjemplo, onElegir }) {
  const [vista, setVista] = React.useState(false);
  React.useEffect(() => setVista(false), [repaso]);
  const tapada = repaso && !vista;
  return (
    <li className={activa ? "on" : ""}>
      <button
        type="button"
        onClick={() => {
          speak(v.espanol);
          setVista(true);
          onElegir?.();
        }}
      >
        <Dibujo palabra={v.espanol} size={40} />
        <span>
          <b>{v.espanol}</b>
          <small lang="zh" className={tapada ? "tapada" : ""}>
            {tapada ? "？？" : v.chino}
          </small>
          {conEjemplo && v.ejemplo && <q>{v.ejemplo}</q>}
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
  const [repaso, setRepaso] = React.useState(false);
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
          <p className="un34u-pista">
            <b>{total} palabras</b> · toca la tarjeta para girarla · <span lang="zh">点击卡片翻面</span>
          </p>
        )}
        <button type="button" className={`un34u-repaso ${repaso ? "on" : ""}`} aria-pressed={repaso} onClick={() => setRepaso((r) => !r)}>
          {repaso ? <EyeOffIcon size={18} aria-hidden="true" /> : <EyeIcon size={18} aria-hidden="true" />} Repaso · <span lang="zh">复习</span>
        </button>
      </div>
      <div ref={cuerpo} className={`un34u-cuerpo un34u-palabras ${amplio ? "dos" : vista}`}>
        {conMazo && <Mazo lista={vocabulario} i={i} setI={setI} repaso={repaso} />}
        {conLista && (
          <ul className="un34u-lista">
            {vocabulario.map((v, j) => (
              <Fila key={v.id || v.espanol} v={v} repaso={repaso} activa={amplio && i === j} conEjemplo={!amplio} onElegir={amplio ? () => setI(j) : undefined} />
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
