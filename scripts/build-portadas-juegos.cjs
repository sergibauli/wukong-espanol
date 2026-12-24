// Imágenes del catálogo de juegos (#/juegos): foto sin fondo del objeto 3D de cada juego → public/juegos/portadas/<id>.webp (400×400).
// Ejecutar tras cambiar un objeto (components/juegos/tres/) o añadir un juego.
// Uso: `npm run dev` en otra terminal y `node scripts/build-portadas-juegos.cjs [http://localhost:5173] [id,id…]` (necesita Playwright)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const base = process.argv[2] || "http://localhost:5173";
const solo = process.argv[3]?.split(",");
const destino = path.join(__dirname, "../public/juegos/portadas");
const OBJETO = { "mapa-mental": "mapa", "pinball-dragon": "pinball", azar: "dados" };
const LADO = 400;

(async () => {
  fs.mkdirSync(destino, { recursive: true });
  const navegador = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const abrir = async () => {
    const p = await navegador.newPage({ viewport: { width: 640, height: 640 } });
    await p.goto(`${base}/`, { waitUntil: "domcontentloaded" });
    return p;
  };
  const primera = await abrir();
  const ids = solo || [...(await primera.evaluate(async () => (await import("/src/pages/juegos/JuegosHubPage.jsx")).GAMES.map((g) => g.id))), "azar"];
  await primera.close();
  const foto = async (id) => {
    const p = await abrir();
    await p.evaluate(async (juego) => {
      const [{ ObjetoJuego }, R, D] = await Promise.all(["/src/components/juegos/tres/index.jsx", "/node_modules/.vite/deps/react.js", "/node_modules/.vite/deps/react-dom_client.js"].map((r) => import(r)));
      document.head.insertAdjacentHTML("beforeend", "<style>html,body{background:transparent!important}body::before,body::after{display:none!important}</style>");
      document.body.innerHTML = '<div id="foto" style="position:fixed;inset:0"></div>';
      (D.default || D).createRoot(document.getElementById("foto")).render((R.default || R).createElement(ObjetoJuego, { juego, valores: { modo: "demo" }, style: { width: 640, height: 640 } }));
    }, OBJETO[id] || id);
    await p.waitForSelector(".listo", { timeout: 60000 });
    await p.waitForTimeout(4500); // que termine su entrada
    const png = (await p.screenshot({ omitBackground: true, timeout: 60000 })).toString("base64");
    // Recorte al objeto (sin contar la sombra) para que todos llenen igual su lámina, apoyados abajo
    const webp = await p.evaluate(async ([datos, L]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${datos}`;
      await img.decode();
      const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
      const a = lienzo(img.width, img.height), x = a.getContext("2d");
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, a.width, a.height).data;
      let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
      for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 225) { const c = n % a.width, f = (n / a.width) | 0; x0 = Math.min(x0, c); x1 = Math.max(x1, c); y0 = Math.min(y0, f); y1 = Math.max(y1, f); }
      const e = Math.min((L - 16) / (x1 - x0), (L - 26) / (y1 - y0)), b = lienzo(L, L), y = b.getContext("2d");
      y.imageSmoothingQuality = "high";
      y.setTransform(e, 0, 0, e, L / 2 - (e * (x0 + x1)) / 2, L - 18 - e * y1);
      y.drawImage(a, 0, 0);
      // la sombra se funde antes del borde
      y.setTransform(1, 0, 0, 1, 0, 0);
      y.globalCompositeOperation = "destination-in";
      for (const [gx, gy] of [[L, 0], [0, L]]) { const g = y.createLinearGradient(0, 0, gx, gy); for (const [q, o] of [[0, 0], [0.02, 1], [gy ? 0.955 : 0.98, 1], [1, 0]]) g.addColorStop(q, `rgba(0,0,0,${o})`); y.fillStyle = g; y.fillRect(0, 0, L, L); }
      return b.toDataURL("image/webp", 0.86).split(",")[1];
    }, [png, LADO]);
    fs.writeFileSync(path.join(destino, `${id}.webp`), Buffer.from(webp, "base64"));
    console.log(id, `${Math.round((webp.length * 0.75) / 1024)} KB`);
    await p.close();
  };
  // de tres en tres: cada objeto dibuja por software
  const cola = [...ids];
  await Promise.all([1, 2, 3].map(async () => { while (cola.length) await foto(cola.shift()); }));
  await navegador.close();
})();
