import {
  ZapIcon,
  EyeIcon,
  Grid3x3Icon,
  ShuffleIcon,
  SearchIcon,
  HashIcon,
  CrownIcon,
  DicesIcon,
  Dice5Icon,
  SparklesIcon,
  NetworkIcon,
  DramaIcon,
  LayersIcon,
  SpadeIcon,
  BrushIcon,
  WrenchIcon,
  CircleDotIcon,
  CarIcon,
} from "lucide-react";
import * as React from "react";
import { useNavigate } from "react-router";
import { LightShell } from "../../components/layout/LightShell.jsx";
import { JuegosApp } from "../../components/pantallas-app/JuegosApp.jsx";
import { useEscritorio } from "../../components/herramientas/comun.jsx";
import { JuegosConsola } from "../../components/herramientas/JuegosConsola.jsx";

// Los juegos de la app (el resto se retiró para quedarnos solo con los mejores).
// `gradient` e `icon` los usa también la pestaña de juegos de cada unidad (UnitPage).
export const READY_GAMES = new Set([
  "/juegos/kahoot",
  "/juegos/tornillos",
  "/juegos/memory",
  "/juegos/ruleta",
  "/juegos/uno",
  "/juegos/scramble",
  "/juegos/sopa",
  "/juegos/ahorcado",
  "/juegos/palacio-palabras",
  "/juegos/mapa-mental",
  "/juegos/teatro",
  "/juegos/dragon-jade",
  "/juegos/fichas-palacio",
  "/juegos/brisca",
  "/juegos/viaje-mono",
  "/juegos/pincel-magico",
  "/juegos/pinball-dragon",
  "/juegos/turbo-kart",
]);

// Tonos de laca para los medallones (coherentes con la estética imperial)
const TONOS = {
  laca: "linear-gradient(145deg,#e0485a,#c8102e 45%,#8f0c21)",
  jade: "linear-gradient(145deg,#4fae78,#2f8f52 45%,#1d6339)",
  noche: "linear-gradient(145deg,#2c4f8f,#1d3768 45%,#0e1a33)",
  bronce: "linear-gradient(145deg,#e7b54a,#c8961e 45%,#8a5a1e)",
};

const CATEGORIAS = [
  { key: "todos", es: "Todos", zh: "全部" },
  { key: "concurso", es: "Concurso", zh: "竞答" },
  { key: "letras", es: "Letras", zh: "字母" },
  { key: "mesa", es: "Mesa y cartas", zh: "棋牌" },
  { key: "aventura", es: "Aventura", zh: "冒险" },
];

const NIVELES = {
  1: { es: "Fácil", zh: "简单" },
  2: { es: "Medio", zh: "中等" },
  3: { es: "Reto", zh: "挑战" },
};

const JUEGOS = [
  {
    id: "kahoot",
    name: "Kahoot Quiz",
    nameCn: "抢答竞赛",
    desc: "Responde rápido preguntas de vocabulario y suma puntos por velocidad.",
    descCn: "快速回答词汇题，越快得分越高。",
    icon: ZapIcon,
    sello: "答",
    tono: "laca",
    category: "concurso",
    habilidad: { es: "Vocabulario", zh: "词汇" },
    nivel: 2,
    minutos: 5,
    jugadores: "1",
    path: "/juegos/kahoot",
  },
  {
    id: "tornillos",
    name: "Tornillos",
    nameCn: "拧螺丝",
    desc: "Saca los tornillos, forma las palabras sílaba a sílaba y abre la puerta.",
    descCn: "拧下螺丝，用音节拼出单词，打开大门。",
    icon: WrenchIcon,
    sello: "拧",
    tono: "jade",
    category: "letras",
    habilidad: { es: "Sílabas", zh: "音节" },
    nivel: 2,
    minutos: 5,
    jugadores: "1",
    path: "/juegos/tornillos",
  },
  {
    id: "ruleta",
    name: "Ruleta de Palabras",
    nameCn: "单词轮盘",
    desc: "Gira la ruleta, escucha la palabra y elige su traducción.",
    descCn: "转动轮盘，听单词并选出翻译。",
    icon: DicesIcon,
    sello: "轮",
    tono: "bronce",
    category: "concurso",
    habilidad: { es: "Escucha", zh: "听力" },
    nivel: 1,
    minutos: 5,
    jugadores: "1",
    path: "/juegos/ruleta",
  },
  {
    id: "ahorcado",
    name: "Ahorcado",
    nameCn: "猜词游戏",
    desc: "Adivina la palabra letra a letra antes de que se acaben los intentos.",
    descCn: "一个字母一个字母地猜出单词。",
    icon: EyeIcon,
    sello: "猜",
    tono: "noche",
    category: "letras",
    habilidad: { es: "Ortografía", zh: "拼写" },
    nivel: 2,
    minutos: 4,
    jugadores: "1",
    path: "/juegos/ahorcado",
  },
  {
    id: "sopa",
    name: "Sopa de Letras",
    nameCn: "字母寻词",
    desc: "Encuentra las palabras escondidas en la cuadrícula.",
    descCn: "在字母方阵里找出隐藏的单词。",
    icon: SearchIcon,
    sello: "寻",
    tono: "jade",
    category: "letras",
    habilidad: { es: "Lectura", zh: "认读" },
    nivel: 1,
    minutos: 6,
    jugadores: "1",
    path: "/juegos/sopa",
  },
  {
    id: "scramble",
    name: "Palabra Desordenada",
    nameCn: "单词重组",
    desc: "Ordena las letras y forma la palabra correcta.",
    descCn: "把打乱的字母排成正确的单词。",
    icon: ShuffleIcon,
    sello: "序",
    tono: "laca",
    category: "letras",
    habilidad: { es: "Ortografía", zh: "拼写" },
    nivel: 2,
    minutos: 4,
    jugadores: "1",
    path: "/juegos/scramble",
  },
  {
    id: "memory",
    name: "Memory Match",
    nameCn: "记忆配对",
    desc: "Levanta las fichas y une cada palabra con su traducción.",
    descCn: "翻开卡片，把单词和翻译配成一对。",
    icon: Grid3x3Icon,
    sello: "忆",
    tono: "jade",
    category: "mesa",
    habilidad: { es: "Memoria", zh: "记忆" },
    nivel: 1,
    minutos: 5,
    jugadores: "1",
    path: "/juegos/memory",
  },
  {
    id: "palacio-palabras",
    name: "Palacio de las palabras",
    nameCn: "字母宫殿",
    desc: "Forma cualquier palabra del diccionario con fichas de marfil contra el Rey Mono.",
    descCn: "用象牙字母牌和美猴王比赛，拼出词典里的任何单词。",
    icon: HashIcon,
    sello: "字",
    tono: "bronce",
    category: "mesa",
    habilidad: { es: "Estrategia", zh: "策略" },
    nivel: 3,
    minutos: 10,
    jugadores: "1",
    path: "/juegos/palacio-palabras",
  },
  {
    id: "uno",
    name: "UNO",
    nameCn: "UNO 卡牌",
    desc: "El clásico de cartas en español: colores, números y cartas especiales.",
    descCn: "西班牙语版经典卡牌：颜色、数字和功能牌。",
    icon: CrownIcon,
    sello: "牌",
    tono: "noche",
    category: "mesa",
    habilidad: { es: "Números y colores", zh: "数字与颜色" },
    nivel: 2,
    minutos: 8,
    jugadores: "1–2",
    path: "/juegos/uno",
  },
  {
    id: "mapa-mental",
    name: "Mapa mental",
    nameCn: "思维导图",
    desc: "Arrastra las palabras de la unidad a su rama y únelas con flechas, o crea tu propio mapa y expórtalo.",
    descCn: "把本单元单词拖到对应分支并连线，或创作自己的导图并导出。",
    icon: NetworkIcon,
    sello: "图",
    tono: "jade",
    category: "aventura",
    habilidad: { es: "Vocabulario y gramática", zh: "词汇与语法" },
    nivel: 2,
    minutos: 8,
    jugadores: "1",
    path: "/juegos/mapa-mental",
  },
  {
    id: "teatro",
    name: "Teatro de diálogos",
    nameCn: "对话剧场",
    desc: "Sube el telón: ordena el guion, elige la réplica correcta o dobla a un personaje con tu voz.",
    descCn: "拉开帷幕：排列台词、选择正确回答，或用你的声音为角色配音。",
    icon: DramaIcon,
    sello: "剧",
    tono: "laca",
    category: "aventura",
    habilidad: { es: "Comprensión y expresión oral", zh: "听说" },
    nivel: 2,
    minutos: 6,
    jugadores: "1",
    path: "/juegos/teatro",
  },
  {
    id: "dragon-jade",
    name: "Dragón de jade",
    nameCn: "玉龙",
    desc: "Guía al dragón por el cielo nocturno y cómete las perlas con la traducción correcta.",
    descCn: "引导玉龙穿越夜空，吃掉写着正确翻译的珍珠。",
    icon: SparklesIcon,
    sello: "龙",
    tono: "noche",
    category: "aventura",
    habilidad: { es: "Vocabulario rápido", zh: "快速词汇" },
    nivel: 3,
    minutos: 5,
    jugadores: "1",
    path: "/juegos/dragon-jade",
  },
  {
    id: "turbo-kart",
    name: "Wukong Turbo Rush",
    nameCn: "西游极速",
    desc: "Carreras de karts en 3D: acierta la palabra de cada caja para conseguir objeto y cruza la puerta correcta para ganar turbo.",
    descCn: "3D卡丁车比赛：答对道具箱的词才能拿到道具，穿过正确的单词门获得加速。",
    icon: CarIcon,
    sello: "车",
    tono: "bronce",
    category: "aventura",
    habilidad: { es: "Vocabulario y escucha", zh: "词汇与听力" },
    nivel: 2,
    minutos: 8,
    jugadores: "1",
    path: "/juegos/turbo-kart",
  },
  {
    id: "fichas-palacio",
    name: "Fichas del palacio",
    nameCn: "宫殿麻将",
    desc: "Fichas de marfil apiladas: retira por parejas cada palabra con su traducción o cada pronombre con su verbo.",
    descCn: "层层叠叠的象牙牌：把单词和翻译、代词和动词一对一对消除。",
    icon: LayersIcon,
    sello: "牌",
    tono: "laca",
    category: "mesa",
    habilidad: { es: "Vocabulario y gramática", zh: "词汇与语法" },
    nivel: 2,
    minutos: 8,
    jugadores: "1",
    path: "/juegos/fichas-palacio",
  },
  {
    id: "brisca",
    name: "Brisca del Rey Mono",
    nameCn: "美猴王纸牌",
    desc: "La baraja española contra el Rey Mono: cada carta trae un reto de tu clase y aprendes oros, copas, espadas y bastos.",
    descCn: "用西班牙纸牌挑战美猴王：每张牌都有一道本课的题，还能学会金币、杯、剑、棍。",
    icon: SpadeIcon,
    sello: "悟",
    tono: "noche",
    category: "mesa",
    habilidad: { es: "Vocabulario y gramática", zh: "词汇与语法" },
    nivel: 2,
    minutos: 10,
    jugadores: "1",
    path: "/juegos/brisca",
  },
  {
    id: "viaje-mono",
    name: "El viaje del Rey Mono",
    nameCn: "美猴王之旅",
    desc: "Tablero de recorrido: acierta una pregunta de la unidad para tirar el dado y llega al Templo del Oeste.",
    descCn: "答对本单元的题才能掷骰子，一路走到西天。",
    icon: Dice5Icon,
    sello: "旅",
    tono: "bronce",
    category: "mesa",
    habilidad: { es: "Repaso completo", zh: "综合复习" },
    nivel: 2,
    minutos: 12,
    jugadores: "1–4",
    path: "/juegos/viaje-mono",
  },
  {
    id: "pincel-magico",
    name: "Pincel mágico",
    nameCn: "神笔",
    desc: "El pincel del Rey Mono pinta una palabra trazo a trazo: adivínala antes de que termine. Y en clase, dibuja tú y que tu equipo la diga.",
    descCn: "美猴王的神笔一笔一画地画出一个词，在画完前猜出来！课堂上还可以你画我猜。",
    icon: BrushIcon,
    sello: "笔",
    tono: "jade",
    category: "concurso",
    habilidad: { es: "Vocabulario y escritura", zh: "词汇与拼写" },
    nivel: 1,
    minutos: 6,
    jugadores: "1+",
    path: "/juegos/pincel-magico",
  },
  {
    id: "pinball-dragon",
    name: "Pinball del dragón",
    nameCn: "龙之弹球",
    desc: "Escucha la palabra y dale con la bola a la placa correcta. Si golpeas una equivocada, la bola se rompe.",
    descCn: "听词语，用弹珠击中正确的词牌；打错了，球就会碎掉。",
    icon: CircleDotIcon,
    sello: "弹",
    tono: "noche",
    category: "aventura",
    habilidad: { es: "Escucha y vocabulario", zh: "听力与词汇" },
    nivel: 3,
    minutos: 6,
    jugadores: "1",
    path: "/juegos/pinball-dragon",
  },
].map((game) => ({ ...game, gradient: TONOS[game.tono] }));

const GAMES = JUEGOS.filter((game) => READY_GAMES.has(game.path));

const RECENT_KEY = "ai-espanol:games-recent";
const normalize = (text) =>
  String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
const searchText = (game) => `${game.name} ${game.nameCn} ${game.desc} ${game.descCn} ${game.habilidad.es} ${game.habilidad.zh}`;

function readRecent() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}
function rememberGame(id) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...readRecent().filter((x) => x !== id)].slice(0, 6)));
  } catch {}
}

const sinMovimiento = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function JuegosHubPage() {
  const navigate = useNavigate();
  const escritorio = useEscritorio();
  const [tirando, setTirando] = React.useState(false);
  const recientes = readRecent()
    .map((id) => GAMES.find((game) => game.id === id))
    .filter(Boolean);
  const delDia = GAMES[Math.floor(Date.now() / 86400000) % GAMES.length];

  const partidaAlAzar = () => {
    const game = GAMES[Math.floor(Math.random() * GAMES.length)];
    rememberGame(game.id);
    if (sinMovimiento()) return navigate(game.path);
    setTirando(true);
    window.setTimeout(() => navigate(game.path), 550);
  };

  // PC y tableta: escenario y mueble a la vez; teléfono y app: escenario que se desliza y el mueble debajo
  const Pabellon = escritorio ? JuegosConsola : JuegosApp;
  return (
    <LightShell>
      <Pabellon
        juegos={GAMES}
        categorias={CATEGORIAS}
        niveles={NIVELES}
        recientes={recientes}
        delDia={delDia}
        buscarEn={(game, texto) => !texto.trim() || normalize(searchText(game)).includes(normalize(texto.trim()))}
        onJugar={(game) => rememberGame(game.id)}
        onAzar={partidaAlAzar}
        tirando={tirando}
      />
    </LightShell>
  );
}

export { JuegosHubPage as default, GAMES };
// Juegos ya rediseñados con la estética imperial (hoy son todos los del catálogo)
export const isReadyGame = (game) => READY_GAMES.has(game.path);
