// Regenera public/theme/mundos/<nivel>-{fondo,cerca}.webp. Con Vite en marcha: NODE_PATH=$(npm root -g) node scripts/mundos-nivel/render.cjs [http://127.0.0.1:5173] [A1,B2]
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const [base = "http://127.0.0.1:5173", niveles = "A1,A2,B1,B2"] = process.argv.slice(2), dir = path.join(__dirname, "../../public/theme/mundos"); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 300)));
  await p.route("**/mundos-lab.html", (r) => r.fulfill({ contentType: "text/html", body: "<html><body></body></html>" })); await p.goto(base + "/mundos-lab.html");
  for (const n of niveles.split(",")) for (const pl of ["fondo", "cerca"]) {
    const d = await p.evaluate(async ([n, pl]) => (await import("/scripts/mundos-nivel/escena.js?" + Date.now())).pintar(n, pl).toDataURL("image/webp", pl === "fondo" ? 0.8 : 0.84), [n, pl]);
    const f = path.join(dir, `${n.toLowerCase()}-${pl}.webp`); fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64")); console.log(f, (fs.statSync(f).size / 1024) | 0, "KB");
  }
  await b.close();
})();
