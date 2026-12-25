// Lecciones y Práctica: los tesoros cargan, nada se sale ni se corta, los botones miden 44 px, encender y apagar cambia la cuenta y la lección se abre.
// Uso: node scripts/calidad/tesoros-salas.cjs [--base http://127.0.0.1:5190/#] [--unidades 5,30,55,75] [--tam 1440x900,…] [--sin-imagenes] [--foto CARPETA]
const { chromium } = require("playwright");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const base = arg("base", "http://127.0.0.1:5190/#"), sinImg = process.argv.includes("--sin-imagenes"), foto = arg("foto");
const us = arg("unidades", "5,30,55,75").split(","), tams = arg("tam", "1440x900,820x1180,390x844,844x390,360x640").split(",");
(async () => {
  const nav = await chromium.launch(); let mal = 0, n = 0;
  const cola = tams.flatMap((t) => us.map((u) => [t, u]));
  const hilo = async () => {
    while (cola.length) {
      const [t, u] = cola.shift(), [w, h] = t.split("x").map(Number), movil = w < 900, fallos = [];
      const c = await nav.newContext({ viewport: { width: w, height: h }, isMobile: movil, hasTouch: movil, serviceWorkers: "block", reducedMotion: "reduce" });
      await c.addInitScript(() => { sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 3600e3); });
      const p = await c.newPage(); p.on("pageerror", (e) => /clerk|sessionStorage/i.test(e.message) || fallos.push("error: " + e.message.slice(0, 120)));
      await p.route(/^https?:\/\/(?!127)/, (r) => r.abort()); if (sinImg) await p.route(/\.webp/, (r) => r.abort());
      for (const [ver, caja] of [["practica", ".un38s-nichos"], ["lecciones", ".un38s-lecciones"]]) {
        await p.goto("about:blank"); await p.goto(`${base}/modulos/modulo-${u}?clase=1&ver=${ver}`); await p.waitForSelector(caja + " button:not([disabled])", { timeout: 40000 }); await p.waitForTimeout(900);
        fallos.push(...(await p.evaluate(([caja, sinImg]) => {
          const f = [], W = innerWidth;
          for (const b of document.querySelectorAll(caja + " button")) {
            const r = b.getBoundingClientRect(), nom = b.querySelector("b").textContent, img = b.querySelector("img");
            if (r.width < 44 || r.height < 44) f.push(`${nom}: botón ${Math.round(r.width)}×${Math.round(r.height)}`);
            if (r.left < -1 || r.right > W + 1) f.push(`${nom}: se sale`);
            if (!sinImg && !img.naturalWidth) f.push(`${nom}: sin imagen`);
            for (const e of b.querySelectorAll("b, small, em")) { if (!e.offsetHeight) continue; if (e.scrollWidth > e.clientWidth + 1) f.push(`${nom}: texto cortado`); if (parseFloat(getComputedStyle(e).fontSize) < 13) f.push(`${nom}: letra pequeña`); }
          }
          if (document.querySelector(caja + " img[src*=emoji]")) f.push("queda un emoji");
          return f;
        }, [caja, sinImg])));
        if (foto) await p.screenshot({ path: `${foto}/${ver}-${u}-${t}.jpg`, type: "jpeg", quality: 82 });
        const cuenta = () => p.locator(".un34u-pista b").first().textContent();
        if (ver === "practica") {
          const a = await cuenta(), b = p.locator(caja + " button").first(); await b.click(); const d = await cuenta(); await b.click();
          if (a === d || (await cuenta()) !== a) fallos.push("encender y apagar no cambia la cuenta");
        } else { await p.locator(caja + " button").first().click(); await p.waitForTimeout(1200); if (await p.locator(caja).count() && !(await p.locator("[role=dialog], .lp22, [class*=leccion]").count())) fallos.push("la lección no se abre"); }
      }
      n++; mal += fallos.length ? 1 : 0; console.log(fallos.length ? "FALLA" : "ok   ", t, "unidad", u, fallos.join(" · ")); await c.close();
    }
  };
  await Promise.all([hilo(), hilo(), hilo()]); await nav.close(); console.log(`${n - mal} de ${n} bien`); process.exit(mal ? 1 : 0);
})();
