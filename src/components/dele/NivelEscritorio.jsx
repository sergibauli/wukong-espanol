// Nivel (#/oficial/A2) en ordenador y tableta: modelos en rejilla y, con sitio (≥ 1280 px), vista previa al lado.
import * as React from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRightIcon, SearchIcon, ShuffleIcon, CheckIcon } from "lucide-react";
import { ESCENAS } from "./EscenasNivel.jsx";
import { EscenaCarta } from "./EscenaCarta.jsx";
import { Emblema } from "./EmblemasModelo.jsx";
import { Zh, useMedia, moverConFlechas } from "../progreso/comun.jsx";

const num2 = (n) => String(n).padStart(2, "0");
const VACIO = {
  hechos: ["Todavía no has hecho ningún modelo de este nivel.", "你还没有做过本级别的模拟题。"],
  pend: ["Has hecho todos los modelos de este nivel.", "本级别的模拟题已全部完成。"],
};
const PRUEBAS = [
  ["lectura", "Lectura", "阅读"],
  ["audicion", "Audición", "听力"],
  ["escritura", "Escritura", "写作"],
  ["oral", "Oral", "口语"],
];

function fechaCorta(iso) {
  const d = new Date(iso || "");
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("es-ES", { day: "numeric", month: "long" });
}

function VistaPrevia({ fila, nivel, cfg, titulos, ambitoDe, iconos }) {
  const { m, r } = fila;
  const info = titulos[m.codigo];
  const [, ambEs, ambZh] = ambitoDe(m.ambito);
  const minutos = cfg.partes.map(([, min]) => min);
  const lecturas = [...new Set(m.generosLectura || [])].slice(0, 4);
  return (
    <aside className="v3p-previa" aria-label="Vista previa del modelo · 模型预览" aria-live="polite">
      <div className="v3p-previa__lam" key={`l${m.id}`} data-tono={Number(m.id) % 6}>
        <EscenaCarta nivel={nivel} semilla={Number(m.id) || 1} />
        <span className="v3p-previa__emb">
          <Emblema e={info?.e} size={60} />
        </span>
        <span className="v3p-previa__num">Modelo {num2(m.id)}</span>
      </div>
      <div className="v3p-previa__cuerpo" key={m.id}>
        <h2>
          {info?.es || m.tema} {info?.zh && <Zh>{info.zh}</Zh>}
        </h2>
        <p className="v3p-previa__tema">
          {info ? `${m.tema}. ` : ""}Ámbito {ambEs.toLowerCase()} <Zh>{ambZh}</Zh>
        </p>
        {r && (
          <div className="v3p-previa__nota">
            <b>
              {r.total || 0}
              <small> %</small>
            </b>
            <div>
              {[["Lectura", "阅读", r.lectura], ["Audición", "听力", r.audicion]].map(
                ([es, zh, v]) =>
                  v != null && (
                    <span key={es} className="v3p-mini">
                      <em>
                        {es} <Zh>{zh}</Zh>
                      </em>
                      <i aria-hidden="true">
                        <u style={{ width: `${Math.min(100, v)}%` }} />
                      </i>
                      {v} %
                    </span>
                  )
              )}
              {fechaCorta(r.fecha) && <small>Lo hiciste el {fechaCorta(r.fecha)}</small>}
            </div>
          </div>
        )}
        <Link to={`/oficial/${nivel}/${m.id}`} className="v3p-btn oro ancho">
          <span>
            {r ? "Repetir" : "Empezar"} el modelo {m.id} <Zh>{r ? "重做" : "开始"}</Zh>
          </span>
          <ArrowRightIcon size={19} aria-hidden="true" />
        </Link>
        <table className="v3p-previa__tabla">
          <caption className="v3p-sr">Las cuatro pruebas de este modelo</caption>
          <tbody>
            {PRUEBAS.map(([k, es, zh], i) => {
              const Ic = iconos[i];
              const p = m[k] || {};
              return (
                <tr key={k}>
                  <th scope="row">
                    <Ic size={17} aria-hidden="true" /> {es} <Zh>{zh}</Zh>
                  </th>
                  <td>
                    {p.tareas ? `${p.tareas} ${p.tareas === 1 ? "tarea" : "tareas"}` : ""}
                    {p.preguntas ? `, ${p.preguntas} preguntas` : ""}
                  </td>
                  <td>{minutos[i]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {lecturas.length > 0 && (
          <p className="v3p-previa__lee">
            <b>
              Vas a leer <Zh>阅读内容</Zh>
            </b>
            {lecturas.join(", ").toLowerCase()}.
          </p>
        )}
      </div>
    </aside>
  );
}

export function NivelEscritorio(props) {
  const { nivel, cfg, niveles, iconos, filas, hechos, media, mejor, pct, cargando, mostrados, filtros, filtro, onFiltro, busca, onBusca, sorpresa, titulos, ambitoDe } = props;
  const navigate = useNavigate();
  const conPrevia = useMedia("(min-width: 1280px)");
  const [elegido, setElegido] = React.useState(null);
  const Escena = ESCENAS[nivel];
  React.useEffect(() => setElegido(null), [nivel]);

  // Si el modelo elegido no está en la lista filtrada, la vista previa pasa al primero pendiente que se ve
  const fila = mostrados.find((x) => x.m.id === elegido) || mostrados.find((x) => !x.r) || mostrados[0];
  const siguiente = filas.find((x) => !x.r);

  return (
    <div className="v3p gm-no-adapt v3p-nivel" data-nivel={nivel}>
      <header className="v3p-nivel__cab">
        <span className="v3p-nivel__esc" aria-hidden="true">
          <Escena />
        </span>
        <div className="v3p-nivel__tit">
          <h1>
            {nivel} <span>{cfg.nombre}</span> <Zh>{cfg.zh}</Zh>
          </h1>
          <p>
            {cfg.lema} <Zh>{cfg.lemaZh}</Zh>
          </p>
        </div>
        <div className="v3p-nivel__der">
          <nav className="v3p-seg oscuro" aria-label="Niveles · 级别">
            {Object.keys(niveles).map((k) => (
              <Link key={k} to={`/oficial/${k}`} aria-current={k === nivel ? "page" : undefined}>
                {k}
              </Link>
            ))}
          </nav>
          <div className="v3p-nivel__prog">
            <span className="v3p-nivel__barra" role="progressbar" aria-label="Modelos hechos · 已完成" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: `${pct}%` }} />
            </span>
            <span>
              <b>{hechos}</b> de {filas.length || "…"} hechos <Zh>已完成</Zh>
              {media != null && (
                <>
                  , media <b>{media} %</b>, mejor <b>{mejor} %</b>
                </>
              )}
            </span>
          </div>
        </div>
      </header>

      <div className="v3p-nivel__cuerpo">
        <section className="v3p-papel v3p-lista" aria-label="Modelos · 模型">
          <div className="v3p-filtros">
            <label className="v3p-buscar">
              <SearchIcon size={18} aria-hidden="true" />
              <input type="search" value={busca} onChange={(e) => onBusca(e.target.value)} placeholder="Tema o número · 主题或编号" aria-label="Buscar modelo · 搜索模型" />
            </label>
            <div className="v3p-seg" role="group" aria-label="Filtrar · 筛选">
              {filtros.map(([k, es, zh, n]) => (
                <button key={k} type="button" aria-pressed={filtro === k} onClick={() => onFiltro(k)}>
                  {es} <Zh>{zh}</Zh> <small>{n}</small>
                </button>
              ))}
            </div>
            {sorpresa && (
              <button
                type="button"
                className="v3p-btn borde"
                title={conPrevia ? "Elige un modelo al azar · 随机选择" : "Abre un modelo al azar · 随机打开"}
                onClick={() => {
                  if (!conPrevia) return navigate(`/oficial/${nivel}/${sorpresa.m.id}`);
                  const pend = mostrados.filter((x) => !x.r && x !== fila);
                  const de = pend.length ? pend : mostrados;
                  const al = de[Math.floor(Math.random() * de.length)];
                  if (!al) return;
                  setElegido(al.m.id);
                  document.getElementById(`v3p-m-${al.m.id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                }}
              >
                <ShuffleIcon size={17} aria-hidden="true" /> Al azar <Zh>随机</Zh>
              </button>
            )}
          </div>

          {cargando ? (
            <ul className="v3p-modelos" aria-busy="true" aria-label="Preparando los modelos · 正在准备模型">
              {Array.from({ length: 12 }, (_, i) => (
                <li key={i} className="v3p-hueco" />
              ))}
            </ul>
          ) : !mostrados.length ? (
            <div className="v3p-vacio">
              <p>
                {busca.trim() ? "Ningún modelo coincide con tu búsqueda." : VACIO[filtro]?.[0] || "Este nivel aún no tiene modelos."} <Zh>{busca.trim() ? "没有匹配的模型。" : VACIO[filtro]?.[1] || "该级别尚未发布。"}</Zh>
              </p>
              {filas.length > 0 && (
                <button type="button" className="v3p-btn borde" onClick={() => (onBusca(""), onFiltro("todos"))}>
                  Ver todos <Zh>查看全部</Zh>
                </button>
              )}
            </div>
          ) : (
            <ul className="v3p-modelos" onKeyDown={(e) => moverConFlechas(e, (el) => conPrevia && setElegido(mostrados.find((x) => String(x.m.id) === el.dataset.item)?.m.id))}>
              {mostrados.map(({ m, r }) => {
                const info = titulos[m.codigo];
                const activo = conPrevia && fila?.m.id === m.id;
                const interior = (
                  <>
                    <span className="v3p-modelo__emb" data-tono={Number(m.id) % 6} aria-hidden="true">
                      <Emblema e={info?.e} size={30} />
                    </span>
                    <span className="v3p-modelo__txt">
                      <b>{info?.es || m.tema}</b>
                      <Zh>{info?.zh || `第${m.id}套`}</Zh>
                      <small>
                        {info ? `${m.id}. ${m.tema}` : `Modelo ${m.id}`}
                      </small>
                    </span>
                    {r ? (
                      <span className={`v3p-modelo__nota ${(r.total || 0) >= 60 ? "ok" : ""}`}>
                        {(r.total || 0) >= 60 && <CheckIcon size={15} strokeWidth={3} aria-hidden="true" />}
                        {r.total || 0} %
                      </span>
                    ) : m.nuevo ? (
                      <span className="v3p-modelo__est">
                        Nuevo <Zh>新</Zh>
                      </span>
                    ) : siguiente?.m === m ? (
                      <span className="v3p-modelo__est toca">
                        Te toca <Zh>下一套</Zh>
                      </span>
                    ) : null}
                  </>
                );
                return (
                  <li key={`${m.codigo}-${m.id}`} id={`v3p-m-${m.id}`}>
                    {conPrevia ? (
                      <button
                        type="button"
                        className="v3p-modelo"
                        data-item={m.id}
                        aria-pressed={activo}
                        tabIndex={activo ? 0 : -1}
                        onClick={() => setElegido(m.id)}
                        onDoubleClick={() => navigate(`/oficial/${nivel}/${m.id}`)}
                        onKeyDown={(e) => e.key === "Enter" && activo && (e.preventDefault(), navigate(`/oficial/${nivel}/${m.id}`))}
                      >
                        {interior}
                      </button>
                    ) : (
                      <Link to={`/oficial/${nivel}/${m.id}`} className="v3p-modelo" data-item={m.id}>
                        {interior}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        {conPrevia && fila && <VistaPrevia fila={fila} nivel={nivel} cfg={cfg} titulos={titulos} ambitoDe={ambitoDe} iconos={iconos} />}
      </div>
    </div>
  );
}
