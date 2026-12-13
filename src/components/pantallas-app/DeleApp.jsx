import * as React from "react";
import { Link } from "react-router";
import { ChevronRightIcon, ZapIcon, Wand2Icon, CompassIcon, SparklesIcon, PlayIcon } from "lucide-react";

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
