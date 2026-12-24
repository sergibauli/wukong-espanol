import * as React from "react";
import { Link } from "react-router";
import { BookOpenIcon, CheckIcon, DownloadIcon, LibraryIcon, SearchIcon, Trash2Icon, Volume2Icon, XIcon } from "lucide-react";
import { speak } from "../lesson/fx.js";
import { SRS_BOX_LABELS_ES, SRS_BOX_LABELS_ZH } from "../../lib/srs.js";
import { escribiendo, sinMovimiento, useInclina } from "./comun.jsx";

// Repaso en PC y tableta: mesa de fichas. La ficha es una pieza de marfil y jade como las de mahjong; se le da la vuelta
// con un clic o con espacio, y al contestar sale hacia su caja.
const DORSO_MS = 260;
const norma = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function MesaRepaso({ stats, pendientes, tarjetas, porCaja, repasadas, favoritosNuevos, aviso, onResponder, onImportar, onQuitar }) {
  const actual = pendientes[0] || null;
  const [vuelta, setVuelta] = React.useState(false);
  const [vista, setVista] = React.useState(false); // ya se ha visto el significado: se puede contestar
  const [salida, setSalida] = React.useState("");
  const [q, setQ] = React.useState("");
  const mesa = React.useRef(null);
  const reloj = React.useRef(0);
  useInclina(mesa);
  React.useEffect(() => () => clearTimeout(reloj.current), []);

  const girar = () => {
    if (!actual || salida) return;
    setVuelta((v) => !v);
    setVista(true);
  };
  const responder = (sabia) => {
    if (!actual || !vista || salida) return;
    const cerrar = () => {
      setSalida("");
      setVuelta(false);
      setVista(false);
      onResponder(sabia);
    };
    if (sinMovimiento()) return cerrar();
    setSalida(sabia ? "bien" : "mal");
    reloj.current = setTimeout(cerrar, DORSO_MS);
  };
  const atajos = React.useRef(null);
  atajos.current = { girar, responder, sonar: () => actual && speak(actual.word) };
  React.useEffect(() => {
    const alPulsar = (e) => {
      if (escribiendo(e)) return;
      const enBoton = e.target.closest?.("button, a");
      if (e.key === " " && (!enBoton || enBoton.classList.contains("hr-ficha"))) (e.preventDefault(), atajos.current.girar());
      else if (e.key === "1" || e.key === "ArrowLeft") atajos.current.responder(false);
      else if (e.key === "2" || e.key === "ArrowRight") atajos.current.responder(true);
      else if (e.key === "a" || e.key === "A") atajos.current.sonar();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);

  const destino = (sabia) => (actual ? Math.max(0, Math.min(porCaja.length - 1, actual.box + (sabia ? 1 : -1))) : 0);
  const cuando = (caja) => (caja === 0 ? "vuelve ahora · 马上再来" : caja === porCaja.length - 1 ? "dominada · 已掌握" : `en ${SRS_BOX_LABELS_ES[caja]} · ${SRS_BOX_LABELS_ZH[caja]}后`);
  const total = repasadas + pendientes.length;
  const filtro = norma(q.trim());
  const lista = filtro ? tarjetas.filter((t) => norma(t.word).includes(filtro) || String(t.chinese).includes(q.trim())) : tarjetas;

  return (
    <div className="hh hr gm-no-adapt">
      <section className="hr-tapete" aria-label="Tarjeta de repaso · 复习卡">
        <header className="hr-cab">
          <h1 className="hh-titulo">
            Repaso <span lang="zh-Hans">间隔重复记忆</span>
          </h1>
          {actual && (
            <p aria-live="polite">
              <b>{pendientes.length}</b> para hoy <span lang="zh-Hans">今天还剩 {pendientes.length} 个</span>
            </p>
          )}
        </header>
        {total > 0 && (
          <span className="hr-avance" role="progressbar" aria-label="Repasadas · 已复习" aria-valuemin={0} aria-valuemax={total} aria-valuenow={repasadas}>
            <i style={{ transform: `scaleX(${repasadas / total})` }} />
          </span>
        )}

        {actual ? (
          <>
            <div ref={mesa} className="hr-mesa">
              {pendientes.length > 2 && <span className="hr-pila is-2" aria-hidden="true" />}
              {pendientes.length > 1 && <span className="hr-pila is-1" aria-hidden="true" />}
              <div className={`hr-lanza${salida ? ` is-${salida}` : ""}`} key={`${actual.word}-${repasadas}`}>
                <button type="button" className={`hr-ficha${vuelta ? " is-vuelta" : ""}`} onClick={girar} aria-label={vuelta ? `${actual.word}: ${actual.chinese}. Girar · 翻面` : `${actual.word}. Ver el significado · 显示意思`}>
                  {Array.from({ length: 10 }, (_, k) => (
                    <i key={k} className={`hr-canto${k > 3 ? " is-marfil" : ""}`} style={{ "--k": k }} />
                  ))}
                  <span className="hr-cara is-frente">
                    <small>
                      {SRS_BOX_LABELS_ES[actual.box]} · {SRS_BOX_LABELS_ZH[actual.box]}
                    </small>
                    <b className={actual.word.length > 14 ? "is-larga" : ""}>{actual.word}</b>
                  </span>
                  <span className="hr-cara is-dorso">
                    <small>{[actual.source, actual.level].filter(Boolean).join(" · ")}</small>
                    <b lang="zh-Hans" className={String(actual.chinese).length > 7 ? "is-larga" : String(actual.chinese).length > 4 ? "is-media" : ""}>
                      {actual.chinese}
                    </b>
                    <em>{actual.word}</em>
                  </span>
                </button>
              </div>
            </div>
            <div className="hr-mandos">
              {vista && (
                <button type="button" className="hr-resp is-mal" onClick={() => responder(false)}>
                  <XIcon size={20} aria-hidden="true" />
                  <span>
                    No lo sabía · 忘了<small>{cuando(destino(false))}</small>
                  </span>
                  <kbd>1</kbd>
                </button>
              )}
              <button type="button" className="hr-oir" onClick={() => speak(actual.word)} aria-label="Escuchar · 听" title="Escuchar · 听 (A)">
                <Volume2Icon size={24} aria-hidden="true" />
              </button>
              {vista ? (
                <button type="button" className="hr-resp is-bien" onClick={() => responder(true)}>
                  <CheckIcon size={20} aria-hidden="true" />
                  <span>
                    Lo sabía · 记得<small>{cuando(destino(true))}</small>
                  </span>
                  <kbd>2</kbd>
                </button>
              ) : (
                <button type="button" className="hh-principal" onClick={girar}>
                  Ver el significado · 显示意思 <kbd>Espacio</kbd>
                </button>
              )}
            </div>
            <p className="hr-ayuda">{vista ? "¿La recordabas? · 你记得吗？" : "Piensa qué significa antes de girarla · 翻面前先想一想意思"}</p>
          </>
        ) : (
          <div className="hr-libre">
            <span className={`hr-libre__ficha${stats.total ? "" : " is-roja"}`} aria-hidden="true" translate="no">
              {stats.total ? "發" : "中"}
            </span>
            <h2>{stats.total ? "¡Todo al día! · 全部复习完成！" : favoritosNuevos ? "Ya tienes palabras para jugar · 你有收藏的单词" : "La mesa está vacía · 还没有单词"}</h2>
            <p>
              {stats.total
                ? "Vuelve cuando toque el siguiente repaso: lo programo yo solo."
                : favoritosNuevos
                  ? `Has guardado ${favoritosNuevos} en el diccionario o en las unidades. Ponlas en la mesa y empieza a repasar.`
                  : "Guarda palabras con el corazón en el diccionario o en las unidades y te las preguntaré justo antes de que las olvides."}
              <span lang="zh-Hans">{stats.total ? "下次复习时间到了再回来，系统会自动安排。" : favoritosNuevos ? "把它们放到桌上，开始复习吧。" : "在单元或词典里收藏单词，系统会在你快忘记时提醒复习。"}</span>
            </p>
            <div>
              {favoritosNuevos > 0 ? (
                <button type="button" className="hh-principal" onClick={onImportar}>
                  <DownloadIcon size={18} aria-hidden="true" /> Repasar mis guardadas · 导入收藏 ({favoritosNuevos})
                </button>
              ) : (
                <Link to="/diccionarios" className="hh-principal">
                  <BookOpenIcon size={18} aria-hidden="true" /> Diccionario · 词典
                </Link>
              )}
              <Link to="/modulos" className="hh-boton">
                <LibraryIcon size={18} aria-hidden="true" /> Unidades · 单元
              </Link>
            </div>
          </div>
        )}

        <ol className="hr-cajas" aria-label="Cajas de repaso · 复习盒">
          {porCaja.map((n, caja) => (
            <li key={caja} className={`${n ? "is-llena" : ""}${salida && destino(salida === "bien") === caja ? " is-destino" : ""}${actual?.box === caja ? " is-actual" : ""}`}>
              <span aria-hidden="true">
                {Array.from({ length: Math.min(4, n) }, (_, i) => (
                  <i key={i} style={{ "--i": i }} />
                ))}
              </span>
              <b>{n}</b>
              <small>{SRS_BOX_LABELS_ES[caja]}</small>
              <small lang="zh-Hans">{SRS_BOX_LABELS_ZH[caja]}</small>
            </li>
          ))}
        </ol>
      </section>

      <aside className="hr-lateral" aria-label="Tus palabras · 你的单词">
        <h2>
          Tus palabras <span lang="zh-Hans">你的单词</span> <b>{tarjetas.length}</b>
        </h2>
        {tarjetas.length > 0 && (
          <label className="hh-buscar">
            <SearchIcon size={18} aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar palabra · 搜索单词" aria-label="Buscar palabra · 搜索单词" />
          </label>
        )}
        {favoritosNuevos > 0 && (actual || stats.total > 0) && (
          <button type="button" className="hh-boton is-papel hr-importar" onClick={onImportar}>
            <DownloadIcon size={17} aria-hidden="true" /> Añadir guardadas · 导入收藏 ({favoritosNuevos})
          </button>
        )}
        {aviso && (
          <p className="hr-aviso" role="status">
            {aviso}
          </p>
        )}
        {tarjetas.length === 0 ? (
          <p className="hr-nada">
            Aquí verás cada palabra y la caja en la que está. <span lang="zh-Hans">这里会显示你的单词和所在的复习盒。</span>
          </p>
        ) : (
          <ul className="hr-lista">
            {lista.map((t) => (
              <li key={t.word}>
                <button type="button" onClick={() => speak(t.word)} aria-label={`Escuchar ${t.word} · 听`}>
                  <Volume2Icon size={17} aria-hidden="true" />
                  <span>
                    <b>{t.word}</b>
                    {/* La palabra que se está preguntando no enseña su traducción aquí al lado */}
                    <small lang="zh-Hans">{t.word === actual?.word && !vista ? "……" : t.chinese}</small>
                  </span>
                </button>
                <i>{SRS_BOX_LABELS_ES[t.box]}</i>
                <button type="button" className="hr-quitar" onClick={() => onQuitar(t.word)} aria-label={`Quitar ${t.word} · 删除`} title="Quitar · 删除">
                  <Trash2Icon size={16} />
                </button>
              </li>
            ))}
            {!lista.length && <li className="hr-nada">No hay ninguna palabra con «{q}». · 没有找到</li>}
          </ul>
        )}
      </aside>
    </div>
  );
}
