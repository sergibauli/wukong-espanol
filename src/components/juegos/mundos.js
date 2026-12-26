// Mundo de cada juego en el centro de juegos (#/juegos): el paisaje del propio juego, lo que flota en su aire y sus colores.
// ancho/alto: imagen apaisada y vertical (la vertical, en el teléfono) · en: qué parte se ve · aire: tipo de partículas (AireMundo.jsx) · luz/hondo: resplandor y base
const M = (ancho, alto, en, aire, luz, hondo) => ({ ancho: `./${ancho}.webp`, alto: `./${alto || ancho}.webp`, en, aire, luz, hondo });

export const MUNDOS = {
  ruleta: M("juegos/ruleta/feria-ancho-1", "juegos/ruleta/feria-alto-1", "50% 50%", "faroles", "#ffab3d", "#0d2530"),
  kahoot: M("juegos/kahoot/feria", "", "100% 50%", "confeti", "#a98bff", "#1b1550"),
  uno: M("juegos/uno/blue", "juegos/uno/blue-alto", "50% 60%", "burbujas", "#4fd2ff", "#04294f"),
  sopa: M("juegos/memory/bambu", "juegos/memory/bambu-v", "60% 50%", "luciernagas", "#c9ff7a", "#0c2a14"),
  memory: M("juegos/memory/nubes", "juegos/memory/nubes-v", "50% 60%", "motas", "#ffd98a", "#4a2a10"),
  "viaje-mono": M("juegos/viaje/horizonte", "juegos/memory/eco-v", "50% 50%", "petalos", "#ffc27a", "#5c2a22"),
  ahorcado: M("juegos/memory/faroles", "juegos/memory/faroles-v", "50% 50%", "faroles", "#ffb347", "#1f0c33"),
  scramble: M("juegos/desordenada/poza-ancho-0", "juegos/desordenada/poza-alto-0", "50% 40%", "petalos", "#7ff0d0", "#06231f"),
  tornillos: M("juegos/uno/green", "juegos/uno/green-alto", "50% 55%", "hojas", "#b8ff8a", "#0a3012"),
  "palacio-palabras": M("juegos/memory/palacio", "juegos/memory/palacio-v", "50% 50%", "motas", "#ffb067", "#35102c"),
  "mapa-mental": M("juegos/memory/eco", "juegos/memory/eco-v", "50% 50%", "luciernagas", "#a9ffd0", "#0f3b3a"),
  teatro: M("theme/mundos/a2-fondo", "", "50% 50%", "confeti", "#ff8f6b", "#3a0a2a"),
  "turbo-kart": M("turbo-kart/circuito-ciudad-dragon", "", "50% 50%", "velocidad", "#55f5ff", "#0a1238"),
  "fichas-palacio": M("turbo-kart/circuito-templo-jade", "", "50% 20%", "petalos", "#a8fff0", "#123c40"),
  brisca: M("juegos/uno/yellow", "juegos/uno/yellow-alto", "50% 50%", "motas", "#ffe07a", "#5a2606"),
  "pincel-magico": M("juegos/memory/barca", "juegos/memory/barca-v", "50% 50%", "tinta", "#ff9d86", "#15344a"),
  "pinball-dragon": M("juegos/uno/red", "juegos/uno/red-alto", "50% 50%", "brasas", "#ff7a2e", "#3a0604"),
};
