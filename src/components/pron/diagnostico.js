// De las medidas (analisis.js) a algo útil: qué ha pasado y qué hacer ahora. Solo se corrige lo que se mide con seguridad;
// (soplo, golpes de lengua, duración). Que falte el soplo NO prueba que sea p y no b: eso se deja al oído del alumno (`logro`).
// En lo demás se dice que toca comparar de oído. `modelo`: medidas de la voz del profesor para el mismo texto (o null).
import { ARTICULACION, sonidosDe, sonidosDeSilaba } from "./articulacion.js";

const SORDAS = { p: "b", t: "d", k: "g" }, SONORAS = { b: "p", d: "t", g: "k" };
const LETRA = { p: "p", t: "t", k: "c / qu", b: "b / v", d: "d", g: "g" };
const PINYIN = { p: "b", t: "d", k: "g" };

/** El sonido que se corrige: el de la familia, si se puede medir donde está (al empezar; la rr, en cualquier sitio). Si no, null. */
export const primero = (paso, familia) => {
  const s = paso.kind === "silaba" ? sonidosDeSilaba(familia.id, paso.es) : sonidosDe(paso.es), suyo = ARTICULACION[familia.id].c[0];
  if (suyo === "r") return s.includes("r") ? "r" : null;
  return s[0] === suyo ? suyo : null;
};
/** ¿La app puede medir algo propio de este sonido? */
export const seMide = (s) => s in SORDAS || s in SONORAS || s === "r";

/**
 * @returns { tono: "bien"|"arregla"|"oido", que: [es, zh], como: [es, zh]|null, senal: "soplo"|"voz"|"golpes"|"largo"|null, cifra: [es, zh]|null, logro: true si lo medido está bien pero falta comparar }
 */
export function diagnosticar({ analisis, modelo, paso, familia }) {
  if (!analisis || !analisis.medidas.vocal) return { tono: "arregla", senal: null, cifra: null, que: ["No se oye una voz clara", "没有录到清楚的声音"], como: ["Acércate al micrófono y dilo más fuerte, en un sitio sin ruido.", "靠近麦克风，大声一点，找个安静的地方再试。"] };
  if (analisis.corte) return { tono: "arregla", senal: null, cifra: null, que: ["Demasiado cerca del micrófono", "离麦克风太近"], como: ["Aléjate un palmo: el sonido llega roto y no se puede comparar.", "离远一点（约20厘米），声音太大会失真。"] };
  const m = analisis.medidas, mm = modelo?.medidas, s = primero(paso, familia), soplo = Math.round(m.soplo / 5) * 5;
  // a una palabra le falta un trozo: nunca se da por buena
  const corto = modelo && paso.kind !== "silaba" && analisis.dura < modelo.dura * 0.5 ? { tono: "arregla", senal: "largo", cifra: null, que: ["Falta un trozo", "没有说完整"], como: ["Es mucho más corto que el modelo. Escúchalo otra vez y dilo entero.", "比示范短很多。请再听一遍，完整地说出来。"] } : null;
  if (s in SORDAS) {
    const tope = Math.max(75, (mm?.soplo || 0) + 35);
    if (m.antes >= 55 && m.soplo < 15) return { tono: "arregla", senal: "voz", cifra: null, que: [`Ha sonado como «${LETRA[SORDAS[s]]}»: la garganta ya vibraba`, `听起来像 ${SORDAS[s]}：声带提前振动了`], como: ["Deja la garganta en silencio hasta que se abra la boca. Pon dos dedos en el cuello: no debe vibrar antes.", "开口之前声带不要振动。把两根手指放在喉咙上感觉一下。"] };
    if (soplo > tope) return { tono: "arregla", senal: "soplo", cifra: [`Soplo: ${soplo} milésimas de segundo${mm ? `. Modelo: ${Math.round(mm.soplo / 5) * 5}` : ""}`, `送气 ${soplo} 毫秒${mm ? `，示范 ${Math.round(mm.soplo / 5) * 5}` : ""}`], que: ["Ha salido mucho aire antes de la vocal", "元音前送气太多"], como: [`Pon un papel delante de la boca: no se tiene que mover. Piensa en la «${PINYIN[s]}» del pinyin, no en la «${s}».`, `嘴前放一张纸，纸不能动。发音接近拼音的 ${PINYIN[s]}，不是 ${s}。`] };
    return corto || { tono: "oido", logro: true, senal: "soplo", cifra: null, que: ["Sin soplo de aire: eso está bien", "没有送气，这点对了"], como: [`Ahora compara tú: el micrófono no sabe si es «${s}» o «${SORDAS[s]}».`.replace("«k»", "«c»"), `请自己对比听：麦克风分不清是 ${s} 还是 ${SORDAS[s]}。`] };
  }
  if (s in SONORAS) {
    if (m.soplo >= Math.max(40, (mm?.soplo || 0) + 30)) return { tono: "arregla", senal: "soplo", cifra: [`Aire antes de la voz: ${soplo} milésimas de segundo`, `声音之前有气流 ${soplo} 毫秒`], que: [`Ha sonado cerca de «${LETRA[SONORAS[s]]}»: primero aire y después voz`, `听起来接近 ${SONORAS[s]}：先有气流，后有声音`], como: ["Haz vibrar la garganta antes de abrir la boca: la boca sigue cerrada un instante y luego se suelta.", "开口之前先让声带振动：嘴先闭着一瞬间，再放开。"] };
    return corto || { tono: "oido", logro: true, senal: "voz", cifra: null, que: ["Sin soplo de aire: eso está bien", "没有送气，这点对了"], como: [`Ahora compara tú: el micrófono no sabe si es «${s}» o «${SONORAS[s]}».`.replace("«k»", "«c»"), `请自己对比听：麦克风分不清是 ${s} 还是 ${SONORAS[s]}。`] };
  }
  if (s === "r") {
    if (m.golpes >= 2 && m.ritmo >= 16 && m.ritmo <= 46) return { tono: "bien", senal: "golpes", cifra: null, que: [`La lengua ha vibrado: se oyen ${m.golpes} golpes`, `舌尖颤动了：听到 ${m.golpes} 下`], como: null };
    return { tono: "oido", senal: "golpes", cifra: null, que: ["No distingo varios golpes de lengua: compárate de oído", "没有清楚听出连续颤动，请用耳朵比较"], como: ["Afloja la lengua, pon la punta en la encía y sopla fuerte con voz. Si no sale, practica antes «tr», como en «tres».", "舌头放松，舌尖轻贴上齿龈，用力送气并发声。如果发不出来，可以先练 tres 里的 tr。"] };
  }
  if (corto) return corto;
  if (familia.id === "vocales" && paso.kind === "silaba") return { tono: "oido", logro: true, senal: null, cifra: null, que: ["Tu voz ha llegado clara", "你的声音很清楚"], como: ["Ahora compara tú: ¿es la misma vocal, corta y sin moverse?", "请自己对比听：是同一个元音吗？短而不变吗？"] };
  const largo = modelo && analisis.dura > modelo.dura * 1.9 && analisis.dura - modelo.dura > 0.35;
  if (largo && paso.kind !== "frase") return { tono: "arregla", senal: "largo", cifra: null, que: ["Has tardado casi el doble que el modelo", "你说得比示范慢了一倍"], como: ["Dilo de un golpe, corto y seguido.", "一口气说完，短而连贯。"] };
  return { tono: "oido", senal: null, cifra: null, que: ["Ahora compara de oído", "现在用耳朵比较"], como: ["La posición de la lengua no se puede medir con el micrófono. Escucha las dos voces seguidas y mira la boca.", "麦克风测不出舌位。请连着听两个声音，再看口型。"] };
}

// Un truco corto por sonido, que se hace con el cuerpo. Nunca pide decir nada más que la sílaba: `{s}` es la que toca
export const TRUCOS = {
  b: ["Junta los labios. La garganta ya vibra cuando los abres.", "双唇闭合。张开时声带已经在振动。"],
  v: ["Suena igual que la b: junta los labios; los dientes no los tocan.", "和b一样：双唇闭合，牙齿不要碰嘴唇。"],
  p: ["Pon un papel delante de la boca: al decir «{s}» no se mueve.", "嘴前放一张纸：说 {s} 时纸不动。"],
  t: ["Lengua en los dientes. Un papel delante de la boca no se mueve al decir «{s}».", "舌尖抵住牙齿。嘴前放一张纸，说 {s} 时纸不动。"],
  d: ["Lengua en los dientes. La garganta ya vibra cuando la sueltas.", "舌尖抵住牙齿。放开时声带已经在振动。"],
  "c-qu": ["Pon un papel delante de la boca: al decir «{s}» no se mueve.", "嘴前放一张纸：说 {s} 时纸不动。"],
  "g-gu": ["Sube el fondo de la lengua. La garganta ya vibra cuando la sueltas.", "舌根抬起。放开时声带已经在振动。"],
  "r-suave": ["Un solo golpe, muy rápido, con la punta de la lengua.", "舌尖快速弹一下，只弹一下。"],
  rr: ["Lengua floja, punta en la encía y mucho aire: tiembla sola.", "舌头放松，舌尖轻贴上齿龈，多用气，让它自己颤动。"],
  l: ["Deja la punta de la lengua quieta en la encía mientras suena.", "发音时舌尖停在上齿龈不动。"],
  "ge-gi-j": ["Como la h de «喝», pero rascando más atrás.", "像“喝”的h，但摩擦更强、更靠后。"],
  z: ["Saca un poco la punta de la lengua entre los dientes y sopla.", "舌尖稍微伸到上下齿之间，然后吹气。"],
  "ce-ci-z": ["Saca un poco la punta de la lengua entre los dientes y sopla.", "舌尖稍微伸到上下齿之间，然后吹气。"],
  h: ["La h no suena: di solo la vocal.", "h不发音，只读元音。"],
};
const VOCALES = {
  a: ["Abre mucho la boca y deja la lengua abajo.", "嘴张大，舌头放低。"],
  e: ["Boca a medio abrir, labios relajados. No la cierres hacia «ei».", "嘴半开，嘴唇放松，不要滑成“ei”。"],
  i: ["Estira los labios como al sonreír, igual que la «i» del pinyin.", "像微笑一样拉开嘴角，和拼音的 i 一样。"],
  o: ["Labios redondos y quietos. No la cierres hacia «ou».", "双唇收圆，保持不动，不要滑成“ou”。"],
  u: ["Labios muy redondos, hacia delante, como la «u» de «五».", "双唇收圆并前突，像“五”的 u。"],
};
/** El truco del sonido para la sílaba que toca. */
export const trucoDe = (familia, s) => (familia.id === "vocales" ? VOCALES[s] : TRUCOS[familia.id]?.map((t) => t.replace("{s}", s)));
