// Recorrido de un alumno por el marco (acceso, Ruta, menú, buscador, ajustes, diagnóstico y panel), en PC, tableta y móvil.
// Uso: node scripts/calidad/recorrido-marco.cjs [--base URL] [--salida DIR] [--solo pc|tableta|movil]. Sin IA ni red de fuera.
const { chromium } = require("playwright");
const fs = require("fs");
const arg = process.argv.slice(2);
const opcion = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : arg[i + 1]; };
const base = opcion("--base", "http://127.0.0.1:5200/#"), salida = opcion("--salida"), solo = opcion("--solo");
if (salida) fs.mkdirSync(salida, { recursive: true });
const TAM = { pc: [1440, 900], tableta: [820, 1180], movil: [390, 844] };

async function recorrer(nav, t) {
  const [width, height] = TAM[t], tactil = t !== "pc";
  let mal = 0;
  const di = (ok, que) => { if (!ok) mal++; console.log(`${ok ? "ok  " : "MAL "}${t}: ${que}`); };
  const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: tactil, isMobile: tactil, serviceWorkers: "block" });
  await ctx.addInitScript(() => addEventListener("unhandledrejection", (e) => console.error("PROMESA SIN CONTROLAR: " + (e.reason?.stack || e.reason))));
  const p = await ctx.newPage(), errores = [];
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  p.on("pageerror", (e) => /Clerk/.test(e.message) || errores.push("JS " + e.message.slice(0, 200)));
  p.on("console", (m) => m.type() === "error" && !/ERR_FAILED|Failed to load resource|WebGL|GPU stall|Clerk/i.test(m.text()) && errores.push("consola " + m.text().slice(0, 200)));
  p.on("response", (r) => r.status() >= 400 && errores.push(`${r.status()} ${r.url().slice(-80)}`));
  p.on("dialog", (d) => d.accept());
  p.setDefaultTimeout(15000);
  const foto = (n) => salida && p.screenshot({ path: `${salida}/${n}-${t}.jpg`, type: "jpeg", quality: 70 }).catch(() => {});
  const hash = () => p.evaluate(() => location.hash.slice(1));
  const en = (r) => p.waitForFunction((x) => location.hash.slice(1).split("?")[0] === x, r, { timeout: 8000 }).then(() => true, () => false);
  const pulsar = (l) => (tactil ? l.tap() : l.click());
  const paso = async (que, fn) => { try { await fn(); } catch (e) { di(false, `${que}: ${e.message.split("\n")[0].slice(0, 160)}`); await foto("fallo-" + que.replace(/\W+/g, "_")); } };

  await paso("acceso", async () => {
    await p.goto(base + "/ruta");
    // Aquí no hay red de fuera: el servicio de cuentas no llega nunca, como en algunas redes de China
    di(await p.getByText("No hemos podido comprobar tu sesión").waitFor({ timeout: 16000 }).then(() => true, () => false), "sin servicio de cuentas, avisa y ofrece salida");
    await foto("sin-cuentas");
    await p.goto(base + "/login?admin"); await p.waitForTimeout(1500);
    const abrir = p.getByRole("button", { name: /admin/i });
    if (await abrir.count()) await pulsar(abrir.first());
    await p.locator("input[autocomplete=username]").fill("admin");
    await p.locator("input[type=password]").fill("no-es-esta");
    await p.keyboard.press("Enter");
    di(await p.locator("[role=alert]").waitFor().then(() => true, () => false), "contraseña mala: avisa y deja reintentar");
    await foto("acceso");
  });
  await p.evaluate(() => { sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3)); });

  await paso("ruta", async () => {
    await p.goto(base + "/ruta"); await p.reload(); await p.waitForTimeout(5000);
    await foto("ruta");
    const clase = p.locator(".ruta-node-wrap.actual .path-node");
    await pulsar(clase); await p.waitForTimeout(900);
    di((await clase.getAttribute("aria-expanded")) === "true", "la clase actual se abre al tocarla");
    await foto("ruta-clase");
    if (t === "pc") { await p.keyboard.press("Escape"); await p.waitForTimeout(400); di((await clase.getAttribute("aria-expanded")) === "false", "Escape cierra la clase"); }
    else await p.goBack().catch(() => {});
    await p.waitForTimeout(600); di((await hash()).startsWith("/ruta"), "sigue en la Ruta");
    await p.evaluate(() => { location.hash = "#/ruta?nivel=B1"; }); await p.waitForTimeout(2500);
    di((await p.locator(".ruta-unit").count()) > 3, "cambia a B1"); await foto("ruta-B1");
  });

  await paso("menu", async () => {
    if (t === "movil") {
      const mas = p.locator(".m3-nav button, .mk34-nav button").last();
      await pulsar(mas); await p.waitForTimeout(700); await foto("mas");
      di((await p.locator("[role=dialog]:visible").count()) > 0, "se abre la hoja «Más»");
      await p.goBack(); await p.waitForTimeout(700);
      di(!(await p.locator("[role=dialog]:visible").count()) && (await hash()).startsWith("/ruta"), "«atrás» cierra la hoja sin salir de la Ruta");
    } else {
      if (t === "pc") await p.keyboard.press("Control+k"); else await pulsar(p.locator(".wkm-buscar"));
      await p.locator(".wkp input").fill("comida"); await p.waitForTimeout(300); await foto("buscador");
      di((await p.locator(".wkp__fila").count()) > 0, "el buscador encuentra «comida»");
      await p.keyboard.press("Enter"); await p.waitForTimeout(1800);
      di(/^\/(modulos|juegos|diccionarios)/.test(await hash()) && !(await p.locator(".wkp").count()), "Intro lleva a la unidad y cierra el buscador");
      await p.goBack(); di(await en("/ruta"), "«atrás» vuelve a la Ruta");
    }
  });

  await paso("ajustes", async () => {
    await p.evaluate(() => { location.hash = "#/ajustes"; }); await p.waitForTimeout(3000); await foto("ajustes");
    const s = p.locator("main [role=switch]").first(), antes = await s.getAttribute("aria-checked");
    await pulsar(s); await p.waitForTimeout(500);
    const luego = await s.getAttribute("aria-checked");
    await p.reload(); await p.waitForTimeout(2500);
    di(luego !== antes && (await p.locator("main [role=switch]").first().getAttribute("aria-checked")) === luego, "un ajuste cambiado sigue así al recargar");
  });

  await paso("diagnostico", async () => {
    await p.evaluate(() => { location.hash = "#/diagnostico"; });
    const seguir = p.locator(".de34d-lleno");
    await p.waitForFunction(() => { const b = document.querySelector(".de34d-lleno"); return b && !b.disabled; }, null, { timeout: 30000 });
    await foto("diagnostico"); await pulsar(seguir);
    for (let i = 0; i < 15; i++) {
      await p.waitForFunction((n) => document.querySelector(".de34d-num b")?.textContent === String(n) && document.querySelector(".de34d-opciones button:not(:disabled)"), i + 1);
      if (i === 5) {
        await p.reload();
        await p.waitForFunction(() => { const b = document.querySelector(".de34d-lleno"); return b && !b.disabled; }, null, { timeout: 30000 });
        await p.waitForTimeout(500);
        const texto = await seguir.innerText();
        di(/la 6 de 15/.test(texto), `al recargar a mitad se sigue donde estaba («${texto.replace(/\s+/g, " ").slice(0, 40)}»)`);
        await foto("diagnostico-recarga"); await pulsar(seguir);
        if (!/la 6 de 15/.test(texto)) return;
        await p.locator(".de34d-opciones button").first().waitFor();
      }
      if (i === 1) await foto("diagnostico-pregunta");
      await pulsar(p.locator(".de34d-opciones button").nth(i % 2));
      if (i === 1) { await p.waitForTimeout(250); await foto("diagnostico-respuesta"); }
    }
    await p.locator(".de34d-fin").waitFor({ timeout: 20000 }); await p.waitForTimeout(900); await foto("diagnostico-fin");
    di(true, "diagnóstico completo hasta el resultado");
  });

  await paso("mi-dele", async () => {
    await p.evaluate(() => { location.hash = "#/mi-dele"; }); await p.waitForTimeout(4500); await foto("mi-dele");
    di((await p.locator("main").last().innerText()).length > 200, "el panel enseña los datos del diagnóstico");
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(900); await foto("mi-dele-abajo");
  });
  await paso("datos rotos", async () => {
    await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/dele|espanol|wk_/.test(k)) localStorage.setItem(k, "{roto"); sessionStorage.setItem("wk_diagnostico_a_medias", "{roto"); });
    for (const r of ["/ruta", "/ajustes", "/mi-dele", "/diagnostico"]) {
      await p.evaluate((x) => { location.hash = "#" + x; }, r); await p.reload(); await p.waitForTimeout(2500);
      di(!(await p.locator(".wk-barrera").count()) && (await p.locator("main").last().innerText()).length > 60, `con el almacenamiento estropeado, ${r} se abre`);
    }
  });
  di(!errores.length, "sin errores" + errores.map((e) => "\n       " + e).join(""));
  await ctx.close();
  return mal;
}
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  let mal = 0;
  for (const t of Object.keys(TAM)) if (!solo || solo === t) mal += await recorrer(nav, t);
  await nav.close();
  console.log(mal ? `${mal} mal` : "todo bien"); process.exit(mal ? 1 : 0);
})();
