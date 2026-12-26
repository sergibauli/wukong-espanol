// Los cuatro mundos de la portada: lo que se hace en la app. Cada uno es una isla del reino del cielo (public/theme/reino/, hecho con
// scripts/portada-arte), a su hora del día: aprende al alba, escucha por la tarde, habla al ocaso y juega de noche.
// En puntos 0–1 de la pintura (mundoHondo.js la dibuja). isla: su centro (y centro del encuadre en vertical); foco: en qué punto del ancho
// de la pantalla queda, en la portada y en el acceso; sol: sitio y radio del astro (radio negativo, luna); rueda: centro y radio de la noria;
// base, cielo y velo: colores mientras carga y sombra bajo el texto; bruma: altura del horizonte; mono: dónde se posa el Rey Mono (x, y, tamaño, de la pantalla) en la portada y en el acceso.
// Para los dos encuadres: niebla (color y cantidad), rayos, astro (color y, el último, estrellas y fuegos) y vida: lo que flota
// (0 hojas, 1 pétalos, 2 chispas, 3 farolillos), viento, cantidad y claridad de las grullas.
const PC = { isla: [0.65, 0.5], foco: [0.69, 0.77], bruma: 0.5, mono: [[0.48, 0.32, 0.36], [0.6, 0.4, 0.34]] };
const MOVIL = { isla: [0.5, 0.5], foco: [0.54, 0.5], bruma: 0.3, mono: [[0.27, 0.32, 0.21], [0.5, 0.21, 0.2]] };

export const MUNDOS = {
  aprende: {
    es: "Aprende", zh: "学习", lema: "Clases cortas, explicadas en chino", lemaZh: "短课教学，全部中文讲解", titulo: ["Aprende", "español"], tituloZh: "学西班牙语", tono: "#2f9e62",
    base: "#c9b8a6", cielo: "#58b6c9", velo: "8, 44, 58",
    niebla: [1, 0.9, 0.78, 0.34], rayos: 0.42, astro: [1, 0.8, 0.45, 0], vida: [0, 1, 0.2, 1],
    pc: { ...PC, sol: [0.475, 0.28, 0.105] }, movil: { ...MOVIL, sol: [0.36, 0.2, 0.05] },
  },
  escucha: {
    es: "Escucha", zh: "听力", lema: "Historias y diálogos con voces reales", lemaZh: "真人语音故事和对话", titulo: ["Escucha", "español"], tituloZh: "听西班牙语", tono: "#2f7fa8",
    base: "#b9cbe0", cielo: "#2f7fd0", velo: "10, 40, 92",
    niebla: [0.93, 0.97, 1, 0.3], rayos: 0.2, astro: [1, 0.96, 0.8, 0], vida: [1, 1, 0.26, 1],
    pc: { ...PC, sol: [0.45, 0.14, 0.05] }, movil: { ...MOVIL, sol: [0.33, 0.1, 0.028] },
  },
  habla: {
    es: "Habla", zh: "口语", lema: "Conversa con tu tutor y mejora tu pronunciación", lemaZh: "和导师对话，练好发音", titulo: ["Habla", "español"], tituloZh: "说西班牙语", tono: "#c8102e",
    base: "#a8628c", cielo: "#8a3a8e", velo: "46, 12, 56",
    niebla: [1, 0.62, 0.55, 0.32], rayos: 0.34, astro: [1, 0.62, 0.22, 0], vida: [2, 0, 0.45, 0.6],
    pc: { ...PC, sol: [0.475, 0.31, 0.14] }, movil: { ...MOVIL, sol: [0.36, 0.22, 0.066] },
  },
  juega: {
    es: "Juega", zh: "游戏", lema: "Repasa jugando un poco cada día", lemaZh: "每天玩一会儿，轻松复习", titulo: ["Juega", "en español"], tituloZh: "玩中学西语", tono: "#8a4fd0",
    base: "#3b3d86", cielo: "#10133f", velo: "8, 9, 34",
    niebla: [0.36, 0.38, 0.72, 0.36], rayos: 0.1, astro: [0.86, 0.9, 1, 1], vida: [3, 0, 0.27, 0.1],
    pc: { ...PC, sol: [0.475, 0.25, -0.12], rueda: [0.675, 0.421, 0.2] }, movil: { ...MOVIL, sol: [0.35, 0.13, -0.06], rueda: [0.533, 0.258, 0.105] },
  },
};
