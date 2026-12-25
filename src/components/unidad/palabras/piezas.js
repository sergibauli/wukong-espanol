// v38 · Qué objeto 3D lleva cada palabra de la sala Palabras. Las palabras sin objeto salen en un tipo de imprenta (su letra, en relieve).
// Arte: scripts/palabras-arte → public/theme/palabras/NOMBRE.webp (foto), -mini.webp (lista) y -giro.webp (36 vistas, 6 × 6)
import { sinArticulo } from "../emojiPalabra.js";

// Unidades que ya tienen la sala nueva. Al aprobarse la muestra se quita esta lista y entran las 90.
export const CON_BLOQUES = new Set([16]);

const HUMEA = new Set(["cafe", "sopa", "cena", "desayuno", "tetera"]);
const PIEZAS = {
  hambre: "hambre", sed: "sed", desayuno: "desayuno", "almuerzo / comida": "cuenco", merienda: "merienda", cena: "cena", "¡buen provecho!": "campanacocina", vegetariano: "brote",
  pollo: "pollo", carne: "carne", pescado: "pescado", pan: "pan", arroz: "arroz", pasta: "pasta", tomate: "tomate", lechuga: "lechuga", zanahoria: "zanahoria", cebolla: "cebolla",
  manzana: "manzana", plátano: "platano", naranja: "naranja", fresa: "fresa", uva: "uva", sandía: "sandia", huevos: "huevos", sopa: "sopa", ensalada: "ensalada",
  agua: "agua", café: "cafe", té: "tetera", "zumo / jugo": "zumo", cerveza: "cerveza", vino: "vino", sangría: "sangria",
};
export function piezaDe(palabra) {
  const w = String(palabra || "").trim().toLowerCase(), nombre = PIEZAS[w] || PIEZAS[sinArticulo(w)];
  return nombre ? { nombre, humea: HUMEA.has(nombre) } : null;
}
export const letraDe = (palabra) => (sinArticulo(palabra).match(/\p{L}|\d/u)?.[0] || "?").toUpperCase();
export const fotoDe = (n, tipo = "") => `./theme/palabras/${n}${tipo}.webp`;
