import * as React from "react";
import { Link } from "react-router";
import { ChevronRightIcon, ZapIcon, Wand2Icon, CompassIcon, SparklesIcon, PlayIcon, SearchIcon, XIcon, ShuffleIcon, CheckIcon } from "lucide-react";
import { Emblema } from "../dele/EmblemasModelo.jsx";

// DELE en la app: tarjetas de estadística, «tu siguiente paso», accesos rápidos, niveles como tarjetas
// de app con su progreso y las otras formas de prepararse como filas de lista.
export function DeleHubApp({ niveles, nuevos, progreso, paso, total, hechosTotal, mediaTotal, modos }) {
  return (
    <div className="apd ap-superficie">
      <header className="apu-cab">
        <h1 className="ap-titulo-l">
          Exámenes DELE <span lang="zh">考试</span>
        </h1>
      </header>
      <ul className="ap-stats">
        <li>
          <b>{total}</b>
          <span>modelos · 套题</span>
        </li>
        <li>
          <b>{hechosTotal}</b>
          <span>hechos · 已完成</span>
        </li>
        <li>
          <b>{mediaTotal ?? "–"}</b>
          <span>nota media · 平均分</span>
        </li>
      </ul>

      <Link to={`/oficial/${paso.nivel}/${paso.modelo}`} className="ap-continuar apd-paso">
        <span className="apd-sello" aria-hidden="true" translate="no">
          步
        </span>
        <span className="ap-continuar__txt">
          <small>{paso.nuevo ? "Empieza aquí · 从这里开始" : "Tu siguiente paso · 下一步"}</small>
          <b>
            {paso.nivel} · Modelo {paso.modelo} <span translate="no">· 第{paso.modelo}套</span>
          </b>
        </span>
        <span className="ap-continuar__play" aria-hidden="true">
          <PlayIcon size={20} fill="currentColor" />
        </span>
      </Link>

      <nav className="apd-rapidos" aria-label="Accesos rápidos">
        <Link to="/examenes/generador" className="apd-rapido">
          <ZapIcon size={20} /> <span>Examen rápido</span> <small lang="zh">快速测试</small>
        </Link>
        <Link to="/generador" className="apd-rapido">
          <Wand2Icon size={20} /> <span>Generador</span> <small lang="zh">出题</small>
        </Link>
        <Link to="/mi-dele" className="apd-rapido">
          <CompassIcon size={20} /> <span>Mi progreso</span> <small lang="zh">我的进度</small>
        </Link>
      </nav>

      <h2 className="ap-titulo-m apj-sec">
        Elige tu nivel <span lang="zh">选择级别</span>
      </h2>
      <ul className="apd-niveles">
        {niveles.map((l) => {
          const n = nuevos[l.key].length;
          const totalNivel = 20 + n;
          const { hechos, suma } = progreso[l.key];
          const pct = Math.min(100, Math.round((hechos / totalNivel) * 100));
          const media = hechos ? Math.round(suma / hechos) : null;
          const reco = l.key === paso.nivel;
          return (
            <li key={l.key}>
              <Link to={`/oficial/${l.key}`} className={`apd-nivel ${reco ? "reco" : ""}`} data-nivel={l.key}>
                <span className="apd-nivel__sello" aria-hidden="true">
                  <i translate="no">{l.sello}</i>
                  <b translate="no">{l.key}</b>
                </span>
                <span className="apd-nivel__txt">
                  <span className="apd-nivel__tit">
                    <b>
                      {l.key} · {l.nombre}
                    </b>
                    <span lang="zh">{l.zh}</span>
                  </span>
                  <small>
                    {l.mundo} · <span translate="no">{l.mundoZh}</span>
                  </small>
                  <span className="apd-nivel__prog">
                    <span className="ap-barra" aria-hidden="true">
                      <i style={{ width: `${pct}%` }} />
                    </span>
                    <em>
                      {hechos}/{totalNivel}
                    </em>
                  </span>
                  <span className="apd-nivel__chips">
                    {reco && <span className="ap-chip apd-chip reco">Recomendado · 推荐</span>}
                    {n > 0 && (
                      <span className="ap-chip apd-chip nuevo">
                        <SparklesIcon size={12} /> {n} nuevo{n > 1 ? "s" : ""}
                      </span>
                    )}
                    {media != null && <span className="ap-chip apd-chip">media {media}</span>}
                  </span>
                </span>
                <ChevronRightIcon className="apu-chevron" size={22} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className="ap-titulo-m apj-sec">
        Más formas de prepararte <span lang="zh">更多备考方式</span>
      </h2>
      <ul className="apd-modos">
        {modos.map((m) => {
          const Icono = m.icono;
          return (
            <li key={m.to}>
              <Link to={m.to} className="apd-modo" data-modo={m.id}>
                <span className="apd-modo__ico" aria-hidden="true">
                  <Icono size={22} />
                </span>
                <span className="apd-modo__txt">
                  <b>
                    {m.es} <span lang="zh">{m.zh}</span>
                  </b>
                  <small>{m.desc}</small>
                </span>
                <ChevronRightIcon className="apu-chevron" size={22} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Un nivel DELE (#/oficial/A1) en la app: cabecera compacta, niveles segmentados, estadísticas,
// buscador y filtros en chips, «¡Te toca!» y los modelos como filas de lista con chip de estado.
const colorNota = (n) => (n >= 80 ? "ok" : n >= 60 ? "medio" : "bajo");
export function DeleNivelApp({ nivel, cfg, niveles, iconos, filas, hechos, media, mejor, pct, cargando, mostrados, filtros, filtro, onFiltro, busca, onBusca, destacado, sorpresa, titulos, ambitoDe, totalMin, t }) {
  return (
    <div className="apd apd-nv ap-superficie" data-nivel={nivel}>
      <header className="apd-nv__cab">
        <span className="apd-nivel__sello" aria-hidden="true">
          <i translate="no">{cfg.sello}</i>
        </span>
        <div className="apd-nv__txt">
          <h1 className="ap-titulo-l">
            DELE {nivel} · {cfg.nombre} <span lang="zh">{cfg.zh}</span>
          </h1>
          <small>
            {cfg.mundo} · <span translate="no">{cfg.mundoZh}</span>
          </small>
        </div>
      </header>
      <div className="apd-nv__partes">
        {cfg.partes.map(([p, min], i) => {
          const Ic = iconos[i];
          return (
            <span key={p} className="ap-chip">
              <Ic size={14} /> {p} <b>{min}</b>
            </span>
          );
        })}
      </div>
      <div className="ap-seg apd-nv__seg" role="tablist" aria-label="Niveles · 级别">
        {Object.keys(niveles).map((k) => (
          <Link key={k} to={`/oficial/${k}`} role="tab" aria-selected={k === nivel} className={`ap-seg__btn ${k === nivel ? "on" : ""}`} replace>
            <b translate="no">
              {k === nivel && <CheckIcon size={14} strokeWidth={3} />} {k}
            </b>
            <small>{niveles[k].nombre}</small>
          </Link>
        ))}
      </div>
      <ul className="ap-stats">
        <li>
          <b>
            {hechos}
            <small>/{filas.length || 0}</small>
          </b>
          <span>{t("Hechos", "已完成")}</span>
          <span className="ap-barra" aria-hidden="true">
            <i style={{ width: `${pct}%` }} />
          </span>
        </li>
        <li>
          <b className={media != null ? `nota-${colorNota(media)}` : ""}>{media != null ? `${media}%` : "—"}</b>
          <span>{t("Media", "平均")}</span>
        </li>
        <li>
          <b className={mejor != null ? `nota-${colorNota(mejor)}` : ""}>{mejor != null ? `${mejor}%` : "—"}</b>
          <span>{t("Mejor", "最佳")}</span>
        </li>
      </ul>

      {destacado && (
        <Link to={`/oficial/${nivel}/${destacado.m.id}`} className="ap-continuar apd-paso">
          <span className="apd-sello apd-sello--emblema" aria-hidden="true">
            <Emblema e={titulos[destacado.m.codigo]?.e} size={40} trazo={false} />
          </span>
          <span className="ap-continuar__txt">
            <small>
              {t("¡Te toca!", "轮到你了！")} · {t("Modelo", "模型")} {destacado.m.id}
            </small>
            <b>{titulos[destacado.m.codigo]?.es || destacado.m.tema}</b>
          </span>
          <span className="ap-continuar__play" aria-hidden="true">
            <PlayIcon size={20} fill="currentColor" />
          </span>
        </Link>
      )}

      <div className="apu-cab apd-nv__filtros">
        <label className="ap-buscar">
          <SearchIcon size={20} aria-hidden="true" />
          <input type="search" value={busca} onChange={(e) => onBusca(e.target.value)} placeholder={t("Buscar tema o número…", "按主题或编号搜索…")} aria-label={t("Buscar modelo", "搜索模型")} enterKeyHint="search" />
          {busca && (
            <button type="button" onClick={() => onBusca("")} aria-label="Borrar · 清除">
              <XIcon size={20} />
            </button>
          )}
        </label>
        <nav className="ap-chips" aria-label={t("Filtrar", "筛选")}>
          {filtros.map(([k, lab, n]) => (
            <button key={k} type="button" className={`ap-chip ap-chip--filtro ${filtro === k ? "on" : ""}`} aria-pressed={filtro === k} onClick={() => onFiltro(k)}>
              {lab} <small>{n}</small>
            </button>
          ))}
          {sorpresa && (
            <Link to={`/oficial/${nivel}/${sorpresa.m.id}`} className="ap-chip ap-chip--filtro ap-chip--tono">
              <ShuffleIcon size={16} /> {t("Sorpresa", "随机")}
            </Link>
          )}
        </nav>
      </div>

      {cargando ? (
        <ul className="apd-modelos" aria-busy="true">
          {[0, 1, 2, 3, 4].map((k) => (
            <li key={k} className="apd-modelo apd-modelo--esqueleto" />
          ))}
        </ul>
      ) : !mostrados.length ? (
        <p className="ap-vacio">{filas.length ? t("Ningún modelo coincide", "没有匹配的模型") : t("Nivel pendiente de publicación", "该级别尚未发布")}</p>
      ) : (
        <ul className="apd-modelos">
          {mostrados.map(({ m, r }, i) => {
            const info = titulos[m.codigo];
            const [, ambEs, ambZh] = ambitoDe(m.ambito);
            const num = String(m.id || i + 1).padStart(2, "0");
            return (
              <li key={`${m.codigo}-${m.id}`} id={`dx-m-${m.id}`}>
                <Link to={`/oficial/${nivel}/${m.id}`} className={`apd-modelo ${r ? "hecho" : ""}`} aria-label={`${t("Modelo", "模型")} ${num}: ${info?.es || m.tema}`}>
                  <span className="apd-modelo__num" aria-hidden="true">
                    <Emblema e={info?.e} size={30} trazo={false} />
                    <b translate="no">{num}</b>
                  </span>
                  <span className="apd-modelo__txt">
                    <b>{info?.es || m.tema}</b>
                    {info?.zh && <small lang="zh">{info.zh}</small>}
                    <em>
                      {ambEs} · <span translate="no">{ambZh}</span> · {totalMin}′
                    </em>
                  </span>
                  {r ? (
                    <span className={`ap-chip apd-estado nota-${colorNota(r.total || 0)}`}>
                      <CheckIcon size={13} strokeWidth={3} /> {r.total || 0}%
                    </span>
                  ) : m.nuevo ? (
                    <span className="ap-chip apd-estado nuevo">
                      <SparklesIcon size={12} /> {t("Nuevo", "新")}
                    </span>
                  ) : (
                    <span className="ap-chip apd-estado">{t("Sin hacer", "未做")}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
