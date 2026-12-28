// Cuánto cuesta el Viaje mientras se juega solo: node scripts/pruebas/viaje-medidas.cjs ANCHO ALTO NOMBRE [quieto|sinwebgl]
// Juega una partida de verdad (responde bien, tira y elige bola) y apunta, fase por fase: ms entre fotogramas (mediana, p95 y el peor), ms de JavaScript por fotograma (no dependen de la tarjeta gráfica), tareas largas, llamadas de dibujo, puntos pintados, compilaciones, texturas subidas y contextos WebGL vivos.
// Variables: P (puerto), D='6,5,2…' (dados en orden; luego, 2), DPR (2), CPU (freno de la CPU, 1), MAX (s, 60), DUELOS (para tras acabar n duelos), POS ('0,0' casillas de salida), VIDA ('[3, 3]'), SIN='video,red' (vídeos que no arrancan; sin red para ellos), LENTA=kbps (red lenta),
// PIERDE=fase (pierde el contexto de la montaña al llegar a esa fase), PIERDE_TODO=1 (y el de todos), OCULTA=fase (pasa a segundo plano 3 s), GIRA=fase (gira la pantalla), SALE=fase (sale del juego), FOTOS=1 (foto al entrar en cada fase), SAL (carpeta)
// Repaso mínimo tras tocar montana.js, las tres con "sin errores": POS=14,2 D=1 (estrena mundo), POS=29,2 D=3 (se abren las nubes) y POS=58,2 D=2 (llega a la meta)
const { chromium } = require("playwright"), fs = require("fs"), E = process.env, [, , W, H, N, X = ""] = process.argv, S = E.SAL || require("os").tmpdir();
(async () => {
  const b = await chromium.launch({ args: X === "sinwebgl" ? ["--disable-gpu", "--disable-3d-apis"] : ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info"] });
  const p = await b.newPage({ reducedMotion: X === "quieto" ? "reduce" : "no-preference", viewport: { width: +W, height: +H }, deviceScaleFactor: +E.DPR || 2, hasTouch: true });
  const errores = []; p.on("pageerror", (e) => errores.push((e.stack || e.message).slice(0, 400))); p.on("crash", () => { errores.push("SE HA CERRADO LA PÁGINA"); }); p.on("console", (m) => m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text()) && errores.push("consola: " + m.text().slice(0, 300)));
  await p.addInitScript(() => {
    sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 9e7);
    const Q = (window.Q = { fase: "carga", cuadros: [], largas: [], ctx: [], orden: [] });
    const pide = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (tipo, ...a) {
      const g = pide.call(this, tipo, ...a); if (!g || !/webgl/.test(tipo) || g.Q) return g;
      const c = (g.Q = { n: Q.ctx.length, de: Q.fase, g, tex: new Map(), bytes: 0, dibujos: 0, puntos: 0, sombras: 0, msSombras: 0, subidas: 0, msSubidas: 0 }); Q.ctx.push(c); this.dataset.q = c.n;
      let atada = null, unidad = 0; const atadas = {};
      const envuelve = (n, f) => { const v = g[n]; if (v) g[n] = function (...x) { return f(v, x); }; };
      const dibuja = (v, x) => { c.dibujos++; const m = g.vista || [0, 0, g.drawingBufferWidth, g.drawingBufferHeight]; c.puntos += (g.corta || m)[2] * (g.corta || m)[3]; return v.apply(g, x); };
      for (const n of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements"]) envuelve(n, dibuja);
      envuelve("viewport", (v, x) => { g.vista = x; return v.apply(g, x); }); envuelve("scissor", (v, x) => { g.tijera = x; if (g.corta) g.corta = x; return v.apply(g, x); });
      envuelve("enable", (v, x) => { if (x[0] === g.SCISSOR_TEST) g.corta = g.tijera; return v.apply(g, x); }); envuelve("disable", (v, x) => { if (x[0] === g.SCISSOR_TEST) g.corta = null; return v.apply(g, x); });
      const mide = (k, ms) => (v, x) => { const t = performance.now(), r = v.apply(g, x); c[ms] += performance.now() - t; if (k) c[k]++; return r; };
      envuelve("linkProgram", mide("sombras", "msSombras")); envuelve("getProgramParameter", mide(null, "msSombras")); envuelve("getProgramInfoLog", mide(null, "msSombras"));
      envuelve("activeTexture", (v, x) => { unidad = x[0]; return v.apply(g, x); }); envuelve("bindTexture", (v, x) => { atada = atadas[`${unidad}|${x[0]}`] = x[1]; return v.apply(g, x); });
      const pesa = (mip) => (v, x) => { const t = performance.now(), r = v.apply(g, x); c.msSubidas += performance.now() - t; const e = x[x.length - 1], w = x.length > 7 || mip ? x[3] : e?.videoWidth || e?.width || 0, h = x.length > 7 || mip ? x[4] : e?.videoHeight || e?.height || 0, o = atada; if (o && w && h && (mip || !x[1])) { c.subidas++; c.tex.set(o, w * h * 4 * (mip && x[1] > 1 ? 1.33 : 1)); c.bytes = [...c.tex.values()].reduce((s, n) => s + n, 0); } return r; };
      envuelve("texImage2D", pesa(false)); envuelve("texStorage2D", pesa(true)); envuelve("texSubImage2D", mide("subidas", "msSubidas"));
      envuelve("generateMipmap", (v, x) => { const t = performance.now(); v.apply(g, x); c.msSubidas += performance.now() - t; if (c.tex.has(atada) && !c.tex.get(atada).mip) c.bytes += c.tex.get(atada) * 0.33; });
      envuelve("deleteTexture", (v, x) => { if (c.tex.delete(x[0])) c.bytes = [...c.tex.values()].reduce((s, n) => s + n, 0); return v.apply(g, x); });
      return g;
    };
    Q.vivos = () => Q.ctx.filter((c) => !c.g.isContextLost());
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => Q.largas.push([Q.fase, Math.round(e.duration), Math.round(e.startTime)]))).observe({ entryTypes: ["longtask"] }); } catch { /* sin medida */ }
    let antes = 0, suma = [0, 0, 0, 0, 0, 0];
    let js = 0; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf((t) => { const a = performance.now(); try { f(t); } finally { js += performance.now() - a; } }); const tic = (t) => {
      const s = window.ST?.current, M = window.M; Q.fase = !s ? "carga" : s.cine ? `cine-${s.cine.n}` : s.duelo ? `duelo-${s.duelo.fase}${s.duelo.fase === "tira" ? `-${M?.puesto ? "azul" : "rojo"}-${M?.faseDado}` : ""}` : s.dado ? `dado-${M?.azul ? "azul" : "rojo"}-${s.dado === "rodando" ? "rueda" : s.dado}` : s.pregunta ? "pregunta" : s.final ? "final" : "paseo";
      if (Q.orden.at(-1)?.[0] !== Q.fase) Q.orden.push([Q.fase, Math.round(t)]);
      const v = Q.ctx.reduce((a, c) => { a[0] += c.dibujos; a[1] += c.puntos; a[2] += c.sombras; a[3] += c.subidas; a[4] += c.msSombras; a[5] += c.msSubidas; return a; }, [0, 0, 0, 0, 0, 0]), viv = Q.vivos();
      if (antes) Q.cuadros.push([Q.fase, t - antes, ...v.map((n, i) => n - suma[i]), viv.length, viv.reduce((a, c) => a + c.bytes + c.g.drawingBufferWidth * c.g.drawingBufferHeight * 4 * (c.g.getContextAttributes()?.antialias ? 6 : 2), 0), js]); js = 0; antes = t; suma = v; raf(tic); }; raf(tic);
  });
  await p.route(/deepseek\.com|workers\.dev/, (r) => r.abort()); if (/red/.test(E.SIN || "")) await p.route(/viaje\/cine-.*\.mp4/, (r) => r.abort());
  if (/video/.test(E.SIN || "")) await p.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return new Promise(() => {}); }; });
  await p.route(/ViajePartida\.jsx/, async (r) => { const x = await r.fetch(), t = await x.text(), pos = (E.POS || "0,0").split(","); let n = t.replaceAll("1 + Math.floor(Math.random() * 6)", `(window.D||=[${E.D || "6,5,2,5,2,5,2,3"}]).shift()||2`).replace("escena.current = m;", "escena.current = window.M = m;").replace("escena.current = new Plana(", "escena.current = window.M = new Plana(").replace("const jugarTurno = async", "window.ST = st; const jugarTurno = async").replace("pos: 0, escudo", `pos: [${pos}][i] || 0, escudo`).replace("const vida = [RONDAS, RONDAS]", `window.DUELOS = (window.DUELOS || 0) + 1; const vida = ${E.VIDA || "[RONDAS, RONDAS]"}`).replace("Math.random() < 0.68", "true"); if (!n.includes("window.ST = st")) console.log("OJO: no encuentro jugarTurno"); await r.fulfill({ response: x, body: n }); });
  const cdp = await p.context().newCDPSession(p); if (+E.CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: +E.CPU });
  await p.goto(`http://127.0.0.1:${E.P || 5190}/${E.RUTA || ""}#/juegos/viaje-mono?m=3`); await p.waitForSelector(".vj-zona.es-lista,.jp34-jugar", { timeout: 60000 }); await p.waitForTimeout(1500);
  if (E.LENTA) await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 300, downloadThroughput: (+E.LENTA * 1000) / 8, uploadThroughput: 20000 });
  await p.evaluate(() => document.querySelector(".jp34-jugar").click());
  const t0 = Date.now(), hechas = {}, vistas = new Set(); let muerta = false, ultima = "", desde = Date.now(), parada = 0, cines = 0;
  while (Date.now() - t0 < (+E.MAX || 60) * 1000) {
    let e; try { e = await p.evaluate(() => { // juega solo
      const s = window.ST?.current, q = s?.pregunta; if (!s) return { fase: "carga" };
      if (q && q.elegida == null) { const l = [...document.querySelectorAll(".vj-q__ops button")]; (l.find((x) => x.querySelector("span").textContent === q.p.correcta) || l[0])?.click(); }
      document.querySelector("button.vj-dado")?.click(); const l = document.querySelectorAll("button.vj-bola:not(:disabled)"); if (l.length) l[(window.BOLAS = (window.BOLAS || 0) + 1) % (window.CUAL || 1)]?.click();
      return { fase: window.Q.fase, duelos: window.DUELOS || 0, duelo: !!s.duelo, final: !!s.final, vs: !!document.querySelector(".vj-vs"), mundo: !!document.querySelector(".vj-mundo"), cartel: s.duelo?.fase === "cartel", pregunta: q ? q.p.correcta : 0 }; }); } catch (x) { muerta = true; errores.push("la página no contesta: " + x.message.slice(0, 160)); break; }
    if (e.fase !== ultima) { if (e.fase === "cine-reto") cines++; if (e.cartel) vistas.add("cartel"); ultima = e.fase; desde = Date.now(); if (E.FOTOS && !hechas["f" + e.fase]) { hechas["f" + e.fase] = 1; await p.waitForTimeout(500); await p.screenshot({ path: `${S}/${N}-${Object.keys(hechas).length}-${e.fase}.jpg`, type: "jpeg", quality: 80, scale: "css" }).catch(() => {}); } }
    else parada = Math.max(parada, e.final ? 0 : Date.now() - desde);
    const toca = (v) => E[v] && !hechas[v] && e.fase.startsWith(E[v]) && (hechas[v] = 1);
    if (toca("PIERDE")) { await p.waitForTimeout(400); await p.evaluate((todo) => { for (const c of window.Q.vivos()) if (todo || c.n === +window.M.mesa.canvas.dataset.q) { const x = c.g.getExtension("WEBGL_lose_context"); x?.loseContext(); if (!window.NOVUELVE) setTimeout(() => { try { x?.restoreContext(); } catch { /* suelto */ } }, 1500); } }, !!E.PIERDE_TODO); }
    if (toca("OCULTA")) { await p.waitForTimeout(300); await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); }); await p.waitForTimeout(3000); await p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); }); }
    if (toca("GIRA")) { await p.waitForTimeout(400); await p.setViewportSize({ width: +H, height: +W }); await p.waitForTimeout(1500); await p.setViewportSize({ width: +W, height: +H }); }
    if (toca("SALE")) { await p.waitForTimeout(300); await p.evaluate(() => { location.hash = "#/juegos"; }); await p.waitForTimeout(3500); break; }
    if (e.final || (E.DUELOS && e.duelos >= +E.DUELOS && !e.duelo && e.fase !== "cine-reto" && hechas.enduelo === +E.DUELOS)) break; if (e.duelo) hechas.enduelo = e.duelos;
    await p.waitForTimeout(90);
  }
  if (!muerta) {
    const r = await p.evaluate(() => { const Q = window.Q; return { cuadros: Q.cuadros, largas: Q.largas, orden: Q.orden, duelos: window.DUELOS || 0, vivos: Q.vivos().map((c) => ({ n: c.n, de: c.de, tex: Math.round(c.bytes / 1048576), w: c.g.drawingBufferWidth, h: c.g.drawingBufferHeight })), creados: Q.ctx.length, monton: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576) }; });
    const fases = {}; for (const c of r.cuadros) (fases[c[0]] ||= []).push(c); const q = (l, k) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * k))], s = (l, i) => l.reduce((a, c) => a + c[i], 0), f = (n) => String(Math.round(n)).padStart(6);
    const tabla = Object.entries(fases).map(([n, l]) => ({ fase: n, cuadros: l.length, med: q(l.map((c) => c[1]), 0.5), p95: q(l.map((c) => c[1]), 0.95), peor: q(l.map((c) => c[1]), 1), dibujos: s(l, 2) / l.length, mpx: s(l, 3) / l.length / 1e6, sombras: s(l, 4), subidas: s(l, 5), msS: s(l, 6), msT: s(l, 7), js: q(l.map((c) => c[10]), 0.5), jsP: q(l.map((c) => c[10]), 0.95), vivos: Math.max(...l.map((c) => c[8])), mb: Math.max(...l.map((c) => c[9])) / 1048576, largas: r.largas.filter((x) => x[0] === n).length }));
    console.log(`${N} ${W}×${H} dpr${E.DPR || 2} cpu${E.CPU || 1} · duelos ${r.duelos} · entradas ${cines} · cartel ${vistas.has("cartel")}`); console.log("fase".padEnd(30), "cuadr   med   p95  peor  dibuj  Mpx  prog subid  msProg msSub ctx  MB largas js-med js-p95"); for (const t of tabla) console.log(t.fase.padEnd(30), f(t.cuadros).slice(1), f(t.med).slice(1), f(t.p95).slice(1), f(t.peor).slice(1), f(t.dibujos), t.mpx.toFixed(1).padStart(5), f(t.sombras).slice(1), f(t.subidas).slice(1), f(t.msS), f(t.msT), String(t.vivos).padStart(3), f(t.mb).slice(2), f(t.largas), t.js.toFixed(1).padStart(6), t.jsP.toFixed(1).padStart(6));
    console.log("contextos creados", r.creados, "· vivos al acabar", JSON.stringify(r.vivos), "· montón", r.monton, "MB · fase más larga parada", Math.round(parada / 1000), "s · última", ultima);
    fs.writeFileSync(`${S}/${N}.json`, JSON.stringify({ tabla, orden: r.orden, largas: r.largas, vivos: r.vivos }));
  }
  console.log(N, errores.length ? "ERRORES " + JSON.stringify([...new Set(errores)].slice(0, 6), null, 1) : "sin errores", "·", ((Date.now() - t0) / 1000) | 0, "s"); await b.close();
})().catch((e) => { console.log(N, "FALLO", e.message.slice(0, 500)); process.exit(1); });
