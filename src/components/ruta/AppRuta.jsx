import * as React from "react";
import { ANCHO_CARRIL } from "./geometria.js";
import { createPortal } from "react-dom";
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, ChevronDownIcon, ChevronUpIcon, FlameIcon, HeartIcon, LockIcon, PlayIcon, ZapIcon } from "lucide-react";
import { HojaInferior, Interruptor } from "../app/HojaInferior.jsx";
import { Aro } from "../camino/util.jsx";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { BADGES, setDailyGoal } from "../../lib/gamification.js";
import { getStreak } from "../../lib/streak.js";
import { MUNDO_NIVEL } from "./CabeceraRuta.jsx";
import { SelloPasaporte, FiltroTinta } from "./SelloPasaporte.jsx";
import { Pictograma } from "./paisajes.jsx";

/*
  v34 · La Ruta como app. En el teléfono (y en la app nativa):
    BarraApp   → una fila: dónde estoy (abre el índice de paradas) y los cuatro niveles.
    MuelleApp  → pegado a la barra inferior: lo que toca ahora y LA acción de la pantalla. «Mi día» se abre desde su anillo.
    HojaDia    → meta, retos y pasaporte (antes estaban al final de 17 800 px de mapa).
  En todos los tamaños:
    IndiceParadas → todas las unidades del nivel para saltar a una; VolverAClase → aparece si la clase en curso no se ve.
    CartelClase   → el cartel de la clase en curso sobre su medallón (dice qué se aprende, no es otro botón «Empezar»).
*/

export function BarraApp({ region, niveles, marcado, onCambiar, onIndice }) {
  return (
    <header className="rt34-barra">
      <button type="button" className="rt34-barra__lugar" onClick={onIndice} aria-haspopup="dialog" aria-label={`${region[0]}: ver todas las paradas · 查看所有单元`}>
        <b>{region[0]}</b>
        <span lang="zh">
          {region[1]} <ChevronDownIcon size={16} strokeWidth={3} aria-hidden="true" />
        </span>
      </button>
      <nav aria-label="Niveles · 级别">
        {niveles.map((nivel) => {
          const on = nivel.key === marcado;
          const mundo = MUNDO_NIVEL[nivel.key];
          return (
            <button key={nivel.key} type="button" aria-pressed={on} className={on ? "on" : ""} style={{ "--c": mundo.c, "--d": mundo.d }} onClick={() => onCambiar(nivel.key)} aria-label={`${nivel.key}: ${nivel.hechas} de ${nivel.total} clases · 已完成${nivel.hechas}课`}>
              <b translate="no">{nivel.key}</b>
              <i aria-hidden="true">
                <i style={{ transform: `scaleX(${nivel.total ? nivel.hechas / nivel.total : 0})` }} />
              </i>
            </button>
          );
        })}
      </nav>
    </header>
  );
}

/** ¿Se ve la unidad de la clase en curso? −1 está arriba · 0 a la vista · 1 abajo */
function useDonde(objetivo, clave) {
  const [donde, setDonde] = React.useState(0);
  React.useEffect(() => {
    const el = objetivo.current;
    setDonde(0);
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    // La unidad entera como referencia: con content-visibility, el nodo de una unidad lejana no tiene caja
    const caja = el.closest(".ruta-unit") || el;
    const ojo = new IntersectionObserver(([e]) => setDonde(e.isIntersecting ? 0 : e.boundingClientRect.top < 0 ? -1 : 1), { rootMargin: "-120px 0px -160px" });
    ojo.observe(caja);
    return () => ojo.disconnect();
  }, [objetivo, clave]);
  return donde;
}
const Flecha = ({ donde, tamano }) => (donde < 0 ? <ArrowUpIcon size={tamano} strokeWidth={3} aria-hidden="true" /> : <ArrowDownIcon size={tamano} strokeWidth={3} aria-hidden="true" />);

export function MuelleApp({ celebra, actual, cargando, onEmpezar, onDia, game, objetivo, clave, onVolver }) {
  const donde = useDonde(objetivo, clave);
  // En <body>: dentro de la página quedaría por debajo de la barra inferior y sujeto a sus transformaciones
  return createPortal(
    <div className="rt34-muelle">
      <button type="button" className="rt34-muelle__dia" onClick={onDia} aria-haspopup="dialog" aria-label={`Mi día: ${game.dailyXp} de ${game.goal} XP · 今日目标`}>
        <Aro pct={game.goalPct} lado={46} grosor={5}>
          <ChevronUpIcon size={20} strokeWidth={3} aria-hidden="true" />
        </Aro>
      </button>
      {celebra ? (
        <p>
          <b>¡Clase completada!</b>
          <small>
            Unidad {celebra.numero}, clase {celebra.n} <span lang="zh">第{celebra.n}课完成</span>
          </small>
        </p>
      ) : actual ? (
        <>
          <button type="button" className="rt34-muelle__clase" onClick={onVolver}>
            <b>{actual.clase.titulo || actual.titulo}</b>
            {donde ? (
              <small>
                <Flecha donde={donde} tamano={15} /> Ir a mi clase <span lang="zh">回到当前课</span>
              </small>
            ) : (
              <small>
                {actual.clase.hechas}/{actual.total} · Unidad {actual.numero}: {actual.titulo}
              </small>
            )}
          </button>
          <button type="button" className="rt34-empezar" onClick={onEmpezar} disabled={cargando}>
            {cargando ? <i className="rt34-giro" aria-hidden="true" /> : <PlayIcon size={18} fill="currentColor" aria-hidden="true" />}
            <span>
              {actual.clase.hechas ? "Seguir" : "Empezar"} <small lang="zh">{actual.clase.hechas ? "继续" : "开始"}</small>
            </span>
          </button>
        </>
      ) : (
        <p>
          <b>¡Nivel completado!</b>
          <small lang="zh">本级别已完成，请选择其他级别</small>
        </p>
      )}
    </div>,
    document.body,
  );
}

export function HojaDia({ abierta, onCerrar, game, retos, sellos, sellosGanados, totalSellos, region, inclinar, onInclinar }) {
  const [vista, setVista] = React.useState("dia");
  const racha = getStreak();
  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} titulo="Mi día" subtitulo="今日" className="rt34-hoja">
      <div className="rt34-pestanas" role="group" aria-label="Vista · 视图">
        <button type="button" aria-pressed={vista === "dia"} onClick={() => setVista("dia")}>
          Meta y retos <span lang="zh">目标</span>
        </button>
        <button type="button" aria-pressed={vista === "pasaporte"} onClick={() => setVista("pasaporte")}>
          Pasaporte <span lang="zh">护照</span>
        </button>
      </div>
      {vista === "dia" ? (
        <>
          <section className="rt34-meta">
            <Aro pct={game.goalPct} lado={76} grosor={8}>
              <b translate="no">{game.goalPct >= 100 ? <CheckIcon size={28} strokeWidth={3.4} /> : `${game.goalPct}%`}</b>
            </Aro>
            <div>
              <h3>
                Meta de hoy <span lang="zh">今日目标</span>
              </h3>
              <p>
                {game.dailyXp} de {game.goal} XP
              </p>
            </div>
            <div className="rt34-metas" role="group" aria-label="Cambiar la meta diaria · 修改每日目标">
              {[20, 30, 50].map((meta) => (
                <button key={meta} type="button" aria-pressed={game.goal === meta} onClick={() => setDailyGoal(meta)}>
                  {meta} XP
                </button>
              ))}
            </div>
            <ul className="rt34-cifras">
              <li>
                <FlameIcon size={20} aria-hidden="true" /> <b>{racha}</b> {racha === 1 ? "día" : "días"} <span lang="zh">连续</span>
              </li>
              <li>
                <HeartIcon size={20} aria-hidden="true" /> <b>{game.hearts}</b> vidas <span lang="zh">生命</span>
              </li>
              <li>
                <ZapIcon size={20} aria-hidden="true" /> <b>{game.level}</b> nivel <span lang="zh">等级</span>
              </li>
            </ul>
          </section>
          <section>
            <h3>
              Retos de hoy <span lang="zh">今日挑战</span>
            </h3>
            <ul className="rt34-retos">
              {retos.map((reto) => {
                const [es, zh] = reto.es.split(" · ");
                const hecho = reto.have >= reto.need;
                return (
                  <li key={reto.es} className={hecho ? "ok" : ""}>
                    <Aro pct={(reto.have / reto.need) * 100} lado={32} grosor={4}>
                      {hecho && <CheckIcon size={17} strokeWidth={4} aria-hidden="true" />}
                    </Aro>
                    <span>
                      {es} <small lang="zh">{zh}</small>
                    </span>
                    <em>
                      {Math.min(reto.have, reto.need)}/{reto.need}
                    </em>
                  </li>
                );
              })}
            </ul>
          </section>
          {"DeviceOrientationEvent" in window && (
            <section className="rt34-inclinar">
              <span>
                Mover el mapa al inclinar el móvil <small lang="zh">倾斜手机，看立体地图</small>
              </span>
              <Interruptor activo={inclinar} onCambio={onInclinar} etiqueta="Mover el mapa al inclinar el móvil · 倾斜手机看立体地图" />
            </section>
          )}
        </>
      ) : (
        <>
          <section>
            <FiltroTinta />
            <h3>
              {region[0]} <span lang="zh">{region[1]}</span>
              <em>
                {sellosGanados}/{totalSellos} sellos
              </em>
            </h3>
            <div className="rt34-sellos">
              {sellos.map((s) => (
                <SelloPasaporte key={s.numero} {...s} recien={false} />
              ))}
            </div>
          </section>
          <section>
            <h3>
              Logros <span lang="zh">成就</span>
            </h3>
            <ul className="rt34-logros">
              {BADGES.map((logro) => (
                <li key={logro.id} className={game.badges.includes(logro.id) ? "got" : ""}>
                  <Emoji3D emoji={logro.emoji} size={36} />
                  <span>
                    {logro.es} <small lang="zh">{logro.zh}</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </HojaInferior>
  );
}

// `paradas` = [{ numero, titulo, tituloZh, lugar, paisaje, hechas, total, abierta, actual }]
export function IndiceParadas({ abierta, onCerrar, paradas, region, nivel, onIr }) {
  const lista = React.useRef(null);
  React.useEffect(() => {
    if (abierta) requestAnimationFrame(() => lista.current?.querySelector(".actual")?.scrollIntoView({ block: "center" }));
  }, [abierta]);
  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} titulo={`${nivel} · ${region[0]}`} subtitulo={`${region[1]} · 共${paradas.length}个单元`} className="rt34-hoja rt34-indice">
      <ol ref={lista} className="rt34-paradas">
        {paradas.map((p) => {
          const completa = p.hechas >= p.total;
          return (
            <li key={p.numero}>
              <button type="button" className={`${p.actual ? "actual" : ""} ${completa ? "hecha" : p.abierta ? "" : "cerrada"}`} aria-current={p.actual ? "step" : undefined} onClick={() => onIr(p.numero)}>
                <span className="rt34-paradas__icono" aria-hidden="true">
                  <Pictograma tipo={p.paisaje} tamano={26} />
                </span>
                <span className="rt34-paradas__txt">
                  <b>
                    {p.numero}. {p.titulo}
                  </b>
                  <small>
                    <span lang="zh">{p.tituloZh}</span> · {p.lugar}
                  </small>
                </span>
                <em aria-label={completa ? "Completada · 已完成" : `${p.hechas} de ${p.total} clases · 课${p.abierta ? "" : ", bloqueada · 未解锁"}`}>
                  {completa ? <CheckIcon size={20} strokeWidth={3.4} /> : p.abierta ? `${p.hechas}/${p.total}` : <LockIcon size={17} strokeWidth={2.6} />}
                </em>
              </button>
            </li>
          );
        })}
      </ol>
    </HojaInferior>
  );
}

// Tableta y ordenador (en el teléfono lo hace el muelle). Aparece solo si la clase en curso ha salido de la pantalla; la flecha dice hacia dónde está
export function VolverAClase({ objetivo, clave, onVolver }) {
  const donde = useDonde(objetivo, clave);
  return (
    <div className="rt34-volver">
      <button type="button" className={donde ? "visible" : ""} tabIndex={donde ? 0 : -1} aria-hidden={donde ? undefined : "true"} onClick={onVolver}>
        <Flecha donde={donde} tamano={20} />
        <span>
          Mi clase <small lang="zh">当前课程</small>
        </span>
      </button>
    </div>
  );
}

export function CartelClase({ clase, titulo, x, antes, movil, onClick }) {
  // En el teléfono el muelle ya dice qué clase es: aquí basta con señalar el sitio
  if (movil) {
    return (
      <span className="rt34-cartel corto" aria-hidden="true">
        <b>
          Estás aquí <i lang="zh">你在这里</i>
        </b>
      </span>
    );
  }
  // Se abre hacia fuera del camino: así no tapa la clase anterior, que está al otro lado
  const desvio = x - ANCHO_CARRIL / 2;
  const lado = (antes === undefined ? desvio : x - antes) < 0 ? -1 : 1;
  return (
    <button type="button" className={`rt34-cartel ${lado < 0 ? "izq" : "der"}`} onClick={onClick} tabIndex={-1} aria-hidden="true" style={{ "--fuera": `${Math.round(lado * desvio)}px` }}>
      <b>{clase.titulo || titulo}</b>
      <span lang="zh">{clase.tituloChino}</span>
      <em>
        <small>~{clase.minutos || 50} min</small> · Ver la clase <i lang="zh">查看</i> <ChevronDownIcon size={15} strokeWidth={3} aria-hidden="true" />
      </em>
    </button>
  );
}
