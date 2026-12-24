// Imágenes de Unidades (lista y entrada): objetos con volumen, puerta de luna, muro de laca, medallones y edificios, hechos una vez con
// Three.js y guardados en public/theme/unidades/. En la app no hay WebGL: solo estas imágenes, que se mueven con transform.
//   NODE_PATH=$(npm root -g) node scripts/arte-unidades.mjs              todas
//   node scripts/arte-unidades.mjs piezas/avion mini/27 edificios          las que empiecen así     --faltan  solo las que no existen
//   --url=http://127.0.0.1:5173  usa un Vite ya en marcha (si no, abre uno)
// Al tocar piezas.js, gestos.js o composiciones.js, repítelo para lo que haya cambiado. El taller está en scripts/arte-unidades/.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2), filtros = args.filter((a) => !a.startsWith("--"));
const raiz = resolve(import.meta.dirname, ".."), destino = join(raiz, "public/theme/unidades");
let base = args.find((a) => a.startsWith("--url="))?.slice(6), servidor;
if (!base) {
  const { createServer } = await import("vite");
  servidor = await createServer({ root: raiz, cacheDir: mkdtempSync(join(tmpdir(), "vite-")), server: { port: 5991, host: "127.0.0.1", hmr: false }, logLevel: "error" });
  await servidor.listen();
  base = servidor.resolvedUrls.local[0];
}
base = base.replace(/\/$/, "");
for (const d of ["piezas", "mini", "personajes", "edificios"]) mkdirSync(join(destino, d), { recursive: true });
const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const p = await nav.newPage();
p.on("pageerror", (e) => console.log("ERR", e.message));
const estilos = readFileSync(join(raiz, "index.html"), "utf8").match(/<style>\s*@font-face[\s\S]*?<\/style>/)[0].replaceAll("./fuentes/", "/fuentes/");
await p.route("**/taller.html", (r) => r.fulfill({ contentType: "text/html", body: estilos }));
await p.goto(`${base}/taller.html`);
await p.evaluate(() => document.fonts.load('900 40px "Source Serif 4"', "¡Hñ"));
const tareas = (await p.evaluate(async () => (await import("/scripts/arte-unidades/fabrica.js")).lista())).filter((t) => (!filtros.length || filtros.some((f) => t.n.startsWith(f))) && (!args.includes("--faltan") || !existsSync(join(destino, `${t.n}.webp`))));
let peso = 0;
for (const t of tareas) {
  const r = await p.evaluate(async (x) => (await import("/scripts/arte-unidades/fabrica.js")).hacer(x), t).catch((e) => (console.log(`FALLA ${t.n}: ${e.message.split("\n")[0]}`), []));
  for (const [s, d] of r) {
    const b = Buffer.from(d, "base64");
    peso += b.length;
    writeFileSync(join(destino, `${t.n}${s}.webp`), b);
  }
}
console.log(`${tareas.length} hechas, ${(peso / 1024).toFixed(0)} KB`);
await nav.close();
await servidor?.close();
