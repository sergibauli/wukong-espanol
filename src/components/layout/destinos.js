// Secciones de la aplicación: menú del marco (≥ 768 px), títulos de la barra y buscador rápido.
export const GRUPOS = [
  {
    clave: "estudiar",
    es: "Estudiar",
    zh: "学习",
    items: [
      { to: "/ruta", icono: "ruta", es: "Aprender", zh: "学习" },
      { to: "/modulos", icono: "unidades", es: "Unidades", zh: "单元" },
      { to: "/memoria", icono: "repaso", es: "Repaso", zh: "复习" },
    ],
  },
  {
    clave: "practicar",
    es: "Practicar",
    zh: "练习",
    items: [
      { to: "/oficial", icono: "dele", es: "Exámenes", zh: "考试" },
      { to: "/juegos", icono: "juegos", es: "Juegos", zh: "游戏" },
      { to: "/pronunciacion", icono: "pronunciacion", es: "Pronunciación", zh: "发音" },
    ],
  },
  {
    clave: "herramientas",
    es: "Herramientas",
    zh: "工具",
    items: [
      { to: "/diccionarios", icono: "diccionario", es: "Diccionario", zh: "词典" },
      { to: "/tutor-voz", icono: "tutor", es: "Tutor", zh: "导师" },
      { to: "/tv", icono: "tv", es: "TV", zh: "电视" },
    ],
  },
];
export const PRINCIPALES = GRUPOS.flatMap((g) => g.items);

export const TITULO_RAIZ = { "/dashboard": ["Inicio", "首页"], ...Object.fromEntries(PRINCIPALES.map((d) => [d.to, [d.es, d.zh]])) };

// Lo que no está en el menú pero sí en el buscador. `mas` son palabras con las que también se encuentra.
const SECUNDARIAS = [
  { to: "/mi-dele", icono: "progreso", es: "Mi progreso", zh: "我的进度", mas: "nota plan semana apto dele" },
  { to: "/diagnostico", icono: "dele", es: "Prueba de nivel", zh: "水平测试", mas: "diagnostico test" },
  { to: "/examinador-oral", icono: "tutor", es: "Examinador oral", zh: "口语考官", mas: "hablar expresion oral" },
  { to: "/audicion", icono: "pronunciacion", es: "Acentos", zh: "口音听力", mas: "audicion escuchar america espana" },
  { to: "/examenes/generador", icono: "dele", es: "Generador de exámenes", zh: "出题", mas: "crear examen" },
  { to: "/examenes", icono: "dele", es: "Ejercicios de examen", zh: "考试题练习", mas: "practicar tareas" },
  { to: "/gramatica", icono: "diccionario", es: "Gramática", zh: "语法", mas: "verbos reglas" },
  { to: "/videos", icono: "tv", es: "Vídeos", zh: "视频", mas: "youtube" },
  { to: "/consejos", icono: "unidades", es: "Consejos", zh: "建议", mas: "trucos" },
  { to: "/ayudas", icono: "unidades", es: "Ayudas", zh: "帮助", mas: "soporte" },
  { to: "/ajustes", icono: "ajustes", es: "Ajustes", zh: "设置", mas: "configuracion sonido vibracion" },
];
const NIVELES = [
  ["A1", "入门级"],
  ["A2", "基础级"],
  ["B1", "进阶级"],
  ["B2", "高阶级"],
].map(([n, zh]) => ({ to: `/oficial/${n}`, icono: "dele", sello: n, es: `Exámenes DELE ${n}`, zh, mas: `nivel examen modelo practica ${n}` }));
const JUEGOS = [
  ["kahoot", "Kahoot Quiz", "抢答竞赛"],
  ["ruleta", "Ruleta de Palabras", "单词轮盘"],
  ["ahorcado", "Ahorcado", "猜词游戏"],
  ["sopa", "Sopa de Letras", "字母寻词"],
  ["tornillos", "Tornillos", "拧螺丝"],
  ["scramble", "Palabra Desordenada", "单词重组"],
  ["memory", "Memory Match", "记忆配对"],
  ["palacio-palabras", "Palacio de las palabras", "字母宫殿"],
  ["uno", "UNO", "UNO 卡牌"],
  ["mapa-mental", "Mapa mental", "思维导图"],
  ["teatro", "Teatro de diálogos", "对话剧场"],
  ["dragon-jade", "Dragón de jade", "玉龙"],
  ["turbo-kart", "Wukong Turbo Rush", "西游极速"],
  ["fichas-palacio", "Fichas del palacio", "宫殿麻将"],
  ["brisca", "Brisca del Rey Mono", "美猴王纸牌"],
  ["viaje-mono", "El viaje del Rey Mono", "美猴王之旅"],
  ["pincel-magico", "Pincel mágico", "神笔"],
  ["pinball-dragon", "Pinball del dragón", "龙之弹球"],
].map(([ruta, es, zh]) => ({ to: `/juegos/${ruta}`, icono: "juegos", es, zh, mas: `juego ${ruta} ${ruta === "fichas-palacio" ? "mahjong" : ""}` }));

export const DESTINOS_BUSCADOR = [
  { clave: "secciones", es: "Secciones", zh: "栏目", items: [...PRINCIPALES, ...SECUNDARIAS] },
  { clave: "niveles", es: "Niveles", zh: "级别", items: NIVELES },
  { clave: "juegos", es: "Juegos", zh: "游戏", items: JUEGOS },
];
