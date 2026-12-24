// Salas del templo de los sonidos: cada familia de sílabas vive en una sala según dónde se articula.
// Cada sala tiene su forma de tarjeta (abanico, bambú, tambor, campana, montaña, linterna), su color y su escena.
export const SALAS = [
  {
    id: "labios",
    es: "Puerta de los labios",
    zh: "唇之门",
    rasgo: "Los labios",
    rasgoZh: "唇音",
    familias: ["b", "p", "v", "f"],
    color: "#c8102e",
    tinta: "#5e0614",
    sello: "唇",
  },
  {
    id: "bambu",
    es: "Pabellón de bambú",
    zh: "竹之亭",
    rasgo: "Lengua y dientes",
    rasgoZh: "舌尖与牙齿",
    familias: ["t", "d", "s", "z", "ce-ci-z", "ch"],
    color: "#3d7a4a",
    tinta: "#14361d",
    sello: "齿",
  },
  {
    id: "trueno",
    es: "Tambor del trueno",
    zh: "雷鼓",
    rasgo: "La lengua vibra",
    rasgoZh: "舌尖颤动",
    familias: ["r-suave", "rr"],
    color: "#a3122a",
    tinta: "#3d0610",
    sello: "雷",
  },
  {
    id: "campana",
    es: "Campana de jade",
    zh: "玉钟",
    rasgo: "Suena la nariz",
    rasgoZh: "鼻音",
    familias: ["m", "n", "ñ"],
    color: "#1f7a72",
    tinta: "#0b3531",
    sello: "鼻",
  },
  {
    id: "montana",
    es: "Montaña de la garganta",
    zh: "喉之山",
    rasgo: "El fondo de la boca",
    rasgoZh: "舌根音",
    familias: ["c-qu", "g-gu", "ge-gi-j", "x"],
    color: "#34406b",
    tinta: "#151b33",
    sello: "喉",
  },
  {
    id: "linterna",
    es: "Linterna del paladar",
    zh: "腭之灯",
    rasgo: "La lengua roza el paladar",
    rasgoZh: "舌面贴上颚",
    familias: ["l", "ll-y", "h"],
    color: "#c8961e",
    tinta: "#5a3d08",
    sello: "腭",
  },
];

const POR_FAMILIA = new Map(SALAS.flatMap((sala) => sala.familias.map((id) => [id, sala])));

export const salaDeFamilia = (id) => POR_FAMILIA.get(id) || SALAS[SALAS.length - 1];
