// Escenarios del centro de juegos (#/juegos): compone con el arte de public/theme el paisaje de cada juego, desenfocado como fondo de cartel.
// → public/juegos/escenarios/<id>.webp (1280×720, el juego elegido) y <id>-s.webp (480×300, su cartel). Uso: node scripts/build-escenarios-juegos.cjs [id,id…]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const publico = path.join(__dirname, "../public");
const destino = path.join(publico, "juegos/escenarios");
const M = "theme/mundos/", R = "theme/ruta/", K = "turbo-kart/";
// fondo: [imagen, foco x, foco y, zoom]; capas encima: [imagen, x, y, ancho] en fracciones del lienzo
const ESCENARIOS = {
  kahoot: { fondo: [M + "b2-fondo.webp", 0.5, 0.45, 1.08] },
  ruleta: { fondo: [M + "a2-fondo.webp", 0.5, 0.3, 1.05], capas: [[M + "a2-cerca.webp", 0, 0, 1]] },
  ahorcado: { fondo: [R + "mundo/B1/cielo.webp", 0.5, 0.12, 1], capas: [[R + "mundo/B1/pueblo.webp", 0, 0.3, 1]] },
  sopa: { fondo: [M + "a1-fondo.webp", 0.5, 0.5, 1.05], capas: [[M + "a1-cerca.webp", 0, 0, 1]] },
  tornillos: { fondo: [M + "a1-fondo.webp", 0.85, 0.35, 1.6] },
  scramble: { fondo: [R + "mundo/A2/cielo.webp", 0.5, 0.1, 1], capas: [[R + "mundo/A2/lejos.webp", 0, 0.36, 1], [R + "mundo/A2/ciudad.webp", 0, 0.36, 1], [R + "mundo/A2/dunas.webp", 0, 0.62, 1]] },
  memory: { fondo: [R + "mundo/B1/cielo.webp", 0.5, 0.2, 1], capas: [[R + "mundo/B1/bund.webp", -0.1, 0.14, 1.2]] },
  "palacio-palabras": { fondo: [R + "mundo/A1/cielo.webp", 0.5, 0.05, 1], capas: [[R + "mundo/A1/cordillera.webp", 0, 0.1, 1], [R + "mundo/A1/ciudad.webp", 0, 0.32, 1]] },
  uno: { fondo: ["juegos/uno/blue.webp", 0.5, 0.35, 1.05] },
  "mapa-mental": { fondo: [R + "mundo/B2/cielo.webp", 0.5, 0.05, 1], capas: [[R + "mundo/B2/lejos.webp", 0, 0.02, 1], [R + "mundo/B2/picos.webp", 0, 0.24, 1], [R + "mundo/B2/terrazas.webp", 0, 0.52, 1]] },
  teatro: { fondo: [M + "a2-fondo.webp", 0.08, 0.35, 1.9] },
  "dragon-jade": { fondo: [R + "fondo-B1-lejos.webp", 0.6, 0.12, 1], capas: [[R + "mundo/B1/lejos.webp", 0, 0.5, 1], [R + "niebla-noche.webp", 0, 0.6, 1]] },
  "turbo-kart": { fondo: [K + "circuito-ciudad-dragon.webp", 0.5, 0.6, 1.1] },
  "fichas-palacio": { fondo: [M + "b2-fondo.webp", 0.12, 0.7, 2] },
  brisca: { fondo: [R + "fondo-A2-lejos.webp", 0.5, 0.1, 1], capas: [[R + "mundo/A2/oasis.webp", 0, 0.38, 1]] },
  "viaje-mono": { fondo: [R + "mundo/B2/cielo.webp", 0.5, 0.05, 1], capas: [[R + "mundo/B2/picos.webp", 0, 0.12, 1], [R + "mundo/B2/rio.webp", 0, 0.42, 1]] },
  "pincel-magico": { fondo: [R + "mundo/tinta-B1-fondo.webp", 0.5, 0.42, 1] },
  "pinball-dragon": { fondo: [K + "circuito-montana-fuego.webp", 0.5, 0.45, 1.1] },
  azar: { fondo: [M + "a2-fondo.webp", 0.85, 0.3, 1.7], capas: [[M + "b2-cerca.webp", 0, 0, 1]] },
};

(async () => {
  fs.mkdirSync(destino, { recursive: true });
  const navegador = await chromium.launch();
  const p = await navegador.newPage();
  const datos = (r) => `data:image/webp;base64,${fs.readFileSync(path.join(publico, r)).toString("base64")}`;
  for (const id of process.argv[2]?.split(",") || Object.keys(ESCENARIOS)) {
    const { fondo, capas = [] } = ESCENARIOS[id];
    const [grande, chica] = await p.evaluate(async ([f, cs]) => {
      const W = 1280, H = 720, lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
      const traer = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
      const a = lienzo(W, H), x = a.getContext("2d"), i = await traer(f[0]);
      const e = Math.max(W / i.width, H / i.height) * f[3];
      x.drawImage(i, (W - i.width * e) * f[1], (H - i.height * e) * f[2], i.width * e, i.height * e);
      for (const [src, cx, cy, an] of cs) { const c = await traer(src), w = an * W; x.drawImage(c, cx * W, cy * H, w, (w * c.height) / c.width); }
      const sacar = (w, h, borroso, calidad) => {
        const b = lienzo(w, h), y = b.getContext("2d"), k = Math.max(w / W, h / H) * 1.03;
        y.imageSmoothingQuality = "high"; y.filter = `blur(${borroso}px) saturate(1.12) contrast(1.05)`;
        y.drawImage(a, (w - W * k) / 2, (h - H * k) / 2, W * k, H * k);
        return b.toDataURL("image/webp", calidad).split(",")[1];
      };
      return [sacar(1280, 720, 1.6, 0.8), sacar(480, 300, 0.9, 0.8)];
    }, [[datos(fondo[0]), ...fondo.slice(1)], capas.map((c) => [datos(c[0]), ...c.slice(1)])]);
    for (const [q, b] of [["", grande], ["-s", chica]]) fs.writeFileSync(path.join(destino, `${id}${q}.webp`), Buffer.from(b, "base64"));
  }
  await navegador.close();
})();
