// Diálogos (el teatro) y Examen (la puerta imperial): todo carga, nada se sale ni se corta, botones de 44 px, letra de 13 px, sin emojis; el telón cambia de escena, el diálogo se abre y el examen empieza y da la nota.
// Uso: node scripts/calidad/teatro-salas.cjs [--base http://127.0.0.1:5190/#] [--unidades 5,30,55,75|todas] [--clases 1] [--tam 1440x900,…] [--sin-imagenes] [--sin-webgl] [--movimiento] [--solo-mirar] [--foto CARPETA]
const { chromium } = require("playwright");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, hay = (n) => process.argv.includes("--" + n);
const base = arg("base", "http://127.0.0.1:5190/#"), sinImg = hay("sin-imagenes"), foto = arg("foto");
const us = arg("unidades", "5,30,55,75") === "todas" ? Array.from({ length: 90 }, (_, i) => String(i + 1)) : arg("unidades", "5,30,55,75").split(","), cl = arg("clases", "1").split(","), tams = arg("tam", "1440x900,820x1180,390x844,844x390,360x640").split(",");
const repasa = ([caja, sinImg]) => {
  const f = [], W = innerWidth, r0 = document.querySelector(caja);
  for (const b of r0.querySelectorAll("button, a")) {
    const r = b.getBoundingClientRect(), n = b.textContent.trim().slice(0, 24);
    if (!b.offsetParent) continue; // con una sola escena el programa va oculto
    if (r.width < 44 || r.height < 44) f.push(`${n}: botón ${Math.round(r.width)}×${Math.round(r.height)}`);
    if (r.left < -1 || r.right > W + 1) f.push(`${n}: se sale`);
    for (const e of b.querySelectorAll("b, small, em, i[lang], span[lang]")) { const q = e.getBoundingClientRect(); if (!q.height || e.closest(".un38d-titulo > span")?.offsetWidth === 1) continue; if (q.left < r.left - 1 || q.right > r.right + 1 || q.bottom > r.bottom + 1) f.push(`${n}: texto fuera («${e.textContent.slice(0, 18)}»)`); if (parseFloat(getComputedStyle(e).fontSize) < 13) f.push(`${n}: letra pequeña`); }
  }
  if (!sinImg) for (const i of r0.querySelectorAll("img")) if (i.complete && !i.naturalWidth) f.push("no carga " + i.getAttribute("src"));
  if (r0.querySelector("img[src*=emoji]") || /\p{Extended_Pictographic}/u.test(r0.textContent)) f.push("queda un emoji");
  const h = r0.querySelector(".un38d-titulo > span"), m = r0.querySelector(".un38d-titulo"); if (h && h.offsetHeight > m.offsetHeight + 2) f.push(`el título no cabe en el tablero (${h.offsetHeight} de ${m.offsetHeight})`);
  if (getComputedStyle(r0).overflowX !== "clip" && r0.scrollWidth > r0.clientWidth + 1) f.push("desborda a lo ancho");
  return f;
};
// --aprueba: marca la respuesta buena, que la pregunta lleva en sus datos de React
const contesta = async (p) => {
  const q = await p.evaluate(() => { const e = document.querySelector(".xm-options button, .xm-input"); let f = e[Object.keys(e).find((k) => k.startsWith("__reactFiber"))]; while (f && !f.memoizedProps?.question) f = f.return; return { n: f.memoizedProps.question.correcta, t: f.memoizedProps.question.respuesta }; });
  if (await p.locator(".xm-options button").count()) await p.locator(".xm-options button").nth(q.n).click(); else await p.locator(".xm-input").first().fill(q.t);
};
(async () => {
  const nav = await chromium.launch({ args: hay("sin-webgl") ? ["--disable-gpu", "--disable-3d-apis"] : ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }); let mal = 0, n = 0;
  const cola = tams.flatMap((t) => us.flatMap((u) => cl.map((k) => [t, u, k])));
  const hilo = async () => {
    while (cola.length) {
      const [t, u, k] = cola.shift(), [w, h] = t.split("x").map(Number), movil = w < 900, fallos = [];
      const c = await nav.newContext({ viewport: { width: w, height: h }, isMobile: movil, hasTouch: movil, serviceWorkers: "block", reducedMotion: hay("movimiento") ? "no-preference" : "reduce" });
      await c.addInitScript(() => { try { sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 3600e3); } catch {} });
      const p = await c.newPage(); p.on("pageerror", (e) => /clerk/i.test(e.message) || fallos.push("error: " + e.message.slice(0, 120))); p.on("dialog", (d) => d.accept());
      await p.route(/^https?:\/\/(?!127)/, (r) => r.abort()); if (sinImg) await p.route(/\.(webp|png|jpg)/, (r) => (r.request().resourceType() === "image" ? r.abort() : r.continue()));
      const espera = (ms) => p.waitForTimeout(hay("movimiento") ? ms : Math.min(ms, 500)), retrata = (x) => foto && p.screenshot({ path: `${foto}/${x}-${u}-${t}.jpg`, type: "jpeg", quality: 82 });
      try {
        await p.goto(`${base}/modulos/modulo-${u}?clase=${k}&ver=dialogos`); await p.waitForSelector(".un38d-sala", { timeout: 40000 }); await espera(2600);
        fallos.push(...(await p.evaluate(repasa, [".un38d-sala", sinImg])).map((x) => "diálogos: " + x)); await retrata("dialogos");
        const prog = p.locator(".un38d-programa button"), num = await prog.count();
        for (let i = 0; i < num; i++) {
          if ((await prog.nth(i).getAttribute("aria-pressed")) === "true") continue;
          await prog.nth(i).click(); await espera(2400); const tit = await prog.nth(i).locator("b").textContent();
          if ((await p.locator(".un38d-titulo b").textContent()) !== tit || !(await p.locator(".un38d-caja[data-abierto]").count())) fallos.push("el telón no cambia de escena");
          fallos.push(...(await p.evaluate(repasa, [".un38d-sala", sinImg])).filter((x) => /título|carga/.test(x)).map((x) => `«${tit}»: ${x}`));
        }
        if (!hay("solo-mirar") && (await p.locator(".un38d-caja").count())) { await p.locator(".un38d-caja").click(); await p.waitForSelector(".un34-escena", { timeout: 6000 }); await espera(1500); if (!(await p.locator(".un34-escena > .un38d-telon[data-abierto]").count())) fallos.push("el telón no se abre en la escena"); await retrata("escena"); }
        await p.goto("about:blank"); await p.goto(`${base}/modulos/modulo-${u}?clase=${k}&ver=examen`); await p.waitForSelector(".un38d-sellos", { timeout: 40000 }); await espera(2000);
        fallos.push(...(await p.evaluate(repasa, [".un38d-examen", sinImg])).map((x) => "examen: " + x)); await retrata("examen");
        if (!hay("solo-mirar")) {
          for (const s of [".un38d-sellos", ".un38d-inciensos"]) { await p.locator(s + " button").last().click(); await p.locator(s + " button").first().click(); }
          await p.locator(".un34u-pie .un34u-btn").last().click(); await p.waitForSelector(".xm-root", { timeout: 15000 });
          for (let i = 0; i < 40; i++) {
            if (hay("aprueba")) await contesta(p); else if (await p.locator(".xm-options button").count()) await p.locator(".xm-options button").first().click(); else if (await p.locator(".xm-input").count()) await p.locator(".xm-input").first().fill("hola");
            if (await p.locator(".xm-q-foot .primary").count()) break; await p.locator(".xm-q-foot .gold").click();
          }
          await p.locator(".xm-q-foot .primary").click(); await p.waitForSelector(".un38d-nota", { timeout: 6000 }); await espera(2600); await p.locator(".un38d-nota").scrollIntoViewIfNeeded(); await retrata("nota");
          fallos.push(...(await p.evaluate(repasa, [".un38d-nota", sinImg])).map((x) => "nota: " + x), ...(await p.evaluate(() => { const c = document.querySelector(".un38d-placa__txt"), f = []; if (c.scrollHeight > c.clientHeight + 2) f.push(`nota: el texto no cabe en la placa (${c.scrollHeight} de ${c.clientHeight})`); return f; })));
        }
      } catch (e) { fallos.push("no llega al final: " + e.message.split("\n")[0].slice(0, 140)); }
      n++; mal += fallos.length ? 1 : 0; if (fallos.length || us.length < 20) console.log(fallos.length ? "FALLA" : "ok   ", t, `unidad ${u}, clase ${k}`, [...new Set(fallos)].join(" · ")); await c.close();
    }
  };
  await Promise.all([hilo(), hilo(), hilo()]); await nav.close(); console.log(`${n - mal} de ${n} bien`); process.exit(mal ? 1 : 0);
})();
