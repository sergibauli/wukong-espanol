// Motivo grabado en la medalla de cada unidad (#/modulos): pasa los iconos de lucide a trazos sueltos que se pueden
// pintar en un worker, sin React ni emojis (cambian con cada teléfono). Uso: node scripts/build-motivos-medallas.mjs
// Una unidad nueva: añade aquí su icono (el tema de su emoji en catalog.json) y vuelve a ejecutarlo.
import { writeFileSync, readFileSync } from "node:fs";

const ICONO = {
  1: "hand", 2: "hand-heart", 3: "id-card", 4: "@abaco", 5: "calculator", 6: "globe", 7: "map-pin-house", 8: "briefcase-business", 9: "calendar-days", 10: "calendar-1",
  11: "clock", 12: "medal", 13: "palette", 14: "@familia", 15: "house", 16: "utensils", 17: "shirt", 18: "person-standing", 19: "volleyball", 20: "car",
  21: "cloud-sun", 22: "building-2", 23: "dog", 24: "music", 25: "smartphone", 26: "puzzle", 27: "luggage", 28: "alarm-clock", 29: "hand-platter", 30: "pencil",
  31: "scan-face", 32: "clapperboard", 33: "scale", 34: "footprints", 35: "map-pin", 36: "target", 37: "notebook-pen", 38: "zap", 39: "calendar-check", 40: "signpost",
  41: "history", 42: "watch", 43: "telescope", 44: "megaphone", 45: "sparkles", 46: "drama", 47: "split", 48: "rewind", 49: "hourglass", 50: "quote",
  51: "leaf", 52: "speech", 53: "triangle-alert", 54: "timer", 55: "store", 56: "landmark", 57: "bed-double", 58: "plane", 59: "stethoscope", 60: "school",
  61: "file-user", 62: "mail", 63: "messages-square", 64: "newspaper", 65: "cooking-pot", 66: "party-popper", 67: "shopping-cart", 68: "key-round", 69: "smile", 70: "brain",
  71: "handshake", 72: "microscope", 73: "brush", 74: "link", 75: "blend", 76: "route", 77: "refresh-cw", 78: "graduation-cap", 79: "share-2", 80: "trophy",
  81: "heart", 82: "@barrio", 83: "shopping-basket", 84: "phone", 85: "thermometer", 86: "book-open-text", 87: "heart-handshake", 88: "circle-question-mark", 89: "crown", 90: "chart-column-increasing",
};
const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
// Dibujos propios donde no hay un icono claro
const PROPIOS = {
  "@abaco": ["M3 3h18v18H3z", "M3 9h18", "M8 3v18", "M12 3v18", "M16 3v18", ...[[8, 6], [12, 6], [16, 6], [8, 13], [8, 17], [12, 17], [16, 13], [16, 17]].map(([x, y]) => `M${x - 0.7} ${y}h1.4`)],
  "@familia": [c(6.5, 5.5, 2.7), c(17.5, 5.5, 2.7), c(12, 12.6, 2), "M1.8 20v-5.5a4.7 4.7 0 0 1 6.6-4.3", "M22.2 20v-5.5a4.7 4.7 0 0 0-6.6-4.3", "M8.2 21v-1a3.8 3.8 0 0 1 7.6 0v1", "M1.8 20h3.4", "M18.8 20h3.4"],
  "@barrio": ["M2 21V11.5L7 7l5 4.5V21z", "M12 13V8l5-5 5 5v13H12", "M5.5 21v-4.5h3V21", "M17 10v.01", "M17 14.5v.01"],
};
const n = Number;
const trazo = ([t, a]) => {
  if (t === "path") return a.d;
  if (t === "circle") return c(n(a.cx), n(a.cy), n(a.r));
  if (t === "ellipse") return `M${n(a.cx) - n(a.rx)} ${a.cy}a${a.rx} ${a.ry} 0 1 0 ${2 * a.rx} 0a${a.rx} ${a.ry} 0 1 0 ${-2 * a.rx} 0z`;
  if (t === "line") return `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
  if (t === "polyline" || t === "polygon") return `M${a.points.trim().split(/\s+/).join("L")}${t === "polygon" ? "z" : ""}`;
  if (t === "rect") {
    const [x, y, w, h] = [a.x || 0, a.y || 0, a.width, a.height].map(n), r = n(a.rx || a.ry || 0);
    return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  }
  throw new Error(`Figura sin convertir: ${t}`);
};
const catalogo = JSON.parse(readFileSync(new URL("../src/data/modulos/catalog.json", import.meta.url), "utf8"));
const salida = {};
for (const { numero } of catalogo) {
  const id = ICONO[numero];
  if (!id) {
    console.warn(`Unidad ${numero}: sin motivo (llevará su número)`);
    continue;
  }
  salida[numero] = PROPIOS[id] || (await import(new URL(`../node_modules/lucide-react/dist/esm/icons/${id}.js`, import.meta.url))).__iconNode.map(trazo);
}
writeFileSync(
  new URL("../src/components/unidades/motivos.js", import.meta.url),
  `// Generado por scripts/build-motivos-medallas.mjs (trazos de lucide, licencia ISC, y tres propios). Rejilla de 24 × 24, trazo 2.\nexport const MOTIVOS = {\n${Object.entries(salida).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join("\n")}\n};\n`
);
console.log(Object.keys(salida).length, "motivos");
