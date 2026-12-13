// Segunda mitad de `npm run build:app`: copia public/ en dist-app/ sin lo pesado.
// Lo que empieza por un prefijo de PREFIJOS_REMOTOS (src/lib/rutaMedia.js: audios, TV, vídeo promocional)
// se queda fuera del APK y la app lo pide a la web publicada. Tampoco van el service worker (en la app
// no se registra) ni ficheros que el código ya no usa. Al final escribe el tamaño de dist-app/.
import { cpSync, existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { PREFIJOS_REMOTOS } from "../src/lib/rutaMedia.js";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const origen = join(raiz, "public");
const destino = join(raiz, "dist-app");
// Tampoco van ficheros de public/ que el código ya no usa (comprobado con grep en src/ e index.html)
const FUERA = new Set([
  "service-worker.js",
  "video/portada-puerta.mp4",
  "video/portada-puerta-vertical.mp4",
  "video/portada-puerta-vertical.jpg",
  "mono-full.jpg",
  "mono-face.png",
  "app-icon.svg",
]);

if (!existsSync(join(destino, "index.html"))) {
  console.error("Falta dist-app/index.html: ejecuta antes «vite build --mode app» (npm run build:app)");
  process.exit(1);
}

const rel = (ruta) => relative(origen, ruta).split(sep).join("/");
const remota = (r) => PREFIJOS_REMOTOS.some((p) => r.startsWith(p) || `${r}/` === p);

let omitidos = 0;
cpSync(origen, destino, {
  recursive: true,
  filter: (ruta) => {
    const r = rel(ruta);
    if (!r) return true;
    if (FUERA.has(r) || remota(r)) {
      omitidos++;
      return false;
    }
    return true;
  },
});
// Restos de un build web anterior en la misma carpeta (no debería haberlos: vite vacía dist-app)
for (const r of FUERA) rmSync(join(destino, r), { force: true });

function tamano(dir) {
  let total = 0;
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre);
    const info = statSync(ruta);
    total += info.isDirectory() ? tamano(ruta) : info.size;
  }
  return total;
}
const mb = (b) => `${(b / 1048576).toFixed(1)} MB`;
console.log(`dist-app/: ${mb(tamano(destino))} (fuera del APK: ${PREFIJOS_REMOTOS.join(", ")} → ${omitidos} entradas)`);
