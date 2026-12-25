import * as React from "react";
import { ChevronRightIcon, ExternalLinkIcon, PlayIcon } from "lucide-react";
import { Objeto } from "../components/tres/index.jsx";
import { esperaGlobo } from "../components/tres/esperasSecciones.jsx";
import { sinMovimiento } from "../components/recursos/comun.jsx";
import { VIDEOS } from "../components/recursos/videos/canales.js";
import { GloboPlano } from "../components/recursos/videos/GloboPlano.jsx";
import "../styles/v34-recursos-videos.css";
import { perezosaAdorno } from "../lib/perezosa.js";

const Globo = perezosaAdorno(() => import("../components/recursos/videos/ObjetoGlobo.jsx"));
const NIVELES = ["Todos", "A1", "A2", "B1", "B2"];
const ACENTOS = ["Todos", "España", "México", "Colombia", "Argentina", "Varios"];
const VUELTA = ["España", "México", "Colombia", "Argentina", "Varios"]; // orden del viaje
const ACENTO_ZH = { Todos: "全部", España: "西班牙", México: "墨西哥", Colombia: "哥伦比亚", Argentina: "阿根廷", Varios: "多种" };
const cuadra = (v, nivel, acento) => (nivel === "Todos" || v.nivel === nivel) && (acento === "Todos" || v.acento === acento);
const cuantos = (nivel, acento) => VIDEOS.filter((v) => cuadra(v, nivel, acento)).length;

const Nube = () => (
  <svg viewBox="0 0 40 22" width="34" height="19" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 18c7 0 9 1 14 1h13a6 6 0 0 0 1.5-11.8A6 6 0 0 0 21 6a7 7 0 0 0-12 5c-3 .4-4 2-4 3" /><path d="M21 12a3 3 0 1 1-3-3M29 14a2.4 2.4 0 1 0-2.4-2.4" />
  </svg>
);

// el primer canal de la elección lleva el único botón dorado de la pantalla: ver vídeos es lo principal
function Canal({ video, conPais, primero }) {
  return (
    <li className="re34-videos__canal">
      <span className="re34-videos__nivel" data-nivel={video.nivel}>{video.nivel}</span>
      <div className="re34-videos__que">
        <h3>{video.titulo}</h3>
        <p className="re34-videos__quien">{video.canal} · {video.tema} <span lang="zh">{video.temaZh}</span>{conPais && <> · {video.acento} <span lang="zh">{ACENTO_ZH[video.acento]}</span></>}</p>
        <p className="re34-videos__oiras">{video.descripcion} <span lang="zh">{video.descripcionZh}</span></p>
        <div className="re34-videos__ir">
          <a className={`re34-videos__ver ${primero ? "re34-principal" : ""}`} href={`https://www.youtube.com/results?search_query=${encodeURIComponent(video.query)}`} target="_blank" rel="noreferrer" aria-label={`Ver vídeos de ${video.canal}: ${video.titulo} · 看视频`}>
            <PlayIcon size={17} fill="currentColor" aria-hidden="true" /> Ver vídeos <span lang="zh">看视频</span>
          </a>
          {video.canalHandle && (
            <a className="re34-videos__suyo" href={`https://www.youtube.com/${video.canalHandle}`} target="_blank" rel="noreferrer" aria-label={`Canal ${video.canal} · 频道`}>
              Canal <span lang="zh">频道</span> <ExternalLinkIcon size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

function VideosPage() {
  const [nivel, setNivel] = React.useState("Todos");
  const [acento, setAcento] = React.useState("Todos");
  const lista = React.useRef(null), muelle = React.useRef(null), escenario = React.useRef(null);
  const filtrados = React.useMemo(() => VIDEOS.filter((v) => cuadra(v, nivel, acento)), [nivel, acento]);
  const activos = React.useMemo(() => Object.fromEntries(ACENTOS.map((a) => [a, cuantos(nivel, a)])), [nivel]);
  // siguiente parada con canales de este nivel
  const siguiente = React.useMemo(() => {
    const i = VUELTA.indexOf(acento), orden = [...VUELTA.slice(i + 1), ...VUELTA.slice(0, Math.max(0, i))];
    return orden.find((a) => activos[a]);
  }, [acento, activos]);
  const ir = (a, subir) => {
    if (!a) return;
    setAcento(a);
    // desde el pie de la lista, en el móvil, se sube a ver el salto
    if (subir && escenario.current.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: sinMovimiento() ? "auto" : "smooth" });
  };
  const limpiar = () => { setNivel("Todos"); setAcento("Todos"); };
  const pasar = (d) => {
    if (d?.pais) return ir(d.pais);
    ir(ACENTOS[(ACENTOS.indexOf(acento) + d + ACENTOS.length) % ACENTOS.length]);
  };
  React.useEffect(() => {
    if (lista.current) lista.current.scrollTop = 0;
    const m = muelle.current, b = m?.querySelector('[aria-pressed="true"]');
    if (b) m.scrollTo({ left: b.offsetLeft - (m.clientWidth - b.offsetWidth) / 2, behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [acento, nivel]);

  // en el móvil el muelle se desliza: mientras queden países a la derecha, se desvanece el borde y asoma una flecha
  const [quedan, setQuedan] = React.useState(false);
  const medirMuelle = React.useCallback(() => { const m = muelle.current; if (m) setQuedan(m.scrollLeft + m.clientWidth < m.scrollWidth - 8); }, []);
  React.useEffect(() => {
    const ro = new ResizeObserver(medirMuelle); ro.observe(muelle.current);
    return () => ro.disconnect();
  }, [medirMuelle]);

  const n = filtrados.length;
  return (
    <div className="re34 re34-videos gm-no-adapt">
      <section className="re34-videos__escenario" ref={escenario} aria-label="Elige un acento en el globo · 在地球仪上选择口音">
        <header className="re34-videos__titulo">
          <h1>Vídeos y acentos <span lang="zh">视频与口音</span></h1>
          <p className="re34-videos__lema">El salto en la nube <span lang="zh">筋斗云</span></p>
          <p className="re34-videos__pista">Toca un farolillo y elige un acento <span lang="zh">点灯笼，选口音</span></p>
        </header>
        <Objeto
          Pieza={Globo} clase="globo" className="re34-videos__globo" valores={{ pais: acento, activos }} onPasar={pasar}
          onPulsar={(e) => { if (e.detail === 0) ir(siguiente); }}
          espera={esperaGlobo} alternativa={<GloboPlano pais={acento} activos={activos} />}
          etiqueta={`Globo de acentos: ${acento === "Todos" ? "todos los países" : acento}. Flechas para cambiar de país · 口音地球仪：${ACENTO_ZH[acento]}，用方向键切换国家`}
        />
        <div className="re34-videos__muelle" data-mas={quedan || undefined}>
        <div className="re34-videos__paises" ref={muelle} onScroll={medirMuelle} role="group" aria-label="Acento · 口音" data-sin-volver>
          {ACENTOS.map((a) => (
            <button key={a} type="button" aria-pressed={acento === a} data-vacio={!activos[a] || undefined} onClick={() => ir(a)}>
              <i aria-hidden="true" />
              <b>{a}</b>
              <small><span lang="zh">{ACENTO_ZH[a]}</span> {activos[a]}</small>
            </button>
          ))}
        </div>
        <ChevronRightIcon className="re34-videos__sigue" size={20} aria-hidden="true" />
        </div>
      </section>

      <section className="re34-videos__panel" aria-label="Canales · 频道">
        <header className="re34-videos__cabeza">
          <h2 key={acento}>{acento === "Todos" ? "Todos los acentos" : acento === "Varios" ? "Varios acentos" : `Español de ${acento}`} <span lang="zh">{ACENTO_ZH[acento]}{acento === "Todos" || acento === "Varios" ? "口音" : "西语"}</span></h2>
          <p role="status">{n} {n === 1 ? "canal" : "canales"} · {n} 个频道</p>
          <div className="re34-videos__niveles" role="group" aria-label="Nivel · 级别">
            {NIVELES.map((o) => {
              const c = cuantos(o, acento);
              return <button key={o} type="button" aria-pressed={nivel === o} data-vacio={!c || undefined} onClick={() => setNivel(o)} aria-label={`${o === "Todos" ? "Todos los niveles · 全部级别" : `Nivel ${o} · ${o} 级`}: ${c}`}>{o === "Todos" ? <>Todos <span lang="zh">全部</span></> : <>{o} <small>{c}</small></>}</button>;
            })}
          </div>
        </header>
        <div className="re34-videos__lista" ref={lista} tabIndex={-1}>
          {n > 0 ? (
            <ul key={`${acento}|${nivel}`}>{filtrados.map((v, i) => <Canal key={v.id} video={v} primero={!i} conPais={acento === "Todos"} />)}</ul>
          ) : (
            <div className="re34-videos__vacio" role="status">
              <Nube />
              <p><b>No hay vídeos con estos filtros</b><span lang="zh">没有符合筛选条件的视频</span></p>
              <button type="button" onClick={limpiar}>Quitar filtros <span lang="zh">清除筛选</span></button>
            </div>
          )}
        </div>
        <footer className="re34-videos__pie">
          {siguiente && (
            <button type="button" className="re34-videos__salto" onClick={() => ir(siguiente, true)}>
              <Nube /> {siguiente === "Varios" ? "Saltar a varios acentos" : `Saltar a ${siguiente}`} <span lang="zh">飞往{siguiente === "Varios" ? "多种口音" : ACENTO_ZH[siguiente]}</span>
            </button>
          )}
          <p>Los vídeos se abren en YouTube. <span lang="zh">视频在 YouTube 打开。</span></p>
        </footer>
      </section>
    </div>
  );
}
export { VideosPage as default };
