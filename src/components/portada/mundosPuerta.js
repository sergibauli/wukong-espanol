// Los cuatro mundos que se ven al otro lado de la puerta: lo que se hace en la app. Las pinturas son las de las salas
// (public/theme/sala/<arte>/): paisaje.webp en apaisado y fondo-movil.webp en vertical.
// ancho: lo que mide la pintura en la escena; foco: el punto (0–1) que queda en el eje del arco.
// hondo: cómo se ve a pantalla completa (mundoHondo.js), en puntos 0–1. foco: centro del recorte; sol: de dónde sale la luz y adonde
// vuela el Rey Mono; niebla: color y cantidad; bruma: altura; mono: su sitio (x, y, tamaño) en la portada y en el acceso; reflejo en el agua;
// vida: lo que flota (0 hojas, 1 pétalos, 2 chispas, 3 farolillos), viento, cantidad y claridad de las grullas; barca: lo que se mece.
const RUTA = `${import.meta.env.BASE_URL}theme/`;

export const MUNDOS = {
  aprende: {
    arte: "a1", es: "Aprende", zh: "学习", lema: "Clases cortas, explicadas en chino", lemaZh: "短课教学，全部中文讲解", base: "#1d3a24", titulo: ["Aprende", "español"], tituloZh: "学西班牙语", tono: "#2f9e62",
    pc: { ancho: 2400, foco: [0.7, 0.36],
      hondo: { foco: [0.5, 0.5], sol: [0.47, 0.06], niebla: [0.93, 0.97, 0.76, 0.6], rayos: 0.62, brillo: 0.5, bruma: 0.5, vida: [0, 1, 0.3, 1], mono: [[0.56, 0.42, 0.34], [0.7, 0.56, 0.4]] } },
    movil: { ancho: 1240, foco: [0.52, 0.56],
      hondo: { foco: [0.5, 0.42], sol: [0.5, 0.16], niebla: [0.95, 0.96, 0.74, 0.5], rayos: 0.5, brillo: 0.6, bruma: 0.55, vida: [0, 1, 0.3, 1], mono: [[0.5, 0.35, 0.22], [0.5, 0.21, 0.2]] } },
  },
  escucha: {
    arte: "b1", es: "Escucha", zh: "听力", lema: "Historias y diálogos con voces reales", lemaZh: "真人语音故事和对话", base: "#4b6a72", titulo: ["Escucha", "español"], tituloZh: "听西班牙语", tono: "#2f7fa8",
    pc: { ancho: 1900, foco: [0.655, 0.45],
      hondo: { foco: [0.5, 0.5], sol: [0.615, 0.3], niebla: [0.98, 0.93, 0.88, 0.75], rayos: 0.2, brillo: 0.9, bruma: 0.48, reflejo: 0.42, vida: [1, 1, 0.24, 1], barca: [0.74, 0.74, 0.17, 0.1], mono: [[0.55, 0.43, 0.32], [0.68, 0.42, 0.38]] } },
    movil: { ancho: 1420, foco: [0.6, 0.29],
      hondo: { foco: [0.5, 0.42], sol: [0.6, 0.23], niebla: [0.96, 0.94, 0.9, 0.7], rayos: 0.2, brillo: 0.8, bruma: 0.58, vida: [1, 1, 0.24, 1], barca: [0.42, 0.75, 0.36, 0.06], mono: [[0.4, 0.33, 0.22], [0.42, 0.21, 0.2]] } },
  },
  habla: {
    arte: "b2", es: "Habla", zh: "口语", lema: "Conversa con tu tutor y mejora tu pronunciación", lemaZh: "和导师对话，练好发音", base: "#4a1a2c", titulo: ["Habla", "español"], tituloZh: "说西班牙语", tono: "#c8102e",
    pc: { ancho: 2300, foco: [0.52, 0.44],
      hondo: { foco: [0.52, 0.52], sol: [0.2, 0.22], niebla: [1, 0.66, 0.5, 0.42], rayos: 0.14, brillo: 0.4, bruma: 0.6, reflejo: 0.25, vida: [2, 0, 0.5, 0.15], mono: [[0.6, 0.45, 0.33], [0.7, 0.45, 0.4]] } },
    movil: { ancho: 1240, foco: [0.5, 0.48],
      hondo: { foco: [0.5, 0.4], sol: [0.5, 0.3], niebla: [1, 0.68, 0.6, 0.4], rayos: 0.12, brillo: 0.4, bruma: 0.5, vida: [2, 0, 0.5, 0.15], mono: [[0.5, 0.3, 0.22], [0.42, 0.21, 0.2]] } },
  },
  juega: {
    arte: "a2", es: "Juega", zh: "游戏", lema: "Repasa jugando un poco cada día", lemaZh: "每天玩一会儿，轻松复习", base: "#2a1740", titulo: ["Juega", "en español"], tituloZh: "玩中学西语", tono: "#8a4fd0",
    pc: { ancho: 2350, foco: [0.55, 0.38],
      hondo: { foco: [0.56, 0.5], sol: [0.625, 0.3], niebla: [0.98, 0.76, 0.6, 0.45], rayos: 0.16, brillo: 1, bruma: 0.66, reflejo: 0.3, vida: [3, 0, 0.27, 0.1], barca: [0.62, 0.8, 0.1, 0.07], mono: [[0.6, 0.47, 0.34], [0.7, 0.45, 0.4]] } },
    movil: { ancho: 1300, foco: [0.5, 0.3],
      hondo: { foco: [0.5, 0.45], sol: [0.57, 0.22], niebla: [1, 0.72, 0.62, 0.4], rayos: 0.16, brillo: 1, bruma: 0.5, vida: [3, 0, 0.27, 0.1], barca: [0.62, 0.62, 0.3, 0.06], mono: [[0.45, 0.33, 0.22], [0.45, 0.21, 0.2]] } },
  },
};

const VERTICAL = "(max-aspect-ratio: 1/1)";
const pintura = (mundo, vertical) =>
  mundo ? `${RUTA}sala/${MUNDOS[mundo].arte}/${vertical ? "fondo-movil" : "paisaje"}.webp` : `${RUTA}puerta/${vertical ? "mundo-m" : "mundo"}.webp`;

export const fuentes = (mundo) => ({ media: VERTICAL, vertical: pintura(mundo, true), apaisada: pintura(mundo, false) });
