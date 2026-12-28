// Montaje del vídeo corto del Viaje (87 pulsos + 4 s de cierre). Lo leen corto.js (imagen) y audio/corto-son.py (sonido).
// Cada plano: [pulso en que entra, primer fotograma del Viaje, sección, cortes de velocidad [[fotogramas de salida, fotogramas de origen]…]]
export const B = 0.46875, FPS = 30, FIN = 87, QR = 4;
// Los fotogramas 2489–2669 son la partida real grabada con viaje60.cjs (casilla del arco iris, 6 → 12): 2489 + fotograma de la toma.
const A = 2489;
export const PLANOS = [
  [0, 1789, "gancho"], [2, 1636, "gancho"], [4.3, 1823, "gancho"],
  [6, 126, "torre"], [10, 184, "torre", [[36, 36], [6, 12]]], [13, 232, "torre", [[32, 32], [10, 20]]], [16, 284, "torre", [[34, 34], [8, 16]]], [19, 334, "torre"],
  [22, 550, "pregunta"], [28, 702, "dado"],
  [38, A + 2, "puente"], [39.5, A + 47, "puente"], [43.5, A + 117, "puente"],
  [48, 1296, "duelo"], [51, 1346, "duelo"], [55, 1479, "duelo", [[57, 57], [4, 1], [6, 9]]], [62, 1636, "duelo", [[29, 29], [4, 1], [6, 9]]], [67, 1777, "duelo", [[84, 84], [30, 13]]], [78, 1925, "duelo"],
  [80, 2230, "cima"], [83, 2376, "cima"]];
// Golpes: [pulso, x, y (0–1 desde arriba), tipo, fuerza]. «replica»: otro rayo sobre el mismo golpe, sin preparación ni piedras.
export const GOLPES = [[4, .5, .43, "hielo", 1.15], [6, .76, .47, "corte", .8], [26, .28, .655, "acierto", .35], [36, .5, .72, "fuego", .8], [49, .5, .5, "vs", .8], [52.9, .5, .4, "fuego", .45], [59, .70, .55, "baston", 1.5], [64, .5, .43, "hielo", 1.45], [72, .76, .47, "rayo", 1.75], [73, .70, .5, "replica", .8], [74, .8, .45, "replica", 1.05], [83, .5, .62, "acierto", .5]];
