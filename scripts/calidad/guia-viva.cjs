// La guía que se toca (v38), usada como un alumno: arrastrar y tocar cuentas, teclado, lista, reto, género y la «y».
// Uso: node scripts/calidad/guia-viva.cjs [--base URL] [--solo pc|tableta|movil|apaisado] [--salida DIR]
const { chromium } = require("playwright");
const fs = require("fs");
const op = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const BASE = op("--base", "http://127.0.0.1:5190/#"), dir = op("--salida"), solo = op("--solo");
if (dir) fs.mkdirSync(dir, { recursive: true });
const TAM = { pc: [1440, 900], tableta: [820, 1180], movil: [390, 844], apaisado: [844, 390] };
let malas = 0;
async function una(nav, t) {
  const [width, height] = TAM[t], tactil = t !== "pc", fallos = [];
  const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: tactil, isMobile: tactil, serviceWorkers: "block" });
  await ctx.addInitScript(() => { sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 3600e3); });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  p.on("pageerror", (e) => /clerk/i.test(e.message) || fallos.push("JS " + e.message.slice(0, 200)));
  p.on("console", (m) => m.type() === "error" && !/ERR_FAILED|Failed to load|clerk|WebGL/i.test(m.text()) && fallos.push("consola " + m.text().slice(0, 200)));
  const es = (que, a, b) => a !== b && fallos.push(`${que}: sale «${a}», esperaba «${b}»`);
  const foto = (n) => (dir ? p.screenshot({ path: `${dir}/${t}-${n}.jpg`, type: "jpeg", quality: 82 }) : null);
  try {
    await p.goto(`${BASE}/modulos/modulo-5?ver=guia`, { waitUntil: "domcontentloaded" });
    const A = p.locator('[data-acto="abaco"]').first();
    await A.waitFor({ timeout: 30000 });
    await p.waitForTimeout(2500);
    await foto("1-abaco");
    const dicho = async (L = A) => (await L.locator(".un38g-tablilla > b").allInnerTexts()).join("|");
    const cuenta = (v, i) => A.locator(".un38g-varilla").nth(v).locator("i").nth(i);
    es("al abrir", await dicho(), "treinta|y|dos");
    await cuenta(1, 4).click(); es("tocar la 3.ª de unidades", await dicho(), "treinta|y|tres");
    // Arrastrar hacia abajo una de las de arriba: +5
    await cuenta(1, 1).scrollIntoViewIfNeeded();
    const r = await cuenta(1, 1).boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2 + 26, { steps: 4 }); await p.mouse.up();
    es("bajar una de 5", await dicho(), "treinta|y|ocho");
    await A.locator(".un38g-varilla").nth(0).focus(); await p.keyboard.press("ArrowDown"); es("flecha abajo en decenas", await dicho(), "veinti|ocho");
    await p.waitForTimeout(700); await foto("2-soldado");
    await p.locator('[data-numero="100"]').first().click(); es("tocar 100 en la lista", await dicho(), "cien");
    if ((await A.locator(".un38g-varilla").count()) !== 3) fallos.push("con 100 no aparece la varilla de centenas");
    await p.locator('.un38g-papel [data-numero="24"]').click(); es("tocar 24 en la hoja", await dicho(), "veinti|cuatro");
    // Reto entero
    await A.getByRole("button", { name: /^Reto/ }).click();
    for (let k = 0; k < 3; k++) {
      const pide = await dicho();
      const D = { veinti: 2, treinta: 3, cuarenta: 4, cincuenta: 5, sesenta: 6, setenta: 7, ochenta: 8, noventa: 9 }, U = "uno dos tres cuatro cinco seis siete ocho nueve".split(" ");
      const q = pide.split("|"), d = D[q[0]], u = U.indexOf(q.at(-1).normalize("NFD").replace(/\p{M}/gu, "")) + 1;
      for (const [v, meta] of [[0, d], [1, u]]) for (let z = 0; z < 12; z++) {
        const V = A.locator(".un38g-varilla").nth(v), ahora = Number(await V.getAttribute("aria-valuenow"));
        if (ahora === meta) break;
        await V.focus(); await p.keyboard.press(ahora < meta ? "ArrowUp" : "ArrowDown");
      }
      if (!(await A.getAttribute("data-reto").then((x) => x === "bien"))) fallos.push(`reto ${k + 1} (${pide}) no se da por bueno`);
      if (!k) await foto("3-reto");
      await p.waitForTimeout(2100);
    }
    if (!(await A.innerText()).includes("Reto superado")) fallos.push("el reto no termina");
    await A.getByRole("button", { name: /Salir/ }).click();
    // Género
    const G = p.locator('[data-acto="genero"]'); await G.scrollIntoViewIfNeeded();
    es("género al abrir", await dicho(G), "veinti|ún|libros");
    await G.getByRole("button", { name: /manzanas/ }).click(); await G.getByRole("button", { name: "31" }).click();
    es("31 manzanas", await dicho(G), "treinta|y|una|manzanas"); await p.waitForTimeout(1100); await foto("4-genero");
    // Cien → ciento
    const C = p.locator('[data-acto="abaco"]').nth(1); await C.scrollIntoViewIfNeeded(); es("cien", await dicho(C), "cien");
    await C.getByRole("button", { name: /Uno más/ }).click(); es("ciento uno", await dicho(C), "ciento|uno"); await p.waitForTimeout(700); await foto("5-cien");
    // La «y»: fallar y acertar los cuatro
    const Y = p.locator('[data-acto="y"]'); await Y.scrollIntoViewIfNeeded();
    await Y.getByRole("button", { name: /No lleva/ }).click();
    if (!(await Y.locator('[data-tono="mal"]').count())) fallos.push("la «y»: el fallo no se explica");
    const hueco = (i) => Y.locator(".un38g-hueco").nth(i).click();
    await hueco(0); es("32", await dicho(Y), "treinta|y|dos"); await Y.getByRole("button", { name: /Otro/ }).click();
    await hueco(0); await p.waitForTimeout(400); await foto("6-y-mal"); await Y.getByRole("button", { name: /No lleva/ }).click(); es("120", await dicho(Y), "ciento|veinte"); await Y.getByRole("button", { name: /Otro/ }).click();
    await Y.getByRole("button", { name: /No lleva/ }).click(); es("28", await dicho(Y), "veinti|ocho"); await Y.getByRole("button", { name: /Otro/ }).click();
    await hueco(1); es("145", await dicho(Y), "ciento|cuarenta|y|cinco"); await p.waitForTimeout(600); await foto("7-y-bien");
    // Medidas
    fallos.push(...(await p.evaluate((tactil) => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push("la página se desborda");
      const hoja = document.querySelector(".un34g-rollo").getBoundingClientRect();
      for (const e of document.querySelectorAll(".un34g-hoja *")) {
        const r = e.getBoundingClientRect();
        if (r.width && e.matches("button") && !e.matches(".un34g-voz") && tactil && (r.width < 43.5 || r.height < 43.5)) out.push(`táctil ${Math.round(r.width)}×${Math.round(r.height)}: ${e.innerText.slice(0, 20)}`);
        if (r.width && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) {
          if (parseFloat(getComputedStyle(e).fontSize) < 13) out.push(`letra pequeña: ${e.innerText.slice(0, 20)}`);
          if (r.right > hoja.right + 1 || r.left < hoja.left - 1) out.push(`se sale: ${e.innerText.slice(0, 24)}`);
          const b = e.closest("button"); if (b) { const q = b.getBoundingClientRect(); if (r.right > q.right + 1 || r.left < q.left - 1) out.push(`no cabe en su botón: ${e.innerText.slice(0, 24)}`); }
        }
      }
      return [...new Set(out)].slice(0, 12);
    }, tactil)));
  } catch (e) { fallos.push("SE PARA: " + e.message.slice(0, 260)); }
  if (fallos.length) malas++;
  console.log(`${fallos.length ? "MAL" : "ok "} ${t}${fallos.map((x) => "\n     " + x).join("")}`);
  await ctx.close();
}
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all(Object.keys(TAM).filter((t) => !solo || t === solo).map((t) => una(nav, t)));
  await nav.close();
  process.exit(malas ? 1 : 0);
})();
