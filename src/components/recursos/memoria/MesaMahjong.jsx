// v34 · «La mesa de mahjong»: la palabra que toca es una ficha; se voltea, se contesta y encaja en la muralla de su caja.
import * as React from "react";
import { Link } from "react-router";
import { BookOpenIcon, CheckIcon, DownloadIcon, LayersIcon, LibraryIcon, SearchIcon, Trash2Icon, Volume2Icon, XIcon } from "lucide-react";
import { sfx, speak } from "../../lesson/fx.js";
import { vibrar } from "../../../lib/appNativo.js";
import { SRS_BOX_LABELS_ES as CAJA_ES, SRS_BOX_LABELS_ZH as CAJA_CN } from "../../../lib/srs.js";
import { Objeto, puede3d } from "../../tres/index.jsx";
import { Hoja, sinMovimiento, useAncho } from "../comun.jsx";
import { ANCHA, medidas, repartoMano } from "./medidas.js";
import { MesaPlana } from "./MesaPlana.jsx";
import { perezosaAdorno } from "../../../lib/perezosa.js";

const Mesa = perezosaAdorno(() => import("./ObjetoMesa.jsx"));
const ULTIMA = CAJA_ES.length - 1;
const norma = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const cuando = (caja) => (caja === 0 ? ["ahora mismo", "马上"] : caja === ULTIMA ? ["dominada", "已掌握"] : [`en ${CAJA_ES[caja]}`, `${CAJA_CN[caja]}后`]);

const PASOS = [["Guarda palabras con el corazón", "点爱心收藏单词"], ["Te las pregunto antes de que las olvides", "在你快忘记时提醒复习"], ["Cada acierto las sube de caja: 1, 3, 7, 14 y 30 días", "答对就升一盒：1、3、7、14、30天"]];
const Pasos = ({ activo = -1 }) => <ol className="re34-mem__pasos">{PASOS.map(([es, zh], i) => <li key={es} className={i === activo ? "is-ya" : ""}><i aria-hidden="true">{i + 1}</i><span>{es}<span lang="zh">{zh}</span></span></li>)}</ol>;

/** Mesa vacía: una ficha de muestra enseña el ciclo (se pregunta, se voltea y sube de caja). No toca los datos del alumno. */
function useMuestra(activa) {
  const [d, setD] = React.useState({ fase: 0, caja: 0, n: 0, sola: true });
  const pasa = (q, sola) => {
    if (q.fase === 0) return { ...q, fase: 1, sola };
    if (q.fase === 1 && !sinMovimiento()) return { ...q, fase: 2, sola };
    const caja = q.caja >= ULTIMA - 1 ? 0 : q.caja + 1;
    return { fase: 0, caja, n: q.n + 1, sola: caja > 0 && sola }; // al dominarla, descansa hasta que la toquen
  };
  React.useEffect(() => {
    if (!activa || !d.sola || sinMovimiento()) return undefined;
    const t = setTimeout(() => setD((q) => pasa(q, true)), [d.n ? 1900 : 3200, 1900, d.caja === ULTIMA - 1 ? 3400 : 1900][d.fase]);
    return () => clearTimeout(t);
  }, [activa, d]);
  return [d, () => setD((q) => pasa(q, true))];
}

/** Próximos días con repaso y cuántas palabras trae cada uno, según las fechas guardadas. */
function agenda(tarjetas) {
  const dia = (n) => new Date(n).setHours(0, 0, 0, 0), hoy = dia(Date.now()), dias = new Map();
  for (const t of tarjetas) if (t.nextReview > Date.now()) { const d = Math.round((dia(t.nextReview) - hoy) / 864e5); dias.set(d, (dias.get(d) || 0) + 1); }
  return [...dias].sort((a, b) => a[0] - b[0]).slice(0, 5).map(([d, n]) => ({ d, n, es: d === 0 ? "hoy" : d === 1 ? "mañana" : `en ${d} días`, zh: d === 0 ? "今天" : d === 1 ? "明天" : `${d}天后` }));
}

/** Cuándo toca el próximo repaso y cuántas palabras trae, según las fechas guardadas. */
function proximo(tarjetas) {
  const futuras = tarjetas.map((t) => t.nextReview).filter((n) => n > Date.now()).sort((a, b) => a - b);
  if (!futuras.length) return null;
  const dia = (n) => new Date(n).setHours(0, 0, 0, 0), d = Math.round((dia(futuras[0]) - dia(Date.now())) / 864e5), n = futuras.filter((f) => dia(f) === dia(futuras[0])).length;
  const hora = new Date(futuras[0]).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  return { es: `${d === 0 ? `hoy a las ${hora}` : d === 1 ? "mañana" : `en ${d} días`}, ${n} ${n === 1 ? "palabra" : "palabras"}`, zh: `${d === 0 ? `今天${hora}` : d === 1 ? "明天" : `${d}天后`}，${n}个单词` };
}

function Lista({ tarjetas, pendientes, actual, vista, favoritosNuevos, onImportar, onQuitar, stats }) {
  const [q, setQ] = React.useState("");
  const f = norma(q.trim()), por = new Set(pendientes.map((t) => t.word));
  // Mientras quede algo por repasar, su significado no se enseña aquí (ni se encuentra buscando en chino): sería leer la respuesta
  const oculta = (t) => por.has(t.word) && !(vista && t.word === actual?.word);
  const lista = f ? tarjetas.filter((t) => norma(t.word).includes(f) || (!oculta(t) && String(t.chinese).includes(q.trim()))) : tarjetas;
  return (
    <>
      {tarjetas.length > 0 && (
        <p className="re34-mem__cifras">
          <span><b>{stats.due}</b> por repasar <span lang="zh">待复习</span></span><span><b>{stats.learning}</b> aprendiendo <span lang="zh">学习中</span></span><span><b>{stats.mastered}</b> dominadas <span lang="zh">已掌握</span></span>
        </p>
      )}
      {tarjetas.length > 0 && (
        <label className="re34-mem__buscar">
          <SearchIcon size={18} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar palabra · 搜索单词" aria-label="Buscar palabra · 搜索单词" />
        </label>
      )}
      {favoritosNuevos > 0 && tarjetas.length > 0 && (
        <button type="button" className="re34-mem__importar" onClick={onImportar}><DownloadIcon size={18} aria-hidden="true" /> Añadir favoritos · 导入收藏 ({favoritosNuevos})</button>
      )}
      {tarjetas.length === 0 ? (
        <div className="re34-mem__nada">
          <p>Aquí verás cada palabra y la caja en la que está. <span lang="zh">这里会显示你的单词和所在的复习盒。</span></p>
          <Pasos />
        </div>
      ) : (
        <ul className="re34-mem__lista">
          {lista.map((t) => (
            <li key={t.word}>
              <button type="button" className="re34-mem__oir" onClick={() => speak(t.word)} aria-label={`Escuchar ${t.word} · 听`}><Volume2Icon size={19} aria-hidden="true" /></button>
              <div>
                <b lang="es">{t.word}</b>
                {oculta(t) ? <span className="re34-mem__tapado">Por repasar <span lang="zh">待复习</span></span> : <span lang="zh">{t.chinese}</span>}
              </div>
              <em className={t.box === ULTIMA ? "is-jade" : ""}>{CAJA_ES[t.box]}<span lang="zh">{CAJA_CN[t.box]}</span></em>
              <button type="button" className="re34-mem__quitar" onClick={() => onQuitar(t.word)} aria-label={`Quitar ${t.word} · 删除`}><Trash2Icon size={18} aria-hidden="true" /></button>
            </li>
          ))}
          {!lista.length && <li className="re34-mem__sin">No hay ninguna palabra con «{q}». <span lang="zh">没有找到这个单词。</span></li>}
        </ul>
      )}
    </>
  );
}

export function MesaMahjong({ stats, pendientes, tarjetas, porCaja, favoritosNuevos, aviso, onResponder, onImportar, onQuitar }) {
  const pc = useAncho("(min-width: 768px)");
  const actual = pendientes[0] || null;
  const [vuelta, setVuelta] = React.useState(false);
  const [vista, setVista] = React.useState(false); // ya se ha visto el significado: se puede contestar
  const [hechas, setHechas] = React.useState([]); // [{ es, caja, ok }] de esta sesión, en orden
  const [ultima, setUltima] = React.useState(null);
  const [hoja, setHoja] = React.useState(""); // "" | "palabras" | "sesion"
  const [caja, setCaja] = React.useState({ w: 0, h: 0, r: 190 });
  const escena = React.useRef(null), mandos = React.useRef(null), rotulos = React.useRef(null);

  // Hueco de la mesa y alto de los mandos: la escena se coloca con estos dos datos
  React.useLayoutEffect(() => {
    const medir = () => setCaja((c) => { const n = { w: escena.current.clientWidth, h: escena.current.clientHeight, r: Math.ceil(mandos.current.offsetHeight / 4) * 4 }; return n.w === c.w && n.h === c.h && n.r === c.r ? c : n; });
    const ro = new ResizeObserver(medir);
    ro.observe(escena.current); ro.observe(mandos.current);
    medir();
    return () => ro.disconnect();
  }, []);

  const destino = (sabia) => (actual ? Math.max(0, Math.min(ULTIMA, actual.box + (sabia ? 1 : -1))) : 0);
  const fin = !actual && hechas.length > 0 && stats.total > 0;
  const honor = !actual && !fin && stats.total ? "發" : null, vacia = !actual && !stats.total;
  const [demo, avanzar] = useMuestra(vacia);
  const id = actual ? `${actual.word}#${hechas.length}` : honor;
  const palabra = actual?.word;
  React.useEffect(() => { setVuelta(false); setVista(false); }, [palabra]);

  const girar = () => { vibrar("toque"); if (vacia) { avanzar(); return; } setVuelta((g) => !g); if (actual) setVista(true); };
  const responder = (sabia) => {
    if (!actual || !vista) return;
    const a = destino(sabia);
    setUltima({ id, a, ok: sabia, n: hechas.length });
    setHechas((h) => [...h, { es: actual.word, zh: actual.chinese, caja: a, ok: sabia }]);
    setVuelta(false); setVista(false);
    vibrar(sabia ? "ok" : "toque");
    onResponder(actual.word, sabia);
  };
  // El dedo (o ← →): derecha = la sabía, izquierda = no; sin haberla visto, primero se le da la vuelta
  const pasar = (d) => { if (!actual) return; if (!vista) girar(); else responder(d > 0); };
  const tirar = (x) => { const n = escena.current; n?.style.setProperty("--si", Math.max(0, x).toFixed(2)); n?.style.setProperty("--no", Math.max(0, -x).toFixed(2)); };
  const sonar = (que, a) => {
    if (que !== "encaja" || vacia) return;
    sfx("tap");
    const li = rotulos.current?.children[a];
    if (li && !sinMovimiento()) li.animate([{ transform: "translateX(-50%) scale(1)" }, { transform: "translateX(-50%) scale(1.22)", color: "#ffe08a" }, { transform: "translateX(-50%) scale(1)" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
  };

  const atajos = React.useRef(null);
  atajos.current = { girar: () => actual && girar(), pasar, responder, oir: () => actual && speak(actual.word) };
  React.useEffect(() => {
    const alPulsar = (e) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open], [aria-modal=true]") || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.key === " ") { if (!e.target.closest?.("button, a")) { e.preventDefault(); atajos.current.girar(); } }
      else if (e.key === "1" || e.key === "ArrowLeft") atajos.current.responder(false);
      else if (e.key === "2" || e.key === "ArrowRight") atajos.current.responder(true);
      else if (e.key === "a" || e.key === "A") atajos.current.oir();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);

  // Sin escena 3D (o con movimiento reducido) el gesto lo recoge la propia pantalla
  const dedo = React.useRef(null);
  const gesto = puede3d() && !sinMovimiento() ? {} : {
    onPointerDown: (e) => { dedo.current = e.clientX; },
    onPointerUp: (e) => { const dx = e.clientX - (dedo.current ?? e.clientX); dedo.current = null; if (Math.abs(dx) > 60) { pasar(Math.sign(dx)); e.currentTarget.dataset.arrastre = "1"; setTimeout(() => delete escena.current?.dataset.arrastre, 60); } },
    onClickCapture: (e) => { if (e.currentTarget.dataset.arrastre) { e.stopPropagation(); e.preventDefault(); } },
  };

  // En ancho, sin sesión, los textos van a los lados y la ficha se queda con todo el alto
  const ancha = caja.w >= ANCHA, lados = ancha && !actual && !fin, reserva = lados ? 26 : caja.r;
  const m = caja.w ? medidas(caja.w, caja.h, reserva, fin) : null;
  const ultimas = fin ? hechas.filter((h, i) => !hechas.slice(i + 1).some((g) => g.es === h.es)).sort((a, b) => a.ok - b.ok) : []; // las falladas, primero
  const mano = m && fin ? ultimas.slice(0, repartoMano(m, ultimas.length).muestra) : [];
  const muestra = vacia ? { id: `muestra#${demo.n}`, es: "hola", zh: "你好", caja: demo.caja, demo: true, cae: demo.caja === 0 } : null;
  const carta = actual ? { id, es: actual.word, zh: actual.chinese, caja: actual.box } : honor ? { id: honor, honor } : vacia && demo.fase < 2 ? muestra : null;
  // la ficha de muestra se ve en su caja, pero los contadores siguen siendo los del alumno
  const cajas = vacia ? porCaja.map((n, i) => n + (i === demo.caja + (demo.fase === 2 ? 1 : 0) ? 1 : 0)) : porCaja;
  const girada = vacia ? demo.fase === 1 : vuelta;
  const valores = { carta, vuelta: girada, vista, cajas, ultima: vacia ? { id: muestra.id, a: demo.caja + 1 } : ultima, fin, mano, reserva, alTirar: tirar, alSonar: sonar, alCruzar: (si) => rotulos.current?.classList.toggle("is-aparte", si) };
  const sabidas = hechas.filter((h) => h.ok).length, prox = !actual && stats.total ? proximo(tarjetas) : null;
  const proximos = lados && stats.total ? agenda(tarjetas) : [];
  const lista = <Lista {...{ tarjetas, pendientes, actual, vista, favoritosNuevos, onImportar, onQuitar, stats }} />;

  const resp = (ok) => {
    const [es, zh] = cuando(destino(ok));
    return (
      <button type="button" className={`re34-mem__resp ${ok ? "is-si" : "is-no"}`} onClick={() => responder(ok)}>
        {ok ? <CheckIcon size={24} aria-hidden="true" /> : <XIcon size={24} aria-hidden="true" />}
        <span><b>{ok ? "Lo sabía" : "No lo sabía"} <span lang="zh">{ok ? "记得" : "忘了"}</span></b><small>{es} <span lang="zh">{zh}</span></small></span>
        <kbd aria-hidden="true">{ok ? 2 : 1}</kbd>
      </button>
    );
  };

  return (
    <div className={`re34 re34-mem gm-no-adapt ${ancha ? "is-ancha " : ""}${fin ? "is-fin" : actual ? "is-sesion" : "is-libre"}`}>
      <section className="re34-mem__mesa" ref={escena} aria-label="Mesa de repaso · 复习桌" style={ancha ? { "--lado": `${m.yRotulo + 74}px` } : undefined} {...gesto}>
        {m && (
          <Objeto key={pc ? "pc" : "movil"} Pieza={Mesa} clase="re34-mesa" valores={valores} onPulsar={girar} onPasar={pasar}
            alternativa={<MesaPlana m={m} cajas={cajas} carta={carta} vuelta={girada} mano={mano} />}
            etiqueta={actual ? (vuelta ? `${actual.word}: ${actual.chinese}. Girar la ficha · 翻面` : `${actual.word}. Girar la ficha para ver el significado · 翻面看意思`) : honor ? "Ficha de honor. Girar · 翻面" : vacia ? `Ficha de ejemplo: ${muestra.es}, ${muestra.zh}. Tócala para ver el siguiente paso · 示例牌，点击看下一步` : "Las fichas de esta sesión · 本次复习的牌"} />
        )}
        <header className="re34-mem__cab">
          <h1>Repaso <span lang="zh">间隔重复记忆</span></h1>
          {actual && <p><b>{pendientes.length}</b> <span>para hoy <span lang="zh">今天还剩{pendientes.length}个</span></span></p>}
          <button type="button" onClick={() => setHoja("palabras")} aria-haspopup="dialog" aria-label={`Tus palabras: ${stats.total} · 你的单词`}><LayersIcon size={19} aria-hidden="true" /> <span>{pc ? "Tus palabras " : "Palabras"}<span lang="zh">{pc ? "你的单词" : "单词"}</span></span> <b>{stats.total}</b></button>
        </header>
        <ol className="re34-mem__cajas" ref={rotulos} aria-label="Cajas de repaso · 复习盒" style={m ? { top: m.yRotulo } : undefined}>
          {porCaja.map((n, i) => (
            <li key={i} className={`${n ? "" : "is-vacia"}${actual?.box === i ? " is-actual" : ""}`} style={m ? { left: m.xs[i], width: m.paso } : undefined}>
              <b>{n}</b><span>{CAJA_ES[i]}</span><span lang="zh">{CAJA_CN[i]}</span>
            </li>
          ))}
        </ol>
        {vacia && m && (() => {
          // el cartel acompaña a la ficha: en la regla o en la caja a la que ha subido
          const c = Math.min(ULTIMA, demo.caja + 1), en = demo.fase === 2;
          return <p className="re34-mem__ejemplo" style={{ left: en ? Math.max(62, Math.min(m.w - 62, m.xs[c] - m.paso * 0.16)) : m.w / 2, top: en ? m.yMuro - (m.chica ? 8 : m.paso * 0.12 * m.fil - 8) : m.yBase - (m.chica ? 3 : 10) }}>Ejemplo · <span lang="zh">示例</span></p>;
        })()}

        <div className="re34-mem__mandos" ref={mandos}>
          {actual ? (
            <>
              <div className="re34-mem__palabra">
                <button type="button" className="re34-mem__oir" onClick={() => speak(actual.word)} aria-label={`Escuchar ${actual.word} · 听`}><Volume2Icon size={23} aria-hidden="true" /></button>
                <p aria-live="polite">
                  <b lang="es">{actual.word}</b>
                  {vista ? <span className="re34-mem__zh" lang="zh">{actual.chinese}</span> : <small>¿Qué significa? <span lang="zh">先想一想意思</span></small>}
                </p>
              </div>
              <div className="re34-mem__botones">
                {vista ? !ancha && <>{resp(false)}{resp(true)}</> : (
                  <button type="button" className="re34-principal" onClick={girar}>Ver el significado · 显示意思 <kbd aria-hidden="true">Espacio 空格</kbd></button>
                )}
              </div>
            </>
          ) : (
            <div className="re34-mem__texto" key={fin ? "fin" : honor}>
              <h2>{fin ? <><i lang="zh" translate="no">胡了！</i> ¡Mesa limpia! <span lang="zh">全部复习完成</span></> : stats.total ? <>¡Todo al día! <span lang="zh">全部复习完成</span></> : favoritosNuevos ? <>Ya tienes palabras para jugar <span lang="zh">你有收藏的单词</span></> : <>La mesa está vacía <span lang="zh">还没有单词</span></>}</h2>
              {fin && <div className="re34-mem__cuenta"><span className="is-si"><CheckIcon size={17} aria-hidden="true" /> {sabidas} {sabidas === 1 ? "sabida" : "sabidas"} <span lang="zh">记得</span></span>{hechas.length > sabidas && <span className="is-no"><XIcon size={17} aria-hidden="true" /> {hechas.length - sabidas} {hechas.length - sabidas === 1 ? "fallada" : "falladas"} <span lang="zh">忘了</span></span>}{ultimas.length > mano.length && <button type="button" onClick={() => setHoja("sesion")} aria-haspopup="dialog">Ver las {ultimas.length} <span lang="zh">查看全部</span></button>}</div>}
              {stats.total ? (
                prox && !proximos.length && <p>Próximo repaso: {prox.es}. <span lang="zh">下次复习：{prox.zh}。</span></p>
              ) : favoritosNuevos ? (
                <p>Tienes {favoritosNuevos} en favoritos. Ponlas en la mesa y empieza. <span lang="zh">收藏里有{favoritosNuevos}个单词，放到桌上开始复习吧。</span></p>
              ) : (
                <p>Guarda palabras con el corazón y te las preguntaré justo antes de que las olvides. <span lang="zh">收藏单词，系统会在你快忘记时提醒复习。</span></p>
              )}
              <div className="re34-mem__botones">
                {favoritosNuevos > 0 ? <button type="button" className="re34-principal" onClick={onImportar}><DownloadIcon size={19} aria-hidden="true" /> {stats.total ? "Añadir" : "Repasar"} favoritos · 导入收藏 ({favoritosNuevos})</button> : <Link to="/diccionarios" className="re34-principal"><BookOpenIcon size={19} aria-hidden="true" /> Diccionario · 词典</Link>}
                {favoritosNuevos > 0 && <Link to="/diccionarios" className="re34-mem__otro" aria-label="Diccionario · 词典"><BookOpenIcon size={19} aria-hidden="true" /> <span>Diccionario · 词典</span></Link>}
                <Link to="/modulos" className="re34-mem__otro" aria-label="Unidades · 单元"><LibraryIcon size={19} aria-hidden="true" /> <span>Unidades · 单元</span></Link>
              </div>
              {vacia && pc && !ancha && <Pasos activo={demo.fase === 2 ? 2 : 1} />}
            </div>
          )}
        </div>
        {ancha && actual && vista && <div className="re34-mem__lados" key={id}>{resp(false)}{resp(true)}</div>}
        {lados && (vacia ? <aside className="re34-mem__lado"><h2>Así funciona <span lang="zh">玩法</span></h2><Pasos activo={demo.fase === 2 ? 2 : 1} /></aside> : proximos.length > 0 && (
          <aside className="re34-mem__lado"><h2>Próximos repasos <span lang="zh">接下来的复习</span></h2>
            <ul className="re34-mem__agenda">{proximos.map((p) => <li key={p.d}><b>{p.n}</b><span>{p.es} <span lang="zh">{p.zh}</span></span></li>)}</ul></aside>
        ))}
        <p className="re34-mem__aviso" role="status" data-hay={aviso ? "" : undefined}>{aviso}</p>
      </section>
      <Hoja abierta={hoja === "palabras"} alCerrar={() => setHoja("")} titulo={`Tus palabras (${stats.total})`} tituloZh="你的单词" className="re34-mem-hoja">{lista}</Hoja>
      <Hoja abierta={hoja === "sesion"} alCerrar={() => setHoja("")} titulo={`Esta sesión (${ultimas.length})`} tituloZh="本次复习" className="re34-mem-hoja">
        <ul className="re34-mem__lista">
          {ultimas.map((h) => <li key={h.es}><span className={`re34-mem__marca ${h.ok ? "is-si" : "is-no"}`} role="img" aria-label={h.ok ? "Sabida · 记得" : "Fallada · 忘了"}>{h.ok ? <CheckIcon size={20} /> : <XIcon size={20} />}</span><div><b lang="es">{h.es}</b><span lang="zh">{h.zh}</span></div><em className={h.caja === ULTIMA ? "is-jade" : ""}>{CAJA_ES[h.caja]}<span lang="zh">{CAJA_CN[h.caja]}</span></em></li>)}
        </ul>
      </Hoja>
    </div>
  );
}
