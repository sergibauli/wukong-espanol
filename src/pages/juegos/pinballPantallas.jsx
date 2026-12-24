// Pinball del dragón · lo que no es la mesa: marcador de matriz de puntos, palabra que sopla el dragón, entrada,
// reglas, pausa y final.
import * as React from "react";
import { CheckIcon, LayersIcon, PlayIcon, RotateCcwIcon, TrophyIcon, Volume2Icon, XIcon, ZapIcon } from "lucide-react";
import { BotonPartida, HojaPartida } from "./tablero/MarcoPartida.jsx";

const miles = (n) => n.toLocaleString("es-ES");

/** Marcador de la máquina: la palabra que hay que buscar, una línea de mensajes y los contadores. */
export const Marcador = React.forwardRef(function Marcador({ fase, hud, nivel, pregunta, aviso, ultima, mono, decir, apagada }, ref) {
  const parada = fase === "inicio";
  const zh = pregunta?.zh || "";
  return (
    <section ref={ref} className="jt34-pinball__marcador" aria-label="Marcador · 记分屏">
      {mono && <img key={mono.id} className="jt34-pinball__mono" src={`./mono/${mono.pose}.webp`} alt="" />}
      <div className="jt34-pinball__pantalla">
        <div className="jt34-pinball__busca">
          {parada ? (
            <p className="jt34-pinball__zh es-titulo" style={{ "--n": 5 }} lang="zh" aria-hidden="true"><span>龙之弹球</span></p>
          ) : (
            <>
              <small>Busca <span lang="zh">找</span></small>
              <p key={zh} className={`jt34-pinball__zh${zh.length > 9 ? " es-doble" : ""}${apagada ? " es-apagada" : ""}`} style={{ "--n": zh.length > 9 ? Math.ceil(zh.length / 2) + 0.5 : Math.max(3, zh.length) }} lang="zh" aria-live="polite"><span>{zh}</span></p>
              <button type="button" className="jt34-pinball__oir" onClick={() => pregunta && decir(pregunta.es)} aria-label="Oír la palabra en español · 听西语发音">
                <Volume2Icon size={22} aria-hidden="true" /><span>Oír · 听</span>
              </button>
            </>
          )}
        </div>
        <div className={`jt34-pinball__linea${ultima && !aviso && ultima.es.length + ultima.zh.length * 2 > 32 ? " es-larga" : ""}`} role="status">
          {parada ? <span className="es-guia"><b>Dale con la bola a la palabra</b> <i lang="zh">用弹珠击中词语</i></span>
            : aviso ? <span key={aviso.id} className={`es-aviso es-${aviso.tipo}`}><b>{aviso.es}</b> <i lang="zh">{aviso.zh}</i></span>
              : ultima ? (
                <button type="button" key={ultima.es} className={ultima.bien ? "es-bien" : "es-mal"} onClick={() => decir(ultima.es)} aria-label={`Oír otra vez: ${ultima.es}, ${ultima.zh}`}>
                  {ultima.bien ? <CheckIcon size={16} aria-hidden="true" /> : <XIcon size={16} aria-hidden="true" />}
                  <b>{ultima.es}</b> <i lang="zh">{ultima.zh}</i> <Volume2Icon size={16} aria-hidden="true" />
                </button>
              ) : <span className="es-guia"><b>Dale a su placa en español</b> <i lang="zh">击中西语词牌</i></span>}
        </div>
        {!parada && (
          <dl className="jt34-pinball__cuenta">
            <div className="es-puntos"><dt>Puntos <span lang="zh">分</span></dt><dd translate="no">{miles(hud.puntos)}</dd></div>
            <div><dt>Bolas <span lang="zh">球</span></dt><dd className="es-bolas" aria-label={`${hud.bolas}`}>{Array.from({ length: Math.max(3, hud.bolas) }, (_, i) => <i key={i} className={i < hud.bolas ? "es-llena" : ""} />)}</dd></div>
            <div className={hud.mult > 1 ? "es-viva" : ""}><dt>Mult. <span lang="zh">倍</span></dt><dd translate="no">×{hud.mult}</dd></div>
            <div><dt>Nivel <span lang="zh">关</span></dt><dd translate="no">{nivel}</dd></div>
            <div className={hud.combo > 1 ? "es-viva" : ""}><dt>Combo <span lang="zh">连</span></dt><dd translate="no"><ZapIcon size={15} aria-hidden="true" />{hud.combo}</dd></div>
          </dl>
        )}
      </div>
    </section>
  );
});

/** La palabra que sopla el dragón, en un pergamino de laca sobre el delantal; al fallar, cuál era y cuál se tocó. */
export const Aliento = React.forwardRef(function Aliento({ es, zh, tipo, dura = 0, tocada }, ref) {
  return (
    <div ref={ref} className={`jt34-pinball__aliento es-${tipo}`} style={{ "--largo": Math.max(5, es.length), "--largo-zh": Math.max(3, zh.length), "--dura": `${dura}ms` }} role="status" aria-label={`${tipo === "mal" ? "Era · 正确答案: " : ""}${es}, ${zh}`}>
      {tipo === "mal" && <small aria-hidden="true">Era <span lang="zh">正确答案</span></small>}
      <strong aria-hidden="true" lang="es">
        {es.split(" ").map((palabra, i) => <span key={i}>{[...palabra].map((c, k) => <i key={k}>{c}</i>)}</span>)}
      </strong>
      <em aria-hidden="true" lang="zh">{zh}</em>
      {tipo === "mal" && tocada && <small aria-hidden="true">Has tocado <span lang="zh">你打到</span> <b>{tocada.es}</b> <span lang="zh">{tocada.zh}</span></small>}
    </div>
  );
});

/** Letrero de laca que baja sobre la mesa al subir de nivel, mientras la bola espera. */
export function Subida({ nivel }) {
  return (
    <div className="jt34-pinball__subida" role="status">
      <img src="./mono/feliz.webp" alt="" />
      <p><b>¡Nivel {nivel}! <i lang="zh">第 {nivel} 关</i></b><span>Más difícil <i lang="zh">更难了</i></span></p>
    </div>
  );
}

/** En pantallas anchas: las palabras de la partida, colgadas como tablillas de la feria. */
export function Tira({ vistas, decir }) {
  if (!vistas.length) return null;
  return (
    <aside className="jt34-pinball__tira" aria-label="Palabras de esta partida · 本局词语">
      <h2>Tus palabras <span lang="zh">本局词语</span></h2>
      <ul>
        {vistas.slice(0, 7).map((p) => (
          <li key={p.es}><button type="button" className={p.mal > p.bien ? "es-mal" : ""} onClick={() => decir(p.es)} aria-label={`Oír ${p.es}, ${p.zh}`}><b lang="es">{p.es}</b><span lang="zh">{p.zh}</span></button></li>
        ))}
      </ul>
    </aside>
  );
}

export function Entrada({ contenido, etiqueta, record, empezar, elegirOtra, verReglas }) {
  return (
    <div className="jt34-pinball__entrada">
      <h1>Pinball del dragón</h1>
      <p>{etiqueta} · {contenido.titulo}<br /><span lang="zh">{contenido.tituloChino}</span></p>
      <BotonPartida tono="oro" onClick={empezar} autoFocus><PlayIcon size={22} aria-hidden="true" /> Jugar · 开始</BotonPartida>
      <div>
        <BotonPartida tono="hueco" onClick={verReglas}>Cómo se juega <span lang="zh">玩法</span></BotonPartida>
        <BotonPartida tono="hueco" onClick={elegirOtra}>Otra unidad <span lang="zh">换单元</span></BotonPartida>
      </div>
      {record > 0 && <p className="es-record"><TrophyIcon size={18} aria-hidden="true" /> Récord · 最高分 <b translate="no">{miles(record)}</b></p>}
    </div>
  );
}

function Voz({ vozAuto, setVozAuto }) {
  return (
    <button type="button" className="jt34-pinball__voz" role="switch" aria-checked={vozAuto} onClick={() => setVozAuto((v) => !v)}>
      <span><b>Decir cada palabra nueva</b> <span lang="zh">自动朗读新词</span></span><i aria-hidden="true" />
    </button>
  );
}

export function Reglas({ cerrar, vozAuto, setVozAuto }) {
  return (
    <HojaPartida titulo="Cómo se juega" tituloZh="玩法" alCerrar={cerrar} className="jt34-pinball__hoja jt34-pinball__guia" acciones={<BotonPartida tono="oro" onClick={cerrar}>Entendido · 明白了</BotonPartida>}>
      <ol className="jt34-pinball__reglas">
        <li><b>Lee y escucha.</b> El marcador enseña una palabra en chino y la máquina la dice en español. <em>屏幕显示中文，机器读出西语。</em></li>
        <li><b>Dale con la bola a su placa.</b> Puntos, combo y palabra nueva. El dragón la repite. <em>用挡板把球打到正确的词牌：得分、连击，龙会再念一遍。</em></li>
        <li className="es-ojo"><b>Placa equivocada:</b> la bola se rompe y la pierdes. Si cae por abajo, también. <em>打错词牌，球会碎，失去一颗球；球掉下去也一样。</em></li>
        <li><b>Cada 4 aciertos subes de nivel:</b> más placas, palabras parecidas y placas que se mueven. <em>每答对4次升一关：词牌更多、更相似，还会移动。</em></li>
        <li><b>Bola extra</b> con 3 rampas 龙道 o combo ×5. <b>Multiplicador</b> al encender 福 禄 寿. <em>三次龙道或五连击加一球；点亮福禄寿提高倍数。</em></li>
      </ol>
      <dl className="jt34-pinball__teclas">
        <div><dt><kbd>←</kbd> <kbd>Z</kbd></dt><dd>Pala izquierda <span lang="zh">左挡板</span></dd></div>
        <div><dt><kbd>→</kbd> <kbd>M</kbd></dt><dd>Pala derecha <span lang="zh">右挡板</span></dd></div>
        <div><dt><kbd>Espacio</kbd> <kbd>Enter</kbd></dt><dd>Mantén y suelta para lanzar <span lang="zh">按住再松开发射</span></dd></div>
        <div><dt><kbd>O</kbd></dt><dd>Oír la palabra <span lang="zh">听发音</span></dd></div>
        <div><dt><kbd>P</kbd> <kbd>Esc</kbd></dt><dd>Pausa <span lang="zh">暂停</span></dd></div>
      </dl>
      <p className="jt34-pinball__dedos">Con los dedos: toca la mitad izquierda o derecha de la mesa, o los botones de abajo. <span lang="zh">触屏：点桌面左右两侧，或用下方按钮。</span></p>
      <Voz {...{ vozAuto, setVozAuto }} />
    </HojaPartida>
  );
}

export function Pausa({ seguir, empezar, elegirOtra, verReglas, vozAuto, setVozAuto }) {
  return (
    <HojaPartida titulo="Pausa" tituloZh="暂停" alCerrar={seguir} className="jt34-pinball__hoja" acciones={<BotonPartida tono="oro" onClick={seguir} autoFocus><PlayIcon size={20} aria-hidden="true" /> Seguir · 继续</BotonPartida>}>
      <div className="jt34-pinball__opciones">
        <Voz {...{ vozAuto, setVozAuto }} />
        <BotonPartida tono="papel" onClick={verReglas}>Cómo se juega · 玩法</BotonPartida>
        <BotonPartida tono="papel" onClick={empezar}><RotateCcwIcon size={18} aria-hidden="true" /> Empezar de nuevo · 重来</BotonPartida>
        <BotonPartida tono="papel" onClick={elegirOtra}><LayersIcon size={18} aria-hidden="true" /> Otra unidad · 换单元</BotonPartida>
      </div>
    </HojaPartida>
  );
}

function Palabra({ p, decir }) {
  return (
    <li>
      <button type="button" onClick={() => decir(p.es)} className={p.mal ? "es-mal" : p.bien ? "es-bien" : ""} aria-label={`Oír ${p.es}, ${p.zh}`}>
        <span><b lang="es">{p.es}</b><span lang="zh">{p.zh}</span></span><Volume2Icon size={20} aria-hidden="true" />
      </button>
    </li>
  );
}

/** Final: la máquina sigue encendida al lado (o encima) y las palabras son lo primero que se ve. */
export function Final({ resultado, record, vistas, unidad, decir, empezar, elegirOtra }) {
  const { puntos, aciertos, fallos, nivel, xp, nuevo } = resultado;
  const repasar = vistas.filter((p) => p.mal), sabidas = vistas.filter((p) => !p.mal);
  // Con pocas palabras jugadas se enseñan otras de la unidad: el final siempre deja algo que leer y oír
  const otras = React.useMemo(() => unidad.filter((p) => !vistas.some((v) => v.es === p.es)).slice(0, Math.max(0, 6 - vistas.length - (vistas.length % 2))), []); // eslint-disable-line
  const frase = !aciertos ? ["Escucha la palabra y busca su placa sin prisa.", "先听词，再慢慢找词牌。"]
    : fallos >= aciertos ? ["Repasa las rojas y vuelve a tirar.", "先复习红色的词，再来一局。"]
      : ["El dragón ya dice estas palabras contigo.", "这些词，龙已经和你一起念过了。"];
  const grupos = [["Para repasar", "需复习", repasar], ["Acertadas", "答对", sabidas], [vistas.length ? "También en esta unidad" : "Te esperan en esta unidad", vistas.length ? "本单元还有" : "本单元的词在等你", otras]];
  return (
    <HojaPartida
      titulo={nuevo ? "¡Nuevo récord!" : "Fin de la partida"} tituloZh={nuevo ? "新纪录！" : "游戏结束"} ancha className="jt34-pinball__hoja jt34-pinball__fin"
      acciones={<><BotonPartida tono="oro" onClick={empezar} autoFocus><RotateCcwIcon size={20} aria-hidden="true" /> Otra partida · 再玩</BotonPartida><BotonPartida tono="papel" onClick={elegirOtra}><LayersIcon size={18} aria-hidden="true" /> Otra unidad · 换单元</BotonPartida></>}
    >
      <div className="jt34-pinball__final">
        <p className="es-total"><b translate="no">{miles(puntos)}</b><span>puntos · 分</span></p>
        <dl>
          <div><dt>Aciertos <span lang="zh">答对</span></dt><dd>{aciertos}</dd></div>
          <div><dt>Fallos <span lang="zh">答错</span></dt><dd>{fallos}</dd></div>
          <div><dt>Nivel <span lang="zh">关</span></dt><dd>{nivel}</dd></div>
          <div><dt>Récord <span lang="zh">最高分</span></dt><dd>{miles(record)}</dd></div>
          {xp > 0 && <div><dt>XP <span lang="zh">经验</span></dt><dd>+{xp}</dd></div>}
        </dl>
        {aciertos > 0 && <img src={`./mono/${nuevo || aciertos >= 8 ? "trofeo" : "guino"}.webp`} alt="" />}
      </div>
      <p className="jt34-pinball__frase">{frase[0]} <span lang="zh">{frase[1]}</span></p>
      {grupos.map(([es, zh, lista]) => lista.length > 0 && (
        <section key={es} className="jt34-pinball__grupo">
          <h3>{es} <span lang="zh">{zh}</span></h3>
          <ul className="jt34-pinball__palabras">{lista.map((p) => <Palabra key={p.es} {...{ p, decir }} />)}</ul>
        </section>
      ))}
    </HojaPartida>
  );
}
