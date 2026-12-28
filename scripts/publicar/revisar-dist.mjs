// Última puerta antes de publicar: comprueba que dist/ solo lleva la web compilada.
// Uso: node scripts/publicar/revisar-dist.mjs [dist]. Si algo no debe salir, termina con error y no se publica.
// Nunca imprime el valor de una clave: solo el fichero donde está.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const RAIZ = process.argv[2] || "dist";
const MB = 1e6;
const TOPE_SITIO = 990 * MB; // GitHub Pages admite 1 GB por sitio
const AVISO_SITIO = 940 * MB;
const TOPE_FICHERO = 99 * MB; // Git en GitHub rechaza ficheros de más de 100 MB

// Solo estos tipos forman parte de la web. Uno nuevo se añade aquí a propósito.
const PERMITIDAS = /\.(html|js|css|json|webmanifest|webp|png|jpg|jpeg|svg|ico|gif|avif|mp3|m4a|wav|ogg|mp4|webm|woff2|glb|gltf|bin|gz|wasm|apk)$/i;
const LICENCIAS = /(^|\/)(LICEN[CS]E|LICENCIA)[^/]*\.txt$|^baraja\/LEEME\.md$/;
const NEUTROS = new Set([".nojekyll", "publicado.txt"]);
const CON_TEXTO = /\.(html|js|css|json|webmanifest|svg|txt|md)$/i;
const PROHIBIDO = [
  ["clave de IA", /\bsk-[A-Za-z0-9]{20,}/],
  ["clave secreta de Clerk", /\bsk_(live|test)_[A-Za-z0-9]{16,}/],
  ["clave de GitHub", /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{30,})/],
  ["clave de AWS o Google", /\bAKIA[0-9A-Z]{16}|\bAIza[0-9A-Za-z_-]{35}/],
  ["clave privada", /-----BEGIN [A-Z ]{0,20}PRIVATE KEY/],
  ["mapa de código", /sourceMappingURL=(?!data:text\/css)/],
  ["ruta de trabajo", /\/home\/user\/|\/tmp\/claude|\/Users\/[a-z]/],
];

const errores = [];
let total = 0;
let cuantos = 0;
(function recorrer(carpeta) {
  for (const e of readdirSync(carpeta, { withFileTypes: true })) {
    const ruta = join(carpeta, e.name);
    const corta = relative(RAIZ, ruta).split("\\").join("/");
    if (e.isDirectory()) {
      if (e.name.startsWith(".") || e.name === "node_modules") errores.push(`carpeta que no es de la web: ${corta}`);
      else recorrer(ruta);
      continue;
    }
    if (!e.isFile()) {
      errores.push(`no es un fichero normal: ${corta}`);
      continue;
    }
    const { size } = statSync(ruta);
    total += size;
    cuantos++;
    if (size > TOPE_FICHERO) errores.push(`fichero demasiado grande (${Math.round(size / MB)} MB): ${corta}`);
    if (!NEUTROS.has(corta) && !LICENCIAS.test(corta) && !PERMITIDAS.test(corta)) errores.push(`tipo de fichero no previsto: ${corta}`);
    if (CON_TEXTO.test(corta)) {
      const texto = readFileSync(ruta, "utf8");
      for (const [nombre, patron] of PROHIBIDO) if (patron.test(texto)) errores.push(`${nombre} en ${corta}`);
    }
  }
})(RAIZ);

for (const f of ["index.html", "service-worker.js", "manifest.webmanifest", "assets"]) if (!existsSync(join(RAIZ, f))) errores.push(`falta ${f}`);
if (total > TOPE_SITIO) errores.push(`la web ocupa ${Math.round(total / MB)} MB y GitHub Pages admite 1000 MB`);
else if (total > AVISO_SITIO) console.log(`::warning::La web ocupa ${Math.round(total / MB)} MB; el tope de GitHub Pages es 1000 MB`);

console.log(`${cuantos} ficheros, ${Math.round(total / MB)} MB`);
if (errores.length) {
  for (const e of errores.slice(0, 40)) console.log(`::error::${e}`);
  console.log(`NO SE PUBLICA: ${errores.length} problema(s)`);
  process.exit(1);
}
console.log("dist/ correcto: solo la web compilada");
