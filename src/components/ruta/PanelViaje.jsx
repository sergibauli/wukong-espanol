import * as React from "react";
import { Link } from "react-router";
import { createPortal } from "react-dom";
import { PlayIcon, CheckIcon, XIcon, ChevronUpIcon, FlameIcon, HeartIcon, ZapIcon } from "lucide-react";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { BADGES, setDailyGoal } from "../../lib/gamification.js";
import { getStreak } from "../../lib/streak.js";
import { LESSON_META } from "../../lib/lessons.js";
import { useModalAccesible } from "../../lib/useModalAccesible.js";
import { Aro } from "../camino/util.jsx";
import { SelloPasaporte, FiltroTinta } from "./SelloPasaporte.jsx";

// v30 · Panel de la Ruta en tableta y ordenador: una sola hoja con lo que toca ahora, la meta de hoy, los retos y el
// pasaporte resumido (el libro completo se abre aparte). En tableta vertical se pliega en un muelle al pie del mapa.

// Cuánto del mapa ha recuperado el color: la misma vista en tinta y, encima, en color hasta donde ha llegado el alumno
export function MapaColor({ nivel, hechas, total }) {
  const pct = total ? (hechas / total) * 100 : 0;
  const vista = (tono) => `${import.meta.env.BASE_URL}theme/ruta/mundo/mini-${nivel}-${tono}.webp`;
  return (
    <figure className="rt34-mapa" style={{ "--pct": `${pct >= 100 ? 110 : Math.max(9, pct)}%` }}>
      <img src={vista("tinta")} alt="" />
      <img src={vista("color")} alt="" className="color" />
      <figcaption>
        <b>
          Tu mapa en color <span lang="zh">点亮地图</span>
        </b>
        <em>
          {hechas}/{total} <span lang="zh">课</span>
        </em>
      </figcaption>
    </figure>
  );
}

function Siguiente({ actual, cargando, onEmpezar }) {
  if (!actual)
    return (
      <section className="cam-sig">
        <h2>Nivel completado</h2>
        <p className="cam-zh" lang="zh">本级别已完成</p>
        <p className="cam-dato">
          Elige otro nivel arriba para seguir el viaje · <span lang="zh">请在上方选择其他级别</span>
        </p>
      </section>
    );
  const { numero, clase, titulo, total, totalClases } = actual;
  const i = Math.max(0, clase.lecciones.findIndex((hecha) => !hecha));
  return (
    <section className="cam-sig" aria-labelledby="cam-sig-t">
      <p className="cam-dato">
        Unidad {numero}, clase {clase.n} de {totalClases} · <span lang="zh">第{clase.n}课</span>
      </p>
      <h2 id="cam-sig-t">{clase.titulo || titulo}</h2>
      <p className="cam-zh" lang="zh">{clase.tituloChino}</p>
      <ol className="cam-pasos" aria-label={`${clase.hechas} de ${total} lecciones hechas`}>
        {clase.lecciones.map((hecha, k) => (
          <li key={k} className={hecha ? "ok" : k === i ? "ahora" : ""} title={`${LESSON_META[k].es} · ${LESSON_META[k].zh}`} />
        ))}
      </ol>
      <p className="cam-dato">
        Lección {i + 1} de {total}: {LESSON_META[i].es} · <span lang="zh">{LESSON_META[i].zh}</span>
      </p>
      <button type="button" className="cam-btn" disabled={cargando} onClick={() => onEmpezar(i)}>
        <PlayIcon size={18} fill="currentColor" aria-hidden="true" />
        {cargando ? "Cargando… · 加载中" : clase.hechas ? "Seguir · 继续" : "Empezar · 开始"}
      </button>
      <Link className="cam-enlace" to={`/modulos/modulo-${numero}?clase=${clase.n}`}>
        Ver la guía de la clase · <span lang="zh">查看课程</span>
      </Link>
    </section>
  );
}

function Meta({ game }) {
  const racha = getStreak();
  return (
    <section className="cam-meta" aria-labelledby="cam-meta-t">
      <Aro pct={game.goalPct} lado={58} grosor={6}>
        <b translate="no">{game.goalPct >= 100 ? <CheckIcon size={22} strokeWidth={3.4} /> : `${game.goalPct}%`}</b>
      </Aro>
      <div>
        <h3 id="cam-meta-t">
          Meta de hoy <span lang="zh">今日目标</span>
        </h3>
        <p className="cam-dato">
          {game.dailyXp} de {game.goal} XP
        </p>
      </div>
      <div className="cam-metas" role="group" aria-label="Cambiar la meta diaria · 修改每日目标">
        {[20, 30, 50].map((meta) => (
          <button key={meta} type="button" aria-pressed={game.goal === meta} onClick={() => setDailyGoal(meta)}>
            {meta} XP
          </button>
        ))}
      </div>
      <ul className="cam-cifras">
        <li title="Racha · 连续天数">
          <FlameIcon size={17} aria-hidden="true" /> {racha} {racha === 1 ? "día" : "días"} <span lang="zh">连续</span>
        </li>
        <li title="Vidas · 生命">
          <HeartIcon size={17} aria-hidden="true" /> {game.hearts} <span lang="zh">生命</span>
        </li>
        <li title={`${game.into}/${game.need} XP`}>
          <ZapIcon size={17} aria-hidden="true" /> Nivel {game.level} <span lang="zh">等级</span>
        </li>
      </ul>
    </section>
  );
}

function Retos({ retos }) {
  return (
    <section className="cam-retos" aria-labelledby="cam-retos-t">
      <h3 id="cam-retos-t">
        Retos de hoy <span lang="zh">今日挑战</span>
      </h3>
      <ul>
        {retos.map((reto) => {
          const [es, zh] = reto.es.split(" · ");
          const hecho = reto.have >= reto.need;
          return (
            <li key={reto.es} className={hecho ? "ok" : ""}>
              <Aro pct={(reto.have / reto.need) * 100} lado={26} grosor={4}>
                {hecho && <CheckIcon size={14} strokeWidth={4} aria-hidden="true" />}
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
  );
}

// `sellos` = [{ numero, parada, conseguido, fecha, recien, siguiente }] del nivel que se está viendo
function PasaporteResumen({ sellos, total, conseguidos, onAbrir }) {
  const ganados = sellos.filter((s) => s.conseguido);
  const siguiente = sellos.find((s) => s.siguiente);
  const vista = [...ganados.slice(siguiente ? -3 : -4), siguiente].filter(Boolean);
  // Al principio no hay sellos: se enseñan los primeros que se van a ganar, en vez de una página vacía
  const relleno = sellos.filter((s) => !s.conseguido && !s.siguiente).slice(0, 4 - vista.length);
  return (
    <section className="cam-pasaporte" aria-labelledby="cam-pas-t">
      <h3 id="cam-pas-t">
        Pasaporte <span lang="zh">旅行护照</span>
        <em>
          {conseguidos}/{total} sellos
        </em>
      </h3>
      <button type="button" onClick={onAbrir} aria-haspopup="dialog" aria-label="Abrir el pasaporte y los logros · 打开护照与成就">
        <span className="cam-sellos">
          {[...vista, ...relleno].map((s) => (
            <SelloPasaporte key={s.numero} {...s} />
          ))}
        </span>
        <span className="cam-enlace">
          Ver sellos y logros · <span lang="zh">查看印章与成就</span>
        </span>
      </button>
    </section>
  );
}

function PasaporteAbierto({ nivel, region, sellos, game, onCerrar }) {
  const raiz = React.useRef(null);
  useModalAccesible(raiz, { enfocar: true, onEscape: onCerrar });
  return createPortal(
    <div className="cam-modal" onClick={onCerrar}>
      <div className="cam-libro" ref={raiz} role="dialog" aria-modal="true" aria-labelledby="cam-libro-t" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2 id="cam-libro-t">
            Pasaporte del viaje <span lang="zh">旅行护照</span>
          </h2>
          <p>
            {nivel}, {region[0]} · <span lang="zh">{region[1]}</span>
          </p>
          <button type="button" className="cam-cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭">
            <XIcon size={20} />
          </button>
        </header>
        <div className="cam-libro__cuerpo">
          <div className="cam-libro__sellos">
            {sellos.map((s) => (
              <SelloPasaporte key={s.numero} {...s} recien={false} />
            ))}
          </div>
          <div className="cam-libro__logros">
            <h3>
              Logros <span lang="zh">成就</span>
            </h3>
            <ul>
              {BADGES.map((logro) => {
                const got = game.badges.includes(logro.id);
                return (
                  <li key={logro.id} className={got ? "got" : ""}>
                    <Emoji3D emoji={logro.emoji} size={36} />
                    <span>
                      {logro.es} <small lang="zh">{logro.zh}</small>
                    </span>
                  </li>
                );
              })}
            </ul>
            <h3>
              Nivel {game.level} <span lang="zh">等级</span>
            </h3>
            <span className="cam-linea" aria-hidden="true">
              <i style={{ width: `${game.pct}%` }} />
            </span>
            <p className="cam-dato">
              {game.into} de {game.need} XP para el siguiente · <span lang="zh">升级经验</span>
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function PanelViaje({ clasesHechas, clasesTotal, actual, cargando, onEmpezar, game, retos, sellos, totalSellos, sellosGanados, nivel, region }) {
  const [abierto, setAbierto] = React.useState(false); // muelle de la tableta vertical desplegado
  const [libro, setLibro] = React.useState(false);
  const raiz = React.useRef(null);
  React.useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => !raiz.current?.contains(e.target) && !e.target.closest?.(".cam-modal") && setAbierto(false);
    const tecla = (e) => e.key === "Escape" && !document.querySelector(".cam-modal") && setAbierto(false);
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);
  const hechos = retos.filter((r) => r.have >= r.need).length;
  const i = actual ? Math.max(0, actual.clase.lecciones.findIndex((h) => !h)) : 0;
  return (
    <aside ref={raiz} className={`cam-panel ${abierto ? "abierto" : ""}`} aria-label="Tu viaje de hoy · 今日旅程">
      <FiltroTinta />
      <div className="cam-hoja" id="cam-hoja">
        <MapaColor nivel={nivel} hechas={clasesHechas} total={clasesTotal} />
        <Siguiente actual={actual} cargando={cargando} onEmpezar={onEmpezar} />
        <Meta game={game} />
        <Retos retos={retos} />
        <PasaporteResumen sellos={sellos} total={totalSellos} conseguidos={sellosGanados} onAbrir={() => setLibro(true)} />
      </div>
      <div className="cam-muelle">
        <button type="button" className="cam-muelle__hoy" aria-expanded={abierto} aria-controls="cam-hoja" onClick={() => setAbierto((v) => !v)}>
          <Aro pct={game.goalPct} lado={46} grosor={5}>
            <ChevronUpIcon size={20} strokeWidth={3} aria-hidden="true" />
          </Aro>
          <span>
            <b>
              Mi día <span lang="zh">今日</span>
            </b>
            <small>
              {game.dailyXp}/{game.goal} XP, {hechos}/{retos.length} retos
            </small>
          </span>
        </button>
        {actual && (
          <>
            <p>
              <b>{actual.clase.titulo || actual.titulo}</b>
              <small>
                Unidad {actual.numero}, clase {actual.clase.n} · <span lang="zh">{actual.clase.tituloChino}</span>
              </small>
            </p>
            <button type="button" className="cam-btn" disabled={cargando} onClick={() => onEmpezar(i)}>
              <PlayIcon size={18} fill="currentColor" aria-hidden="true" />
              {actual.clase.hechas ? "Seguir · 继续" : "Empezar · 开始"}
            </button>
          </>
        )}
      </div>
      {libro && <PasaporteAbierto nivel={nivel} region={region} sellos={sellos} game={game} onCerrar={() => setLibro(false)} />}
    </aside>
  );
}
