// Montaje del vídeo corto del Viaje (87 pulsos + 4 s de cierre). Lo leen corto.js (imagen) y audio/corto-son.py (sonido).
// Cada plano: [pulso en que entra, primer fotograma del Viaje, sección, cortes de velocidad [[fotogramas de salida, fotogramas de origen]…]]
export const B = 0.46875, FPS = 30, FIN = 87, QR = 4;
export const PLANOS = [
  [0, 1789, "gancho"], [2, 1636, "gancho"], [4.3, 1823, "gancho"],
  [6, 126, "torre"], [10, 184, "torre", [[36, 36], [6, 12]]], [13, 232, "torre", [[32, 32], [10, 20]]], [16, 284, "torre", [[34, 34], [8, 16]]], [19, 334, "torre"],
  [22, 550, "pregunta"], [30, 702, "dado"], [40, 890, "saltos"],
  [50, 1296, "duelo"], [53, 1346, "duelo"], [57, 1479, "duelo"], [64, 1636, "duelo"], [69, 1777, "duelo"], [78, 1925, "duelo"],
  [80, 2230, "cima"], [83, 2376, "cima"]];
// Golpes: [pulso, x, y (0–1 desde arriba), tipo, fuerza]
export const GOLPES = [[4, .5, .43, "hielo", 1], [6, .76, .47, "corte", .8], [26, .28, .655, "acierto", .35], [38, .5, .72, "fuego", .8], [51, .5, .5, "vs", .6], [54.9, .5, .4, "fuego", .45], [61, .70, .55, "baston", 1.15], [66, .5, .43, "hielo", 1.15], [74, .76, .47, "rayo", 1.4], [83, .5, .62, "acierto", .5]];
