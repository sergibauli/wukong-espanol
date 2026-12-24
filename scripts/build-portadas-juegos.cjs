// Portadas del centro de juegos (#/juegos) como imagen: public/juegos/portadas/<id>.webp (640×360).
// El catálogo enseña la imagen y solo anima en SVG la del juego elegido. Ejecutar tras cambiar PortadasJuegos.jsx o añadir un juego.
// Uso: `npm run dev` en otra terminal y `node scripts/build-portadas-juegos.cjs [http://localhost:5173]` (necesita Playwright)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const base = process.argv[2] || "http://localhost:5173";
const destino = path.join(__dirname, "../public/juegos/portadas");

(async () => {
  fs.mkdirSync(destino, { recursive: true });
  const navegador = await chromium.launch();
  const p = await navegador.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 2 });
  await p.goto(`${base}/`, { waitUntil: "domcontentloaded" });
  // Página en blanco con los estilos de la app y cada portada a 320×180, quieta en su primer fotograma
  const ids = await p.evaluate(async () => {
    const [{ GAMES }, { Portada }, React, Dom] = await Promise.all(["/src/pages/juegos/JuegosHubPage.jsx", "/src/pages/juegos/PortadasJuegos.jsx", "/node_modules/.vite/deps/react.js", "/node_modules/.vite/deps/react-dom_client.js"].map((r) => import(r)));
    const { createElement: h } = React.default || React;
    const { createRoot } = Dom.default || Dom;
    document.body.innerHTML = '<div id="fotos" style="position:fixed;inset:0;z-index:99999;overflow:auto;background:#000"></div><style>#fotos *{animation-play-state:paused!important} .foto{position:relative;width:320px;height:180px;overflow:hidden} .foto>*{position:absolute;inset:0;width:100%;height:100%} .foto svg{width:100%;height:100%;display:block}</style>';
    createRoot(document.getElementById("fotos")).render(GAMES.map((g) => h("div", { key: g.id, className: "foto", id: `foto-${g.id}` }, h(Portada, { id: g.id }))));
    return GAMES.map((g) => g.id);
  });
  await p.waitForLoadState("networkidle");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1200);
  for (const id of ids) {
    const caja = p.locator(`#foto-${id}`);
    await caja.scrollIntoViewIfNeeded();
    const png = (await caja.screenshot()).toString("base64");
    const webp = await p.evaluate(async (datos) => {
      const img = new Image();
      img.src = `data:image/png;base64,${datos}`;
      await img.decode();
      const lienzo = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
      lienzo.getContext("2d").drawImage(img, 0, 0);
      return lienzo.toDataURL("image/webp", 0.84).split(",")[1];
    }, png);
    fs.writeFileSync(path.join(destino, `${id}.webp`), Buffer.from(webp, "base64"));
    console.log(id, `${Math.round((webp.length * 0.75) / 1024)} KB`);
  }
  await navegador.close();
})();
