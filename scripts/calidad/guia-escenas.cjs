// Abre la guía de las 90 unidades (las dos o tres clases de cada una) y comprueba sus escenas: que cargan sin errores, que nada se desborda,
// que los botones miden 44 px, que la letra no baja de 13 y que no queda ningún emoji.
// Uso: node scripts/calidad/guia-escenas.cjs [--base URL] [--tam pc|tableta|movil|apaisado] [--unidades 5,30,55] [--hilos 5]
const { chromium } = require("playwright");
const op = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const BASE = op("--base", "http://127.0.0.1:5190/#"), TAM = { pc: [1440, 900], tableta: [820, 1180], movil: [390, 844], apaisado: [844, 390] };
const t = op("--tam", "movil"), [width, height] = TAM[t], tactil = t !== "pc";
const cola = op("--unidades") ? op("--unidades").split(",").map(Number) : Array.from({ length: 90 }, (_, i) => i + 1);
const cuenta = {}, avisos = [];
(async () => {
  const nav = await chromium.launch();
  const hilo = async () => {
    const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: tactil, isMobile: tactil, serviceWorkers: "block", reducedMotion: "reduce" });
    await ctx.addInitScript(() => { if (location.protocol === "about:") return; sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 3600e3); });
    const p = await ctx.newPage();
    let u = 0;
    await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    p.on("pageerror", (e) => /clerk/i.test(e.message) || avisos.push(`${u}: JS ${e.message.slice(0, 160)}`));
    p.on("console", (m) => m.type() === "error" && !/ERR_|Failed to load|clerk|WebGL/i.test(m.text()) && avisos.push(`${u}: consola ${m.text().slice(0, 160)}`));
    p.on("response", (r) => r.status() === 404 && avisos.push(`${u}: falta ${r.url()}`));
    while (cola.length) {
      u = cola.shift();
      for (let c = 1; c <= 4; c++) {
        await p.goto("about:blank");
        await p.goto(`${BASE}/modulos/modulo-${u}?clase=${c}&ver=guia`, { waitUntil: "domcontentloaded" });
        try { await p.waitForSelector(".un38g-punto", { timeout: c === 1 ? 30000 : 6000 }); } catch { if (c === 1) avisos.push(`${u}: no abre la guía`); break; }
        await p.waitForTimeout(250);
        // Abiertos los cajones y con la forma más larga de cada verbo, que es cuando menos cabe
        await p.evaluate(() => {
          document.querySelectorAll("[data-acto=gabinete] .un38g-cajones button").forEach((b) => b.click());
          document.querySelectorAll("[data-acto=baston] .un38g-teclas[data-n='6'] button:nth-child(5)").forEach((b) => b.click());
        });
        await p.waitForTimeout(500);
        const r = await p.evaluate(() => {
          const out = [], actos = {}, hoja = document.querySelector(".un34g-rollo").getBoundingClientRect(), punto = document.querySelector(".un38g-punto").textContent;
          const ve = (e) => { const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
          if (document.documentElement.scrollWidth > innerWidth + 1) out.push("la página se desborda");
          document.querySelectorAll("[data-acto]").forEach((A) => {
            const n = A.dataset.acto; actos[n] = (actos[n] || 0) + 1;
            A.querySelectorAll("button, [role=slider]").forEach((b) => { const q = b.getBoundingClientRect(); if (q.width && (q.width < 43.5 || q.height < 43.5)) out.push(`${n}: botón de ${Math.round(q.width)}x${Math.round(q.height)} «${b.textContent.slice(0, 20)}»`); });
            A.querySelectorAll("b, em, i, p, strong, button, small, span").forEach((e) => {
              const txt = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.data.trim()).join("");
              if (!txt || !ve(e)) return;
              const q = e.getBoundingClientRect();
              if (!e.closest(".un38g-tira") && (q.right > hoja.right + 2 || q.left < hoja.left - 2)) out.push(`${n}: se sale «${txt.slice(0, 26)}»`);
              if (parseFloat(getComputedStyle(e).fontSize) < 12.9) out.push(`${n}: letra de ${getComputedStyle(e).fontSize} «${txt.slice(0, 20)}»`);
              if (e.scrollWidth > e.clientWidth + 3 && e.clientWidth && getComputedStyle(e).display !== "inline") out.push(`${n}: no cabe «${txt.slice(0, 26)}»`);
              if (e.closest(".un38g-fuera, .un38g-farol") && getComputedStyle(e).display === "grid") { const z = document.createRange(); z.selectNodeContents(e); const w = z.getBoundingClientRect(); if (w.width > q.width + 1 || w.height > q.height + 3) out.push(`${n}: no cabe «${txt.slice(0, 30)}» (${Math.round(w.width)}x${Math.round(w.height)} en ${Math.round(q.width)}x${Math.round(q.height)})`); }
              if (e.scrollHeight > e.clientHeight + 5 && e.clientHeight && getComputedStyle(e).display === "grid") out.push(`${n}: no cabe de alto «${txt.slice(0, 26)}»`);
            });
          });
          if (/\p{Extended_Pictographic}/u.test(document.querySelector(".un34g-hoja").textContent.replace(/[©®™↔→←↑↓✓✗]/g, "")) || document.querySelector(".un34g-hoja [class*=emoji], .un34g-hoja img[src*=emoji]")) out.push("queda un emoji");
          return { out, actos, punto };
        });
        // Si la clase no existe, la app vuelve a la primera
        if (c > 1 && r.punto === hilo["p" + u]) break;
        if (c === 1) hilo["p" + u] = r.punto;
        for (const [k, v] of Object.entries(r.actos)) cuenta[k] = (cuenta[k] || 0) + v;
        [...new Set(r.out)].forEach((x) => avisos.push(`${u}.${c}: ${x}`));
      }
    }
    await ctx.close();
  };
  await Promise.all(Array.from({ length: +op("--hilos", 5) }, hilo));
  await nav.close();
  console.log(t, JSON.stringify(cuenta), avisos.length ? `\n${avisos.length} avisos:\n${avisos.join("\n")}` : "todo bien");
  process.exitCode = avisos.length ? 1 : 0;
})();
