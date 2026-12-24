// Hace un examen DELE entero como un alumno y comprueba lo que se puede romper: lectura y auditiva completas en modo examen, recarga a mitad,
// entregar con preguntas en blanco, nota, reloj que se acaba, salir con el audio o el micrófono en marcha, borrador estropeado y volver atrás.
// Uso: node scripts/calidad/dele-recorrido.cjs [--base URL] [--nivel A2] [--solo pc|movil]
const { chromium } = require("playwright");
const arg = process.argv.slice(2), op = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : arg[i + 1]; };
const base = op("--base", "http://127.0.0.1:5200/#");
const niveles = op("--nivel") ? [op("--nivel")] : ["A1", "A2", "B1", "B2"], tams = op("--solo") ? [op("--solo")] : ["pc", "movil"];
let mal = 0;
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"] });
  for (const nivel of niveles) for (const tam of tams) {
    const movil = tam === "movil", errores = [];
    const c = await nav.newContext({ viewport: movil ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: movil, hasTouch: movil, serviceWorkers: "block" });
    await c.addInitScript(() => {
      sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 7200e3));
      window.__mic = 0;
      window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { window.__mic++; this.on = 1; } stop() { if (this.on) { this.on = 0; window.__mic--; this.onend?.(); } } abort() { this.stop(); } };
      const toca = HTMLMediaElement.prototype.play; window.__audios = new Set();
      HTMLMediaElement.prototype.play = function () { window.__audios.add(this); return toca.call(this); };
      addEventListener("unhandledrejection", (e) => console.error("PROMESA SIN CONTROLAR " + (e.reason?.stack || e.reason)));
    });
    const p = await c.newPage(); p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => /Clerk/.test(e.message) || errores.push("JS " + e.message.slice(0, 160)));
    p.on("console", (m) => m.type() === "error" && !/ERR_FAILED|Failed to load resource|WebGL|Clerk/i.test(m.text()) && errores.push("consola " + m.text().slice(0, 200)));
    p.on("response", (r) => r.status() >= 400 && errores.push(`${r.status()} ${r.url().slice(-80)}`));
    await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    const paso = async (nombre, f) => { const n = errores.length; try { const v = await f(); if (v === false || typeof v === "string") throw new Error(v || "no se cumple"); if (errores.length > n) throw new Error(errores.slice(n).join(" | ")); console.log(`  ok  ${nombre}`); } catch (e) { mal++; console.log(`  MAL ${nombre}: ${e.message.split("\n")[0].slice(0, 260)}`); } };
    const s = p.locator(".de34n"), ls = (k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), k);
    const abrir = async (r) => { await p.goto(base + r); await s.waitFor({ timeout: 30000 }); await p.waitForTimeout(500); };
    const sig = movil ? s.locator(".de34n-p3") : s.locator(".de34n-sig");
    const cuenta = () => p.evaluate(() => { const [a, b] = (document.querySelector(".de34n-cuenta")?.innerText.match(/(\d+) de (\d+)/) || []).slice(1).map(Number); return { a, b }; });
    const contestarTodo = async (dejar = 0) => {
      const { b } = await cuenta();
      for (let i = 0; i < b; i++) {
        if (i < b - dejar) await s.locator("[role=radio]:visible").first().click();
        if (i < b - 1) await sig.first().click();
        await p.waitForTimeout(40);
      }
      return cuenta();
    };
    const prueba = (n) => p.evaluate((n) => document.querySelectorAll(".de34n-pruebas button")[n].click(), n);
    console.log(`${nivel} ${tam}`);
    const ruta = `/oficial/${nivel}/2`, clave = `dele_oficial_borrador_${nivel}_2`;
    await paso("modo examen desde el rótulo", async () => { await abrir(ruta); await p.locator(".pr36-modo").click(); await p.locator('[role=dialog] [role=radio]').nth(1).click(); await p.keyboard.press("Escape"); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k) || "null")?.modo === "examen", clave); });
    const inicio = Date.now(); // el borrador se escribe a ratos y al salir: el tiempo gastado cuenta desde aquí
    await paso("lectura entera", async () => { const r = await contestarTodo(1); return r.a === r.b - 1 || `contestadas ${r.a} de ${r.b}`; });
    await paso("recargar a mitad conserva respuestas, sitio y tiempo", async () => { await p.waitForTimeout(700); const antes = await cuenta(), t = (await ls(clave)).tiempos.p1; await p.reload(); await s.waitFor(); await p.waitForTimeout(900); const d = await cuenta(), t2 = (await ls(clave)).tiempos.p1, visto = Date.now() - inicio; return (d.a === antes.a && t2 <= t && t - t2 <= visto / 1000 + 2) || `${antes.a}→${d.a}, reloj ${t}→${t2} en ${(visto / 1000) | 0} s`; });
    await paso("entregar con una en blanco avisa y pone nota", async () => {
      await (movil ? s.locator(".de34n-p3, .de34n-p4") : s.locator(".de34n-entregar")).filter({ hasText: /Entregar/ }).first().click().catch(async () => { await prueba(0); throw new Error("no se ve «Entregar»"); });
      await p.locator("[role=dialog] button").filter({ hasText: /Entregar así/ }).click(); await s.locator(".de34nn-pagina, .de34nn").first().waitFor(); return (await p.evaluate((n) => Object.keys(localStorage).includes(`oficial_res_${n}_2`), nivel));
    });
    await paso("auditiva: suena, se contesta entera y se entrega", async () => {
      await prueba(1); await p.waitForTimeout(500); await s.locator(".de34n-gong, .de34n-oido button").first().click(); await p.waitForTimeout(900);
      const r = await contestarTodo(); if (r.a !== r.b) return `contestadas ${r.a} de ${r.b}`;
      await (movil ? s.locator(".de34n-p3, .de34n-p4") : s.locator(".de34n-entregar")).filter({ hasText: /Entregar/ }).first().click(); await p.waitForTimeout(900);
      const v = await ls(`oficial_res_${nivel}_2`); return (typeof v.audicion === "number" && typeof v.lectura === "number") || JSON.stringify(v).slice(0, 120);
    });
    await paso("al entregar, el audio calla", async () => (await p.evaluate(() => [...window.__audios].filter((a) => !a.paused).length)) === 0);
    await paso("salir con el audio sonando lo para", async () => {
      await abrir(`/oficial/${nivel}/3`); await prueba(1); await p.waitForTimeout(400); await s.locator(".de34n-oido button").first().click(); await p.waitForTimeout(1500);
      const suena = await p.evaluate(() => [...window.__audios].filter((a) => !a.paused).length);
      await s.locator(".de34n-salir").click(); await p.waitForFunction(() => !document.querySelector(".de34n")); await p.waitForTimeout(400);
      const sigue = await p.evaluate(() => [...window.__audios].filter((a) => !a.paused).length); return (suena > 0 && !sigue) || `sonaban ${suena}, siguen ${sigue}`;
    });
    await paso("al salir, la página de debajo vuelve a verse y a responder", async () => p.evaluate(() => { const r = document.getElementById("root"); return !r.inert && getComputedStyle(r).contentVisibility !== "hidden" && document.querySelector("main").innerText.length > 40; }));
    await paso("salir con el micrófono abierto lo cierra", async () => {
      await abrir(`/oficial/${nivel}/3`); await prueba(3); await p.waitForTimeout(600); await s.locator(".de34no-mic, button[aria-label*='micr' i], button[aria-label*='Pulsa' i], button[aria-label*='habl' i]").first().click(); await p.waitForTimeout(300);
      const abierto = await p.evaluate(() => window.__mic); await p.goBack().catch(() => {}); await p.evaluate((r) => { location.hash = r; }, `/oficial/${nivel}`); await p.waitForFunction(() => !document.querySelector(".de34n")); await p.waitForTimeout(300);
      const queda = await p.evaluate(() => window.__mic); return (abierto === 1 && queda === 0) || `abierto ${abierto}, queda ${queda}`;
    });
    await paso("se acaba el tiempo en modo examen: entrega sola", async () => {
      await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ modo: "examen", j: {}, tiempos: { p1: 3, p2: 2400, p3: 60, p4: 60 }, b: "p1" })), `dele_oficial_borrador_${nivel}_4`);
      await abrir(`/oficial/${nivel}/4`); await p.locator(".de34nn-pagina, .de34nn").first().waitFor({ timeout: 9000 }); await p.waitForTimeout(700); return (await ls(`dele_oficial_borrador_${nivel}_4`)).N === true;
    });
    await paso("borrador estropeado: el examen abre igual", async () => {
      await p.goto(base + "/audicion"); for (const v of ["{roto", "[]", '"hola"', '{"j":7,"tiempos":"x","b":"p9","tareaIdx":{"p1":99}}', '{"j":null,"b":7,"P":{"esc-1":null},"E":[]}']) { await p.evaluate(([k, v]) => localStorage.setItem(k, v), [`dele_oficial_borrador_${nivel}_5`, v]); await p.evaluate((r) => { location.hash = r; }, "/audicion"); await p.waitForTimeout(300); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [`dele_oficial_borrador_${nivel}_5`, v]); await abrir(`/oficial/${nivel}/5`); if (!(await s.locator("[role=radio]:visible").count())) return `con ${v} no salen preguntas`; }
    });
    await paso("práctica: comprobar, recargar y resultado", async () => {
      await abrir(`/examenes/${nivel}/3?p=lectura`); await s.locator("[role=radio]:visible").first().click(); await (movil ? s.locator(".de34n-p4") : s.locator("button").filter({ hasText: /Comprobar/ })).first().click(); await p.waitForTimeout(900);
      await p.reload(); await s.waitFor(); await p.waitForTimeout(900); if (!/lectura/.test(p.url())) return "no vuelve a la sección"; if ((await cuenta()).a !== 1) return `contestadas ${(await cuenta()).a}`;
      await p.evaluate(() => [...document.querySelectorAll(".de34n-pruebas button")].at(-1).click()); await p.waitForTimeout(700);
    });
    await paso("examen que no existe", async () => { await p.goto(base + `/oficial/${nivel}/999`); await p.waitForFunction(() => /existe|encontr/i.test(document.querySelector("main")?.innerText || "")); });
    await c.close();
  }
  await nav.close();
  console.log(mal ? `${mal} pasos mal` : "todo bien");
  process.exit(mal ? 1 : 0);
})();
