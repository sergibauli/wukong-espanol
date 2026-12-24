// Las pantallas de alrededor de los exámenes DELE: portadas, listas de nivel (también sin red y al volver la red), generador, examinador oral y audición.
// Uso: node scripts/calidad/dele-entradas.cjs [--base URL] [--solo pc|movil|tableta] [--capturas CARPETA] [--paso TEXTO]
const { chromium } = require("playwright");
const arg = process.argv.slice(2), op = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : arg[i + 1]; };
const base = op("--base", "http://127.0.0.1:5200/#"), cap = op("--capturas");
const TAM = { pc: { width: 1440, height: 900 }, movil: { width: 390, height: 844 }, tableta: { width: 820, height: 1180 } };
let mal = 0;
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  const quiero = (n) => !op("--paso") || n.includes(op("--paso"));
  for (const tam of op("--solo") ? [op("--solo")] : Object.keys(TAM)) {
    const tactil = tam !== "pc", errores = [];
    const c = await nav.newContext({ viewport: TAM[tam], isMobile: tactil, hasTouch: tactil, serviceWorkers: "block", permissions: ["microphone"] });
    await c.addInitScript(() => {
      sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 7200e3));
      const g = navigator.mediaDevices?.getUserMedia.bind(navigator.mediaDevices); window.__pistas = [];
      if (g) navigator.mediaDevices.getUserMedia = async (x) => { const s = await g(x); window.__pistas.push(...s.getTracks()); return s; };
      const toca = HTMLMediaElement.prototype.play; window.__audios = new Set();
      HTMLMediaElement.prototype.play = function () { window.__audios.add(this); return toca.call(this); };
      addEventListener("unhandledrejection", (e) => console.error("PROMESA SIN CONTROLAR " + (e.reason?.stack || e.reason)));
    });
    const p = await c.newPage(); p.setDefaultTimeout(15000);
    let sinRed = false;
    p.on("pageerror", (e) => /Clerk/.test(e.message) || errores.push("JS " + e.message.slice(0, 160)));
    p.on("console", (m) => m.type() === "error" && !/ERR_FAILED|Failed to load|WebGL|Clerk/i.test(m.text()) && errores.push("consola " + m.text().slice(0, 200)));
    p.on("response", (r) => r.status() >= 400 && errores.push(`${r.status()} ${r.url().slice(-80)}`));
    await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    let n = 0;
    const paso = async (nombre, f) => { if (!quiero(nombre)) return; const k = errores.length; try { const v = await f(); if (v === false || typeof v === "string") throw new Error(v || "no se cumple"); if (errores.length > k) throw new Error(errores.slice(k).join(" | ")); console.log(`  ok  ${nombre}`); } catch (e) { mal++; console.log(`  MAL ${nombre}: ${e.message.split("\n")[0].slice(0, 260)}`); } if (cap) await p.screenshot({ path: `${cap}/${tam}-${String(++n).padStart(2, "0")}.png` }).catch(() => {}); };
    const ir = async (r) => { await p.goto(base + r); await p.waitForSelector("main h1, main h2, main button", { timeout: 30000 }); await p.waitForTimeout(700); };
    const repaso = () => p.evaluate(() => { const v = (e) => { const r = e.getBoundingClientRect(); return e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.width > 0 && r.height > 0 ? r : null; }; const w = innerWidth, f = [];
      if (document.documentElement.scrollWidth > w + 1) f.push(`se sale ${document.documentElement.scrollWidth - w}px`);
      document.querySelectorAll("main button, main a, main input, main textarea").forEach((e) => { const r = v(e); if (r && (r.height < 43.5 || r.width < 43.5) && getComputedStyle(e).display !== "inline") f.push(`${Math.round(r.width)}×${Math.round(r.height)} «${(e.getAttribute("aria-label") || e.innerText).slice(0, 24)}»`); });
      document.querySelectorAll("main *").forEach((e) => { if ([...e.childNodes].some((x) => x.nodeType === 3 && x.data.trim()) && v(e) && parseFloat(getComputedStyle(e).fontSize) < 13 && parseFloat(getComputedStyle(e).fontSize) > 0 && !e.closest("svg,[aria-hidden=true]")) f.push(`letra ${getComputedStyle(e).fontSize} «${e.innerText.slice(0, 20)}»`); });
      return [...new Set(f)].slice(0, 6).join(" · "); });
    const callado = () => p.evaluate(() => [...window.__audios].every((a) => a.paused));
    console.log(tam);
    for (const r of ["/oficial", "/examenes", "/examenes/generador", "/examinador-oral", "/audicion", "/oficial/A1", "/oficial/B2", "/examenes-nivel/A2", "/examenes-nivel/B1"]) await paso(`repaso de ${r}`, async () => { await ir(r); return (await repaso()) || true; });
    await paso("lista de modelos: elegir, buscar, filtrar, vacío y empezar", async () => {
      await ir("/oficial/B1"); await p.waitForSelector(".de34o-tab[data-id]"); await p.locator(".de34o-tab[data-id='4']").click(); await p.waitForTimeout(300); if (!/n=4/.test(p.url())) return "no se recuerda el elegido";
      await p.locator("main input").first().fill("zzzz"); await p.locator(".de34o-vacio button").click(); await p.waitForTimeout(200);
      await p.locator("main a[href*='/oficial/B1/4']").first().click(); await p.waitForSelector(".de34n"); await p.goBack(); await p.waitForFunction(() => !document.querySelector(".de34n")); return /n=4/.test(p.url());
    });
    await paso("práctica: elegir, empezar y volver", async () => {
      await ir("/examenes-nivel/A2?n=7"); await p.locator("main a[href*='/examenes/A2/7']").first().click(); await p.waitForSelector(".de34n"); await p.locator(".de34n-salir").click(); await p.waitForFunction(() => !document.querySelector(".de34n") && document.querySelector("main a[href*='/examenes/A2/7']")); });
    for (const [r, patron] of [["/oficial/A2", /assets\/.*(resumen|A2|oficial)[^/]*\.js/i], ["/examenes-nivel/B2", /assets\/b2-exams[^/]*\.js/i]]) await paso(`${r} sin red avisa y «Reintentar» la recupera`, async () => {
      await p.goto(base + "/audicion"); await p.waitForTimeout(500); const corta = (x) => x.abort(); await p.route(patron, corta); const k = errores.length;
      await p.goto(base + r); await p.reload(); const b = p.locator("main [role=alert] button"); await b.waitFor({ timeout: 20000 }); errores.length = k; await p.unroute(patron, corta); await b.click(); await p.waitForSelector("main a[href*='/oficial/A2/'], main a[href*='/examenes/B2/']"); });
    await paso("generador: genera, contesta y corrige", async () => {
      await ir("/examenes-nivel/A1"); await ir("/examenes/generador"); /* las dos hojas de estilo a la vez */ await p.waitForSelector(".de34-gen"); await p.locator("button").filter({ hasText: /Generar examen/ }).click(); await p.waitForSelector("header.de34-examen__cab", { timeout: 30000 }); await p.waitForTimeout(700); const f = await repaso(); if (f) return f;
      const alto = await p.locator("header.de34-examen__cab").evaluate((e) => e.offsetHeight); if (alto > 200) return `cabecera de ${alto}px`;
      p.removeAllListeners("dialog"); p.on("dialog", (d) => d.accept());
      for (let i = 0; i < 25; i++) { const op = p.locator(".xm-options [role=radio]").first(), t = p.locator(".xm-stage input, .xm-stage textarea").first(); if (await op.count()) await op.click(); else if (await t.count()) await t.fill("de"); const s = p.locator("button").filter({ hasText: /^Siguiente/ }); if (await s.count()) await s.first().click(); await p.waitForTimeout(60); }
      await p.waitForTimeout(600); if (!(await p.locator(".xm-dot.is-current").evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }))) return "la pregunta en curso no se ve en la tira de números";
      if (cap) await p.screenshot({ path: `${cap}/${tam}-gen-medio.png` });
      await p.locator("button").filter({ hasText: /Entregar/ }).first().click(); await p.waitForTimeout(600); const otra = p.locator("[role=dialog] button, [role=alertdialog] button").filter({ hasText: /Entregar/ }); if (await otra.count()) await otra.first().click(); await p.waitForTimeout(1500);
      return (await p.evaluate(() => JSON.parse(localStorage.getItem("ai-espanol:exam-history") || "[]").length)) === 1 || "no se guarda el resultado"; });
    await paso("enlace compartido estropeado no rompe el generador", async () => { await ir("/examenes/generador?c=%25%25roto"); await p.reload(); await p.waitForSelector(".de34-gen"); return p.locator(".de34-gen").isVisible(); });
    await paso("examinador oral: preparar, hablar, preguntas y salir cierra el micrófono", async () => {
      await ir("/examinador-oral"); await p.locator(".vz34-e-si").last().click(); await p.waitForTimeout(2500); await p.locator(".vz34-e-si").last().click(); await p.waitForFunction(() => window.__pistas.some((t) => t.readyState === "live")).catch(() => {});
      const abiertas = await p.evaluate(() => window.__pistas.filter((t) => t.readyState === "live").length); const f = await repaso(); if (f) return f;
      await p.evaluate(() => { location.hash = "#/examenes"; }); await p.waitForTimeout(1200); const quedan = await p.evaluate(() => window.__pistas.filter((t) => t.readyState === "live").length); return (abiertas > 0 && !quedan) || `abiertas ${abiertas}, quedan ${quedan}`; });
    await paso("audición: escuchar, contestar, corregir y salir calla", async () => {
      await ir("/audicion"); await p.locator(".vz34-au-oro.is-grande").click(); await p.waitForTimeout(1200); if (await callado()) return "no suena";
      for (let i = 0; i < 3; i++) { const t = p.locator("[role=tab]"); if (await t.count()) await t.nth(i).click(); await p.locator("fieldset").nth(i).locator(".vz34-au-op").first().click(); await p.waitForTimeout(450); }
      await p.locator("button").filter({ hasText: /Corregir/ }).click(); await p.waitForTimeout(500); const f = await repaso(); if (f) return f; await p.evaluate(() => { location.hash = "#/examenes"; }); await p.waitForTimeout(800); return callado(); });
    await c.close();
  }
  await nav.close();
  console.log(mal ? `${mal} pasos mal` : "todo bien");
  process.exit(mal ? 1 : 0);
})();
