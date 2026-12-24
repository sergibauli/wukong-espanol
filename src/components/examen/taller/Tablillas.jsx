import * as React from "react";
import { ArrowLeftIcon, ArrowRightIcon, BookmarkCheckIcon, BookmarkPlusIcon, CheckIcon, RotateCcwIcon, ShuffleIcon, Volume2Icon } from "lucide-react";
import { ReyMono, Zh } from "../nueva/Marco.jsx";
import { decir } from "../../../lib/decirPractica.js";
import { addSrsCard, hasSrsCard, removeSrsCard } from "../../../lib/srs.js";

// Vocabulario: tablillas de laca colgadas (词牌). Se piensa el significado, se le da la vuelta y se dice si se sabía.
// Con el dedo: a la derecha, «me la sé»; a la izquierda, «otra vez».

/** El ejemplo con la palabra marcada, también en plural o en femenino («hermano/a» → «hermana») */
function Ejemplo({ texto, palabra }) {
  const uno = String(palabra).split("/")[0].replace(/^(el|la|los|las|un|una)\s+/i, "").trim();
  const raiz = (uno.length > 4 && /[oae]$/i.test(uno) ? uno.slice(0, -1) : uno).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = raiz && texto.match(new RegExp(`(^|[^\\p{L}])(${raiz}\\p{L}*)`, "iu"));
  if (!m) return texto;
  const i = m.index + m[1].length;
  return <>{texto.slice(0, i)}<mark>{m[2]}</mark>{texto.slice(i + m[2].length)}</>;
}

function Caras({ p, alReves }) {
  const largo = p.word.length > 13 ? (p.word.length > 20 ? 2 : 1) : undefined;
  const palabra = <strong lang="es" data-largo={largo}>{p.word}</strong>;
  const chino = <strong lang="zh-CN" className="zh">{p.chinese}</strong>;
  return (
    <>
      <div className="pr36-cara delante">{alReves ? chino : palabra}</div>
      <div className="pr36-cara detras">
        <div>
          {alReves ? palabra : chino}
          {p.definition && <p lang="es">{p.definition}</p>}
          {p.example && <blockquote lang="es"><Ejemplo texto={p.example} palabra={p.word} /></blockquote>}
        </div>
      </div>
    </>
  );
}

export function Tablillas({ palabras, orden, actual, onIr, estados, onMarcar, alReves, setAlReves, onBarajar, origen, nivel, onSeguir, siguiente }) {
  const i = orden[actual] ?? 0;
  const p = palabras[i];
  const [vuelta, setVuelta] = React.useState(false);
  const [fantasma, setFantasma] = React.useState(null); // la que se va: se despide sin hacer esperar a la siguiente
  const [enRepaso, setEnRepaso] = React.useState(() => hasSrsCard(p.word));
  const cuelga = React.useRef(null);
  const dedo = React.useRef(null);
  React.useEffect(() => {
    setVuelta(false);
    setEnRepaso(hasSrsCard(p.word));
  }, [i, alReves, p.word]);

  const marcar = (sabe) => {
    setFantasma({ i, sabe, vuelta, n: Date.now() });
    onMarcar(i, sabe);
  };
  const sueltaDedo = (e) => {
    const d = dedo.current;
    dedo.current = null;
    const el = cuelga.current;
    if (!d || !el) return;
    el.style.removeProperty("--dx");
    el.removeAttribute("data-arrastra");
    if (Math.abs(d.dx) > 84 && e.type !== "pointercancel") marcar(d.dx > 0);
    else if (Math.abs(d.dx) < 8 && Math.abs(d.dy) < 8 && e.type === "pointerup") setVuelta((v) => !v);
  };
  // Teclado: espacio o Intro dan la vuelta; 1, me la sé; 2, otra vez; las flechas cambian de palabra
  const teclas = React.useRef(null);
  teclas.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('[role="dialog"]') || (e.target.closest?.("button, a") && /^( |Enter)$/.test(e.key))) return;
    const hacer = { " ": () => setVuelta((v) => !v), Enter: () => setVuelta((v) => !v), 1: () => marcar(true), 2: () => marcar(false), ArrowRight: () => actual < palabras.length - 1 && onIr(actual + 1), ArrowLeft: () => actual > 0 && onIr(actual - 1) }[e.key];
    if (!hacer) return;
    e.preventDefault();
    hacer();
  };
  React.useEffect(() => {
    const alPulsar = (e) => teclas.current(e);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);
  const sabidas = palabras.filter((_x, k) => estados[k]).length;
  const vistas = palabras.filter((_x, k) => estados[k] !== undefined).length;
  const porSaber = orden.findIndex((k) => !estados[k]);
  const todas = sabidas === palabras.length;
  const repasar = () => {
    if (enRepaso) removeSrsCard(p.word);
    else addSrsCard(p.word, p.chinese, origen, nivel);
    setEnRepaso(!enRepaso);
  };
  return (
    <>
      <div className="de34n-lado pr36-mandos">
        <button type="button" className="pr36-gonguito" onClick={() => decir(p.word)} aria-label={`Escuchar «${p.word}» · 听发音`}>
          <Volume2Icon aria-hidden="true" />
        </button>
        <div className="de34n-panel">
          <p className="de34n-estado"><b>Se ve primero <Zh>先看</Zh></b></p>
          <div className="de34n-mandos-fila" role="group" aria-label="Qué se ve primero · 先看哪一面">
            <button type="button" className="de34n-lac negra" aria-pressed={!alReves} onClick={() => setAlReves(false)}><span>Español</span></button>
            <button type="button" className="de34n-lac negra" aria-pressed={alReves} onClick={() => setAlReves(true)}><span lang="zh-CN">中文</span></button>
          </div>
          <button type="button" className="de34n-lac negra" onClick={onBarajar}><ShuffleIcon size={17} aria-hidden="true" /> <span>Barajar <Zh>打乱</Zh></span></button>
        </div>
        <ReyMono />
      </div>
      <div className="pr36-percha">
        <i className="pr36-viga" aria-hidden="true" />
        <div className="pr36-monton" aria-hidden="true" data-quedan={Math.min(2, palabras.length - 1 - actual)}><i /><i /></div>
        <div
          key={`${i}-${alReves}`}
          ref={cuelga}
          className="pr36-cuelga"
          onPointerDown={(e) => {
            if (e.target.closest("button") || (e.pointerType === "mouse" && e.button)) return;
            dedo.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
            e.currentTarget.setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = dedo.current;
            if (!d) return;
            d.dx = e.clientX - d.x;
            d.dy = e.clientY - d.y;
            if (Math.abs(d.dx) < 8) return;
            e.currentTarget.setAttribute("data-arrastra", d.dx > 84 ? "si" : d.dx < -84 ? "no" : "");
            e.currentTarget.style.setProperty("--dx", Math.max(-220, Math.min(220, d.dx)));
          }}
          onPointerUp={sueltaDedo}
          onPointerCancel={sueltaDedo}
        >
          <i className="pr36-cuerda" aria-hidden="true" /><i className="pr36-cuerda" aria-hidden="true" />
          <div className="pr36-tabla" data-vuelta={vuelta || undefined} aria-live="polite">
            <Caras p={p} alReves={alReves} />
          </div>
          {vuelta && p.example && (
            <button type="button" className="pr36-oye" onClick={() => decir(p.example)} aria-label={`Escuchar el ejemplo · 听例句: ${p.example}`}>
              <Volume2Icon size={20} aria-hidden="true" /> Ejemplo <Zh>例句</Zh>
            </button>
          )}
          <button type="button" className="pr36-voltea" onClick={() => setVuelta((v) => !v)} aria-expanded={vuelta}>
            {vuelta ? "Ver la palabra" : "Dar la vuelta"} <Zh>{vuelta ? "看正面" : "翻面"}</Zh>
          </button>
        </div>
        {fantasma && (
          <div key={fantasma.n} className="pr36-cuelga pr36-fantasma" data-sabe={fantasma.sabe} aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && setFantasma(null)}>
            <i className="pr36-cuerda" /><i className="pr36-cuerda" />
            <div className="pr36-tabla" data-vuelta={fantasma.vuelta || undefined}><Caras p={palabras[fantasma.i]} alReves={alReves} /></div>
          </div>
        )}
      </div>
      <section className="de34n-col" aria-label="¿La sabías? · 你认识吗？">
        <div className="de34n-col-corre">
          <div className="de34n-tablero">
            <small>Palabra {actual + 1} de {palabras.length} <Zh>第{actual + 1}词</Zh></small>
            <h2>{todas ? "¡Te las sabes todas!" : vuelta ? "¿La sabías?" : alReves ? "¿Cómo se dice?" : "¿Qué significa?"} <Zh>{todas ? "全部掌握" : vuelta ? "你认识吗？" : alReves ? "用西语怎么说？" : "是什么意思？"}</Zh></h2>
          </div>
          <div className="de34n-opciones pr36-sabe" role="group" aria-label="¿La sabías? · 你认识吗？">
            <button type="button" className="de34n-op" data-c={estados[i] === 1 ? "ok" : undefined} onClick={() => marcar(true)}>
              <b><CheckIcon size={24} strokeWidth={3} aria-hidden="true" /></b><span>Me la sé <Zh>认识</Zh></span>
            </button>
            <button type="button" className="de34n-op" data-c={estados[i] === 0 ? "elegida" : undefined} onClick={() => marcar(false)}>
              <b><RotateCcwIcon size={22} strokeWidth={2.8} aria-hidden="true" /></b><span>Otra vez <Zh>再练</Zh></span>
            </button>
          </div>
          <button type="button" className="de34n-lac negra pr36-repaso" aria-pressed={enRepaso} onClick={repasar}>
            {enRepaso ? <BookmarkCheckIcon size={19} aria-hidden="true" /> : <BookmarkPlusIcon size={19} aria-hidden="true" />}
            <span>{enRepaso ? "En tu Repaso" : "Guardar en Repaso"} <Zh>{enRepaso ? "已加入复习" : "加入复习"}</Zh></span>
          </button>
        </div>
        <div className="de34n-pasos">
          <button type="button" className="de34n-lac negra" disabled={actual === 0} onClick={() => onIr(actual - 1)} aria-label="Palabra anterior · 上一词"><ArrowLeftIcon size={20} aria-hidden="true" /> <span>Anterior</span></button>
          {todas || (vistas === palabras.length && porSaber < 0) ? (
            <button type="button" className="de34n-lac oro" onClick={onSeguir}><span>{siguiente.es} <Zh>{siguiente.zh}</Zh></span> <ArrowRightIcon size={20} aria-hidden="true" /></button>
          ) : vistas === palabras.length ? (
            <button type="button" className="de34n-lac oro" onClick={() => onIr(orden.findIndex((k, n) => !estados[k] && n !== actual) >= 0 ? orden.findIndex((k, n) => !estados[k] && n !== actual) : porSaber)}><span>Repasar las {palabras.length - sabidas} <Zh>再练没记住的</Zh></span></button>
          ) : (
            <button type="button" className="de34n-lac negra" onClick={() => onIr((actual + 1) % palabras.length)}><span>Siguiente <Zh>下一词</Zh></span> <ArrowRightIcon size={20} aria-hidden="true" /></button>
          )}
        </div>
      </section>
    </>
  );
}
