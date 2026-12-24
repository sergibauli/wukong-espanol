// Qué esquema lleva cada tema y con qué piezas. Todo sale de los datos del tema (src/data/gramatica.js) o es flexión regular.
//   familia   componente de familias/ que lo dibuja
//   hanzi     dos caracteres tallados en las testas del cerrojo · partes: las dos piezas españolas del tema
//   marcas    por ejemplo: [trozos en español, trozos en chino] que cambian y se resaltan
//   mal/bien  el error común hecho piezas (falla = índice de la pieza que no encaja; "Ø" = falta la pieza)
//   montaje   piezas de la solución del reto · retoEj + orden: reto hecho con un ejemplo cuando el tema no trae práctica
// Pieza: [texto, madera, glosa]. Maderas: zitan (raíz), laca (color del nivel), miel, nogal, laton (nexos)

const PERS = [["yo", "我"], ["tú", "你"], ["él / ella", "他 / 她"], ["nosotros", "我们"], ["vosotros", "你们"], ["ellos", "他们"]];
const REFL = ["me", "te", "se", "nos", "os", "se"];
const ESTAR = ["estoy", "estás", "está", "estamos", "estáis", "están"];

// Terminaciones por persona
const personas = (fines, piezas) => fines.map((f, i) => ({ et: PERS[i][0], etZh: PERS[i][1], fin: f, piezas: piezas(f, i) }));
const AR = ["o", "as", "a", "amos", "áis", "an"], ER = ["o", "es", "e", "emos", "éis", "en"], IR = ["o", "es", "e", "imos", "ís", "en"];
const FUT = ["é", "ás", "á", "emos", "éis", "án"], COND = ["ía", "ías", "ía", "íamos", "íais", "ían"];
const verbo = (id, zh, raices, fines) => ({ id, es: id, zh, raices: Array.isArray(raices) ? raices : Array(6).fill(raices), fines });
const raizMasFin = (v) => personas(v.fines, (f, i) => [[v.raices[i], "zitan", v.zh], [f, "laca", PERS[i][1]]]);
const PERSONA = ["Elige la persona", "选择人称"];

const PRESENTE = [verbo("hablar", "说话", "habl", AR), verbo("comer", "吃", "com", ER), verbo("vivir", "住", "viv", IR), verbo("estudiar", "学习", "estudi", AR)];
const REFLEXIVOS = [verbo("levantarse", "起床", "levant", AR), verbo("ducharse", "洗澡", "duch", AR), verbo("acostarse", "睡觉", ["acuest", "acuest", "acuest", "acost", "acost", "acuest"], AR)];
const FUTUROS = [verbo("hablar", "说话", "hablar", FUT), verbo("comer", "吃", "comer", FUT), verbo("vivir", "住", "vivir", FUT), verbo("tener", "有", "tendr", FUT), verbo("venir", "来", "vendr", FUT), verbo("hacer", "做", "har", FUT), verbo("decir", "说", "dir", FUT)];
const CONDICIONALES = [verbo("hablar", "说话", "hablar", COND), verbo("comer", "吃", "comer", COND), verbo("viajar", "旅行", "viajar", COND), verbo("poder", "能", "podr", COND), verbo("querer", "想要", "querr", COND)];
const GERUNDIOS = [["hablar", "说话", "habl", "ando"], ["estudiar", "学习", "estudi", "ando"], ["comer", "吃", "com", "iendo"], ["vivir", "住", "viv", "iendo"], ["hacer", "做", "hac", "iendo"]];
const IMP_SUBJ = [["hablar", "说话", "habla", "hablá"], ["tener", "有", "tuvie", "tuvié"], ["venir", "来", "vinie", "vinié"], ["querer", "想要", "quisie", "quisié"]];

const ESQUEMAS = {
  "ser-estar": {
    familia: "casas", hanzi: "是在", partes: ["ser", "estar"],
    casas: [
      { es: "ser", zh: "永久", lema: "permanente", vigas: [["identidad", "身份"], ["origen", "出身"], ["profesión", "职业"], ["color", "颜色"], ["hora", "时间"]] },
      { es: "estar", zh: "暂时", lema: "temporal", nube: true, vigas: [["lugar", "位置"], ["ánimo", "情绪"], ["salud", "健康"], ["en curso", "进行中"]] },
    ],
    fichas: [
      { antes: "", pon: "Soy", despues: "estudiante", zh: "我是学生", casa: 0, viga: 2 },
      { antes: "La casa", pon: "está", despues: "en el centro", zh: "房子在市中心", casa: 1, viga: 0 },
      { antes: "", pon: "Soy", despues: "de China", zh: "我来自中国", casa: 0, viga: 1 },
      { antes: "", pon: "Estoy", despues: "cansado hoy", zh: "我今天很累", casa: 1, viga: 2 },
      { antes: "El libro", pon: "es", despues: "rojo", zh: "书是红色的", casa: 0, viga: 3 },
    ],
    marcas: [[["Soy", "soy"], ["是", "来自"]], [["Estoy"], ["很"]], [["está"], ["在"]]],
    mal: ["Soy", "cansado"], bien: ["Estoy", "cansado"], falla: 0,
    retoEj: 2, orden: ["La casa", "está", "en", "el centro"], vale: ["En el centro está la casa"],
  },
  "genero-numero": {
    familia: "concordancia", hanzi: "性数", partes: ["-o", "-a"],
    selectores: [
      { id: "n", es: "Nombre", zh: "名词", ops: [["libro", "书"], ["casa", "房子"], ["día", "天"], ["mano", "手"], ["problema", "问题"]] },
      { id: "p", es: "Número", zh: "数", ops: [["singular", "单数"], ["plural", "复数"]] },
    ],
    frase: ({ n, p }) => {
      const [g, nom, adj, zhN, zhA] = [["m", "libro", "rojo", "书", "红色的"], ["f", "casa", "blanca", "房子", "白色的"], ["m", "día", "largo", "天", "长的"], ["f", "mano", "pequeña", "手", "小的"], ["m", "problema", "pequeño", "问题", "小的"]][n];
      const s = p ? "s" : "";
      return {
        genero: g, plural: !!p, junta: g === "f" ? "redonda" : "recta", excepcion: n > 1 ? `${g === "m" ? "el" : "la"} ${nom}` : null,
        piezas: [[p ? (g === "m" ? "Los" : "Las") : g === "m" ? "El" : "La", "miel", "冠词"], [nom + s, "zitan", zhN], [p ? "son" : "es", "laton", "是"], [adj + s, "laca", zhA]],
      };
    },
    marcas: [[["El", "rojo", "La", "blanca"], ["红色的", "白色的"]], [["Los", "chicos", "las", "chicas"], ["们"]]],
    mal: ["la casa", "blanco"], bien: ["la casa", "blanca"], falla: 1,
    retoEj: 0, orden: ["La", "casa", "es", "blanca"], retoZh: "房子是白色的。",
  },
  articulos: {
    familia: "concordancia", hanzi: "冠词", partes: ["el", "un"],
    selectores: [
      { id: "n", es: "Nombre", zh: "名词", ops: [["perro", "狗"], ["manzana", "苹果"], ["libro", "书"], ["casa", "房子"]] },
      { id: "d", es: "Artículo", zh: "冠词", ops: [["determinado", "特指"], ["indeterminado", "泛指"]] },
      { id: "p", es: "Número", zh: "数", ops: [["singular", "单数"], ["plural", "复数"]] },
    ],
    frase: ({ d, p, n }) => {
      const [nom, g, zh] = [["perro", "m", "狗"], ["manzana", "f", "苹果"], ["libro", "m", "书"], ["casa", "f", "房子"]][n];
      const art = [[["el", "los"], ["la", "las"]], [["un", "unos"], ["una", "unas"]]][d][g === "f" ? 1 : 0][p];
      return { genero: g, plural: !!p, junta: g === "f" ? "redonda" : "recta", cosa: nom, concreto: !d, piezas: [[art, "laca", d ? "泛指" : "特指"], [nom + (p ? "s" : ""), "zitan", zh]] };
    },
    marcas: [[["El", "Un"], ["这只", "一只"]], [["las"], ["泛指"]]],
    mal: ["Ø", "perro es grande"], bien: ["El", "perro es grande"], falla: 0,
    retoEj: 1, orden: ["Me", "gustan", "las", "manzanas"], vale: ["Las manzanas me gustan"],
  },
  presente: {
    familia: "ensamble", hanzi: "现在", partes: ["habl-", "-o"],
    grupos: PRESENTE, titRack: PERSONA, opciones: raizMasFin,
    marcas: [[["Estudio"], ["学"]], [["haces"], ["做"]]],
    mal: ["yo", "hablar"], bien: ["yo", "hablo"], falla: 1,
    retoEj: 0, orden: ["Estudio", "español", "todos", "los días"], vale: ["Todos los días estudio español", "Estudio todos los días español"],
  },
  "indefinido-imperfecto": {
    familia: "tiempo", hanzi: "过去", partes: ["fui", "iba"],
    escenas: [
      { es: "Ayer", zh: "昨天", tipo: "punto", tiempo: ["indefinido", "一次、已完成"], piezas: [["Ayer", "miel"], ["fui", "laca", "一次"], ["al cine", "zitan"]], trad: "昨天我去了电影院。" },
      { es: "De niño", zh: "小时候", tipo: "franja", tiempo: ["imperfecto", "习惯、背景"], piezas: [["De niño,", "miel"], ["iba", "laca", "习惯"], ["al parque cada día", "zitan"]], trad: "小时候我每天都去公园。" },
    ],
    pares: [["fui", "iba"], ["comí", "comía"], ["viví", "vivía"]],
    marcas: [[["fui"], ["去了"]], [["iba", "cada día"], ["每天都去"]]],
    mal: ["De niño,", "fui", "al parque cada día"], bien: ["De niño,", "iba", "al parque cada día"], falla: 1,
    retoEj: 0, orden: ["Ayer", "fui", "al", "cine"], retoZh: "昨天我去了电影院。", vale: ["Fui al cine ayer", "Fui ayer al cine"],
  },
  "por-para": {
    familia: "casas", hanzi: "因为", partes: ["por", "para"],
    casas: [
      { es: "por", zh: "原因 / 方式", lema: "¿por qué?", dibujo: "puerta", vigas: [["causa", "原因"], ["medio", "方式"], ["lugar aprox.", "大概地点"], ["duración", "持续时间"], ["intercambio", "交换"]] },
      { es: "para", zh: "目的 / 去向", lema: "¿para qué?", dibujo: "diana", vigas: [["finalidad", "目的"], ["destino", "目的地"], ["destinatario", "对象"], ["opinión", "看法"]] },
    ],
    fichas: [
      { antes: "Estudio español", pon: "para", despues: "viajar", zh: "我学西班牙语是为了旅行", casa: 1, viga: 0 },
      { antes: "Gracias", pon: "por", despues: "tu ayuda", zh: "谢谢你的帮助", casa: 0, viga: 0 },
      { antes: "Voy a Madrid", pon: "por", despues: "tren", zh: "我坐火车去马德里", casa: 0, viga: 1 },
    ],
    marcas: [[["para"], ["为了"]], [["por"], ["坐"]], [["por"], []]],
    mal: ["Estudio", "por", "viajar"], bien: ["Estudio", "para", "viajar"], falla: 1,
    retoEj: 0, orden: ["Estudio", "español", "para", "viajar"], retoZh: "我学西班牙语是为了旅行。", vale: ["Para viajar estudio español"],
  },
  subjuntivo: {
    familia: "clausulas", hanzi: "虚拟", partes: ["que", "sea"],
    casos: [
      { es: "Deseo", zh: "愿望", piezas: [["Quiero", "zitan", "我希望"], ["que", "laton"], { ops: ["vienes", "vengas"], ok: 1 }, ["a mi fiesta", "miel"]], trad: "我希望你来参加我的聚会。", quien: ["yo · 我", "tú · 你"] },
      { es: "Emoción", zh: "情感", piezas: [["Me alegro de", "zitan", "我很高兴"], ["que", "laton"], { ops: ["estás", "estés"], ok: 1 }, ["bien", "miel"]], trad: "我很高兴你一切都好。", quien: ["yo · 我", "tú · 你"] },
      { es: "Duda", zh: "怀疑", piezas: [["No creo", "zitan", "我不认为"], ["que", "laton"], { ops: ["sea", "es"], ok: 0 }, ["difícil", "miel"]], trad: "我不认为这很难。", quien: ["yo · 我", "esto · 这"] },
      { es: "Espero…", zh: "希望", piezas: [["Espero", "zitan", "我希望"], ["que", "laton"], { ops: ["estés", "estás"], ok: 0 }, ["bien", "miel"]], trad: "我希望你一切都好。", quien: ["yo · 我", "tú · 你"] },
    ],
    marcas: [[["Quiero que", "vengas"], ["希望", "来"]], [["Espero que", "estés"], ["希望"]], [["No creo que", "sea"], ["不认为"]]],
    mal: ["Quiero que", "vienes"], bien: ["Quiero que", "vengas"], falla: 1,
    retoEj: 0, orden: ["Quiero", "que", "vengas", "a mi", "fiesta"],
  },
  pronunciacion: {
    familia: "boca", hanzi: "发音", partes: ["r", "rr"],
    sonidos: [
      { es: "r", zh: "单颤音", nota: ["un golpe suave", "轻弹一下"], golpes: 1, palabras: ["pero", "cara"] },
      { es: "rr", zh: "大舌音", nota: ["la lengua vibra", "舌尖颤动"], golpes: 5, palabras: ["perro", "rojo", "rápido", "carro"] },
    ],
    otros: [["b = v", "发音相同", "vivo"], ["ñ", "发「尼」", "España"], ["j / g", "像 h 的重音", "jamón"]],
    marcas: [[["rr", "r"], ["狗", "但是"]], [["r", "rr"], []]],
    mal: ["pe", "r", "o = 狗"], bien: ["pe", "rr", "o = 狗"], falla: 1,
    retoOido: ["perro", "pero"],
  },
  "orden-palabras": {
    familia: "orden", hanzi: "语序", partes: ["yo", "hablo"],
    // cruces: qué pieza china corresponde a cada pieza española (sin contar el sujeto)
    casos: [
      { es: "Hablo español", zh: "主-谓-宾", sujeto: "Yo", piezas: [["hablo", "laca"], ["español", "zitan"]], chino: ["我", "说", "西班牙语"], cruces: [1, 2], fin: "-o" },
      { es: "un coche rojo", zh: "形容词在后", sujeto: "Yo", piezas: [["tengo", "laca"], ["un", "nogal"], ["coche", "zitan"], ["rojo", "laton"]], chino: ["我", "有", "一辆", "红色的", "车"], cruces: [1, 2, 4, 3], fin: "-o" },
      { es: "una casa grande", zh: "名词 + 形容词", piezas: [["una", "nogal"], ["casa", "zitan"], ["grande", "laton"]], chino: ["一座", "大", "房子"], cruces: [0, 2, 1] },
    ],
    marcas: [[["Hablo", "vivo"], ["我"]], [["coche rojo"], ["红色的车"]]],
    mal: ["un", "rojo", "coche"], bien: ["un", "coche", "rojo"], falla: 1,
    retoEj: 1, orden: ["Tengo", "un", "coche", "rojo"],
  },
  "falsos-amigos": {
    familia: "mascaras", hanzi: "真假", partes: ["actual", "real"],
    mascaras: [
      { es: "embarazada", falso: ["avergonzada", "尴尬"], real: "怀孕", frase: "Está embarazada de ocho meses.", zh: "她怀孕八个月了。", color: "#a3172b" },
      { es: "actual", falso: ["real", "真实的"], real: "当前的", frase: "La situación actual es difícil.", zh: "当前的情况很困难。", color: "#24407c" },
      { es: "asistir", falso: ["ayudar", "帮助"], real: "参加", color: "#1d6339" },
    ],
    marcas: [[["embarazada"], ["怀孕"]], [["actual"], ["当前的"]]],
    mal: ["actual =", "real 真实的"], bien: ["actual =", "当前的"], falla: 1,
    retoEj: 1, orden: ["La", "situación", "actual", "es", "difícil"],
  },
  reflexivos: {
    familia: "ensamble", hanzi: "反身", partes: ["me", "se"], vuelta: true,
    grupos: REFLEXIVOS, titRack: PERSONA,
    opciones: (v) => personas(v.fines, (f, i) => [[REFL[i], "miel", "代词"], [v.raices[i], "zitan", v.zh], [f, "laca", PERS[i][1]]]).map((o, i) => ({ ...o, fin: `${REFL[i]} … -${o.fin}`, separa: 1 })),
    marcas: [[["Me levanto", "me ducho"], ["起床", "洗澡"]], [["Nos acostamos"], ["睡"]]],
    mal: ["Ø", "levanto a las siete"], bien: ["Me", "levanto a las siete"], falla: 0,
    montaje: ["Yo", "me", "levanto", "a las ocho"], acepta: ["yo me levanto", "me levanto a las ocho"],
  },
  gustar: {
    familia: "reves", hanzi: "喜欢", partes: ["me", "gusta"],
    personas: [["me", "我"], ["te", "你"], ["le", "他 / 她"]],
    cosas: [["el café", "咖啡", 0], ["los libros", "书", 1], ["la música", "音乐", 0], ["las películas", "电影", 1]],
    verbos: [["gusta", "gustan", "喜欢", "gustar"], ["encanta", "encantan", "非常喜欢", "encantar"]],
    marcas: [[["Me gusta"], ["喜欢"]], [["Me encantan", "las películas"], ["非常喜欢"]]],
    mal: ["Yo", "gusto", "el café"], bien: ["Me", "gusta", "el café"], falla: 1,
    montaje: ["A mí me", "gustan", "los perros"],
  },
  "pronombres-objeto": {
    familia: "viaje", hanzi: "代词", partes: ["lo", "le"],
    casos: [
      { es: "Doy el regalo a Ana", zh: "我把礼物给安娜", pasos: [
        { piezas: [["v", "Doy", "zitan", "给"], ["d", "el regalo", "laca", "礼物"], ["i", "a Ana", "miel", "安娜"]], nota: ["la cosa (directo) y la persona (indirecto)", "物（直接宾语）和人（间接宾语）"] },
        { piezas: [["v", "Doy", "zitan", "给"], ["d", "lo", "laca", "它"], ["i", "le", "miel", "她"]], nota: ["el regalo → lo · a Ana → le", "礼物 → lo · 安娜 → le"] },
        { piezas: [["i", "Le", "miel", "她"], ["d", "lo", "laca", "它"], ["v", "doy", "zitan", "给"]], mal: 0, nota: ["le + lo: no encajan juntos", "le 和 lo 不能连用"] },
        { piezas: [["i", "Se", "miel", "她"], ["d", "lo", "laca", "它"], ["v", "doy", "zitan", "给"]], nota: ["le → se: ahora sí encaja", "le 变成 se，就合上了"] }] },
      { es: "Compro el libro", zh: "我买这本书", pasos: [
        { piezas: [["v", "Compro", "zitan", "买"], ["d", "el libro", "laca", "这本书"]], nota: ["«el libro» es la cosa: objeto directo", "「这本书」是直接宾语"] },
        { piezas: [["v", "Compro", "zitan", "买"], ["d", "lo", "laca", "它"]], nota: ["el libro → lo", "这本书 → lo"] },
        { piezas: [["d", "Lo", "laca", "它"], ["v", "compro", "zitan", "买"]], nota: ["el pronombre viaja delante del verbo", "代词移到动词前面"] }] },
    ],
    marcas: [[["el libro", "Lo"], ["这本书", "它"]], [["el regalo a Ana", "Se lo"], ["它", "她"]]],
    mal: ["Lo", "hablo (a ella)"], bien: ["Le", "hablo (a ella)"], falla: 0,
    montaje: ["La", "veo"], acepta: ["la veo"],
  },
  imperativo: {
    familia: "ensamble", hanzi: "命令", partes: ["haz", "ven"],
    grupos: [{ id: "si", es: "afirmativo", zh: "肯定" }, { id: "no", es: "negativo", zh: "否定" }, { id: "irr", es: "irregular", zh: "不规则" }], titRack: ["Elige el verbo (tú)", "选择动词（你）"],
    opciones: (g) => (g.id === "irr"
      ? [["haz", "hacer", "做"], ["ven", "venir", "来"], ["pon", "poner", "放"], ["sal", "salir", "出去"], ["di", "decir", "说"]].map(([t, inf, zh]) => ({ et: inf, etZh: zh, fin: t, entera: true, piezas: [[t, "laca", zh]] }))
      : [["hablar", "说话", "habl", "a", "es"], ["comer", "吃", "com", "e", "as"], ["vivir", "住", "viv", "e", "as"]].map(([inf, zh, r, a, n]) => (g.id === "si"
        ? { et: inf, etZh: zh, fin: a, piezas: [[r, "zitan", zh], [a, "laca", "你"]] }
        : { et: inf, etZh: zh, fin: n, separa: 1, piezas: [["no", "laton", "别"], [r, "zitan", zh], [n, "laca", "虚拟式"]] }))),
    marcas: [[["Habla"], ["说"]], [["No hables"], ["别", "说话"]]],
    mal: ["Hablar", "despacio"], bien: ["Habla", "despacio"], falla: 0,
    montaje: ["com", "e"],
  },
  "perfecto-indefinido": {
    familia: "tiempo", hanzi: "完成", partes: ["he", "ayer"],
    escenas: [
      ["Hoy", "今天", 1, "今天我吃了海鲜饭。"], ["Ayer", "昨天", 0, "昨天我吃了海鲜饭。"], ["Esta semana", "本周", 1, "本周我吃了海鲜饭。"],
      ["El año pasado", "去年", 0, "去年我吃了海鲜饭。"], ["Ya", "已经", 1, "我已经吃了海鲜饭。"], ["En 2010", "2010年", 0, "2010年我吃了海鲜饭。"],
    ].map(([es, zh, hoy, trad]) => ({
      es, zh, trad, tipo: hoy ? "puente" : "punto", tiempo: hoy ? ["perfecto", "与现在有关"] : ["indefinido", "已结束"],
      piezas: [[es, "miel"], [hoy ? "he comido" : "comí", "laca", "吃了"], ["paella", "zitan"]],
    })),
    marcas: [[["Hoy he comido"], ["今天", "吃了"]], [["Ayer comí"], ["昨天", "吃了"]]],
    mal: ["Hoy", "fui", "al cine"], bien: ["Hoy", "he ido", "al cine"], falla: 1,
    montaje: ["He comido", "todavía no"],
  },
  futuro: {
    familia: "ensamble", hanzi: "将来", partes: ["-é", "-ás"],
    grupos: FUTUROS, titRack: PERSONA, irregularDesde: 3, opciones: raizMasFin,
    marcas: [[["viajaré"], ["将去"]], [["Vendrás"], ["会来"]]],
    mal: ["promesa:", "voy a…"], bien: ["promesa:", "hablaré"], falla: 1,
    montaje: ["yo", "tendr", "é"],
  },
  condicional: {
    familia: "ensamble", hanzi: "条件", partes: ["-ría", "si"],
    grupos: CONDICIONALES, titRack: PERSONA, irregularDesde: 3, opciones: raizMasFin,
    marcas: [[["Me gustaría"], ["想要"]], [["Podría"], ["能"]]],
    mal: ["Quiero", "un café"], bien: ["Me gustaría", "un café"], falla: 0, malNota: ["más brusco", "更生硬"],
    montaje: ["yo", "podr", "ía"],
  },
  gerundio: {
    familia: "ensamble", hanzi: "进行", partes: ["-ando", "-iendo"],
    grupos: GERUNDIOS.map(([id, zh, r, f]) => ({ id, es: id, zh, r, f })), titRack: PERSONA,
    opciones: (v) => ESTAR.map((e, i) => ({ et: PERS[i][0], etZh: PERS[i][1], fin: e, entera: true, separa: 1, piezas: [[e, "miel", "正在"], [v.r, "zitan", v.zh], [v.f, "laca", "副动词"]] })),
    marcas: [[["Estoy estudiando"], ["正在学"]], [["estás haciendo"], ["正在做"]]],
    mal: ["Estudio", "ahora"], bien: ["Estoy estudiando", "ahora"], falla: 0, malNota: ["menos natural", "不够自然"],
    montaje: ["escrib", "iendo"],
  },
  comparativos: {
    familia: "escalera", hanzi: "比较", partes: ["más", "que"],
    adjetivos: [
      { es: "alto", zh: "高", mas: ["más", "alto"], sup: ["el más", "alto"] },
      { es: "bueno", zh: "好", irr: "mejor" }, { es: "malo", zh: "差", irr: "peor" }, { es: "grande", zh: "大", irr: "mayor" }, { es: "pequeño", zh: "小", irr: "menor" },
    ],
    marcas: [[["más alto que"], ["比", "高"]], [["la mejor"], ["最好的"]]],
    mal: ["más", "mejor"], bien: ["mejor", "que"], falla: 0,
    montaje: ["Este coche es", "mejor", "que aquel"],
  },
  preposiciones: {
    familia: "mapa", hanzi: "介词", partes: ["a", "en"],
    sitios: [
      { es: "a", zh: "方向、时间、目的地", rasgos: "dirección, hora, destino", piezas: [["voy", "zitan"], ["a", "laca", "去"], ["casa", "miel"]], trad: "我回家" },
      { es: "en", zh: "地点、时间", rasgos: "lugar, tiempo", piezas: [["vivo", "zitan"], ["en", "laca", "在"], ["Madrid", "miel"]], trad: "我住在马德里" },
      { es: "de", zh: "来源、所属", rasgos: "origen, posesión", piezas: [["soy", "zitan"], ["de", "laca", "来自"], ["China", "miel"]], trad: "我来自中国" },
      { es: "con", zh: "陪伴、工具", rasgos: "compañía, instrumento", piezas: [["con", "laca", "和"], ["mi amigo", "miel", "我朋友"]], trad: "和朋友" },
      { es: "sin", zh: "不加", rasgos: "", piezas: [["sin", "laca", "不加"], ["azúcar", "miel", "糖"]], trad: "不加糖" },
    ],
    marcas: [[["a", "en"], ["去", "坐"]], [["de", "con"], ["的", "和"]]],
    mal: ["Voy", "en", "Madrid"], bien: ["Voy", "a", "Madrid"], falla: 1,
    montaje: ["Voy", "a", "Barcelona mañana"],
  },
  "genero-dificil": {
    familia: "casas", hanzi: "难词", partes: ["el", "la"], ocultas: true,
    casas: [
      { es: "el", zh: "阳性", lema: "masculino", junta: "recta", vigas: [["el día", "天"], ["el mapa", "地图"], ["el problema", "问题"], ["el tema", "主题"]] },
      { es: "la", zh: "阴性", lema: "femenino", junta: "redonda", vigas: [["la mano", "手"], ["la foto", "照片"], ["la moto", "摩托车"]] },
    ],
    fichas: [["día", "天", 0, 0], ["mano", "手", 1, 0], ["mapa", "地图", 0, 1], ["foto", "照片", 1, 1], ["problema", "问题", 0, 2], ["moto", "摩托车", 1, 2], ["tema", "主题", 0, 3]]
      .map(([despues, zh, casa, viga]) => ({ antes: "", pon: casa ? "la" : "el", despues, zh, casa, viga })),
    marcas: [[["El problema"], ["问题"]], [["La mano", "fría"], ["手"]]],
    mal: ["la", "problema"], bien: ["el", "problema"], falla: 0,
    montaje: ["El", "tema de hoy", "es interesante"],
  },
  "conectores-discurso": {
    familia: "puentes", hanzi: "连接", partes: ["y", "pero"],
    puentes: [
      { tipo: "contrastar", zh: "转折", nexos: [["sin embargo", "然而"], ["no obstante", "尽管如此"]], a: ["Me gusta viajar", "我喜欢旅行"], b: ["no tengo tiempo", "我没有时间"] },
      { tipo: "añadir", zh: "添加", nexos: [["además", "此外"], ["asimismo", "同样"]], a: ["Me gusta viajar", "我喜欢旅行"], b: ["me gusta la música", "我喜欢音乐"] },
      { tipo: "causar", zh: "因果", nexos: [["por eso", "因此"], ["por tanto", "所以"]], a: ["No tengo tiempo", "我没有时间"], b: ["no viajo", "我不旅行"] },
      { tipo: "ordenar", zh: "顺序", nexos: [["En primer lugar", "首先"], ["Por último", "最后"]], a: ["el cambio climático", "气候变化"], b: ["la pobreza", "贫困"], doble: true },
      { tipo: "concluir", zh: "总结", nexos: [["en conclusión", "总之"], ["en definitiva", "归根结底"]], a: ["Me gustan su música y su cine", "我喜欢它的音乐和电影"], b: ["me gusta España", "我喜欢西班牙"] },
    ],
    marcas: [[["sin embargo"], ["然而"]], [["En primer lugar", "Por último"], ["首先", "最后"]]],
    mal: ["Me gusta viajar,", "pero…", "pero…"], bien: ["Me gusta viajar;", "sin embargo,", "no tengo tiempo"], falla: 2,
    montaje: ["Llueve mucho;", "por eso", "llevo paraguas"],
  },
  "imperfecto-subjuntivo": {
    familia: "ensamble", hanzi: "虚拟", partes: ["-ra", "-se"],
    grupos: IMP_SUBJ.map(([id, zh, r, rt]) => ({ id, es: id, zh, r, rt, base: [r, "ron"] })), modos: [["-ra", ["ra", "ras", "ra", "ramos", "rais", "ran"]], ["-se", ["se", "ses", "se", "semos", "seis", "sen"]]],
    titRack: PERSONA,
    opciones: (v, m) => personas(m[1], (f, i) => [[i === 3 ? v.rt : v.r, "zitan", v.zh], [f, "laca", PERS[i][1]]]),
    marcas: [[["tuviera", "estudiaría"], ["如果", "会"]], [["Me pidió que", "enviara"], ["让我"]], [["Ojalá lloviera"], ["但愿"]], [["Quisiera"], ["想"]]],
    mal: ["Me pidió que", "le envíe", "el informe"], bien: ["Me pidió que", "le enviara", "el informe"], falla: 1,
    montaje: ["Si", "tuviera", "más dinero,", "compraría una casa"], acepta: ["tuviese"],
  },
  "condicionales-irreales": {
    familia: "clausulas", hanzi: "假设", partes: ["si", "-ría"],
    casos: [
      { es: "Hoy o mañana", zh: "现在 / 将来", piezas: [["Si", "laton", "如果"], { ops: ["estudiarías,", "estudiaras,"], ok: 1 }, ["aprobarías", "miel", "条件式"]], trad: "如果你学习，就会通过。" },
      { es: "En el pasado", zh: "过去", piezas: [["Si", "laton", "如果"], { ops: ["hubieras estudiado,", "habrías estudiado,"], ok: 0 }, ["habrías aprobado", "miel", "复合条件式"]], trad: "如果你当时学习了，就会通过。" },
      { es: "Si fuera…", zh: "如果我是…", piezas: [["Si", "laton", "如果"], { ops: ["fuera rico,", "sería rico,"], ok: 0 }, ["viajaría por todo el mundo", "miel", "条件式"]], trad: "如果我是富人，我会环游世界。" },
    ],
    marcas: [[["fuera", "viajaría"], ["如果", "会"]], [["hubieras venido", "habrías divertido"], ["如果", "会"]], [["fuera", "hablaría"], ["如果", "会"]], [["hubiéramos salido", "habríamos perdido"], ["如果", "就不会"]]],
    mal: ["Si", "tendría", "dinero, viajaría"], bien: ["Si", "tuviera", "dinero, viajaría"], falla: 1,
    montaje: ["Si", "supiera", "la respuesta,", "te la diría"], acepta: ["supiese"],
  },
  "estilo-indirecto": {
    familia: "salto", hanzi: "转述", partes: ["dijo", "que"],
    casos: [
      { dicho: "Estoy cansado", zh: "我累了", de: ["presente", "现在时"], a: ["imperfecto", "过去未完成时"], pres: ["Dice que", "está", "cansado"], pas: ["Dijo que", "estaba", "cansado"], trad: ["他说他累了。", "他说他累了。"] },
      { dicho: "Ya he terminado", zh: "我已经完成了", de: ["pretérito", "过去时"], a: ["pluscuamperfecto", "过去完成时"], pres: ["Comenta que", "ya ha terminado"], pas: ["Comentó que", "ya había terminado"], trad: ["他说他已经完成了。", "他说他已经完成了。"] },
      { dicho: "Vendré mañana", zh: "我明天来", de: ["futuro", "将来时"], a: ["condicional", "条件式"], pres: ["Promete que", "vendrá", "mañana"], pas: ["Prometió que", "vendría", "al día siguiente"], trad: ["他答应明天来。", "他答应第二天来。"] },
    ],
    marcas: [[["Estoy", "Dijo que estaba"], ["我", "他说他"]], [["Vendré mañana", "vendría al día siguiente"], ["明天", "第二天"]], [["vives", "vivía"], ["你", "我"]], [["he terminado", "había terminado"], ["我", "他"]]],
    mal: ["Dijo que", "está", "cansado"], bien: ["Dijo que", "estaba", "cansado"], falla: 1,
    montaje: ["Ella dijo que", "iría", "conmigo"],
  },
  "pasiva-y-pasiva-refleja": {
    familia: "concordancia", hanzi: "被动", partes: ["se", "fue"],
    selectores: [
      { id: "v", es: "Forma", zh: "形式", ops: [["ser + participio", "被动语态"], ["se + verbo", "自复被动"]] },
      { id: "p", es: "Número", zh: "数", ops: [["singular", "单数"], ["plural", "复数"]] },
    ],
    frase: ({ v, p }) => (v
      ? { junta: "recta", agente: "no", piezas: [["Se", "laton", "自复"], [p ? "venden" : "vende", "laca", "出售"], [p ? "casas" : "casa", "zitan", "房子"]] }
      : { junta: "recta", agente: "si", piezas: [[p ? "Los libros" : "El libro", "zitan", "书"], [p ? "fueron" : "fue", "laton", "被"], [p ? "escritos" : "escrito", "laca", "写"], ["por Cervantes", "miel", "施动者"]] }),
    marcas: [[["fue publicada"], ["出版"]], [["Se venden"], ["出售"]], [["será construido por"], ["将由", "建造"]], [["Se habla"], ["讲"]]],
    mal: ["Se", "vende", "pisos"], bien: ["Se", "venden", "pisos"], falla: 1,
    montaje: ["Se", "venden", "coches usados"],
  },
  "usos-de-se": {
    familia: "rueda", hanzi: "用法", partes: ["se", "lo"],
    usos: [
      { es: "reflexivo", zh: "反身", frase: ["María", "se", "lava"], trad: "玛丽亚洗漱。", dib: "lazo" },
      { es: "recíproco", zh: "相互", frase: ["", "Se", "quieren"], trad: "他们相爱。", dib: "mutuo" },
      { es: "de interés", zh: "利益与格", frase: ["", "Se", "comió toda la tarta"], trad: "他把整个蛋糕都吃了。", dib: "todo" },
      { es: "pasiva refleja", zh: "自复被动", frase: ["", "Se", "construyen casas"], trad: "正在建房子。", dib: "obra" },
      { es: "impersonal", zh: "无人称", frase: ["", "Se", "come bien aquí"], trad: "这里吃得很好。", dib: "nadie" },
      { es: "pronominal", zh: "代词化", frase: ["", "Se", "arrepintió"], trad: "他后悔了。", dib: "dentro" },
      { es: "le → se", zh: "代替 le / les", frase: ["", "Se", "lo di"], trad: "我把它给了他。", dib: "cambio" },
    ],
    marcas: [[["Se lo"], ["告诉了他"]], [["Se come"], ["吃"]], [["se escriben"], ["互相"]], [["Se mudó"], ["搬"]]],
    mal: ["Le", "lo dije"], bien: ["Se", "lo dije"], falla: 0,
    montaje: ["Se", "lo", "expliqué todo"],
  },
  "oraciones-relativo": {
    familia: "clausulas", hanzi: "从句", partes: ["que", "cuyo"],
    casos: [
      { es: "posesión", zh: "所属", piezas: [["El autor", "zitan", "作者"], { ops: ["que", "donde", "cuyo", "quien"], ok: 2, nexo: true }, ["libro ganó el premio", "laca", "获奖的书"], ["es joven", "miel"]], trad: "其书获奖的那位作者很年轻。" },
      { es: "el más común", zh: "最常用", piezas: [["El libro", "zitan", "书"], { ops: ["que", "quien", "cuyo", "donde"], ok: 0, nexo: true }, ["leí", "laca", "我读的"], ["es interesante", "miel"]], trad: "我读的那本书很有意思。" },
      { es: "persona", zh: "介词 + 人", piezas: [["La persona con", "zitan", "人"], { ops: ["donde", "quien", "cuyo", "que"], ok: 1, nexo: true }, ["hablé", "laca", "我说话的"], ["era muy amable", "miel"]], trad: "和我说话的人非常友好。" },
      { es: "lugar", zh: "地点", piezas: [["La ciudad", "zitan", "城市"], { ops: ["cuyo", "quien", "que", "donde"], ok: 3, nexo: true }, ["nací", "laca", "我出生的"], ["es pequeña", "miel"]], trad: "我出生的城市很小。" },
    ],
    marcas: [[["que"], ["的"]], [["con quien"], ["和我"]], [["cuyo"], ["其"]], [["donde"], ["的"]]],
    mal: ["El autor", "que su", "libro ganó"], bien: ["El autor", "cuyo", "libro ganó"], falla: 1,
    montaje: ["La chica", "cuyo", "padre es médico", "estudia conmigo"],
  },
  "subjuntivo-temporales": {
    familia: "casas", hanzi: "时间", partes: ["cuando", "llegue"],
    casas: [
      { es: "indicativo", zh: "陈述式", lema: "llego", vigas: [["hábito", "习惯"], ["pasado", "过去"]] },
      { es: "subjuntivo", zh: "虚拟式", lema: "llegue", nube: true, vigas: [["futuro", "将来"], ["no realizado", "未实现"], ["antes de que", "总是虚拟式"]] },
    ],
    fichas: [
      { antes: "Cuando", hueco: "terminar", pon: "termines,", despues: "llámame", zh: "你完成后给我打电话", casa: 1, viga: 0 },
      { antes: "Cuando", hueco: "llegar", pon: "llego", despues: "a casa, ceno", zh: "我到家就吃晚饭（习惯）", casa: 0, viga: 0 },
      { antes: "Antes de que te", hueco: "ir", pon: "vayas,", despues: "dime la verdad", zh: "你走之前，告诉我真相", casa: 1, viga: 2 },
      { antes: "Cuando", hueco: "ser", pon: "era", despues: "niño, jugaba en la calle", zh: "我小时候在街上玩", casa: 0, viga: 1 },
      { antes: "En cuanto", hueco: "llegar", pon: "llegue,", despues: "te aviso", zh: "他一到我就通知你", casa: 1, viga: 1 },
    ],
    marcas: [[["Cuando termines"], ["完成后"]], [["En cuanto llegue"], ["一到"]], [["Antes de que", "vayas"], ["之前"]], [["Cuando era"], ["小时候"]]],
    mal: ["Cuando", "terminas,", "llámame"], bien: ["Cuando", "termines,", "llámame"], falla: 1,
    montaje: ["En cuanto", "llegue", "a casa,", "te llamo"],
  },
  concesivas: {
    familia: "casas", hanzi: "让步", partes: ["aunque", "llueva"],
    casas: [
      { es: "indicativo", zh: "陈述式", lema: "llueve", dibujo: "lluvia", vigas: [["hecho real", "事实"], ["a pesar de que", "尽管"]] },
      { es: "subjuntivo", zh: "虚拟式", lema: "llueva", nube: true, dibujo: "quiza", vigas: [["hipótesis", "假设"], ["por mucho que", "无论怎么"]] },
    ],
    fichas: [
      { antes: "Aunque", hueco: "llover", pon: "llueve,", despues: "salgo", zh: "尽管在下雨，我还是出门", casa: 0, viga: 0 },
      { antes: "Aunque", hueco: "llover", pon: "llueva,", despues: "saldré", zh: "即使下雨，我也会出门", casa: 1, viga: 0 },
      { antes: "A pesar de que", hueco: "estudiar", pon: "estudió", despues: "mucho, no aprobó", zh: "尽管他学了很多，还是没通过", casa: 0, viga: 1 },
      { antes: "Por mucho que", hueco: "insistir", pon: "insistas,", despues: "no cambiaré de opinión", zh: "无论你怎么坚持，我都不会改变主意", casa: 1, viga: 1 },
    ],
    marcas: [[["Aunque está"], ["尽管"]], [["Aunque llueva"], ["即使"]], [["A pesar de que estudió"], ["尽管"]], [["Por mucho que insistas"], ["无论你怎么"]]],
    mal: ["Aunque", "llueve", "mañana, saldremos"], bien: ["Aunque", "llueva", "mañana, saldremos"], falla: 1,
    montaje: ["Aunque", "tuviera", "dinero,", "no lo gastaría"], acepta: ["tuviese"],
  },
  "perifrasis-verbales": {
    familia: "tiempo", hanzi: "短语", partes: ["llevar", "-ndo"],
    escenas: [
      { es: "llevar", zh: "持续", tipo: "duracion", tiempo: ["+ gerundio", "副动词 · 持续"], piezas: [["Llevo", "laca"], ["dos años", "miel", "两年"], ["estudiando", "zitan", "副动词"]], trad: "我学了两年了。" },
      { es: "acabar de", zh: "刚刚", tipo: "reciente", tiempo: ["+ infinitivo", "不定式 · 刚过去"], piezas: [["Acabo", "laca"], ["de", "laton"], ["llegar", "zitan", "不定式"]], trad: "我刚到。" },
      { es: "volver a", zh: "重复", tipo: "repetido", tiempo: ["+ infinitivo", "不定式 · 重复"], piezas: [["Volvió", "laca"], ["a", "laton"], ["llamar", "zitan", "不定式"]], trad: "他又打电话了。" },
      { es: "dejar de", zh: "停止", tipo: "cese", tiempo: ["+ infinitivo", "不定式 · 停止"], piezas: [["Dejó", "laca"], ["de", "laton"], ["fumar", "zitan", "不定式"]], trad: "他戒烟了。" },
      { es: "ponerse a", zh: "开始", tipo: "inicio", tiempo: ["+ infinitivo", "不定式 · 开始"], piezas: [["Se puso", "laca"], ["a", "laton"], ["llorar", "zitan", "不定式"]], trad: "他哭了起来。" },
    ],
    marcas: [[["Llevo", "esperando"], ["已经等了"]], [["Acabo de"], ["刚"]], [["Volvió a"], ["又"]], [["Se puso a"], ["开始"]]],
    mal: ["Llevo", "tres horas", "espero"], bien: ["Llevo", "tres horas", "esperando"], falla: 2,
    montaje: ["Acaba", "de", "salir"],
  },
  "futuro-perfecto-condicional-compuesto": {
    familia: "tiempo", hanzi: "推测", partes: ["habrá", "habría"],
    escenas: [
      { es: "Suposición", zh: "猜测", tipo: "conjetura", tiempo: ["futuro perfecto", "已发生，我猜"], piezas: [["Habrá", "laca"], ["llegado", "zitan", "到了"], ["ya", "miel", "已经"]], trad: "他应该已经到了。" },
      { es: "No realizado", zh: "未实现", tipo: "ramal", tiempo: ["condicional compuesto", "过去未实现"], piezas: [["Habría", "laca"], ["venido,", "zitan", "来"], ["pero estaba enfermo", "miel", "病了"]], trad: "他本来会来的，但病了。" },
      { es: "Conjetura", zh: "推测", tipo: "conjeturaHoy", tiempo: ["conjetura", "推测"], piezas: [["¿Dónde", "miel", "哪儿"], ["estará?", "laca", "会在"]], trad: "他会在哪儿呢？" },
    ],
    marcas: [[["habrá terminado"], ["应该已经"]], [["Habría ido"], ["本来会去"]], [["habrá pasado"], ["会发生"]], [["habría dicho"], ["本来会说"]]],
    mal: ["Habría venido", "si me lo", "pides"], bien: ["Habría venido", "si me lo", "hubieras pedido"], falla: 2,
    montaje: ["No sé dónde está;", "habrá", "salido temprano"],
  },
};

export { ESQUEMAS };
