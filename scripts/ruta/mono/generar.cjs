// NODE_PATH=$(npm root -g) node scripts/ruta/mono/generar.cjs  (con el servidor de desarrollo abierto; BASE=http://127.0.0.1:5190)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const nav = await chromium.launch(), p = await nav.newPage();
  await p.goto(`${process.env.BASE || "http://127.0.0.1:5190"}/scripts/ruta/mono/pintar.html`);
  await p.waitForFunction(() => window.generar);
  const salida = path.join(__dirname, "../../../public/mono/ruta");
  fs.mkdirSync(salida, { recursive: true });
  for (const pose of await p.evaluate(() => window.poses)) {
    const datos = Buffer.from((await p.evaluate((x) => window.generar(x), pose)).split(",")[1], "base64");
    fs.writeFileSync(path.join(salida, `${pose}.webp`), datos);
    console.log(pose, Math.round(datos.length / 1024) + " KB");
  }
  await nav.close();
})();
