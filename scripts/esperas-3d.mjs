// Imágenes de espera de los objetos 3D: la propia pieza, con el motor de la app, en su primer fotograma y sin fondo.
// Guarda public/theme/esperas/<nombre>.webp y sus medidas en src/components/tres/esperas.json.
//   node scripts/esperas-3d.mjs                 todas        node scripts/esperas-3d.mjs biombo rollo-A2   las que empiecen así
//   --url=http://127.0.0.1:5173  usa un Vite ya en marcha (si no, abre uno)   --kai=DIR  paquete lxgw-wenkai-webfont ya descargado
// Lista de escenas: scripts/esperas-3d/escenas.js. Hace falta Playwright (NODE_PATH=$(npm root -g) si es global).
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { ESCENAS } from "./esperas-3d/escenas.js";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const args = process.argv.slice(2), opcion = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const filtros = args.filter((a) => !a.startsWith("--"));
const lista = ESCENAS.filter((e) => !filtros.length || filtros.some((f) => e.nombre.startsWith(f)));
const raiz = resolve(import.meta.dirname, ".."), destino = join(raiz, "public/theme/esperas"), indice = join(raiz, "src/components/tres/esperas.json");
mkdirSync(destino, { recursive: true });

// Los rótulos chinos van en kaiti. Donde no la hay (servidores Linux) se usa LXGW WenKai, de trazo casi igual.
let kai = opcion("kai");
if (!kai) {
  const t = mkdtempSync(join(tmpdir(), "kai-"));
  try {
    const f = execFileSync("npm", ["pack", "lxgw-wenkai-webfont@1.7.0", "--silent"], { cwd: t }).toString().trim();
    execFileSync("tar", ["xzf", f], { cwd: t });
    kai = join(t, "package");
  } catch { console.warn("Sin letra kaiti: los rótulos chinos saldrán con la del sistema"); }
}

let servidor, base = opcion("url");
if (!base) {
  const { createServer } = await import("vite");
  servidor = await createServer({ root: raiz, cacheDir: mkdtempSync(join(tmpdir(), "vite-")), server: { port: 5990, host: "127.0.0.1", hmr: false }, logLevel: "error" });
  await servidor.listen();
  base = servidor.resolvedUrls.local[0];
}
base = base.replace(/\/$/, "");

const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const estilos = readFileSync(join(raiz, "index.html"), "utf8").match(/<style>\s*@font-face[\s\S]*?<\/style>/)[0].replaceAll("./fuentes/", "/fuentes/");
const medidas = existsSync(indice) ? JSON.parse(readFileSync(indice, "utf8")) : {};
const colas = [...lista];
async function obrero() {
  const p = await nav.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.route("**/kai/**", (r) => {
    const f = join(kai, new URL(r.request().url()).pathname.replace(/^\/kai\//, ""));
    return r.fulfill({ body: readFileSync(f), contentType: extname(f) === ".css" ? "text/css" : "font/woff2" });
  });
  await p.route("**/esperas-lab.html", (r) => r.fulfill({ contentType: "text/html", body: `<html><head>${estilos}</head><body style="margin:0"></body></html>` }));
  await p.goto(base + "/esperas-lab.html");
  if (kai) await p.addStyleTag({ content: readFileSync(join(kai, "lxgwwenkai-bold.css"), "utf8").replaceAll("LXGW WenKai", "Kaiti SC").replaceAll("./files/", "/kai/files/") });
  for (let e; (e = colas.shift()); ) {
    const r = await p.evaluate(async (n) => (await import("/scripts/esperas-3d/fabrica.js")).pintar(n), e.nombre);
    const datos = Buffer.from(r.url.split(",")[1], "base64");
    writeFileSync(join(destino, `${e.nombre}.webp`), datos);
    medidas[e.nombre] = r.medidas;
    console.log(`${e.nombre}  ${r.px}  ${(datos.length / 1024).toFixed(0)} KB`);
  }
}
await Promise.all([obrero(), obrero()]);
writeFileSync(indice, `{\n${Object.keys(medidas).sort().map((k) => `  "${k}": ${JSON.stringify(medidas[k])}`).join(",\n")}\n}\n`);
await nav.close();
await servidor?.close();
process.exit(0);
