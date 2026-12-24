import * as React from "react";
import { BookOpenIcon, GlobeIcon, AlertTriangleIcon, MessageSquareQuoteIcon, Volume2Icon, TargetIcon, TrophyIcon, CheckIcon, XIcon } from "lucide-react";
import { loadModulePlus } from "../../lib/examGenerator.js";
import { speak } from "../../components/lesson/fx.js";
import { Desplegable } from "../../components/unidad/Traduccion.jsx";

function SpeakBtn({ text }) {
  return (
    <button type="button" className="un-lc-voz" onClick={() => speak(text)} aria-label="Escuchar · 听">
      <Volume2Icon size={16} />
    </button>
  );
}

function Section({ icon: Icon, title, zh, tono = "rojo", children }) {
  return (
    <section className={`un-lc-sec un-lc-sec--${tono}`}>
      <header className="un-lc-cab" data-doble="">
        <span className="un-lc-sello" aria-hidden="true">
          <Icon size={20} />
        </span>
        <div>
          <h3>{title}</h3>
          <div className="un-lc-zh zhx">{zh}</div>
        </div>
      </header>
      {children}
    </section>
  );
}

function Reading({ lectura, showChinese }) {
  const [respuestas, setRespuestas] = React.useState({});
  const [verZh, setVerZh] = React.useState(false);
  const terminado = Object.keys(respuestas).length === lectura.preguntas.length;
  const aciertos = lectura.preguntas.filter((preg, idx) => respuestas[idx] === preg.correcta).length;
  const texto = verZh || showChinese === "only" ? lectura.textoZh : lectura.texto;
  return (
    <div className="un-lc-lectura">
      <article className="un-lc-rollo">
        <div className="un-lc-rollo-cab" data-doble="">
          <div>
            <h4>{lectura.titulo}</h4>
            <div className="un-lc-zh zhx">{lectura.tituloZh}</div>
          </div>
          <div className="un-lc-acciones">
            <SpeakBtn text={lectura.texto} />
            <button type="button" className={`un-lc-chip ${verZh ? "on" : ""}`} aria-pressed={verZh} onClick={() => setVerZh((v) => !v)}>
              {verZh ? "Español" : "中文"}
            </button>
          </div>
        </div>
        <div className="un-lc-texto" lang={verZh ? "zh" : "es"}>
          {String(texto || "").split(/\n+/).filter(Boolean).map((parrafo, idx) => (
            <p key={idx}>{parrafo}</p>
          ))}
        </div>
      </article>
      <div className="un-lc-preguntas">
        {lectura.preguntas.map((preg, idx) => (
          <div key={idx} className="un-lc-preg">
            <div className="un-lc-preg-txt" data-doble="">
              <span className="un-lc-num">{idx + 1}</span>
              <div>
                {preg.pregunta}
                <div className="un-lc-zh zhx">{preg.preguntaZh}</div>
              </div>
            </div>
            {preg.opciones.map((opcion, j) => {
              const elegida = respuestas[idx] === j;
              let estado = "";
              if (respuestas[idx] !== undefined) {
                if (j === preg.correcta) estado = "bien";
                else if (elegida) estado = "mal";
              }
              return (
                <button key={j} type="button" className={`un-lc-op ${estado}`} disabled={respuestas[idx] !== undefined} onClick={() => setRespuestas((r) => ({ ...r, [idx]: j }))}>
                  <span className="un-lc-letra">{"ABCD"[j]}</span>
                  <span>{opcion}</span>
                  {estado === "bien" && <CheckIcon size={18} className="un-lc-marca" />}
                  {estado === "mal" && <XIcon size={18} className="un-lc-marca" />}
                </button>
              );
            })}
            {respuestas[idx] !== undefined && <Desplegable es="Explicación">{preg.explicacionZh}</Desplegable>}
          </div>
        ))}
        {terminado && (
          <div className={`un-lc-total ${aciertos === lectura.preguntas.length ? "ok" : ""}`}>
            <TrophyIcon size={16} /> {aciertos}/{lectura.preguntas.length} correctas · 答对
          </div>
        )}
      </div>
    </div>
  );
}

function Gaps({ huecos }) {
  const [valores, setValores] = React.useState({});
  const [corregido, setCorregido] = React.useState(false);
  const norm = (s) => String(s || "").trim().toLowerCase();
  return (
    <div className="un-lc-huecos">
      {huecos.map((hueco, idx) => {
        const [antes, despues] = hueco.frase.split("___");
        const bien = norm(valores[idx]) === norm(hueco.respuesta);
        return (
          <div key={idx} className="un-lc-hueco">
            <div className="un-lc-hueco-frase">
              <span className="un-lc-num">{idx + 1}</span>
              <span>
                {antes}
                <input
                  className={`un-lc-input ${corregido ? (bien ? "bien" : "mal") : ""}`}
                  value={valores[idx] || ""}
                  onChange={(e) => setValores((v) => ({ ...v, [idx]: e.target.value }))}
                  style={{ width: Math.max(96, hueco.respuesta.length * 13 + 24) }}
                  aria-label={`Hueco ${idx + 1}`}
                  autoCapitalize="off"
                  autoComplete="off"
                />
                {despues}
                {corregido && !bien && <b className="un-lc-sol">→ {hueco.respuesta}</b>}
              </span>
            </div>
            <Desplegable es="Pista">{hueco.pistaZh}</Desplegable>
          </div>
        );
      })}
      <div className="un-lc-botones">
        <button type="button" className="un-lc-btn" onClick={() => setCorregido(true)}>
          Corregir · 检查
        </button>
        {corregido && (
          <button
            type="button"
            className="un-lc-btn ghost"
            onClick={() => {
              setValores({});
              setCorregido(false);
            }}
          >
            Reintentar · 再试一次
          </button>
        )}
      </div>
    </div>
  );
}

// plusClase: contenido extra ya filtrado para la clase actual (lo pasa UnitPage); si no llega, se carga el de toda la unidad
// Una parte a la vez: se eligen en la fila de arriba, en vez de una columna sin fin
export default function ModuloDescubre({ numero, showChinese, plus: plusClase }) {
  const [elegida, setElegida] = React.useState(null);
  const [plusUnidad, setPlusUnidad] = React.useState(undefined);
  React.useEffect(() => {
    if (plusClase) return;
    setPlusUnidad(undefined);
    loadModulePlus(numero).then(setPlusUnidad, () => setPlusUnidad(null));
  }, [numero, plusClase]);
  const plus = plusClase || plusUnidad;

  if (plus === undefined) return <div className="ui-empty">Cargando… · 加载中…</div>;
  if (!plus) return <div className="ui-empty">Contenido extra próximamente. · 即将推出</div>;

  const partes = [
    plus.lectura && { id: "lectura", es: "Lectura", zh: "阅读" },
    plus.frases?.length > 0 && { id: "frases", es: "Frases", zh: "句子" },
    plus.errores?.length > 0 && { id: "errores", es: "Errores", zh: "常见错误" },
    plus.huecos?.length > 0 && { id: "huecos", es: "Completa", zh: "填空" },
    plus.cultura && { id: "cultura", es: "Cultura", zh: "文化" },
    plus.pronunciacion && { id: "pronunciacion", es: "Pronunciación", zh: "发音" },
    (plus.objetivos?.length > 0 || plus.reto) && { id: "objetivos", es: "Objetivos", zh: "目标" },
  ].filter(Boolean);
  const parte = partes.some((x) => x.id === elegida) ? elegida : partes[0]?.id;

  return (
    <div className="un-lc gm-no-adapt">
      <nav className="un-lc-partes" aria-label="Lectura y cultura · 阅读与文化">
        {partes.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === parte} onClick={() => setElegida(x.id)}>
            {x.es} <span lang="zh">{x.zh}</span>
          </button>
        ))}
      </nav>

      {parte === "objetivos" && plus.objetivos?.length > 0 && (
        <Section icon={TargetIcon} title="Al terminar este módulo podrás…" zh="学完本模块，你将能够……" tono="jade">
          <ul className="un-lc-objetivos">
            {plus.objetivos.map((obj, idx) => (
              <li key={idx} data-doble="">
                <CheckIcon size={18} className="un-lc-marca" />
                <div>
                  <b>{obj.es}</b>
                  <div className="un-lc-zh zhx">{obj.zh}</div>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {parte === "lectura" && (
        <Section icon={BookOpenIcon} title="Lectura · comprensión" zh="阅读理解">
          <Reading lectura={plus.lectura} showChinese={showChinese} />
        </Section>
      )}

      {parte === "errores" && (
        <Section icon={AlertTriangleIcon} title="Errores típicos de sinohablantes" zh="中国学生常见错误">
          <div className="un-lc-errores">
            {plus.errores.map((err, idx) => (
              <div key={idx} className="un-lc-error">
                <div className="un-lc-mal">
                  <XIcon size={16} className="un-lc-marca" />
                  <s>{err.incorrecto}</s>
                </div>
                <div className="un-lc-bien">
                  <CheckIcon size={16} className="un-lc-marca" />
                  <b>{err.correcto}</b>
                  <SpeakBtn text={err.correcto} />
                </div>
                <Desplegable es="Explicación">{err.explicacionZh}</Desplegable>
              </div>
            ))}
          </div>
        </Section>
      )}

      {parte === "frases" && (
        <Section icon={MessageSquareQuoteIcon} title="Frases para la vida real" zh="实用句子" tono="oro">
          <div className="un-lc-frases">
            {plus.frases.map((frase, idx) => (
              <div key={idx} className="un-lc-frase" data-doble="">
                <div>
                  <b>{frase.es}</b>
                  <div className="un-lc-zh zhx">{frase.zh}</div>
                  {frase.situacion && <span className="un-lc-situ zhx">{frase.situacion}</span>}
                </div>
                <SpeakBtn text={frase.es} />
              </div>
            ))}
          </div>
        </Section>
      )}

        {parte === "cultura" && (
          <Section icon={GlobeIcon} title={plus.cultura.titulo} zh={plus.cultura.tituloZh} tono="jade">
            <p className="un-lc-parrafo">{plus.cultura.texto}</p>
            <Desplegable es="Traducción">{plus.cultura.textoZh}</Desplegable>
            {plus.cultura.comparacionChina && (
              <div className="un-lc-china">
                <b>🇨🇳 China · 中国</b>
                {plus.cultura.comparacionChina}
              </div>
            )}
          </Section>
        )}
        {parte === "pronunciacion" && (
          <Section icon={Volume2Icon} title={`Pronunciación: ${plus.pronunciacion.foco}`} zh="发音重点" tono="oro">
            <Desplegable es="Consejo">{plus.pronunciacion.consejoZh}</Desplegable>
            <div className="un-lc-palabras">
              {plus.pronunciacion.palabras?.map((palabra) => (
                <button key={palabra} type="button" className="un-lc-chip" onClick={() => speak(palabra)}>
                  <Volume2Icon size={14} /> {palabra}
                </button>
              ))}
            </div>
          </Section>
        )}

      {parte === "huecos" && (
        <Section icon={TargetIcon} title="Completa las frases" zh="填空练习">
          <Gaps huecos={plus.huecos} />
        </Section>
      )}

      {parte === "objetivos" && plus.reto && (
        <section className="un-lc-reto">
          <span className="un-lc-reto-sello" aria-hidden="true" translate="no">挑战</span>
          <div>
            <small>
              <TrophyIcon size={14} /> Reto final · 最终挑战
            </small>
            <b>{plus.reto.es}</b>
            <div className="un-lc-zh zhx">{plus.reto.zh}</div>
          </div>
        </section>
      )}
    </div>
  );
}
