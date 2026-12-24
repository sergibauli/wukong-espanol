// v34 · La forja: horno 3D, puesto de mando, cuota de IA e historial.
import { ArrowRightIcon, CheckIcon, HistoryIcon, PanelRightCloseIcon, SaveIcon, ShuffleIcon, Trash2Icon, ZapIcon } from "lucide-react";
import * as React from "react";
import { Link } from "react-router";
import CATALOGO from "../../../data/modulos/catalog.json";
import { BotonImprimir } from "../../impresion/BotonImprimir.jsx";
import { Objeto } from "../../tres/index.jsx";
import { esperaHorno } from "../../tres/esperasSecciones.jsx";
import { diasParaRenovar, useCuotaIA } from "../../ui/CuotaIA.jsx";
import { Hoja, useAncho } from "../comun.jsx";
import { INTENTOS, NIVELES } from "./logica.js";
import { TAREAS } from "./tareas.js";
import { perezosaAdorno } from "../../../lib/perezosa.js";

const Horno = perezosaAdorno(() => import("./ObjetoHorno.jsx"));

/** Sin WebGL: el horno en silueta, con el fuego encendido o apagado */
function HornoPlano({ fase }) {
  return (
    <svg viewBox="0 0 300 330" className={`re34-gen__plano is-${fase}`}>
      <defs>
        <linearGradient id="hornoB" x1="0" x2="1"><stop offset="0" stopColor="#3d2212" /><stop offset=".35" stopColor="#c98a3c" /><stop offset=".7" stopColor="#7a4a1f" /><stop offset="1" stopColor="#2a160b" /></linearGradient>
        <radialGradient id="hornoF"><stop offset="0" stopColor="#ffe08a" /><stop offset=".5" stopColor="#ff7a1e" /><stop offset="1" stopColor="#8f1405" /></radialGradient>
      </defs>
      <ellipse cx="150" cy="312" rx="118" ry="13" fill="rgba(0,0,0,.45)" />
      <path d="M72 212q-22 34-6 62t-12 34h30q12-40 10-96zM228 212q22 34 6 62t12 34h-30q-12-40-10-96z" fill="url(#hornoB)" />
      <path d="M50 150q-36-42-10-72M250 150q36-42 10-72" fill="none" stroke="url(#hornoB)" strokeWidth="13" strokeLinecap="round" />
      <path d="M52 120h196q14 60-22 106-28 32-76 32t-76-32q-36-46-22-106z" fill="url(#hornoB)" />
      <path d="M78 104q4-60 72-66 68 6 72 66z" fill="url(#hornoB)" /><circle cx="150" cy="27" r="12" fill="#e0a848" /><rect x="58" y="102" width="184" height="16" rx="6" fill="#d99c46" />
      <g className="re34-gen__plano-fuego" fill="url(#hornoF)">{[92, 150, 208].map((x) => <path key={x} d={`M${x - 15} 232v-20q0-12 15-20 15 8 15 20v20z`} />)}<path d="M110 90q0-24 14-30 14 8 12 30zM164 90q-2-24 12-30 14 6 14 30z" /></g>
      <g fill="#f2c96a">{[0, 1, 2].map((k) => <rect key={k} x="120" y={138 + k * 13} width="60" height="7" rx="2" />)}{[70, 200].map((x) => [0, 1, 2].map((k) => <g key={x + "-" + k}><rect x={x} y={138 + k * 13} width="13" height="7" rx="2" /><rect x={x + 17} y={138 + k * 13} width="13" height="7" rx="2" /></g>))}</g>
    </svg>
  );
}

function Niveles({ nivel, setNivel, apagado }) {
  const mover = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = NIVELES[(NIVELES.indexOf(nivel) + d + 4) % 4];
    setNivel(n);
    e.currentTarget.querySelector(`[data-n="${n}"]`)?.focus();
  };
  return (
    <div className="re34-gen__niveles" role="radiogroup" aria-label="Nivel · 级别" onKeyDown={mover} style={{ "--i": NIVELES.indexOf(nivel) }}>
      {NIVELES.map((n) => (
        <button key={n} type="button" role="radio" data-n={n} aria-checked={n === nivel} aria-label={`Nivel ${n} · ${n} 级`} tabIndex={n === nivel ? 0 : -1} disabled={apagado} onClick={() => setNivel(n)}>{n}</button>
      ))}
    </div>
  );
}

/** Temas sacados de los títulos de las unidades del nivel; el botón enseña los siguientes. */
function Sugerencias({ nivel, tema, alElegir }) {
  const lista = React.useMemo(() => CATALOGO.filter((m) => m.nivel === nivel), [nivel]);
  const [desde, setDesde] = React.useState(0);
  React.useEffect(() => setDesde(0), [nivel]);
  const vistas = Array.from({ length: Math.min(4, lista.length) }, (_, i) => lista[(desde + i) % lista.length]);
  return (
    <div className="re34-gen__ideas">
      <div className="re34-gen__ideas-cab">
        <h3>Temas de las unidades {nivel} <span lang="zh">单元主题</span></h3>
        <button type="button" className="re34-gen__icono" onClick={() => setDesde((d) => (d + 4) % lista.length)} aria-label="Ver otros temas · 换一批"><ShuffleIcon size={18} aria-hidden="true" /></button>
      </div>
      <div className="re34-gen__ideas-lista" data-sin-volver>
        {vistas.map((m) => (
          <button key={m.numero} type="button" aria-pressed={tema === m.titulo} onClick={() => alElegir(m.titulo)}>
            <b>{m.titulo}</b><span lang="zh">{m.tituloChino}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Cuota() {
  const c = useCuotaIA(), dias = diasParaRenovar(c), nada = c.restantes === 0;
  return (
    <p className={`re34-gen__cuota ${nada ? "is-nada" : ""}`} role="status">
      <span className="re34-gen__brasas" aria-hidden="true">{Array.from({ length: c.limite }, (_, i) => <i key={i} className={i < c.restantes ? "on" : ""} />)}</span>
      <span>
        {nada ? "Sin usos de IA esta semana" : `${c.restantes} de ${c.limite} usos de IA`} <span lang="zh">{nada ? "本周AI已用完" : `本周还剩${c.restantes}次`}</span>
        <small>{nada ? `vuelven en ${dias} día${dias > 1 ? "s" : ""}` : `se renuevan en ${dias} día${dias > 1 ? "s" : ""}`} <span lang="zh">{dias}天后更新</span></small>
      </span>
    </p>
  );
}

function useSegundos(activo) {
  const [s, setS] = React.useState(0);
  React.useEffect(() => {
    if (!activo) return undefined;
    const t0 = Date.now(), id = setInterval(() => setS(Math.floor((Date.now() - t0) / 1000)), 500);
    setS(0);
    return () => clearInterval(id);
  }, [activo]);
  return s;
}

function Forjando({ forja }) {
  const { intento, que } = forja.paso, s = useSegundos(true);
  const pasos = [
    { es: "Pidiendo el examen a la IA", zh: "正在请AI出题", activo: que === "pedir" },
    { es: "Comprobando que esté completo", zh: "正在检查试卷是否完整", activo: que === "comprobar" },
  ];
  return (
    <div className="re34-gen__forjando">
      <p className="re34-gen__pie-tema"><b>{forja.nivel}</b> {forja.tema}</p>
      <ol>
        {pasos.map((p, i) => (
          <li key={p.es} className={p.activo ? "is-activo" : i === 0 && que === "comprobar" ? "is-hecho" : ""}>
            <i aria-hidden="true">{i === 0 && que === "comprobar" ? <CheckIcon size={16} /> : i + 1}</i>
            <span>{p.es}<span lang="zh">{p.zh}</span></span>
          </li>
        ))}
      </ol>
      <p className="re34-gen__reloj" aria-hidden="true"><b>{s}</b> s <span>· Intento {intento} de {INTENTOS} <span lang="zh">第{intento}次，共{INTENTOS}次</span></span></p>
      <p className="re34-oculto" role="status">{`Intento ${intento} de ${INTENTOS}. ${pasos.find((p) => p.activo).es} · ${pasos.find((p) => p.activo).zh}`}</p>
    </div>
  );
}

/** Lista de exámenes guardados: la misma en el panel de PC y en la hoja del móvil */
export function Historial({ historial, abrir, borrar }) {
  if (!historial.length) return (
    <div className="re34-gen__nada">
      <span aria-hidden="true">空</span>
      <p>Aún no has guardado ningún examen<span lang="zh">还没有保存的试卷，生成后点击“保存”。</span></p>
    </div>
  );
  return (
    <ul className="re34-gen__historial">
      {historial.map((e, i) => (
        <li key={e.id}>
          <button type="button" onClick={() => abrir(e)}>
            <b>{e.level}</b>
            <span>{e.theme}<small>{new Date(e.createdAt).toLocaleString()}</small></span>
          </button>
          <button type="button" className="re34-gen__icono" onClick={() => borrar(i)} aria-label={`Borrar ${e.theme} · 删除`}><Trash2Icon size={18} aria-hidden="true" /></button>
        </li>
      ))}
    </ul>
  );
}

export function Forja({ tema, setTema, nivel, setNivel, forja, historial, abrirGuardado, borrar, abrirExamen, guardar, guardado, fuente }) {
  const ancho = useAncho("(min-width: 1200px)");
  const [panel, setPanel] = React.useState(() => ancho && historial.length > 0);
  const [falta, setFalta] = React.useState(false);
  const campo = React.useRef(null), principal = React.useRef(null);
  const { estado } = forja, forjando = estado === "forja", hecho = estado === "hecho";
  const cambiarNivel = (n) => { setNivel(n); if (estado === "error") forja.limpiar(); };
  const cambiarTema = (t) => { setTema(t); setFalta(false); if (estado === "error") forja.limpiar(); };
  const generar = () => {
    if (!tema.trim()) { setFalta(true); campo.current?.focus(); return; }
    campo.current?.blur();
    forja.generar(tema, nivel);
  };
  // Al terminar, el botón principal pasa a ser «Abrir»: el foco va con él si se había perdido
  React.useEffect(() => { if (hecho && (document.activeElement === document.body || !document.activeElement)) principal.current?.focus({ preventScroll: true }); }, [hecho]);

  const i = NIVELES.indexOf(hecho || forjando ? forja.nivel : nivel);
  const valores = { nivel: i, tema: hecho || forjando ? forja.tema : tema, fase: estado, intento: forja.paso?.intento || 1 };
  const etiqueta = hecho ? "Horno abierto con tu examen. Abrir el examen · 打开试卷" : forjando ? "El horno está trabajando · 炉火正旺" : `Horno de los ocho trigramas, nivel ${nivel}. Pulsa para avivar el fuego; flechas para cambiar de nivel · 八卦炉，点击添火，方向键换级别`;
  const lista = <Historial historial={historial} abrir={(e) => { if (!ancho) setPanel(false); abrirGuardado(e); }} borrar={borrar} />;

  return (
    <div className={`re34 re34-gen gm-no-adapt is-${estado} ${panel && ancho ? "con-panel" : ""}`}>
      <div className="re34-gen__escena">
        <Objeto Pieza={Horno} clase="re34-horno" valores={valores} etiqueta={etiqueta} espera={esperaHorno(nivel, estado)} alternativa={<HornoPlano fase={estado} />} onPulsar={hecho ? abrirExamen : undefined}
          onPasar={(d) => { if (!forjando && !hecho) setNivel(NIVELES[(NIVELES.indexOf(nivel) + d + 4) % 4]); }} />
      </div>
      <header className="re34-gen__titulo">
        <h1>El horno de Laozi <span lang="zh">八卦炉</span></h1>
        {!forjando && !hecho && <p>Escribe un tema y saldrá un examen completo <span lang="zh">输入主题，生成完整的试卷</span></p>}
      </header>
      <button type="button" className="re34-gen__abrir-historial" aria-expanded={panel} aria-label={`Historial, ${historial.length} guardados · 历史`} onClick={() => setPanel((v) => !v)}>
        <HistoryIcon size={19} aria-hidden="true" /> <span>Historial <span lang="zh">历史</span></span> <b>{historial.length}</b>
      </button>

      <section className="re34-gen__mando" aria-label="Puesto de mando · 控制台">
        {forjando ? <Forjando forja={forja} /> : hecho ? (
          <div className="re34-gen__listo">
            <p className="re34-gen__listo-tit" role="status">Examen listo <span lang="zh">试卷出炉了</span></p>
            <p className="re34-gen__pie-tema"><b>{forja.nivel}</b> {forja.tema}</p>
            <ul>{TAREAS.map((t) => <li key={t.id}><i aria-hidden="true" lang="zh">{t.sello}</i><span>{t.es} <span lang="zh">{t.zh}</span></span><b>{t.cuantos(forja.examen)}</b></li>)}</ul>
            <button type="button" ref={principal} className="re34-principal" onClick={abrirExamen}>Abrir el examen · 打开试卷 <ArrowRightIcon size={19} aria-hidden="true" /></button>
            <div className="re34-gen__fila">
              <button type="button" className="re34-gen__sec" onClick={guardar} disabled={guardado}>{guardado ? <CheckIcon size={18} aria-hidden="true" /> : <SaveIcon size={18} aria-hidden="true" />} {guardado ? "Guardado · 已保存" : "Guardar · 保存"}</button>
              <BotonImprimir className="re34-gen__sec" fuente={fuente} />
              <button type="button" className="re34-gen__sec" onClick={() => { forja.limpiar(); setTema(""); }}>Otro tema · 换个主题</button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); generar(); }} noValidate>
            <label className={`re34-gen__campo ${falta ? "is-falta" : ""}`}>
              <span>Tema del examen <span lang="zh">考试主题</span></span>
              <input ref={campo} value={tema} onChange={(e) => cambiarTema(e.target.value)} placeholder="La comida · 食物" enterKeyHint="go" autoComplete="off" aria-invalid={falta} aria-describedby={falta ? "re34-gen-falta" : undefined} />
            </label>
            {falta && <p id="re34-gen-falta" className="re34-gen__aviso" role="alert">Escribe un tema · 请先输入主题</p>}
            <Niveles nivel={nivel} setNivel={cambiarNivel} />
            {estado === "error" && <p className="re34-gen__aviso" role="alert"><b>El horno se ha apagado <span lang="zh">炉火灭了</span></b>{forja.error}</p>}
            <button type="submit" className="re34-principal">{estado === "error" ? "Volver a intentarlo · 重试" : "Generar · 生成"}</button>
            <Sugerencias nivel={nivel} tema={tema} alElegir={cambiarTema} />
          </form>
        )}
        <footer className="re34-gen__pie">
          <Cuota />
          <Link className="re34-gen__auto" to="/examenes/generador"><ZapIcon size={17} aria-hidden="true" /> <span>Generador automático, al instante <span lang="zh">自动出题</span></span></Link>
        </footer>
      </section>

      {ancho ? panel && (
        <aside className="re34-gen__panel" aria-label="Historial · 历史">
          <header><h2>Historial generado <span lang="zh">生成历史</span></h2><button type="button" className="re34-gen__icono" onClick={() => setPanel(false)} aria-label="Cerrar historial · 关闭历史"><PanelRightCloseIcon size={19} aria-hidden="true" /></button></header>
          {lista}
        </aside>
      ) : <Hoja abierta={panel} alCerrar={() => setPanel(false)} titulo="Historial generado" tituloZh="生成历史" className="re34-gen-hoja">{lista}</Hoja>}
    </div>
  );
}
