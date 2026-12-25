// Palabras (v38): recorre TODAS las palabras de las unidades con bloques: objeto cargado, texto que cabe, botones de 44, letra de 13, sin emojis; y prueba tocar, girar, arrastrar, teclado y lista.
// Uso: node scripts/calidad/palabras-bloques.cjs [--base http://127.0.0.1:5190/#] [--unidades 16] [--clases 1,2,3] [--tam 1440x900,…] [--sin-imagenes] [--foto CARPETA]
const { chromium } = require("playwright");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const base = arg("base", "http://127.0.0.1:5190/#"), sinImg = process.argv.includes("--sin-imagenes"), foto = arg("foto");
const us = arg("unidades", "16").split(","), cs = arg("clases", "1,2,3").split(","), tams = arg("tam", "1440x900,820x1180,390x844,844x390,360x640").split(",");
(async () => {
  const nav = await chromium.launch(); let mal = 0, n = 0;
  const cola = tams.flatMap((t) => us.flatMap((u) => cs.map((c) => [t, u, c])));
  const hilo = async () => {
    while (cola.length) {
      const [t, u, k] = cola.shift(), [w, h] = t.split("x").map(Number), movil = w < 900, fallos = [];
      const c = await nav.newContext({ viewport: { width: w, height: h }, isMobile: movil, hasTouch: movil, serviceWorkers: "block", reducedMotion: "reduce" });
      await c.addInitScript(() => { sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 3600e3); localStorage.setItem("ai-espanol:ver-traduccion", "0"); });
      const p = await c.newPage(); p.setDefaultTimeout(9000); p.on("pageerror", (e) => /clerk|sessionStorage/i.test(e.message) || fallos.push("error: " + e.message.slice(0, 120)));
      await p.route(/^https?:\/\/(?!127)/, (r) => r.abort()); if (sinImg) await p.route("**/theme/**", (r) => (r.request().resourceType() === "image" ? r.abort() : r.continue()));
      try {
        await p.goto(`${base}/modulos/modulo-${u}?clase=${k}&ver=palabras`); await p.waitForSelector(".un38p-bloque[data-viva]", { timeout: 40000 }); await p.waitForTimeout(900);
        const mira = () => p.evaluate((sinImg) => {
          const f = [], b = document.querySelector(".un38p-bloque[data-viva]"), pl = b.querySelector(".un38p-placa"), pal = pl.querySelector("b"), nom = pal.textContent, img = b.querySelector(".un38p-figura img"), R = document.querySelector(".un38p-rueda").getBoundingClientRect(), P = pl.getBoundingClientRect();
          if (pal.scrollWidth > pal.clientWidth + 1 || pal.offsetHeight + pal.offsetTop > pl.offsetHeight) f.push(`${nom}: no cabe en la placa`);
          const cs = getComputedStyle(pal), ctx = document.createElement("canvas").getContext("2d"); ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          for (const x of nom.split(/\s/)) if (ctx.measureText(x).width > pal.clientWidth + 2) f.push(`${nom}: «${x}» se parte`);
          if (P.left < R.left - 1 || P.right > R.right + 1 || P.bottom > R.bottom + 1) f.push(`${nom}: la placa se sale`);
          if (!sinImg && img && !img.naturalWidth) f.push(`${nom}: sin imagen`);
          for (const e of document.querySelectorAll(".un38p b, .un38p small, .un38p q")) if (e.offsetHeight && !e.closest(".un38p-tipos") && parseFloat(getComputedStyle(e).fontSize) < 13) f.push(`${nom}: letra pequeña`);
          if (document.querySelector('.un38p img[src*="/3d/"]')) f.push("queda un emoji");
          return { f, nom, letra: !img };
        }, sinImg);
        const total = Number((await p.locator(".un34u-pie__centro i").first().textContent()).replace("/", "")), letras = [];
        for (let j = 0; j < total; j++) {
          await p.waitForFunction((sin) => { const i = document.querySelector(".un38p-bloque[data-viva] .un38p-figura img"); return sin || !i || i.complete; }, sinImg);
          const r = await mira(); fallos.push(...r.f); if (r.letra) letras.push(r.nom);
          if (j < total - 1) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(40); }
        }
        fallos.push(...(await p.evaluate(() => [...document.querySelectorAll(".un38p button, .un34u-herramientas button, .un34u-pie button")].filter((b) => b.offsetWidth && !b.closest("[inert]") && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => `botón ${b.className || b.textContent}: ${b.offsetWidth}×${b.offsetHeight}`))));
        if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fallos.push("se desborda a lo ancho");
        // girar, volver, arrastrar
        const viva = () => p.locator(".un38p-bloque[data-viva] .un38p-placa b").textContent();
        await p.locator(".un38p-girar.delante").click(); await p.waitForTimeout(150);
        if (!(await p.locator(".un38p-bloque[data-viva] .un38p-dorso strong").isVisible())) fallos.push("el dorso no se ve");
        await p.locator(".un38p-bloque[data-viva] .un38p-dorso .un38p-girar").click(); await p.waitForTimeout(100);
        const antes = await viva(), q = await p.locator(".un38p-rueda").boundingBox(), y = q.y + q.height * 0.35, x = q.x + q.width * 0.35;
        await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 90, y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(150);
        if ((await viva()) === antes) fallos.push("arrastrar no pasa de palabra");
        await p.locator(".un38p-bloque[data-viva] .un38p-frente").dblclick(); await p.waitForTimeout(150);
        if (await p.locator(".un38p-girar.delante").count()) fallos.push("dos toques no giran el bloque");
        const seg = p.locator(".un34u-herramientas .un34u-seg button").nth(1); if (await seg.count()) await seg.click();
        await p.waitForTimeout(200); if ((await p.locator(".un38p-teclas li").count()) !== total) fallos.push("la lista no está completa");
        await p.locator(".un34u-trad").click(); await p.waitForTimeout(150); if (!(await p.locator(".un38p-teclas .zhx").first().isVisible())) fallos.push("«Traducción» no enseña el chino");
        if (foto) await p.screenshot({ path: `${foto}/bloques-${u}-${k}-${t}.jpg`, type: "jpeg", quality: 82 });
        console.log(fallos.length ? "FALLA" : "ok   ", t, `unidad ${u} clase ${k}`, `${total} palabras`, !sinImg && letras.length ? `con letra: ${letras.join(", ")}` : "", [...new Set(fallos)].join(" · "));
      } catch (e) { fallos.push(e.message.slice(0, 160)); console.log("FALLA", t, u, k, fallos.join(" · ")); }
      n++; mal += fallos.length ? 1 : 0; await c.close();
    }
  };
  await Promise.all([hilo(), hilo(), hilo()]); await nav.close(); console.log(`${n - mal} de ${n} bien`); process.exit(mal ? 1 : 0);
})();
