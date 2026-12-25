// ¿Aguanta la app cuando falla la descarga de una pantalla? Uso: node scripts/calidad/fallos-de-red.cjs [base]
// 1) un corte suelto se reintenta solo; 2) si el fichero ya no existe, recarga una vez y luego avisa sin perder el menú;
// 3) desde el aviso se puede ir a otra sección; 4) sin un adorno 3D, la pantalla se ve igual.
const { chromium } = require("playwright");
const base = process.argv[2] || "http://127.0.0.1:5200/#";
(async () => {
  const nav = await chromium.launch(); let mal = 0;
  const di = (ok, t) => { if (!ok) mal++; console.log((ok ? "ok  " : "MAL ") + t); };
  const abrir = async (ruta, patron, cortar, espera = 9000) => {
    const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block" });
    await ctx.addInitScript(() => { sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3)); });
    const p = await ctx.newPage(); let veces = 0, cargas = 0; p.on("load", () => cargas++);
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await p.route(patron, (r) => (cortar(++veces) ? r.abort() : r.continue()));
    await p.goto(base + ruta, { waitUntil: "domcontentloaded" }); await Promise.race([p.waitForTimeout(espera), p.waitForSelector(".wk-barrera", { timeout: espera + 5000 }).catch(() => {})]);
    const aviso = await p.locator(".wk-barrera").count();
    return { p, aviso, veces, cargas, texto: (await p.locator("main").last().innerText().catch(() => "")).length };
  };
  await Promise.all([
    abrir("/memoria", /\/MemoriaPage-[^/]+\.js/, (n) => n === 1).then((a) => di(!a.aviso && a.veces > 1 && a.texto > 50 && a.cargas === 1, `corte suelto: se reintenta (${a.veces} peticiones)`)),
    abrir("/tv", /\/TvPage-[^/]+\.js/, () => true, 30000).then(async (a) => {
      di(a.aviso === 1 && a.cargas === 2, `fichero perdido: recarga una vez y avisa (${a.cargas} cargas, aviso ${a.aviso})`);
      di((await a.p.locator("nav, aside").count()) > 0, "el menú sigue en pantalla");
      await a.p.evaluate(() => (location.hash = "#/consejos")); await a.p.waitForTimeout(3000);
      di(!(await a.p.locator(".wk-barrera").count()), "al cambiar de sección desaparece el aviso");
    }),
    abrir("/consejos", /\/ObjetoBolsa-[^/]+\.js/, () => true).then((a) => di(!a.aviso && a.veces > 0 && a.texto > 50, "sin el adorno 3D la pantalla se ve igual")),
  ]);
  await nav.close(); process.exit(mal ? 1 : 0);
})();
