// La mesa de los modelos (#/oficial/:level): el examen elegido es un rollo sobre la mesa, con el mundo del nivel detrás,
// y los demás cuelgan de un cordel como tablillas de bambú (简). El examen hecho lleva su nota en el sello.
import * as React from "react";
import { Link } from "react-router";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon, ShuffleIcon, XIcon } from "lucide-react";
import { Emblema } from "./EmblemasModelo.jsx";
import { RolloExamen } from "./RolloExamen.jsx";
import { PaisajeNivel } from "./PaisajeNivel.jsx";
import { PulsoNivel } from "./PulsoNivel.jsx";
import { DONDE, PRUEBAS_OFICIAL, hace, trabajoEnPalabras } from "../../lib/oficialMio.js";

const num2 = (n) => String(n).padStart(2, "0");
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PRUEBAS = [
  ["lectura", "Lectura", "阅读"],
  ["audicion", "Auditiva", "听力"],
  ["escritura", "Escrita", "写作"],
  ["oral", "Oral", "口语"],
];
const VACIO = {
  hechos: ["Todavía no has hecho ningún modelo de este nivel.", "你还没有做过本级别的模拟题。"],
  pend: ["Has hecho todos los modelos de este nivel.", "本级别的模拟题已全部完成。"],
};
function fechaCorta(iso) {
  const d = new Date(iso || "");
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("es-ES", { day: "numeric", month: "long" });
}

function Tablilla({ fila, info, elegida, toca, navidad, onElegir }) {
  const { m, r, b } = fila;
  const medio = b && !b.entregado;
  const nota = r ? r.total || 0 : null;
  const estado = medio ? ["a medias", trabajoEnPalabras(b)].filter(Boolean).join(", ") : r ? `hecho, ${nota} %` : toca ? "te toca" : navidad ? "Navidad" : m.nuevo ? "nuevo" : "sin hacer";
  return (
    <button type="button" id={`de34o-t-${m.id}`} data-id={m.id} className={`de34o-tab ${medio ? "toca" : r ? "hecha" : toca ? "toca" : m.nuevo ? "es-nuevo" : ""}`} aria-pressed={elegida} aria-label={`Modelo ${m.id}: ${info?.es || m.tema}, ${estado} · 第${m.id}套${info?.zh ? `：${info.zh}` : ""}`} onClick={() => onElegir(m.id)}>
      <b className="de34o-tab__n">{num2(m.id)}</b>
      <Emblema e={info?.e} size={34} />
      <span className="de34o-tab__t">{info?.es || m.tema}</span>
      <span className="de34o-tab__zh" lang="zh">{info?.zh}</span>
      {medio ? (
        <span className="de34o-tab__cinta medias">
          A medias <i lang="zh">未完</i>
        </span>
      ) : null}
      {r ? (
        <span className="de34o-tab__sello">
          {nota}
          <small> %</small>
        </span>
      ) : medio ? null : toca ? (
        <span className="de34o-tab__cinta">
          Te toca <i lang="zh">下一套</i>
        </span>
      ) : navidad ? (
        <span className="de34o-tab__cinta nuevo">
          Navidad <i lang="zh">圣诞</i>
        </span>
      ) : m.nuevo ? (
        <span className="de34o-tab__cinta nuevo">
          Nuevo <i lang="zh">新</i>
        </span>
      ) : null}
    </button>
  );
}

export function MesaModelos({ nivel, cfg, niveles, iconos, filas, hechos, media, mejor, cargando, onReintentar, mostrados, filtros, filtro, onFiltro, busca, onBusca, elegido, onElegir, titulos, ambitoDe, navidenos }) {
  const [cerrado, setCerrado] = React.useState(false);
  const tira = React.useRef(null);
  const mesa = React.useRef(null);
  // Te toca: lo último que dejaste a medias; si no, el primero sin hacer
  const medias = filas.filter((x) => x.b && !x.b.entregado).sort((a, b) => b.b.fecha - a.b.fecha);
  const siguiente = medias[0] || filas.find((x) => !x.r);
  // si el elegido no está en lo que se ve con el filtro, pasa al que toca o al primero
  const fila = mostrados.find((x) => x.m.id === elegido) || mostrados.find((x) => x === siguiente) || mostrados.find((x) => !x.r) || mostrados[0];
  const i = mostrados.indexOf(fila);
  const id = fila?.m.id;

  const elegir = (n) => {
    if (n === id) return setCerrado(false);
    setCerrado(false);
    onElegir(n);
    const r = mesa.current?.getBoundingClientRect();
    if (r && r.top < 0) window.scrollTo({ top: 0, behavior: sinMovimiento() ? "auto" : "smooth" });
  };
  const pasar = (d) => mostrados[i + d] && elegir(mostrados[i + d].m.id);
  const alAzar = () => {
    const pend = mostrados.filter((x) => !x.r && x !== fila), de = pend.length ? pend : mostrados.filter((x) => x !== fila);
    const x = de[Math.floor(Math.random() * de.length)];
    if (x) elegir(x.m.id);
  };
  // la tablilla elegida, siempre a la vista en su cordel
  React.useLayoutEffect(() => {
    const t = tira.current, el = t?.querySelector(`[data-id="${id}"]`);
    if (!el) return;
    const a = el.offsetLeft - (t.clientWidth - el.offsetWidth) / 2;
    if (el.offsetLeft < t.scrollLeft + 8 || el.offsetLeft + el.offsetWidth > t.scrollLeft + t.clientWidth - 8) t.scrollTo({ left: a, behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [id, mostrados]);
  const correr = (d) => tira.current?.scrollBy({ left: d * tira.current.clientWidth * 0.8, behavior: sinMovimiento() ? "auto" : "smooth" });
  const teclas = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const el = d && e.target.closest?.(".de34o-tab");
    if (!el) return;
    const todas = [...tira.current.querySelectorAll(".de34o-tab")], s = todas[todas.indexOf(el) + d];
    if (s) (e.preventDefault(), s.focus({ preventScroll: true }), elegir(Number(s.dataset.id)));
  };

  const m = fila?.m;
  const r = fila?.r;
  const info = m && titulos[m.codigo];
  const enSala = fila?.b;
  const cuando = enSala && !enSala.entregado && hace(enSala.fecha);
  const lecturas = m ? [...new Set(m.generosLectura || [])].slice(0, 4) : [];
  const [, ambEs, ambZh] = m ? ambitoDe(m.ambito) : [];
  return (
    <div className="de34o-raiz gm-no-adapt">
      <div className="de34o de34o-nivel" data-nivel={nivel}>
        <nav className="de34o-puertas de34o-niv" aria-label="Niveles · 级别">
          {Object.entries(niveles).map(([k, d]) => (
            <Link key={k} to={`/oficial/${k}`} replace data-nivel={k} aria-current={k === nivel ? "page" : undefined}>
              <b>{k}</b>
              <span>
                <i>{d.nombre} </i>
                <span lang="zh">{d.zh}</span>
              </span>
            </Link>
          ))}
        </nav>

        <div className="pr36-escena">
        <PaisajeNivel key={nivel} nivel={nivel} />
        <section className="de34o-mesa" ref={mesa} aria-busy={cargando}>
          <div className="de34o-esc">
            <p className="de34o-marcador">
              <b>
                {hechos}/{filas.length || "…"}
              </b>{" "}
              hechos <span lang="zh">已完成</span>
              {media != null && (
                <span>
                  Media <b>{media} %</b> <span lang="zh">平均</span>
                </span>
              )}
              {mejor != null && (
                <span>
                  Mejor <b>{mejor} %</b> <span lang="zh">最佳</span>
                </span>
              )}
            </p>
            {/* mientras llega la lista, el rollo ya está en la mesa, atado */}
            {(m || cargando) && (
              <RolloExamen
                nivel={nivel}
                numero={m?.id}
                titulo={info?.es || m?.tema}
                tituloZh={info?.zh}
                abierto={!!m && !cerrado}
                sellado={r ? { nota: `${r.total || 0} %` } : undefined}
                onPulsar={() => m && setCerrado((c) => !c)}
                onPasar={pasar}
                etiqueta={m ? `Modelo ${m.id}: ${info?.es || m.tema}${r ? `, hecho con ${r.total || 0} %` : ""}. Pulsa para ${cerrado ? "abrirlo" : "cerrarlo"}, flechas para cambiar · 第${m.id}套：${info?.zh || m.tema}，点击${cerrado ? "展开" : "卷起"}` : `Preparando los modelos ${nivel} · 正在准备模型`}
              />
            )}
            {m && (
              <>
                <button type="button" className="pr36-pasa" onClick={() => pasar(-1)} aria-disabled={i <= 0} aria-label="Modelo anterior · 上一套">
                  <ChevronLeftIcon size={26} aria-hidden="true" />
                </button>
                <button type="button" className="pr36-pasa sig" onClick={() => pasar(1)} aria-disabled={i >= mostrados.length - 1} aria-label="Modelo siguiente · 下一套">
                  <ChevronRightIcon size={26} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
          {hechos > 0 && <PulsoNivel nivel={nivel} resultados={filas.filter((x) => x.r).map((x) => x.r)} />}
          {!m && cargando && <div className="de34o-ficha hueco" aria-hidden="true" />}
          {m && (
            <div className="de34o-ficha" data-medias={cuando ? "" : undefined} aria-live="polite">
              <div className="de34o-ficha__t">
                <p>
                  {cuando ? (
                    <>
                      A medias: modelo {m.id} <span lang="zh">第{m.id}套未完成</span>
                    </>
                  ) : fila === siguiente ? (
                    <>
                      Te toca: modelo {m.id} <span lang="zh">轮到第{m.id}套</span>
                    </>
                  ) : (
                    <>
                      Modelo {m.id} <span lang="zh">第{m.id}套</span>
                    </>
                  )}
                  {m.nuevo && !r && (
                    <em>
                      Nuevo <span lang="zh">新</span>
                    </em>
                  )}
                </p>
                <h1>
                  {info?.es || m.tema} {info?.zh && <span lang="zh">{info.zh}</span>}
                </h1>
                {cuando && (
                  <p className="pr36-donde">
                    Lo dejaste en {DONDE[enSala.prueba]} {cuando[0]}{trabajoEnPalabras(enSala) && `, con ${trabajoEnPalabras(enSala)}`} <span lang="zh">{cuando[1]} · {PRUEBAS_OFICIAL[enSala.prueba][1]}</span>
                  </p>
                )}
                <p className="de34o-ficha__tema">
                  {info ? `${m.tema}. ` : ""}
                  Ámbito {ambEs.toLowerCase()} <span lang="zh">{ambZh}</span>
                </p>
              </div>
              {r && (
                <dl className="de34o-nota">
                  <div>
                    <dt>
                      Tu nota <span lang="zh">成绩</span>
                    </dt>
                    <dd>{r.total || 0} %</dd>
                  </div>
                  {r.lectura != null && (
                    <div>
                      <dt>
                        Lectura <span lang="zh">阅读</span>
                      </dt>
                      <dd>{r.lectura} %</dd>
                    </div>
                  )}
                  {r.audicion != null && (
                    <div>
                      <dt>
                        Auditiva <span lang="zh">听力</span>
                      </dt>
                      <dd>{r.audicion} %</dd>
                    </div>
                  )}
                  {fechaCorta(r.fecha) && <p>{fechaCorta(r.fecha)}</p>}
                </dl>
              )}
              {enSala ? (
                <Link to={`/oficial/${nivel}/${m.id}`} className="de34o-btn">
                  <span>
                    {enSala.entregado ? "Ver mi examen" : "Seguir"} <span lang="zh">{enSala.entregado ? "查看我的试卷" : "继续"}</span>
                  </span>
                  <ArrowRightIcon size={20} aria-hidden="true" />
                </Link>
              ) : (
                <div className="pr36-modos" role="group" aria-label={`${r ? "Repetir" : "Empezar"} el modelo ${m.id} · 选择模式`}>
                  <Link to={`/oficial/${nivel}/${m.id}?modo=practica`} data-m="practica">
                    <b>
                      {r ? "Repetir en práctica" : "Práctica"} <span lang="zh">练习</span>
                    </b>
                    <small>Corrige al momento <span lang="zh">即时批改</span></small>
                  </Link>
                  <Link to={`/oficial/${nivel}/${m.id}?modo=examen`} data-m="examen">
                    <b>
                      {r ? "Repetir como examen" : "Examen"} <span lang="zh">模考</span>
                    </b>
                    <small>Con reloj, sin ayuda <span lang="zh">限时，无提示</span></small>
                  </Link>
                </div>
              )}
              <ul className="de34o-pruebas" aria-label="Las cuatro pruebas · 四项考试">
                {PRUEBAS.map(([k, es, zh], n) => {
                  const Ic = iconos[n], p = m[k] || {};
                  return (
                    <li key={k}>
                      <Ic size={20} aria-hidden="true" />
                      <b>
                        {es} <span lang="zh">{zh}</span>
                      </b>
                      <span>{p.minutos ? `${p.minutos} min` : cfg.partes[n][1].replace("′", " min")}</span>
                      <small>
                        {p.tareas ? `${p.tareas} ${p.tareas === 1 ? "tarea" : "tareas"}` : ""}
                        {p.preguntas ? <i>, {p.preguntas} preg.</i> : null}
                      </small>
                    </li>
                  );
                })}
              </ul>
              {lecturas.length > 0 && (
                <p className="de34o-lee">
                  <b>
                    Vas a leer <span lang="zh">阅读内容</span>
                  </b>{" "}
                  {lecturas.join(", ").toLowerCase()}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="de34o-cuelga" aria-label="Modelos · 模型">
          <div className="de34o-filtros">
            <label className="de34o-busca">
              <SearchIcon size={20} aria-hidden="true" />
              <input type="search" value={busca} onChange={(e) => onBusca(e.target.value)} placeholder="Buscar 搜索" aria-label="Buscar modelo · 搜索模型" enterKeyHint="search" />
              {busca && (
                <button type="button" onClick={() => onBusca("")} aria-label="Borrar · 清除">
                  <XIcon size={18} aria-hidden="true" />
                </button>
              )}
            </label>
            <div className="de34o-seg" role="group" aria-label="Filtrar · 筛选">
              {filtros.map(([k, es, zh, n]) => (
                <button key={k} type="button" aria-pressed={filtro === k} onClick={() => onFiltro(k)}>
                  {es} <span lang="zh">{zh}</span> <small>{n}</small>
                </button>
              ))}
            </div>
            <button type="button" className="de34o-azar" onClick={alAzar} disabled={mostrados.length < 2} aria-label="Elegir un modelo al azar · 随机选择">
              <ShuffleIcon size={19} aria-hidden="true" />
              <span>
                Al azar <span lang="zh">随机</span>
              </span>
            </button>
          </div>
          {cargando ? (
            <div className="de34o-tira" role="status" aria-label="Preparando los modelos · 正在准备模型">
              {Array.from({ length: 14 }, (_, n) => (
                <span key={n} className="de34o-tab hueco" />
              ))}
            </div>
          ) : onReintentar ? (
            <div className="de34o-vacio" role="alert">
              <p>
                No se han podido cargar los modelos. Revisa la conexión. <span lang="zh">模拟题加载失败，请检查网络。</span>
              </p>
              <button type="button" onClick={onReintentar}>
                Reintentar <span lang="zh">重试</span>
              </button>
            </div>
          ) : !mostrados.length ? (
            <div className="de34o-vacio" role="status">
              <p>
                {busca.trim() ? "Ningún modelo coincide con tu búsqueda." : VACIO[filtro]?.[0] || "Este nivel aún no tiene modelos."} <span lang="zh">{busca.trim() ? "没有匹配的模型。" : VACIO[filtro]?.[1] || "该级别尚未发布。"}</span>
              </p>
              {filas.length > 0 && (
                <button type="button" onClick={() => (onBusca(""), onFiltro("todos"))}>
                  Ver todos <span lang="zh">查看全部</span>
                </button>
              )}
            </div>
          ) : (
            <div className="de34o-cordel">
              <button type="button" className="de34o-corre" onClick={() => correr(-1)} aria-label="Ver tablillas anteriores · 向左" tabIndex={-1}>
                <ChevronLeftIcon size={22} aria-hidden="true" />
              </button>
              <div className="de34o-tira" ref={tira} onKeyDown={teclas}>
                {mostrados.map((x) => (
                  <Tablilla key={`${x.m.codigo}-${x.m.id}`} fila={x} info={titulos[x.m.codigo]} elegida={x === fila} toca={x === siguiente} navidad={navidenos.includes(x.m.id)} onElegir={elegir} />
                ))}
              </div>
              <button type="button" className="de34o-corre" onClick={() => correr(1)} aria-label="Ver tablillas siguientes · 向右" tabIndex={-1}>
                <ChevronRightIcon size={22} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
        </div>
      </div>
    </div>
  );
}
