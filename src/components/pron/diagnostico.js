// De las medidas (analisis.js) a algo útil: qué ha pasado y qué hacer ahora. Solo se corrige lo que se mide con seguridad;
// en lo demás se dice que toca comparar de oído. `modelo`: medidas de la voz del profesor para el mismo texto (o null).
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
 * @returns { tono: "bien"|"arregla"|"oido", que: [es, zh], como: [es, zh]|null, senal: "soplo"|"voz"|"golpes"|"largo"|null, cifra: [es, zh]|null }
 */
export function diagnosticar({ analisis, modelo, paso, familia }) {
  if (!analisis || !analisis.medidas.vocal) return { tono: "arregla", senal: null, cifra: null, que: ["No se oye una voz clara", "没有录到清楚的声音"], como: ["Acércate al micrófono y dilo más fuerte, en un sitio sin ruido.", "靠近麦克风，大声一点，找个安静的地方再试。"] };
  if (analisis.corte) return { tono: "arregla", senal: null, cifra: null, que: ["Demasiado cerca del micrófono", "离麦克风太近"], como: ["Aléjate un palmo: el sonido llega roto y no se puede comparar.", "离远一点（约20厘米），声音太大会失真。"] };
  const m = analisis.medidas, mm = modelo?.medidas, s = primero(paso, familia), soplo = Math.round(m.soplo / 5) * 5;
  if (s in SORDAS) {
    const tope = Math.max(75, (mm?.soplo || 0) + 35);
    if (m.antes >= 55 && m.soplo < 15) return { tono: "arregla", senal: "voz", cifra: null, que: [`Ha sonado como «${LETRA[SORDAS[s]]}»: la garganta ya vibraba`, `听起来像 ${SORDAS[s]}：声带提前振动了`], como: ["Deja la garganta en silencio hasta que se abra la boca. Pon dos dedos en el cuello: no debe vibrar antes.", "开口之前声带不要振动。把两根手指放在喉咙上感觉一下。"] };
    if (soplo > tope) return { tono: "arregla", senal: "soplo", cifra: [`Soplo: ${soplo} milésimas de segundo${mm ? `. Modelo: ${Math.round(mm.soplo / 5) * 5}` : ""}`, `送气 ${soplo} 毫秒${mm ? `，示范 ${Math.round(mm.soplo / 5) * 5}` : ""}`], que: ["Ha salido mucho aire antes de la vocal", "元音前送气太多"], como: [`Pon un papel delante de la boca: no se tiene que mover. Piensa en la «${PINYIN[s]}» del pinyin, no en la «${s}».`, `嘴前放一张纸，纸不能动。发音接近拼音的 ${PINYIN[s]}，不是 ${s}。`] };
    return { tono: "bien", senal: "soplo", cifra: null, que: ["Bien: sin soplo de aire", "很好：没有送气"], como: null };
  }
  if (s in SONORAS) {
    if (m.soplo >= Math.max(40, (mm?.soplo || 0) + 30)) return { tono: "arregla", senal: "soplo", cifra: [`Aire antes de la voz: ${soplo} milésimas de segundo`, `声音之前有气流 ${soplo} 毫秒`], que: [`Ha sonado cerca de «${LETRA[SONORAS[s]]}»: primero aire y después voz`, `听起来接近 ${SONORAS[s]}：先有气流，后有声音`], como: ["Haz vibrar la garganta antes de abrir la boca: empieza con un «mmm» corto y suelta.", "开口之前先让声带振动：先轻轻发一个短短的“嗯”，再放开。"] };
    return { tono: "bien", senal: "voz", cifra: null, que: ["Bien: la voz empieza sin soplo", "很好：声音直接出来，没有送气"], como: null };
  }
  if (s === "r") {
    if (m.golpes >= 2 && m.ritmo >= 16 && m.ritmo <= 46) return { tono: "bien", senal: "golpes", cifra: null, que: [`La lengua ha vibrado: se oyen ${m.golpes} golpes`, `舌尖颤动了：听到 ${m.golpes} 下`], como: null };
    return { tono: "oido", senal: "golpes", cifra: null, que: ["No distingo varios golpes de lengua: compárate de oído", "没有清楚听出连续颤动，请用耳朵比较"], como: ["Afloja la lengua, pon la punta en la encía y sopla fuerte con voz. Ayuda empezar por «tr»: tra, tra, trrra.", "舌头放松，舌尖轻贴上齿龈，用力送气并发声。可以先练 tra、tra、trrra。"] };
  }
  const largo = modelo && analisis.dura > modelo.dura * 1.9 && analisis.dura - modelo.dura > 0.35;
  if (largo && paso.kind !== "frase") return { tono: "arregla", senal: "largo", cifra: null, que: ["Has tardado casi el doble que el modelo", "你说得比示范慢了一倍"], como: ["Dilo de un golpe, corto y seguido.", "一口气说完，短而连贯。"] };
  return { tono: "oido", senal: null, cifra: null, que: ["Ahora compara de oído", "现在用耳朵比较"], como: ["La posición de la lengua no se puede medir con el micrófono. Escucha las dos voces seguidas y mira la boca.", "麦克风测不出舌位。请连着听两个声音，再看口型。"] };
}

// Lo que más cuesta a quien habla chino, en una frase y con un truco que se hace con el cuerpo
export const TRUCOS = {
  b: ["Di «mmm» con los labios cerrados y ábrelos sin cortar la voz: mmm-ba.", "先闭着嘴发“嗯——”，不断声，直接张开：mmm-ba。"],
  v: ["Igual que la b: tócate los labios con un dedo; los dientes no llegan.", "和b一样：用手指摸嘴唇，牙齿不要碰到。"],
  p: ["Pon un papel delante de la boca: al decir «pa» no se mueve.", "嘴前放一张纸：说 pa 时纸不动。"],
  t: ["Pon un papel delante de la boca: al decir «ta» no se mueve. La lengua, en los dientes.", "嘴前放一张纸：说 ta 时纸不动。舌尖抵住牙齿。"],
  d: ["Empieza con voz y la lengua en los dientes: nnn-da.", "先出声，舌尖抵牙：nnn-da。"],
  "c-qu": ["Pon un papel delante de la boca: al decir «ca» no se mueve.", "嘴前放一张纸：说 ca 时纸不动。"],
  "g-gu": ["Empieza con voz desde la garganta, sin soplar: ŋŋŋ-ga.", "从喉咙先出声，不要送气：ng-ga。"],
  "r-suave": ["Di muy deprisa «dadada» con la punta de la lengua más atrás: un solo toque.", "舌尖稍微靠后，很快地说“da-da-da”，只弹一下。"],
  rr: ["Empieza por «tra, tra, trrra» con la lengua floja y mucho aire.", "舌头放松，多用气，先练 tra、tra、trrra。"],
  l: ["Deja la punta de la lengua quieta en la encía mientras suena. Si golpea y se va, es una r.", "发音时舌尖停在上齿龈不动；如果弹一下就离开，就成了 r。"],
  "ge-gi-j": ["Como la h de «喝», pero rascando más atrás.", "像“喝”的h，但摩擦更强、更靠后。"],
  z: ["Muérdete un poco la punta de la lengua y sopla.", "轻轻咬住舌尖，然后吹气。"],
  "ce-ci-z": ["Muérdete un poco la punta de la lengua y sopla.", "轻轻咬住舌尖，然后吹气。"],
  h: ["Borra la h: di solo la vocal.", "把h擦掉，只读元音。"],
};
