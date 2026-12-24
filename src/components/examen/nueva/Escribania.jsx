import * as React from "react";
import { CheckIcon, ChevronRightIcon, GraduationCapIcon, TargetIcon } from "lucide-react";
import { useParams } from "react-router";
import TextoDele from "../../dele/TextoDele.jsx";
import { EstadoIA } from "../../ui/EstadoIA.jsx";
import { ReyMono, Rollo, Zh } from "./Marco.jsx";
import "../../../styles/v34-dele-nueva-vida.css";

// Prueba de escritura: se escribe sobre el pergamino pautado; el encargo y los puntos de la consigna, en el tablero.
const ACENTOS = "áéíóúüñ¿¡";
/** Tras un punto, un «¿» o al empezar, la letra del teclado va en mayúscula */
const empiezaFrase = (antes) => /(^|[.!?…]\s+|[¿¡]|\n\s*)$/.test(antes);
// Conectores por nivel, para enlazar las ideas (solo en práctica)
const CONECTORES = {
  A1: [["y", "和"], ["pero", "但是"], ["porque", "因为"], ["también", "也"], ["después", "然后"]],
  A2: [["además", "此外"], ["por eso", "所以"], ["primero", "首先"], ["luego", "然后"], ["al final", "最后"], ["cuando", "当……时"]],
  B1: [["sin embargo", "然而"], ["por un lado", "一方面"], ["por otro lado", "另一方面"], ["aunque", "虽然"], ["así que", "因此"], ["en mi opinión", "在我看来"]],
  B2: [["no obstante", "尽管如此"], ["por lo tanto", "因此"], ["en cuanto a", "关于"], ["es decir", "也就是说"], ["a pesar de", "尽管"], ["en conclusión", "总之"]],
};

/** Inserta donde está el cursor, sin perder el foco ni el «deshacer» del navegador */
function insertar(campo, letra, onValor) {
  if (!campo) return;
  campo.focus({ preventScroll: true });
  if (document.execCommand?.("insertText", false, letra)) return;
  const { selectionStart: a, selectionEnd: z, value } = campo;
  onValor(value.slice(0, a) + letra + value.slice(z));
  requestAnimationFrame(() => campo.setSelectionRange(a + letra.length, a + letra.length));
}

/** Lo que pide la tarea. Los puntos los marca el alumno: la app no comprueba si están escritos. */
export function Encargo({ tarea, marcados, onMarcar, audio, onRubrica, onModelo }) {
  const m = tarea.material;
  const datos = [["Situación", "情境", tarea.situacion], ["Para", "收件人", tarea.destinatario], ["Qué hay que hacer", "要求", tarea.proposito]].filter(([, , t]) => t);
  const puntos = tarea.puntosGuia || [];
  return (
    <div className="de34n-encargo">
      <div className="de34n-tablero">
        {tarea.instrucciones && <p>{tarea.instrucciones}</p>}
        {datos.map(([es, zh, t]) => (
          <React.Fragment key={es}>
            <small>{es} <Zh>{zh}</Zh></small>
            <p>{t}</p>
          </React.Fragment>
        ))}
      </div>
      {m && (m.contenido || audio) && (
        <div className="de34n-carta">
          <small>{m.tipo === "audio" ? "Estímulo oral" : "Texto de partida"} <Zh>{m.tipo === "audio" ? "听力材料" : "阅读材料"}</Zh></small>
          {m.contenido && <TextoDele texto={m.contenido} variante={m.tipo === "audio" ? "guion" : "compacto"} />}
          {audio}
        </div>
      )}
      {puntos.length > 0 && (
        <div className="de34n-puntos" role="group" aria-label="Puntos de la consigna · 写作要点">
          <small>Marca lo que ya has escrito <Zh>写完一项就勾选</Zh> <b>{puntos.filter((_p, i) => marcados(i)).length} de {puntos.length}</b></small>
          {puntos.map((p, i) => (
            <button key={i} type="button" aria-pressed={marcados(i)} onClick={() => onMarcar(i)}>
              <b>{marcados(i) ? <CheckIcon size={17} strokeWidth={3.4} aria-hidden="true" /> : i + 1}</b>
              <span>{p}</span>
            </button>
          ))}
        </div>
      )}
      <div className="de34n-ayudas">
        <EstadoIA />
        {onRubrica && <button type="button" className="de34n-ayudas-b" onClick={onRubrica}><TargetIcon size={17} aria-hidden="true" /> Rúbrica <Zh>评分标准</Zh></button>}
        {onModelo && <button type="button" className="de34n-ayudas-b" onClick={onModelo}><GraduationCapIcon size={17} aria-hidden="true" /> Modelo de respuesta <Zh>参考范文</Zh></button>}
      </div>
    </div>
  );
}

/** Sala ancha: a la izquierda del rollo, la rúbrica y el modelo */
export function PanelEscritura({ onRubrica, onModelo }) {
  return (
    <div className="de34n-lado">
      {(onRubrica || onModelo) && (
        <div className="de34n-panel">
          <p className="de34n-estado"><b>Ayudas <Zh>参考</Zh></b></p>
          {onRubrica && <button type="button" className="de34n-lac negra" onClick={onRubrica}><TargetIcon size={18} aria-hidden="true" /> <span>Rúbrica <Zh>评分标准</Zh></span></button>}
          {onModelo && <button type="button" className="de34n-lac negra" onClick={onModelo}><GraduationCapIcon size={18} aria-hidden="true" /> <span>Modelo <Zh>参考范文</Zh></span></button>}
        </div>
      )}
      <ReyMono />
    </div>
  );
}

export function PergaminoEscrito({ tareas, activa, onTarea, valor, onValor, etiqueta, onEncargo, hechos, puntos, modoExamen, conectores: propios }) {
  const campo = React.useRef(null);
  const [mayus, setMayus] = React.useState(() => empiezaFrase(valor));
  const mirarCursor = (e) => setMayus(empiezaFrase(e.target.value.slice(0, e.target.selectionStart)));
  // «Guardado» sale cuando se deja de escribir un momento
  const [escribe, setEscribe] = React.useState(false);
  React.useEffect(() => {
    if (!escribe) return;
    const t = window.setTimeout(() => setEscribe(false), 900);
    return () => window.clearTimeout(t);
  }, [escribe, valor]);
  const { level } = useParams();
  const conectores = propios || (modoExamen === false ? CONECTORES[String(level).toUpperCase()] : null);
  const poner = (palabra) => {
    const c = campo.current;
    const antes = c.value.slice(0, c.selectionStart);
    const frase = empiezaFrase(antes);
    insertar(c, `${antes && !/[\s¿¡(]$/.test(antes) ? " " : ""}${frase ? palabra[0].toUpperCase() + palabra.slice(1) : palabra} `, onValor);
  };
  return (
    <>
      <button type="button" className="de34n-pide" onClick={onEncargo} aria-haspopup="dialog">
        <span>
          <b>Qué tienes que escribir <Zh>写作要求</Zh></b>
          {puntos ? <small>{hechos} de {puntos} puntos marcados <Zh>要点</Zh></small> : null}
        </span>
        <ChevronRightIcon size={22} aria-hidden="true" />
      </button>
      <Rollo className="de34n-escrito" tabIndex={-1}>
        <div className="de34n-escribe">
          <div className="de34n-escribe-cab">
            {tareas.map((t, i) => (
              <button key={t.num} type="button" aria-current={i === activa ? "true" : undefined} onClick={() => onTarea(i)}>
                {t.nombre || <>Tarea {i + 1} <Zh>任务{i + 1}</Zh></>}{t.hecha && <CheckIcon size={16} strokeWidth={3.2} aria-label="corregida · 已批改" />}
              </button>
            ))}
            <small className="de34n-guarda" data-escribe={escribe || undefined}>{valor && !escribe ? <><CheckIcon size={15} strokeWidth={3.2} aria-hidden="true" /> Guardado <Zh>已保存</Zh></> : <>Se guarda solo <Zh>自动保存</Zh></>}</small>
          </div>
          <textarea ref={campo} value={valor} onChange={(e) => { onValor(e.target.value); setEscribe(true); }} onSelect={mirarCursor} placeholder="Escribe aquí tu texto en español… 在此用西班牙语写作…" aria-label={etiqueta} spellCheck={false} autoCapitalize="sentences" lang="es" />
          {conectores && (
            <div className="de34n-conectores" role="group" aria-label="Conectores para enlazar ideas · 连接词">
              {conectores.map(([es, zh]) => (
                <button key={es} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => poner(es)} aria-label={`Escribir «${es}»${zh ? ` · ${zh}` : ""}`}>
                  {es} {zh && <Zh>{zh}</Zh>}
                </button>
              ))}
            </div>
          )}
          <div className="de34n-acentos" role="group" aria-label="Letras del español · 西语字母">
            {[...(mayus ? ACENTOS.toUpperCase() : ACENTOS)].map((c) => (
              <button key={c} type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => insertar(campo.current, c, onValor)} aria-label={`Escribir ${c}`}>{c}</button>
            ))}
          </div>
        </div>
      </Rollo>
    </>
  );
}

/** Palabras escritas frente a las pedidas */
export function ReglaPalabras({ palabras, minimo, maximo, children }) {
  const tope = Math.max(1, (maximo || minimo || 60) * 1.25, palabras);
  const pct = (v) => `${Math.min(100, (v / tope) * 100)}%`;
  const [es, zh, tono] = minimo && palabras < minimo ? [`faltan ${minimo - palabras}`, "还差", "corto"] : maximo && palabras > maximo ? [`sobran ${palabras - maximo}`, "超出", "largo"] : ["extensión correcta", "字数合适", "bien"];
  return (
    <section className="de34n-atril de34n-palabras" data-tono={tono} aria-label="Palabras · 字数">
      <p className="de34n-num" aria-live="polite">
        <b>{palabras}</b>
        <span>{palabras === 1 ? "palabra" : "palabras"} <Zh>词</Zh><br /><em data-tono={tono}>{es} <Zh>{zh}</Zh></em></span>
      </p>
      <div className="de34n-regla" aria-hidden="true">
        <div>
          {minimo > 0 && <i className="meta" style={{ left: pct(minimo), width: `calc(${pct(maximo || minimo)} - ${pct(minimo)} + 3px)` }} />}
          <i className="lleva" style={{ width: pct(palabras) }} />
        </div>
        {minimo > 0 && tono === "bien" && <b className="de34n-justo" lang="zh-CN" translate="no">好</b>}
        {minimo > 0 && <em style={{ left: `clamp(42px, (${pct(minimo)} + ${pct(maximo || minimo)}) / 2, 100% - 42px)` }}>{minimo}{maximo && maximo !== minimo ? `–${maximo}` : ""} <Zh>词</Zh></em>}
      </div>
      {children}
    </section>
  );
}
