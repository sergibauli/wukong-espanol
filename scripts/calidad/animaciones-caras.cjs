// Animaciones que no puede llevar la gráfica sola: con una sola en marcha, el hilo principal rehace los estilos 60 veces
// por segundo (en un móvil, un tercio del procesador sin que nadie toque nada).
// Uso: node scripts/calidad/animaciones-caras.cjs [--base URL] [--todo] /ruta …   (--todo: también las que acaban solas)
// Lista las que se mueven sin fin y están dentro de un SVG o cambian algo que no es transform/opacity.
const { chromium } = require("playwright");
const arg = process.argv.slice(2), i = arg.indexOf("--base"), base = i < 0 ? "http://127.0.0.1:5200/#" : arg.splice(i, 2)[1];
const todo = arg.includes("--todo"), rutas = arg.filter((a) => a.startsWith("/"));
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const ruta of rutas) for (const [t, width, height] of [["movil", 390, 844], ["pc", 1440, 900]]) {
    const ctx = await nav.newContext({ viewport: { width, height }, isMobile: t === "movil", hasTouch: t === "movil", serviceWorkers: "block" });
    if (!/^\/(login|sign-in)?$/.test(ruta)) await ctx.addInitScript(() => { sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3)); });
    const p = await ctx.newPage();
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await p.goto(base + ruta); await p.waitForTimeout(7000);
    const caras = await p.evaluate((todo) => {
      const n = {};
      for (const a of document.getAnimations()) {
        const e = a.effect, el = e?.target;
        if (a.playState !== "running" || !el || (!todo && e.getComputedTiming().iterations !== Infinity) || !el.checkVisibility()) continue;
        const props = [...new Set(e.getKeyframes().flatMap((k) => Object.keys(k)))].filter((k) => !/^(offset|easing|composite|computedOffset)$/.test(k));
        const dentroSvg = el.ownerSVGElement, raras = props.filter((k) => !/^(transform|opacity|translate|scale|rotate|filter|backdropFilter)$/.test(k));
        if (!dentroSvg && !raras.length) continue;
        const clave = `${a.animationName || "api"} [${props}] ${el.tagName}.${el.getAttribute("class") || ""}${e.pseudoElement || ""} en .${(el.ownerSVGElement?.parentElement || el.parentElement)?.getAttribute("class")}`;
        n[clave] = (n[clave] || 0) + 1;
      }
      return n;
    }, todo);
    console.log(`${ruta} ${t}: ${Object.keys(caras).length ? "" : "ninguna"}`);
    for (const [k, v] of Object.entries(caras)) console.log(`   ${v}× ${k}`);
    await ctx.close();
  }
  await nav.close();
})();
