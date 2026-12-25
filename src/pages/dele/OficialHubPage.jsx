// Exámenes modelo DELE (#/oficial): las cuatro puertas. Un biombo lacado con el mundo de cada nivel; se abre una hoja y se entra.
import * as React from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRightIcon, ChartNoAxesColumnIcon, CompassIcon, EarIcon, MicIcon, PlayIcon, TargetIcon, Wand2Icon, ZapIcon } from "lucide-react";
import { LightShell } from "../../components/layout/LightShell.jsx";
import { BiomboNiveles } from "../../components/dele/BiomboNiveles.jsx";
import { FilaNavidad } from "../../components/dele/FilaNavidad.jsx";
import { PaisajeNivel } from "../../components/dele/PaisajeNivel.jsx";
import { PulsoNivel } from "../../components/dele/PulsoNivel.jsx";
import { borradoresOficiales, trabajoEnPalabras, resultadosOficiales } from "../../lib/oficialMio.js";
import { TITULOS } from "../../data/oficial/titulos.js";
import "../../styles/v34-dele-oficial.css";
import "../../styles/v36-oficial-lista.css";

// Solo cuenta los simulacros nuevos por el nombre del archivo (A1-21.json…), sin descargar su contenido
const NUEVOS = { A1: 0, A2: 0, B1: 0, B2: 0 };
for (const ruta of Object.keys(import.meta.glob("../../data/oficial/nuevos/*.json"))) {
  const n = ruta.split("/").pop().slice(0, 2);
  if (n in NUEVOS) NUEVOS[n] += 1;
}
const NIVELES = [
  { key: "A1", nombre: "Acceso", zh: "入门级", mundoZh: "竹林春晓" },
  { key: "A2", nombre: "Plataforma", zh: "基础级", mundoZh: "元宵灯会" },
  { key: "B1", nombre: "Umbral", zh: "进阶级", mundoZh: "水墨山河" },
  { key: "B2", nombre: "Avanzado", zh: "高阶级", mundoZh: "紫禁之巅" },
].map((l) => ({ ...l, total: 20 + NUEVOS[l.key], nuevos: NUEVOS[l.key] }));
const TOTAL = NIVELES.reduce((a, l) => a + l.total, 0);

const HERRAMIENTAS = [
  { to: "/examenes/generador", Icono: ZapIcon, es: "Examen rápido", zh: "自动模拟考" },
  { to: "/examenes", Icono: TargetIcon, es: "Por destrezas", zh: "分项练习" },
  { to: "/examinador-oral", Icono: MicIcon, es: "Examinador oral", zh: "口语考官" },
  { to: "/audicion", Icono: EarIcon, es: "Acentos", zh: "口音听力" },
  { to: "/generador", Icono: Wand2Icon, es: "Generador", zh: "出题" },
  { to: "/mi-dele", Icono: ChartNoAxesColumnIcon, es: "Mi progreso", zh: "我的进度" },
  { to: "/diagnostico", Icono: CompassIcon, es: "¿Qué nivel tengo?", zh: "水平测试" },
];

// Resultados guardados por el examen, sin cargar los modelos
function leerProgreso() {
  const r = resultadosOficiales();
  return Object.fromEntries(NIVELES.map((l) => [l.key, { hechos: r[l.key].length, suma: r[l.key].reduce((a, x) => a + (Number(x.total) || 0), 0), ids: new Set(r[l.key].map((x) => x.id)), resultados: r[l.key] }]));
}

// Primer modelo sin hacer del nivel (null si están todos)
function siguienteDe({ key, total }, { ids }) {
  for (let n = 1; n <= total; n++) if (!ids.has(String(n))) return n;
  return null;
}
// Nivel recomendado: el más alto empezado y sin terminar, o A1 si aún no hay nada
function nivelRecomendado(progreso) {
  return NIVELES.reduce((r, l, i) => (progreso[l.key].hechos > 0 && progreso[l.key].hechos < l.total ? i : r), 0);
}

export default function OficialHubPage() {
  const navigate = useNavigate();
  const [progreso] = React.useState(leerProgreso);
  const [aMedias] = React.useState(() => borradoresOficiales().filter((x) => !x.entregado));
  // Manda lo que dejaste a medias; si no hay nada, el nivel que llevas empezado
  const recomendado = React.useMemo(() => (aMedias.length ? NIVELES.findIndex((l) => l.key === aMedias[0].nivel) : nivelRecomendado(progreso)), [progreso, aMedias]);
  const [elegido, setElegido] = React.useState(() => {
    const g = NIVELES.findIndex((l) => l.key === sessionStorage.getItem("de34o-puerta"));
    // la puerta que abriste, salvo que después hayas dejado un examen a medias
    return g < 0 || aMedias[0]?.fecha > Number(sessionStorage.getItem("de34o-puerta-t")) ? recomendado : g;
  });
  const [entrar, setEntrar] = React.useState(false);
  const espera = React.useRef(0);
  React.useEffect(() => () => clearTimeout(espera.current), []);

  const elegir = (i) => {
    if (entrar) return;
    setElegido(i);
    sessionStorage.setItem("de34o-puerta", NIVELES[i].key);
    sessionStorage.setItem("de34o-puerta-t", Date.now());
  };
  const nivel = NIVELES[elegido];
  // La cámara cruza la puerta y, a medio camino, cambia la pantalla
  const cruzar = (e) => {
    if (e?.metaKey || e?.ctrlKey || e?.shiftKey) return;
    e?.preventDefault();
    if (entrar) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEntrar(true);
    espera.current = setTimeout(() => navigate(`/oficial/${nivel.key}`), quieto ? 0 : 420);
  };

  const hechosTotal = NIVELES.reduce((a, l) => a + progreso[l.key].hechos, 0);
  const media = (h, s) => (h ? Math.round(s / h) : null);
  const mediaTotal = media(hechosTotal, NIVELES.reduce((a, l) => a + progreso[l.key].suma, 0));
  const datos = React.useMemo(() => NIVELES.map((l) => ({ nivel: l.key, zh: l.zh, mundoZh: l.mundoZh, total: l.total, hechos: Math.min(l.total, progreso[l.key].hechos) })), [progreso]);
  const p = progreso[nivel.key];
  const mediaNivel = media(p.hechos, p.suma);
  const medio = aMedias.find((x) => x.nivel === nivel.key && x.id <= nivel.total);
  const sig = medio?.id ?? siguienteDe(nivel, p);
  const nuevoAlumno = !hechosTotal && !aMedias.length;
  const titulo = sig && TITULOS[`${nivel.key}-${String(sig).padStart(2, "0")}`];

  return (
    <LightShell>
      <div className="de34o-raiz gm-no-adapt">
        <div className="de34o de34o-hub" data-nivel={nivel.key}>
          <header className="de34o-cab">
            <h1>
              Exámenes modelo DELE <span lang="zh">整套模拟考试</span>
            </h1>
            <p>
              {hechosTotal ? (
                <>
                  <b>{hechosTotal}</b> de {TOTAL} hechos, media <b>{mediaTotal} %</b> <span lang="zh">已完成{hechosTotal}套，平均{mediaTotal}%</span>
                </>
              ) : (
                <>
                  {TOTAL} exámenes completos <span lang="zh">{TOTAL}套完整试题</span>
                </>
              )}
            </p>
          </header>

          <section className="de34o-sala" aria-label="Elige tu nivel · 选择级别">
            <div className="pr36-mundo" aria-hidden="true">
              <PaisajeNivel key={nivel.key} nivel={nivel.key} />
            </div>
            <BiomboNiveles datos={datos} elegido={elegido} entrar={entrar} onElegir={elegir} onEntrar={() => cruzar()} />
            <div className="de34o-puertas" role="group" aria-label="Niveles · 级别">
              {NIVELES.map((l, i) => {
                const q = progreso[l.key];
                return (
                  <button key={l.key} type="button" data-nivel={l.key} aria-pressed={i === elegido} onClick={() => elegir(i)}>
                    <b>{l.key}</b>
                    <span className="de34o-puertas__n">
                      {l.nombre} <span lang="zh">{l.zh}</span>
                    </span>
                    <small>
                      {q.hechos}/{l.total}
                      <i> hechos</i>
                    </small>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="de34o-paso pr36-paso" data-medias={medio ? "" : undefined} aria-live="polite">
            <p className="de34o-paso__nivel">
              <b>
                {nivel.key} {nivel.nombre}
              </b>
              <span>
                {p.hechos && medio ? (
                  <>
                    {p.hechos} de {nivel.total} hechos <span lang="zh">已完成</span>
                  </>
                ) : p.hechos ? (
                  <>
                    {p.hechos} de {nivel.total} hechos, media {mediaNivel} % <span lang="zh">平均{mediaNivel}%</span>
                  </>
                ) : (
                  <>
                    {nivel.total} modelos, {nivel.nuevos} nuevos <span lang="zh">{nivel.nuevos}套新题</span>
                  </>
                )}
              </span>
            </p>
            {sig ? (
              <Link to={`/oficial/${nivel.key}/${sig}`} className="de34o-toca">
                <i aria-hidden="true">
                  <PlayIcon size={18} fill="currentColor" />
                </i>
                <span>
                  <small>
                    {medio ? (
                      <>
                        A medias: modelo {[sig, trabajoEnPalabras(medio)].filter(Boolean).join(", ")} <span lang="zh">未完成</span>
                      </>
                    ) : (
                      <>
                        {elegido === recomendado ? "Te toca" : "Siguiente"}: modelo {sig} <span lang="zh">第{sig}套</span>
                      </>
                    )}
                  </small>
                  <b>
                    {titulo?.es || `${nivel.key}, modelo ${sig}`} {titulo && <span lang="zh">{titulo.zh}</span>}
                  </b>
                </span>
              </Link>
            ) : (
              <p className="de34o-toca hecho">
                <span>
                  <b>
                    Nivel completo <span lang="zh">本级全部完成</span>
                  </b>
                </span>
              </p>
            )}
            {medio ? (
              <div className="pr36-dos">
                <Link to={`/oficial/${nivel.key}/${medio.id}`} className="de34o-btn">
                  <span>
                    Seguir <span lang="zh">继续</span>
                  </span>
                  <ArrowRightIcon size={20} aria-hidden="true" />
                </Link>
                <Link to={`/oficial/${nivel.key}`} className="pr36-otro" onClick={cruzar}>
                  Ver los {nivel.total} <span lang="zh">全部{nivel.total}套</span>
                </Link>
              </div>
            ) : (
              <Link to={`/oficial/${nivel.key}`} className="de34o-btn" onClick={cruzar}>
                <span>
                  Entrar en {nivel.key} <span lang="zh">进入</span>
                </span>
                <ArrowRightIcon size={20} aria-hidden="true" />
              </Link>
            )}
            {p.hechos > 0 && <PulsoNivel nivel={nivel.key} resultados={p.resultados} />}
            {nuevoAlumno && (
              <Link to="/diagnostico" className="pr36-nuevo">
                ¿No sabes tu nivel? <span lang="zh">不知道自己的水平？测一测</span>
              </Link>
            )}
          </section>

          <nav className="de34o-util" aria-label="Otras formas de prepararte · 更多备考方式">
            {HERRAMIENTAS.map(({ to, Icono, es, zh }) => (
              <Link key={to} to={to} data-aviso={(nuevoAlumno && to === "/diagnostico") || undefined}>
                <Icono size={22} aria-hidden="true" />
                <span>
                  {es} <span lang="zh">{zh}</span>
                </span>
              </Link>
            ))}
          </nav>
          <FilaNavidad />
        </div>
      </div>
    </LightShell>
  );
}
