// Entrada de Fichas del palacio: la disposición elegida, en maqueta sobre la mesa, y las cinco a mano. Todo en una pantalla.
import * as React from "react";
import { CircleHelpIcon, GraduationCapIcon, PlayIcon, TrophyIcon } from "lucide-react";
import { puede3d } from "../../../../components/tres/index.jsx";
import { DISPOSICIONES, medidas, posicionesDe } from "../../../../lib/mahjong.js";
import { BotonMarco, BotonPartida, MarcoPartida } from "../MarcoPartida.jsx";

/** Dibujo de una disposición con volumen (miniaturas y versión sin 3D). */
export function MiniDisposicion({ posiciones }) {
  const { anchoMedias, altoMedias, capas } = medidas(posiciones), sube = 0.5;
  const orden = [...posiciones].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
  return (
    <svg viewBox={`-0.1 ${-(capas - 1) * sube - 0.1} ${anchoMedias + 0.2} ${altoMedias * 1.2 + (capas - 1) * sube + 0.8}`} aria-hidden="true" focusable="false">
      {orden.map((p) => (
        <g key={p.id} transform={`translate(${p.x + 0.05} ${p.y * 1.2 - p.z * sube})`}>
          <rect y=".5" width="1.9" height="2.3" rx=".26" fill="#1d6339" />
          <rect y=".28" width="1.9" height="2.3" rx=".26" fill="#b99a63" />
          <rect width="1.9" height="2.3" rx=".26" fill={["#ead9b4", "#f6e9cc", "#fffaf0"][p.z]} />
        </g>
      ))}
    </svg>
  );
}

function Maqueta({ posiciones, reducido }) {
  const caja = React.useRef(null), lienzo = React.useRef(null), escena = React.useRef(null), ultima = React.useRef(posiciones);
  const [plano, setPlano] = React.useState(() => !puede3d());
  ultima.current = posiciones;
  React.useEffect(() => {
    if (plano) return undefined;
    let vivo = true, esc = null, espera = 0;
    import("./escenaMahjong.js").then(({ EscenaMahjong }) => {
      if (!vivo) return;
      esc = escena.current = new EscenaMahjong(lienzo.current);
      esc.maqueta(ultima.current, { nueva: true });
    }).catch((e) => { if (import.meta.env.DEV) console.error(e); if (vivo) { esc?.destruir(); escena.current = null; setPlano(true); } });
    const ro = new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => esc?.maqueta(ultima.current), 180); });
    ro.observe(caja.current);
    return () => { vivo = false; clearTimeout(espera); ro.disconnect(); esc?.destruir(); escena.current = null; };
  }, [plano]);
  React.useEffect(() => { escena.current?.maqueta(posiciones); }, [posiciones]);
  const mirar = (e) => {
    if (reducido || !escena.current) return;
    const r = caja.current.getBoundingClientRect();
    escena.current.mirar(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  return (
    <div className="jt34-mahjong-maqueta" ref={caja} onPointerMove={mirar} aria-hidden="true">
      {plano ? <MiniDisposicion posiciones={posiciones} /> : <canvas ref={lienzo} />}
    </div>
  );
}

export function EntradaMahjong({ unidad, elegida, girar, records, visto, reducido, alElegir, alJugar, alTutorial, alReglas, alSalir }) {
  const disp = DISPOSICIONES.find((d) => d.id === elegida);
  const posiciones = React.useMemo(() => posicionesDe(disp, girar(disp)), [disp, girar]);
  const alTeclear = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const otra = DISPOSICIONES[(DISPOSICIONES.indexOf(disp) + d + DISPOSICIONES.length) % DISPOSICIONES.length];
    alElegir(otra.id);
    e.currentTarget.querySelector(`[data-disp="${otra.id}"]`)?.focus();
  };
  return (
    <MarcoPartida
      titulo="Fichas del palacio"
      tituloZh="宫殿麻将"
      unidad={unidad}
      alSalir={alSalir}
      salir="Cambiar de unidad · 换单元"
      className="jt34-mahjong"
      acciones={<BotonMarco etiqueta="Cómo se juega · 玩法" onClick={alReglas}><CircleHelpIcon size={20} aria-hidden="true" /></BotonMarco>}
    >
      <div className="jt34-mahjong-entrada">
        <Maqueta posiciones={posiciones} reducido={reducido} />
        <div className="jt34-mahjong-panel">
          <header>
            <h1>{disp.es} <span translate="no">{disp.zh}</span></h1>
            <p>
              <span>{disp.nivel.es} {disp.nivel.zh}</span>
              <span>{disp.fichas.length} fichas {disp.fichas.length}张</span>
              {records[disp.id] && <span className="es-record"><TrophyIcon size={16} aria-hidden="true" /> {records[disp.id]}</span>}
            </p>
          </header>
          <p className="jt34-mahjong-lema">Une cada palabra con su pareja y fúndelas en jade. <span>把单词和它的配对合成一块玉。</span></p>
          <div className="jt34-mahjong-opciones" role="radiogroup" aria-label="Disposición · 布局" onKeyDown={alTeclear}>
            {DISPOSICIONES.map((d) => (
              <button key={d.id} type="button" role="radio" data-disp={d.id} aria-checked={d.id === elegida} tabIndex={d.id === elegida ? 0 : -1} onClick={() => alElegir(d.id)}>
                <MiniDisposicion posiciones={posicionesDe(d, girar(d))} />
                <b>{d.es}</b>
                <span translate="no">{d.zh}</span>
              </button>
            ))}
          </div>
          <div className="jt34-mahjong-botones">
            {visto ? (
              <>
                <BotonPartida tono="oro" onClick={alJugar}><PlayIcon size={21} aria-hidden="true" /> Jugar · 开始</BotonPartida>
                <BotonPartida tono="hueco" onClick={alTutorial}><GraduationCapIcon size={21} aria-hidden="true" /> Tutorial · 教程</BotonPartida>
              </>
            ) : (
              <>
                <BotonPartida tono="oro" onClick={alTutorial}><GraduationCapIcon size={21} aria-hidden="true" /> Aprender · 学玩法</BotonPartida>
                <BotonPartida tono="hueco" onClick={alJugar}><PlayIcon size={21} aria-hidden="true" /> Jugar · 开始</BotonPartida>
              </>
            )}
          </div>
        </div>
      </div>
    </MarcoPartida>
  );
}
