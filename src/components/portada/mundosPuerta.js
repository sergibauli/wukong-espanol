// Los cuatro mundos que se ven al otro lado de la puerta: lo que se hace en la app. Las pinturas son las de las salas
// (public/theme/sala/<arte>/): paisaje.webp en apaisado y fondo-movil.webp en vertical.
// ancho: lo que mide la pintura en la escena; foco: el punto (0–1) que queda en el eje del arco.
// palabras: salen volando por el arco. acceso: pintura grande y nítida del fondo de #/sign-in, y su clima.
const RUTA = `${import.meta.env.BASE_URL}theme/`;

export const MUNDOS = {
  aprende: {
    arte: "a1", acceso: "a1", es: "Aprende", zh: "学习", lema: "Clases cortas, explicadas en chino", lemaZh: "短课教学，全部中文讲解", tono: "#2f9e62",
    palabras: [["hola", "你好"], ["camino", "路"], ["libro", "书"], ["puente", "桥"], ["agua", "水"], ["empezar", "开始"]],
    pc: { ancho: 2400, foco: [0.7, 0.36] }, movil: { ancho: 1240, foco: [0.52, 0.56] },
  },
  escucha: {
    arte: "b1", acceso: "b1", es: "Escucha", zh: "听力", lema: "Historias y diálogos con voces reales", lemaZh: "真人语音故事和对话", tono: "#2f7fa8",
    palabras: [["río", "河"], ["viento", "风"], ["barco", "船"], ["cuento", "故事"], ["voz", "声音"], ["montaña", "山"]],
    pc: { ancho: 1900, foco: [0.655, 0.45] }, movil: { ancho: 1420, foco: [0.6, 0.29] },
  },
  habla: {
    arte: "b2", acceso: "b2", es: "Habla", zh: "口语", lema: "Conversa con tu tutor y mejora tu pronunciación", lemaZh: "和导师对话，练好发音", tono: "#c8102e",
    palabras: [["¿Qué tal?", "你好吗？"], ["claro", "当然"], ["gracias", "谢谢"], ["me gusta", "我喜欢"], ["¿y tú?", "你呢？"], ["vamos", "走吧"]],
    pc: { ancho: 2300, foco: [0.52, 0.44] }, movil: { ancho: 1240, foco: [0.5, 0.48] },
  },
  juega: {
    arte: "a2", acceso: "b2", es: "Juega", zh: "游戏", lema: "Repasa jugando un poco cada día", lemaZh: "每天玩一会儿，轻松复习", tono: "#8a4fd0",
    palabras: [["jugar", "玩"], ["fiesta", "节日"], ["ganar", "赢"], ["noche", "夜晚"], ["amigo", "朋友"], ["suerte", "运气"]],
    pc: { ancho: 2350, foco: [0.55, 0.38] }, movil: { ancho: 1300, foco: [0.5, 0.3] },
  },
};

const VERTICAL = "(max-aspect-ratio: 1/1)";
const pintura = (mundo, vertical) =>
  mundo ? `${RUTA}sala/${MUNDOS[mundo].arte}/${vertical ? "fondo-movil" : "paisaje"}.webp` : `${RUTA}puerta/${vertical ? "mundo-m" : "mundo"}.webp`;

export const fuentes = (mundo) => ({ media: VERTICAL, vertical: pintura(mundo, true), apaisada: pintura(mundo, false) });
export const miniatura = (mundo) => `${RUTA}puerta/mini-${mundo}.webp`;

/** Deja la pintura descargada y lista para pintarse; nunca falla (si no llega, se ve el color de base). */
export function prepararMundo(mundo) {
  const imagen = new Image();
  imagen.src = pintura(mundo, window.matchMedia(VERTICAL).matches);
  return imagen.decode().catch(() => {});
}
