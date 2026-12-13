import * as React from "react";
import { FlameIcon, ZapIcon, PlayIcon, CheckIcon } from "lucide-react";
import { getStreak } from "../../lib/streak.js";

// Inicio de la app (Ruta): saludo compacto con racha y XP, tarjeta «Continuar» con la clase en curso
// y el nivel en botones segmentados. Debajo sigue el camino ilustrado de siempre.
function saludo() {
  const h = new Date().getHours();
  if (h < 6) return ["Buenas noches", "晚上好"];
  if (h < 13) return ["Buenos días", "早上好"];
  if (h < 20) return ["Buenas tardes", "下午好"];
  return ["Buenas noches", "晚上好"];
}

export function RutaCabeceraApp({ game, niveles, marcado, onCambiar, actual, cargando, onContinuar, region }) {
  const racha = getStreak();
  const [es, zh] = saludo();
  const pctMeta = game.goalPct ?? 0;
  return (
    <div className="apr-cab">
      <div className="apr-saludo">
        <div className="apr-saludo__txt">
          <h1 className="ap-titulo-l">
            {es} <span lang="zh">{zh}</span>
          </h1>
          <small>
            {region[0]} · <span lang="zh">{region[1]}</span>
          </small>
        </div>
        <div className="apr-chips">
          <span className={`ap-chip apr-chip-racha ${racha ? "on" : ""}`} title="Racha · 连续天数">
            <FlameIcon size={16} fill="currentColor" strokeWidth={1.6} /> {racha}
          </span>
          <span className="ap-chip apr-chip-xp" title={`Nivel ${game.level} · ${game.into}/${game.need} XP`}>
            <ZapIcon size={16} fill="currentColor" strokeWidth={1.6} /> Nv {game.level}
          </span>
        </div>
      </div>

      <div className="apr-meta" role="img" aria-label={`Meta diaria ${game.dailyXp}/${game.goal} XP`}>
        <span className="apr-meta__txt">
          Meta diaria · <span lang="zh">每日目标</span>
        </span>
        <span className="ap-barra apr-meta__barra" aria-hidden="true">
          <i style={{ width: `${pctMeta}%` }} />
        </span>
        <b>
          {game.dailyXp}/{game.goal} XP
        </b>
      </div>

      {actual ? (
        <button type="button" className="ap-continuar apr-hero apr-hero__cta" onClick={onContinuar} disabled={cargando}>
          <span className="apr-hero__moneda" aria-hidden="true" translate="no">
            {actual.clase.n}
          </span>
          <span className="ap-continuar__txt">
            <small>
              {actual.clase.hechas ? "Continuar · 继续" : "Empezar · 开始"} · U{actual.numero} · Clase {actual.clase.n}
            </small>
            <b>{actual.clase.titulo || actual.titulo}</b>
            <span className="apr-hero__prog">
              <span className="ap-barra ap-barra--clara" aria-hidden="true">
                <i style={{ width: `${(actual.clase.hechas / actual.total) * 100}%` }} />
              </span>
              <em>
                {actual.clase.hechas}/{actual.total}
              </em>
            </span>
          </span>
          <span className="ap-continuar__play" aria-hidden="true">
            {cargando ? <span className="apr-giro" /> : <PlayIcon size={20} fill="currentColor" />}
          </span>
        </button>
      ) : (
        <div className="ap-continuar apr-hero apr-hero--hecho">
          <span className="apr-hero__moneda" aria-hidden="true">
            <CheckIcon size={26} strokeWidth={3} />
          </span>
          <span className="ap-continuar__txt">
            <small>Nivel completado · 本级完成</small>
            <b>¡Todas las clases hechas!</b>
          </span>
        </div>
      )}

      <div className="ap-seg" role="tablist" aria-label="Nivel · 级别">
        {niveles.map((nivel) => {
          const on = nivel.key === marcado;
          const pct = nivel.total ? Math.round((nivel.hechas / nivel.total) * 100) : 0;
          return (
            <button key={nivel.key} type="button" role="tab" aria-selected={on} className={`ap-seg__btn ${on ? "on" : ""}`} data-nivel={nivel.key} onClick={() => onCambiar(nivel.key)}>
              <b translate="no">
                {on && <CheckIcon size={14} strokeWidth={3} />} {nivel.key}
              </b>
              <small>{pct}%</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
