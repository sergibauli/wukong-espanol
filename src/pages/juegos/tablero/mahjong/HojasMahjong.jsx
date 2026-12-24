// Hojas de Fichas del palacio: reglas, sin jugadas, fin del tutorial y resultado con repaso.
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, LayersIcon, PlayIcon, RotateCcwIcon, ShuffleIcon, StarIcon, TrophyIcon, Undo2Icon } from "lucide-react";
import { TIPOS } from "../../../../lib/mahjong.js";
import { BotonPartida, HojaPartida } from "../MarcoPartida.jsx";
import { BotonOir, textoVoz } from "./Visor.jsx";

export function HojaReglas({ tipos, alCerrar }) {
  return (
    <HojaPartida titulo="Cómo se juega" tituloZh="玩法" alCerrar={alCerrar} ancha className="jt34-mahjong-hoja" acciones={<BotonPartida tono="oro" onClick={alCerrar}>Entendido · 明白了</BotonPartida>}>
      <ol className="jt34-mahjong-reglas">
        <li><b>Toca una ficha libre:</b> las claras con filo dorado, sin nada encima y con un lado despejado. <span>点一张镶金边的亮牌：上面没有牌，左边或右边是空的。</span></li>
        <li><b>Toca su pareja</b> y las dos se funden en una pieza de jade, con el español en una cara y el chino en la otra. <span>再点它的配对，两张牌合成一块玉：一面西班牙语，一面中文。</span></li>
        <li><b>Vacía la mesa.</b> ¿Atascado? Usa pista, barajar o deshacer. <span>清空牌桌。卡住了？用提示、洗牌或撤销。</span></li>
      </ol>
      <h3>Parejas de esta unidad <span>本单元的配对</span></h3>
      <ul className="jt34-mahjong-tipos">
        {tipos.map((k) => <li key={k} className={["vocab", "frase"].includes(k) ? "" : "es-jade"}><i translate="no">{TIPOS[k].sello}</i> {TIPOS[k].es} {TIPOS[k].zh}</li>)}
      </ul>
      <h3>Estrellas <span>星级</span></h3>
      <p>Cuantas menos pistas, barajadas y tiempo, más estrellas y XP. <span>提示、洗牌和用时越少，星星和经验越多。</span></p>
      <div className="jt34-mahjong-atajos">
        <h3>Teclado <span>键盘</span></h3>
        <p><kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd> moverse 移动 · <kbd>Enter</kbd> elegir 选牌 · <kbd>Esc</kbd> soltar 取消 · <kbd>P</kbd> pista 提示 · <kbd>B</kbd> barajar 洗牌 · <kbd>D</kbd> deshacer 撤销 · <kbd>O</kbd> oír 听 · <kbd>?</kbd> ayuda 帮助</p>
      </div>
    </HojaPartida>
  );
}

export function HojaSinJugadas({ puedeBarajar, puedeDeshacer, alBarajar, alDeshacer }) {
  return (
    <HojaPartida
      titulo="No quedan parejas libres"
      tituloZh="没有可以配对的牌了"
      className="jt34-mahjong-hoja"
      acciones={
        <>
          {puedeBarajar && <BotonPartida tono="oro" onClick={alBarajar}><ShuffleIcon size={20} aria-hidden="true" /> Barajar · 洗牌</BotonPartida>}
          <BotonPartida tono={puedeBarajar ? "papel" : "oro"} onClick={alDeshacer} disabled={!puedeDeshacer}><Undo2Icon size={20} aria-hidden="true" /> Deshacer · 撤销</BotonPartida>
        </>
      }
    >
      <div className="jt34-mahjong-conmono">
        <img src="./mono/serio.webp" alt="" />
        {puedeBarajar
          ? <p>Baraja las fichas que quedan o deshaz la última jugada. <span>把剩下的牌重新洗一遍，或撤销上一步。</span></p>
          : <p>Las que quedan están una encima de otra: barajar no las libera. Deshaz un par de jugadas y baraja entonces. <span>剩下的牌叠在一起，洗牌也没用。先撤销几步，再洗牌。</span></p>}
      </div>
    </HojaPartida>
  );
}

export function HojaTutorial({ alJugar, alElegir }) {
  return (
    <HojaPartida
      titulo="¡Ya sabes jugar!"
      tituloZh="你学会了！"
      alCerrar={alElegir}
      className="jt34-mahjong-hoja jt34-mahjong-final"
      acciones={
        <>
          <BotonPartida tono="oro" onClick={alJugar}><PlayIcon size={20} aria-hidden="true" /> Jugar en el Patio · 开始游戏</BotonPartida>
          <BotonPartida onClick={alElegir}><LayersIcon size={20} aria-hidden="true" /> Elegir disposición · 选布局</BotonPartida>
        </>
      }
    >
      <ul className="jt34-mahjong-reglas">
        <li>Solo se cogen fichas sin nada encima y con un lado libre. <span>只能选上面没有牌、且一侧为空的牌。</span></li>
        <li>Une cada palabra con su pareja. <span>把每个词和它的配对连起来。</span></li>
        <li>¿Atascado? Pista, barajar o deshacer. <span>卡住了？用提示、洗牌或撤销。</span></li>
      </ul>
    </HojaPartida>
  );
}

export function HojaFinal({ resultado, pistas, parejas, hechas, tiempo, alRepetir, alElegir, alResaltar }) {
  return (
    <HojaPartida
      titulo="¡Palacio de jade!"
      tituloZh="玉宫落成！"
      alCerrar={alElegir}
      className="jt34-mahjong-hoja jt34-mahjong-final es-resultado"
      acciones={
        <>
          <BotonPartida tono="oro" onClick={alRepetir}><RotateCcwIcon size={20} aria-hidden="true" /> <span>Otra partida <i>·</i> <span>再来一局</span></span></BotonPartida>
          <BotonPartida onClick={alElegir}><LayersIcon size={20} aria-hidden="true" /> <span>Disposición <i>·</i> <span>换布局</span></span></BotonPartida>
          <Link to="/juegos" className="jt34-boton jt34-boton--papel"><ArrowLeftIcon size={20} aria-hidden="true" /> <span>Juegos <i>·</i> <span>游戏</span></span></Link>
        </>
      }
    >
      <div className="jt34-mahjong-honor">
        <div className="jt34-mahjong-estrellas" role="img" aria-label={`${resultado.estrellas} de 3 estrellas · ${resultado.estrellas} 颗星`}>
          {[0, 1, 2].map((i) => <StarIcon key={i} size={38} className={i < resultado.estrellas ? "es-llena" : ""} style={{ "--i": i }} aria-hidden="true" />)}
        </div>
        <strong>{tiempo(resultado.total)}</strong>
        <p className="jt34-mahjong-record"><TrophyIcon size={17} aria-hidden="true" /> {resultado.nuevoRecord ? "¡Nuevo récord! 新纪录！" : `Récord 最佳 ${tiempo(resultado.mejor)}`}</p>
      </div>
      <p className="jt34-mahjong-cuentas">
        <span><b>{parejas}</b> parejas 对</span> <span><b>{pistas}</b> {pistas === 1 ? "pista" : "pistas"} 提示</span> <span><b>+{resultado.xp}</b> XP 经验</span>
      </p>
      <h3>Repasa las parejas <span>复习配对</span></h3>
      <ul className="jt34-mahjong-repaso">
        {hechas.map((x, i) => (
          <li key={i} onPointerEnter={() => alResaltar(x)} onClick={() => alResaltar(x)}>
            <span lang={x.la === "zh" ? "zh-CN" : "es"} className={x.la === "zh" ? "es-zh" : ""}>{x.a}</span>
            <span lang={x.lb === "zh" ? "zh-CN" : "es"} className={x.lb === "zh" ? "es-zh" : ""}>{x.b}{x.la === "es" && x.lb === "es" && x.zh ? <small lang="zh-CN">{x.zh}</small> : null}</span>
            <BotonOir texto={textoVoz(x)} />
          </li>
        ))}
      </ul>
    </HojaPartida>
  );
}
