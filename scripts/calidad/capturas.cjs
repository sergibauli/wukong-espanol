// Capturas y medidas de una o varias rutas en PC, tableta y móvil (listón de docs/equipos-diseno.md).
// Uso: node scripts/calidad/capturas.cjs --salida DIR [--espera ms] [--base URL] [--entera] nombre=/ruta …
const { chromium } = require("playwright");
const fs = require("fs");
const arg = process.argv.slice(2);
const opcion = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : arg.splice(i, 2)[1]; };
const salida = opcion("--salida"), espera = +opcion("--espera", 9000), base = opcion("--base", "http://127.0.0.1:5190/#");
const entera = arg.includes("--entera");
const rutas = arg.filter((a) => a.includes("=")).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; });
if (!salida || !rutas.length) { console.error("Uso: capturas.cjs --salida DIR nombre=/ruta …"); process.exit(1); }
fs.mkdirSync(salida, { recursive: true });
const TAMANOS = { pc: [1440, 900, false], tableta: [820, 1180, true], movil: [390, 844, true] };

(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  let mal = 0;
  const cola = rutas.flatMap(([nombre, ruta]) => Object.entries(TAMANOS).map(([t, m]) => [nombre, ruta, t, m]));
  // Tres a la vez: con más, el 3D por software se ahoga y las capturas salen a medio pintar
  const obrero = async () => { while (cola.length) {
    const [nombre, ruta, t, [width, height, tactil]] = cola.shift();
    const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: tactil, isMobile: tactil });
    // Sesión de pruebas local, como en el resto de scripts (el servidor va con VITE_SIN_CLERK=1)
    await ctx.addInitScript(() => { sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3)); });
    const p = await ctx.newPage(), errores = [];
    p.on("pageerror", (e) => errores.push(e.message.slice(0, 140)));
    try {
      await p.goto(base + ruta, { waitUntil: "domcontentloaded", timeout: 90000 });
      await p.waitForTimeout(espera);
      const fin = await p.evaluate(() => location.hash.slice(1));
      if (fin.split("?")[0] !== ruta.split("?")[0]) errores.push(`ha acabado en ${fin}`);
      const d = await p.evaluate((tactil) => {
        const visible = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== "hidden"; };
        const todos = [...document.querySelectorAll("body *")].filter(visible);
        const texto = todos.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
        const chicos = tactil ? todos.filter((e) => e.matches("button,a[href],select,[role=button],[role=tab]")).filter((e) => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }) : [];
        return {
          alto: document.documentElement.scrollHeight,
          desborde: document.documentElement.scrollWidth - innerWidth,
          letra: texto.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13).length,
          chicos: chicos.length,
        };
      }, tactil);
      await p.screenshot({ path: `${salida}/${nombre}-${t}.jpg`, type: "jpeg", quality: 80, fullPage: entera, timeout: 60000 });
      const ok = d.desborde <= 0 && !errores.length;
      if (!ok) mal++;
      console.log(`${ok ? "ok " : "MAL"} ${nombre} ${t}: alto ${d.alto} · desborde ${d.desborde} · letra<13px ${d.letra} · táctil<44px ${d.chicos}${errores.length ? " · ERRORES " + errores.join(" | ") : ""}`);
    } catch (e) { mal++; console.log(`MAL ${nombre} ${t}: ${e.message.slice(0, 160)}`); }
    await ctx.close();
  } };
  await Promise.all([obrero(), obrero(), obrero()]);
  await nav.close();
  process.exit(mal ? 1 : 0);
})();
