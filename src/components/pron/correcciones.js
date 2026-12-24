// Lo que se enseña de cada sonido: tiene prioridad sobre los consejos y ejemplos de data/pronunciacion.json y del templo.
// Cada pista describe lo mismo que dibuja la cabeza (articulacion.js).
export const PISTAS = {
  vocales: ["Las cinco vocales son cortas y limpias: la boca se coloca y no se mueve mientras suena.", "五个元音都短而清楚：口型摆好，发音时保持不动。"],
  b: ["Junta los labios y suéltalos con voz. Entre vocales solo se acercan, sin cerrar.", "双唇闭合后放开，声带振动。在元音之间，双唇只靠近，不闭合。"],
  v: ["La v suena igual que la b: junta los labios y suéltalos con voz. Los dientes no tocan el labio.", "v与b发音相同：双唇闭合后放开，声带振动。不要读成英语的v，上齿不碰下唇。"],
  p: ["Junta los labios y suéltalos sin soplo de aire y sin voz.", "双唇闭合后放开，不送气，声带不振动。听起来接近拼音的b，而不是p。"],
  f: ["Apoya los dientes de arriba en el labio de abajo y deja que el aire roce, sin voz.", "上齿轻触下唇，让气流从中间摩擦而出，声带不振动，像拼音的f。"],
  t: ["Apoya la punta de la lengua detrás de los dientes de arriba y suéltala sin soplo de aire.", "舌尖抵住上齿背后放开，不送气，声带不振动。听起来接近拼音的d，而不是t。"],
  d: ["Apoya la punta de la lengua detrás de los dientes de arriba y suéltala con voz. Entre vocales no llega a cerrar.", "舌尖抵住上齿背后放开，声带振动。在元音之间变轻：舌尖靠近上下齿间，不完全闭合。"],
  s: ["Acerca la punta de la lengua a la encía de arriba, sin tocarla, y deja que el aire roce, sin voz.", "舌尖靠近上齿龈但不接触，气流从窄缝中摩擦而出，声带不振动，接近拼音的s。"],
  z: ["Asoma la punta de la lengua entre los dientes y deja que el aire roce, sin voz. En América se dice como la s.", "舌尖轻轻伸到上下齿之间，让气流摩擦而出，声带不振动。拉丁美洲读作s。"],
  "ce-ci-z": ["Asoma la punta de la lengua entre los dientes y deja que el aire roce, sin voz. En América se dice como la s.", "舌尖轻轻伸到上下齿之间，让气流摩擦而出，声带不振动。拉丁美洲读作s。"],
  ch: ["Pega la lengua al paladar para cortar el aire y suéltalo rozando, sin voz.", "舌面前部贴住硬腭，先挡住气流，再摩擦放出。介于j与q之间，不送气，不卷舌。"],
  "r-suave": ["La punta de la lengua da un solo golpe, muy rápido, en la encía de arriba.", "舌尖在上齿龈上快速弹一下，声带振动，不要卷舌。"],
  rr: ["La punta de la lengua golpea la encía varias veces seguidas. Así suena también la r al principio de palabra.", "舌尖在上齿龈上连续颤动，像摩托车的“rrr”。词首的r也这样读。"],
  m: ["Cierra los labios y deja que la voz salga por la nariz.", "双唇闭合，声音从鼻腔出来，像拼音的m。"],
  n: ["Apoya la punta de la lengua en la encía de arriba y deja que la voz salga por la nariz.", "舌尖抵住上齿龈，声音从鼻腔出来，像拼音的n。"],
  ñ: ["Pega el centro de la lengua al paladar y deja que la voz salga por la nariz.", "舌面中部贴住硬腭，声音从鼻腔出来。类似很快地连读“尼亚”，但要合成一个音。"],
  "c-qu": ["Levanta el fondo de la lengua hasta el paladar blando y suéltalo sin soplo de aire. En «que» y «qui» la u no suena.", "舌根抬起抵住软腭后放开，不送气，声带不振动。听起来接近拼音的g，而不是k。que、qui中的u不发音。"],
  "g-gu": ["Levanta el fondo de la lengua hasta el paladar blando y suéltalo con voz. Entre vocales no llega a cerrar. En «gue» y «gui» la u no suena.", "舌根抬起抵住软腭后放开，声带振动。在元音之间变轻，不完全闭合。gue、gui中的u不发音。"],
  "ge-gi-j": ["Acerca el fondo de la lengua al paladar blando y deja que el aire roce, sin voz.", "舌根靠近软腭，让气流摩擦而出，声带不振动。比拼音的h摩擦更强。"],
  x: ["Di k y enseguida s: «taxi» suena «taksi». Al principio de palabra suena solo s.", "先发k，紧接着发s：taxi读作“taksi”。在词首只读作s。"],
  l: ["Apoya la punta de la lengua en la encía de arriba y deja que la voz salga por los lados.", "舌尖抵住上齿龈，让声音从舌头两侧出来，不要卷舌。"],
  "ll-y": ["Acerca el centro de la lengua al paladar, sin cerrar, y deja que la voz roce.", "舌面中部靠近硬腭但不闭合，声音带着摩擦出来。像拼音的y，但摩擦更强。"],
  h: ["La h no suena nunca: di solo la vocal. «Hola» se dice «ola».", "西班牙语的h不发音，只读后面的元音：hola读作“ola”。"],
};

export const TITULOS_ZH = { "r-suave": "单颤音", rr: "多颤音" };

// Ejemplos que no existen o que no llevan la sílaba
export const EJEMPLOS = {
  "r-suave re": ["cereza", "樱桃"],
  "r-suave ri": ["periódico", "报纸"],
  "rr rra": ["tierra", "土地"],
  "v vu": ["vuelo", "飞行；航班"],
  "x xe": ["boxeo", "拳击"],
  "x xo": ["saxofón", "萨克斯管"],
  "x xu": ["exuberante", "茂盛的"],
  "z zi": ["zinc", "锌"],
};

// La r inicial de palabra es rr: la «r suave» se practica entre vocales o tras consonante
export const SUAVES = {
  ra: { palabras: [["hora", "小时"], ["pera", "梨"], ["para", "为了"], ["naranja", "橙子"], ["verano", "夏天"]], frases: [["La naranja es dulce.", "橙子很甜。"], ["Bebo zumo de naranja.", "我喝橙汁。"]] },
  re: { palabras: [["pared", "墙"], ["tarea", "作业"], ["interesante", "有趣的"], ["camarero", "服务员"], ["sorpresa", "惊喜"]], frases: [["La cereza es roja.", "樱桃是红色的。"], ["La tarea es interesante.", "这个作业很有趣。"]] },
  ri: { palabras: [["historia", "历史；故事"], ["diario", "日记；日报"], ["horario", "时间表"], ["armario", "衣柜"], ["turista", "游客"]], frases: [["El turista es chino.", "这位游客是中国人。"], ["El periódico es de hoy.", "这是今天的报纸。"]] },
  ro: { palabras: [["pero", "但是"], ["dinero", "钱"], ["enero", "一月"], ["número", "数字"], ["toro", "公牛"]], frases: [["No tengo dinero.", "我没有钱。"], ["Mi número es el cinco.", "我的号码是五。"]] },
  ru: { palabras: [["Perú", "秘鲁"], ["virus", "病毒"], ["oruga", "毛毛虫"], ["cirugía", "手术"]], frases: [["La oruga es verde.", "毛毛虫是绿色的。"], ["Vivo en Perú.", "我住在秘鲁。"]] },
};

const INEXISTENTES = /(^|[^a-záéíóúüñ])(arisa|exuso|guino|xocolatl|xucro|xaxó|xupé|xuglar|xochil|ziquiera|surrugueñ[oa]s?|carrorro|perruco|jovenaz|zarri|zarrijo)(?![a-záéíóúüñ])/i;
/** ¿Se puede enseñar este texto? (sin palabras que no existen en español) */
export const existe = (es) => !INEXISTENTES.test(es);
