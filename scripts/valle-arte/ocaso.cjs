// Texturas del mapa de los sonidos y paso a WebP de los renders de cimas.py y ocaso.py, en public/theme/valle/.
// Uso: URL=http://127.0.0.1:5190 node scripts/valle-arte/ocaso.cjs texturas   (con el servidor de Vite abierto)
//      node scripts/valle-arte/ocaso.cjs exportar CARPETA_PNG
const { chromium } = require("playwright"), { writeFileSync, mkdtempSync } = require("fs"), { execFileSync } = require("child_process"), { join } = require("path"), { tmpdir } = require("os");
const URL_ = process.env.URL || "http://127.0.0.1:5190", FUERA = join(__dirname, "../../public/theme/valle"), solo = process.argv[2];
if (solo === "exportar") {
  const de = process.argv[3], pasa = (a, b, ancho, q) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", join(de, `${a}.png`), "-vf", `scale=${ancho}:-2:flags=lanczos`, "-c:v", "libwebp", "-quality", String(q), "-compression_level", "6", join(FUERA, `${b}.webp`)]);
  for (let i = 0; i < 4; i++) (pasa(`cima-${i}`, `cima-${i}`, 648, 80), pasa(`mascara-${i}`, `mascara-${i}`, 324, 70));
  pasa("entorno", "entorno", 512, 80); pasa("ocaso-pc", "ocaso", 1920, 78); pasa("hondo-pc", "ocaso-hondo", 640, 70); pasa("ocaso-movil", "ocaso-movil", 900, 76); pasa("hondo-movil", "ocaso-hondo-movil", 300, 70);
  process.exit();
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(), dir = mkdtempSync(join(tmpdir(), "ocaso-"));
  await p.goto(`${URL_}/theme/valle/roca.webp`); p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600)));
  const guarda = (n, url, q) => { const f = join(dir, `${n}.png`); writeFileSync(f, Buffer.from(url.split(",")[1], "base64")); execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", f, "-c:v", "libwebp", "-quality", String(q), "-compression_level", "6", join(FUERA, `${n}.webp`)]); };
  if (solo === "texturas") {
    const t = await p.evaluate(() => {
      const lim = (x) => Math.min(1, Math.max(0, x)), mez = (a, b, k) => a + (b - a) * k, suave = (x) => x * x * (3 - 2 * x), azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
      const r2 = (x, y, n, s) => { const X = Math.floor(x), Y = Math.floor(y), f = suave(x - X), g = suave(y - Y), h = (i, j) => azar((((X + i) % n) + n) % n + ((((Y + j) % n) + n) % n) * 57 + s * 131); return mez(mez(h(0, 0), h(1, 0), f), mez(h(0, 1), h(1, 1), f), g); };
      const fbm = (x, y, n, s, o = 4) => { let a = 0, k = 0.5, w = 0; for (let i = 0; i < o; i++) { a += k * r2(x, y, n, s + i); w += k; x *= 2; y *= 2; n *= 2; k *= 0.5; } return a / w; };
      // hilos del agua: periodo distinto a lo ancho y a lo alto, para que se repita sin corte
      const r3 = (x, y, nx, ny, s) => { const X = Math.floor(x), Y = Math.floor(y), f = suave(x - X), g = suave(y - Y), h = (i, j) => azar(((X + i) % nx) + ((Y + j) % ny) * 157 + s * 131); return mez(mez(h(0, 0), h(1, 0), f), mez(h(0, 1), h(1, 1), f), g); }, hilos = (u, v) => r3(u * 32, v * 3, 32, 3, 71) * 0.6 + r3(u * 64, v * 6, 64, 6, 72) * 0.4;
      const N = 256, hoja = (fn) => { const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), d = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = fn(i / N, j / N); for (let k = 0; k < 3; k++) d.data[(j * N + i) * 4 + k] = lim(q[k]) * 255; d.data[(j * N + i) * 4 + 3] = 255; } x.putImageData(d, 0, 0); return c.toDataURL(); };
      return {
        "tex-nube": hoja((u, v) => { const w = fbm(u * 4, v * 4, 4, 41, 3); return [fbm(u * 4 + w * 0.7, v * 4 + w * 0.5, 4, 51, 6), fbm(u * 8, v * 8, 8, 61, 5), hilos(u, v)]; }),
        "tex-vetas": hoja((u, v) => { const w = fbm(u * 4, v * 4, 4, 21, 3), q = Math.abs(fbm(u * 4 + w * 1.2, v * 4 + w * 0.8, 4, 33, 4) - 0.5), z = fbm(u * 4, v * 4, 4, 41, 3); let a = 0, k = 0.56; for (let i = 0; i < 4; i++) { const f = 6 << i; a += k * Math.abs(r2(u * f + z * 0.6, v * f, f, 81 + i) * 2 - 1); k *= 0.5; } return [Math.pow(lim(1 - q * 26), 1.6) * (0.35 + 0.65 * lim(w * 3 - 0.9)), a, 0]; }),
      };
    });
    for (const [n, u] of Object.entries(t)) guarda(n, u, 88);
  }
  await b.close();
})();
