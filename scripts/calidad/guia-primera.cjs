// Al abrir la guía en el teléfono, ¿se ven enteros los mandos de la primera escena sin bajar? Mide el último botón de cada unidad y la barra de abajo.
// Uso: node scripts/calidad/guia-primera.cjs [--base URL] [--tam 390x844,360x640] [--unidades 5,30,55]
const { chromium } = require("playwright");
const op = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const BASE = op("--base", "http://127.0.0.1:5190/#"), us = op("--unidades") ? op("--unidades").split(",").map(Number) : Array.from({ length: 90 }, (_, i) => i + 1);
(async () => {
  const nav = await chromium.launch();
  let malas = 0;
  for (const tam of op("--tam", "390x844,360x640").split(",")) {
    const [width, height] = tam.split("x").map(Number), cola = [...us], sal = [];
    const hilo = async () => {
      const ctx = await nav.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
      await ctx.addInitScript(() => { if (location.protocol === "about:") return; sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 3600e3); });
      const p = await ctx.newPage();
      await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
      while (cola.length) {
        const u = cola.shift();
        await p.goto("about:blank");
        await p.goto(`${BASE}/modulos/modulo-${u}?clase=1&ver=guia`, { waitUntil: "domcontentloaded" });
        await p.waitForSelector(".un38g-punto", { timeout: 40000 });
        await p.waitForTimeout(400);
        sal.push(await p.evaluate((u) => {
          const A = document.querySelector("[data-acto]"), R = document.querySelector(".un34g-rollo").getBoundingClientRect();
          if (!A) return { u };
          const m = A.querySelector(".un38g-mandos"), b = [...A.querySelectorAll("button")].at(-1), z = (m && m.getBoundingClientRect().height ? m : b).getBoundingClientRect();
          return { u, tipo: A.dataset.acto, arriba: Math.round(A.getBoundingClientRect().top), mandos: Math.round(Math.max(z.bottom, 0)), barra: Math.round(R.bottom), alto: Math.round(A.getBoundingClientRect().height), primera: A.closest(".un38g-punto") === document.querySelector(".un38g-punto") && !A.closest("section")?.previousElementSibling?.matches("section") };
        }, u));
      }
      await ctx.close();
    };
    await Promise.all([hilo(), hilo(), hilo()]);
    const mal = sal.filter((x) => x.tipo && x.mandos > x.barra).sort((a, b) => a.u - b.u);
    malas += mal.length;
    console.log(tam, `${sal.length - mal.length} de ${sal.length} con los mandos a la vista`);
    mal.forEach((x) => console.log(`  ${x.u} ${x.tipo}: escena en ${x.arriba} (${x.alto} de alto), mandos hasta ${x.mandos}, barra en ${x.barra}${x.primera ? "" : " (no es el primer apartado)"}`));
  }
  await nav.close();
  process.exitCode = malas ? 1 : 0;
})();
