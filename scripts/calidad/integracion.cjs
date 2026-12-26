// Prueba de integración y de velocidad de las rutas, en PC y móvil, sobre la web compilada.
// Uso: node scripts/calidad/integracion.cjs [--salida DIR] [--solo pc|movil] [--hilos 3] [--clics 8] [--base URL] [--sin-gl] sección… | /ruta…
// Servidor: scripts/calidad/servidor-compilado.sh. Los ms son de CPU del hilo principal (threadTicks): no cambian
// apenas porque corran varias páginas a la vez. En móvil ×4, como un teléfono modesto. Sin argumentos lista las secciones.
const { chromium } = require("playwright");
const fs = require("fs");
const SECCIONES = {
  marco: ["/", "/login", "/sign-in", "/ruta", "/ajustes", "/mi-dele", "/diagnostico"],
  unidades: ["/modulos", "/modulos/modulo-1", "/modulos/modulo-30", "/modulos/modulo-75", "/clase"],
  dele: ["/oficial", "/oficial/A2", "/oficial/A2/1", "/oficial/B2/1", "/examenes", "/examenes-nivel/A1", "/examinador-oral", "/audicion", "/examenes/generador"],
  herramientas: ["/diccionarios", "/memoria", "/gramatica", "/consejos", "/ayudas", "/generador", "/tutor-voz", "/tv", "/videos", "/pronunciacion", "/pronunciacion/templo"],
  juegosA: ["/juegos", "/juegos/ruleta", "/juegos/ahorcado", "/juegos/memory", "/juegos/sopa", "/juegos/scramble", "/juegos/kahoot", "/juegos/uno", "/enjambre", "/promo"],
  juegosB: ["dragon-jade", "fichas-palacio", "brisca", "viaje-mono", "pincel-magico", "pinball-dragon", "turbo-kart", "mapa-mental", "teatro", "palacio-palabras"].flatMap((j) => ["/juegos/" + j, `/juegos/${j}?m=3&clase=1`]),
};
// Límites: bloqueo = parte de las tareas largas por encima de 50 ms al cargar; reposo y scroll = % del hilo principal ocupado
const LIMITE = { bloqueo: 1500, reposo: 45, desborde: 0 };
const arg = process.argv.slice(2);
const opcion = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : arg.splice(i, 2)[1]; };
const salida = opcion("--salida"), solo = opcion("--solo"), hilos = +opcion("--hilos", 3), nclics = +opcion("--clics", 8);
const iGl = arg.indexOf("--sin-gl"), sinGl = iGl >= 0; if (sinGl) arg.splice(iGl, 1); // mide solo el código: sin tarjeta gráfica, lo que tarda la simulada tapa lo demás (las piezas 3D salen con su imagen de reserva)
const base = opcion("--base", "http://127.0.0.1:5200/#");
const rutas = [...new Set(arg.flatMap((a) => SECCIONES[a] || (a.startsWith("/") ? [a] : [])))];
if (!rutas.length) { console.error("Secciones: " + Object.keys(SECCIONES).join(" ")); process.exit(2); }
if (salida) fs.mkdirSync(salida, { recursive: true });
const TAM = { pc: [1440, 900, 1], movil: [390, 844, 4] };
// Red de terceros que aquí no existe o cuesta dinero
// Clerk no carga con la red cortada: es de la prueba, no de la app
const RUIDO = /failed_to_load_clerk|Failed to load Clerk/;
const FUERA = /^https?:\/\/(?!127\.0\.0\.1|localhost|sergibauli\.github\.io)/;

async function medir(nav, ruta, t) {
  const [width, height, cpu] = TAM[t], movil = t === "movil";
  const ctx = await nav.newContext({ viewport: { width, height }, hasTouch: movil, isMobile: movil, serviceWorkers: "block" });
  const puerta = /^\/(login|sign-in)?$/.test(ruta);
  await ctx.addInitScript((puerta) => {
    if (!puerta) { sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3)); }
    window.__largas = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__largas.push(e.duration))).observe({ type: "longtask", buffered: true });
    addEventListener("unhandledrejection", (e) => console.error("PROMESA SIN CONTROLAR: " + (e.reason?.stack || e.reason)));
  }, puerta);
  if (sinGl) await ctx.addInitScript(() => { for (const C of [HTMLCanvasElement, window.OffscreenCanvas]) { if (!C) continue; const pide = C.prototype.getContext; C.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : pide.call(this, t, ...a); }; } });
  const p = await ctx.newPage(), errores = new Set(); let kb = 0;
  await p.route(FUERA, (r) => r.abort());
  p.on("dialog", (d) => d.dismiss().catch(() => {}));
  p.on("pageerror", (e) => RUIDO.test(e.message) || errores.add("JS " + (e.stack || e.message).split("\n").slice(0, 2).join(" ").slice(0, 220)));
  p.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|Failed to load resource|WebGL|GPU stall/i.test(m.text()) && !RUIDO.test(m.text())) errores.add("consola " + m.text().slice(0, 220)); });
  p.on("response", (r) => { if (r.status() >= 400 && !FUERA.test(r.url())) errores.add(`${r.status()} ${r.url().slice(-90)}`); });
  p.on("crash", () => errores.add("LA PESTAÑA SE HA CERRADO"));
  const r = { ruta, t };
  try {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Performance.enable", { timeDomain: "threadTicks" });
    await cdp.send("Network.enable"); cdp.on("Network.loadingFinished", (e) => { kb += e.encodedDataLength / 1024; });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    const cpuMs = async () => { const m = await cdp.send("Performance.getMetrics"); return Object.fromEntries(m.metrics.map((x) => [x.name, x.value * 1000])); };
    const ini = await cpuMs();
    await p.goto(base + ruta, { waitUntil: "domcontentloaded", timeout: 45000 });
    await p.waitForTimeout(movil ? 5500 : 3500);
    Object.assign(r, await p.evaluate(() => ({ bloqueo: Math.round(window.__largas.reduce((a, d) => a + Math.max(0, d - 50), 0)), max: Math.round(Math.max(0, ...window.__largas)) })));
    r.kb = Math.round(kb); r.cpuCarga = Math.round((await cpuMs()).TaskDuration - ini.TaskDuration);
    const ocupado = async (ms, accion) => { const a = await cpuMs(), t0 = Date.now(); await (accion ? accion() : p.waitForTimeout(ms)); const b = await cpuMs(); return Math.round((b.TaskDuration - a.TaskDuration) / (Date.now() - t0) * 100); };
    r.reposo = await ocupado(1500);
    r.scroll = await ocupado(0, () => p.evaluate(async () => {
      const sc = [...document.querySelectorAll("body *")].find((e) => e.scrollHeight > e.clientHeight + 200 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) || document.scrollingElement;
      for (let i = 0; i < 30; i++) { sc.scrollBy(0, i < 15 ? 120 : -120); await new Promise((f) => setTimeout(f, 30)); }
    }));
    Object.assign(r, await p.evaluate((movil) => {
      const visible = (e) => { const b = e.getBoundingClientRect(); return b.width && b.height && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }); };
      const mandos = [...document.querySelectorAll("button,a[href],select,[role=button],[role=tab]")].filter(visible);
      return {
        fin: location.hash.slice(1), vacia: document.body.innerText.trim().length < 15 && !document.querySelector("canvas"),
        desborde: document.documentElement.scrollWidth - innerWidth, nodos: document.querySelectorAll("*").length,
        anim: document.getAnimations().filter((a) => a.playState === "running").length,
        sinNombre: mandos.filter((e) => !e.closest("[aria-hidden=true]") && !(e.innerText || e.getAttribute("aria-label") || e.title || e.getAttribute("aria-labelledby") || e.querySelector("img[alt]:not([alt=''])"))).length,
        chicos: movil ? mandos.filter((e) => { const b = e.getBoundingClientRect(); return b.width < 43.5 || b.height < 43.5; }).length : 0,
      };
    }, movil));
    if (r.vacia) errores.add("PANTALLA VACÍA");
    if (r.fin.split("?")[0] !== ruta.split("?")[0]) errores.add("ha acabado en " + r.fin);
    if (salida) await p.screenshot({ path: `${salida}/${(ruta.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "portada")}-${t}.jpg`, type: "jpeg", quality: 70, timeout: 20000 }).catch(() => {});
    // Clics reales: hasta N mandos distintos repartidos por la pantalla; si se va de ruta, vuelve
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    r.clics = 0;
    for (let i = 0; i < nclics; i++) {
      const caja = await p.evaluate(([i, n]) => {
        const v = [...document.querySelectorAll("main button, .game-route-shell button, main [role=tab], button")].filter((e, k, a) => a.indexOf(e) === k && !e.disabled && e.checkVisibility({ checkOpacity: true }))
          .filter((e) => { const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, q = document.elementFromPoint(x, y); return b.width && x > 0 && y > 0 && x < innerWidth && y < innerHeight && q && e.contains(q); });
        const e = v[Math.floor(i * v.length / n)]; if (!e) return null;
        const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, n: (e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 25).replace(/\s+/g, " ") };
      }, [i, nclics]);
      if (!caja) break;
      const antes = errores.size;
      if (movil) await p.touchscreen.tap(caja.x, caja.y); else await p.mouse.click(caja.x, caja.y);
      r.clics++; await p.waitForTimeout(350);
      if (errores.size > antes) errores.add(`↑ tras pulsar «${caja.n}»`);
      const h = await p.evaluate(() => location.hash.slice(1));
      if (h.split("?")[0] !== ruta.split("?")[0]) { await p.evaluate((x) => { location.hash = x; }, ruta); await p.waitForTimeout(700); }
    }
  } catch (e) { errores.add("PRUEBA " + e.message.split("\n")[0].slice(0, 160)); }
  await ctx.close().catch(() => {});
  r.errores = [...errores];
  r.fallos = [...(r.bloqueo > LIMITE.bloqueo ? ["carga"] : []), ...(r.reposo > LIMITE.reposo ? ["reposo"] : []), ...(r.desborde > LIMITE.desborde ? ["desborde"] : []), ...(r.sinNombre ? ["sin nombre"] : []), ...(r.errores.length ? ["errores"] : [])];
  console.log(`${r.fallos.length ? "MAL" : "ok "} ${ruta} ${t}: ${r.kb} KB · CPU al cargar ${r.cpuCarga} ms · bloqueo ${r.bloqueo} ms (máx ${r.max}) · reposo ${r.reposo} % · scroll ${r.scroll} % · nodos ${r.nodos} · anim ${r.anim} · desborde ${r.desborde} · sin nombre ${r.sinNombre} · táctil<44 ${r.chicos} · clics ${r.clics}${r.fallos.length ? " → " + r.fallos.join(", ") : ""}${r.errores.map((e) => "\n      " + e).join("")}`);
  return r;
}
(async () => {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const cola = rutas.flatMap((x) => Object.keys(TAM).filter((t) => !solo || t === solo).map((t) => [x, t])), todo = [];
  await Promise.all(Array.from({ length: hilos }, async () => { while (cola.length) todo.push(await medir(nav, ...cola.shift())); }));
  await nav.close();
  if (salida) fs.writeFileSync(`${salida}/medidas.json`, JSON.stringify(todo, null, 1));
  const mal = todo.filter((r) => r.fallos.length).length;
  console.log(`\n${todo.length - mal} bien · ${mal} mal`);
  process.exit(mal ? 1 : 0);
})();
