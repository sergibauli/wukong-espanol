// v34 · «La bolsa de brocado» (锦囊妙计): se elige la prueba, se abre la bolsa y los consejos salen de uno en uno.
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, ListIcon } from "lucide-react";
import * as React from "react";
import { Link } from "react-router";
import { Objeto } from "../../tres/index.jsx";
import { esperaBolsa } from "../../tres/esperasSecciones.jsx";
import { Hoja, sinMovimiento, useAncho, usePila } from "../comun.jsx";
import { SECCIONES } from "./datos.js";
import { perezosaAdorno } from "../../../lib/perezosa.js";

const Bolsa = perezosaAdorno(() => import("./ObjetoBolsa.jsx"));
// Seda y forro de cada prueba
const SEDAS = { general: ["#a3122a", "#c8962e"], reading: ["#17407f", "#b3202f"], listening: ["#116143", "#c8962e"], writing: ["#262433", "#b3202f"], speaking: ["#bd4a12", "#17407f"], grammar: ["#5a2375", "#c8962e"] };
const NUM = "一二三四五六七八九";

function BolsaPlana({ sello, color, abierta }) {
  return (
    <svg viewBox="0 0 240 260" className="re34-con__plana">
      <ellipse cx="120" cy="246" rx="92" ry="9" fill="rgba(0,0,0,.4)" />
      {abierta && <g>{[-2, -1, 0, 1, 2].map((k) => <rect key={k} x="108" y={k ? 30 : 4} width="24" height="110" rx="4" fill="#ecd092" stroke="#a87a38" transform={`rotate(${k * 9} 120 190)`} />)}</g>}
      <path d="M80 74q-22-30-14-44 18 12 26-4 12 14 28 2 16 12 28-2 8 16 26 4 8 14-14 44z" fill={color} stroke="#f2c14e" strokeWidth="2" />
      <path d="M82 80q-60 60-46 124 6 38 84 38t84-38q14-64-46-124z" fill={color} />
      <path d="M96 84q-26 70-18 150M144 84q26 70 18 150" stroke="rgba(0,0,0,.25)" strokeWidth="3" fill="none" />
      <rect x="74" y="70" width="92" height="12" rx="6" fill="#e2b04a" /><path d="M104 82q-16 40-22 74M136 82q16 40 22 74" stroke="#e2b04a" strokeWidth="4" fill="none" />
      <g fill="#2f8f62"><circle cx="81" cy="160" r="7" /><circle cx="159" cy="160" r="7" /></g><g fill="#d89a35"><path d="M76 168h10l4 34H72zM154 168h10l4 34h-18z" /></g>
      <circle cx="120" cy="168" r="36" fill="rgba(0,0,0,.25)" stroke="#f2c14e" strokeWidth="3" /><text x="120" y="184" textAnchor="middle" fontSize="44" fontWeight="700" fill="#f2c14e" fontFamily="STKaiti, KaiTi, serif">{sello}</text>
    </svg>
  );
}

const Final = () => (
  <div className="re34-con__final">
    <p className="re34-con__es">¡La práctica hace al maestro!</p>
    <p className="re34-con__zh" lang="zh">熟能生巧！</p>
    <div><Link to="/examenes">Ver exámenes · 查看考试</Link><Link to="/modulos">Unidades · 单元</Link></div>
  </div>
);

/** Tablilla que se pasa con el dedo: sigue la mano y, si pasa de un cuarto (o va rápida), sale volando. */
function Baraja({ indice, total, pasar, children, clave }) {
  const ref = React.useRef(null), g = React.useRef(null);
  const poner = (x, ms) => { const n = ref.current; if (!n) return; n.style.transition = ms && !sinMovimiento() ? `transform ${ms}ms cubic-bezier(.2,.8,.2,1), opacity ${ms}ms` : "none"; n.style.transform = x ? `translate3d(${x}px, ${Math.abs(x) * 0.04}px, 0) rotate(${x * 0.02}deg)` : ""; };
  const soltar = (e) => {
    const a = g.current; g.current = null;
    if (!a?.fijo) return;
    const dx = e.clientX - a.x, vel = dx / Math.max(1, e.timeStamp - a.t), d = dx < 0 ? 1 : -1, cabe = indice + d >= 0 && indice + d < total;
    if (e.type === "pointerup" && cabe && (Math.abs(dx) > ref.current.offsetWidth * 0.25 || (Math.abs(vel) > 0.5 && Math.abs(dx) > 40))) {
      poner(-d * ref.current.offsetWidth * 1.15, 170); ref.current.style.opacity = 0;
      setTimeout(() => { if (ref.current) ref.current.style.opacity = ""; poner(0, 0); pasar(d); }, sinMovimiento() ? 0 : 150);
    } else poner(0, 260);
  };
  return (
    <div ref={ref} className="re34-con__baraja" data-sin-volver
      onPointerDown={(e) => { if (!e.button && !e.target.closest("a, button")) g.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, fijo: false }; }}
      onPointerMove={(e) => {
        const a = g.current; if (!a) return;
        const dx = e.clientX - a.x, dy = e.clientY - a.y;
        if (!a.fijo) { if (Math.abs(dx) < 8 || (e.pointerType === "mouse" && window.getSelection()?.toString())) return; if (Math.abs(dy) > Math.abs(dx)) { g.current = null; return; } a.fijo = true; e.currentTarget.setPointerCapture(e.pointerId); }
        const borde = indice + (dx < 0 ? 1 : -1); poner(borde < 0 || borde >= total ? dx * 0.25 : dx, 0);
      }}
      onPointerUp={soltar} onPointerCancel={soltar}>
      <div className="re34-con__tablilla" key={clave}>{children}</div>
    </div>
  );
}

export function Consejos() {
  const pila = usePila("prueba"), pc = useAncho("(min-width: 768px)");
  const [cual, setCual] = React.useState(pila.valor); // la dirección llega un poco después: la pantalla no la espera
  const pr = Math.max(0, SECCIONES.findIndex((s) => s.id === cual)), s = SECCIONES[pr], n = s.tips.length;
  const [abierta, setAbierta] = React.useState(false);
  const [i, setI] = React.useState(0); // n = tarjeta final
  const [todos, setTodos] = React.useState(false);
  const carril = React.useRef(null), sentido = React.useRef(1);
  const [color, forro] = SEDAS[s.id];

  const elegir = (id) => { if (id === s.id) return; setCual(id); setI(0); sentido.current = 1; pila.abrir(id, { sustituir: true }); };
  const sacar = (k) => { sentido.current = k >= i ? 1 : -1; setI(k); setAbierta(true); };
  const pasar = (d) => { if (!abierta) { setAbierta(true); return; } const k = i + d; if (k >= 0 && k <= n) sacar(k); };
  const tocar = () => { if (!abierta) setAbierta(true); else sacar(i >= n ? 0 : i + 1); };
  const flechas = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pasar(d); } };
  const flechasCarril = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const k = SECCIONES[(pr + d + SECCIONES.length) % SECCIONES.length].id;
    elegir(k); carril.current.querySelector(`[data-p="${k}"]`)?.focus();
  };
  React.useEffect(() => { const c = carril.current, b = c?.querySelector('[aria-selected="true"]'); if (b) c.scrollTo({ left: b.offsetLeft - (c.clientWidth - b.clientWidth) / 2, behavior: sinMovimiento() ? "auto" : "smooth" }); }, [pr]);

  const valores = { prueba: pr, sello: s.sello, color, forro, abierta, consejo: i, consejos: s.tips.map((t) => t.textCn) };
  const consejo = s.tips[i];
  const lista = (
    <ol className="re34-con__lista" aria-label={`Todos los consejos de ${s.title} · 全部建议`}>
      {s.tips.map((t, k) => (
        <li key={t.text}>
          <button type="button" aria-current={abierta && k === i ? "true" : undefined} onClick={() => { setTodos(false); sacar(k); }}>
            <i aria-hidden="true" lang="zh">{NUM[k]}</i><span>{t.text}<span lang="zh">{t.textCn}</span></span>
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={`re34 re34-con gm-no-adapt ${abierta ? "is-abierta" : "is-cerrada"}`} style={{ "--seda": color }}>
      <header className="re34-con__titulo">
        <h1>La bolsa de brocado <span lang="zh">锦囊妙计</span></h1>
        <p>Consejos para aprobar, prueba por prueba <span lang="zh">考试通关技巧</span></p>
      </header>
      <div className="re34-con__objeto">
        <Objeto Pieza={Bolsa} clase="re34-bolsa" valores={valores} espera={esperaBolsa(s.id)} alternativa={<BolsaPlana sello={s.sello} color={color} abierta={abierta} />} onPulsar={tocar} onPasar={pasar}
          etiqueta={abierta ? `Bolsa de ${s.title}, abierta. Sacar el siguiente consejo · 取下一条建议` : `Bolsa de ${s.title}, cerrada: ${n} consejos dentro. Abrir · 打开锦囊`} />
      </div>
      <div className="re34-con__carril" role="tablist" aria-label="Prueba del examen · 考试部分" ref={carril} onKeyDown={flechasCarril} data-sin-volver>
        {SECCIONES.map((q) => (
          <button key={q.id} type="button" role="tab" data-p={q.id} aria-selected={q.id === s.id} aria-controls="re34-con-panel" tabIndex={q.id === s.id ? 0 : -1} onClick={() => elegir(q.id)} style={{ "--seda": SEDAS[q.id][0] }}>
            <i aria-hidden="true" lang="zh">{q.sello}</i><span>{q.title}<span lang="zh">{q.titleCn}</span></span>
          </button>
        ))}
      </div>
      <section className="re34-con__panel" id="re34-con-panel" role="tabpanel" aria-label={`${s.title} · ${s.titleCn}`} onKeyDown={flechas}>
        <div className="re34-con__lectura" aria-live="polite" style={{ "--s": sentido.current }}>
          {abierta ? (
            <Baraja indice={i} total={n + 1} pasar={pasar} clave={`${s.id}-${i}`}>
              {consejo ? <><i className="re34-con__num" lang="zh" aria-hidden="true">{NUM[i]}</i><div><p className="re34-con__es">{consejo.text}</p><p className="re34-con__zh" lang="zh">{consejo.textCn}</p></div></> : <Final />}
            </Baraja>
          ) : (
            <button type="button" className="re34-con__invita" onClick={() => setAbierta(true)}>
              <b>Abre la bolsa: hay {n} consejos dentro</b><span lang="zh">打开锦囊，里面有{n}条妙计</span>
            </button>
          )}
        </div>
        <div className="re34-con__mandos">
          <button type="button" onClick={() => pasar(-1)} disabled={!abierta || i === 0} aria-label="Consejo anterior · 上一条"><ChevronLeftIcon size={24} aria-hidden="true" /></button>
          <p aria-hidden="true">{abierta && consejo ? <><b>{i + 1}</b> de {n} <span lang="zh">第{i + 1}条</span></> : <>{n} consejos <span lang="zh">{n}条建议</span></>}</p>
          <button type="button" onClick={() => pasar(1)} disabled={abierta && i === n} aria-label={abierta ? "Consejo siguiente · 下一条" : "Abrir la bolsa · 打开锦囊"}><ChevronRightIcon size={24} aria-hidden="true" /></button>
        </div>
        {pc && lista}
      </section>
      <footer className="re34-con__pie">
        {!pc && <button type="button" className="re34-con__todos" onClick={() => setTodos(true)}><ListIcon size={20} aria-hidden="true" /> Todos · 全部</button>}
        <Link className="re34-principal" to="/examenes/generador">Hacer un simulacro · 模拟考试 {pc && <ArrowRightIcon size={19} aria-hidden="true" />}</Link>
        {pc && <><Link className="re34-con__enlace" to="/examenes">Ver exámenes · 查看考试</Link><Link className="re34-con__enlace" to="/modulos">Unidades · 单元</Link></>}
      </footer>
      {!pc && <Hoja abierta={todos} alCerrar={() => setTodos(false)} titulo={s.title} tituloZh={s.titleCn} className="re34-con-hoja">{lista}</Hoja>}
    </div>
  );
}
