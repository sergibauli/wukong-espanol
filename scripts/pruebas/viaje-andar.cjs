// Graba a una ficha andando por el tablero, fotograma a fotograma y con el tiempo parado entre foto y foto. node scripts/pruebas/viaje-andar.cjs ANCHO ALTO NOMBRE
// Variables: P (puerto de vite sin login), QUIEN (jade, oro, laca, lapis, coral…: el color de la ficha), CASILLAS (4), FPS (30), DPR (1), SAL (carpeta de salida), QUIETO=1 (movimiento reducido), CORTA (x,y,ancho,alto: recorte de la foto).
const { chromium } = require("playwright"), fs = require("fs"), { execFileSync } = require("child_process");
const E = process.env, [, , W, H, N] = process.argv, DIR = `${E.SAL || require("os").tmpdir()}/${N}`, FPS = +E.FPS || 30;
(async () => {
  fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }), errores = [];
  const p = await b.newPage({ reducedMotion: E.QUIETO ? "reduce" : "no-preference", viewport: { width: +W, height: +H }, deviceScaleFactor: +E.DPR || 1 });
  p.on("pageerror", (e) => errores.push((e.stack || e.message).slice(0, 500))); p.on("console", (m) => m.type() === "error" && /shader|WebGLProgram|is not a function/i.test(m.text()) && errores.push(m.text().slice(0, 400)));
  await p.addInitScript(() => {
    sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 9e7); localStorage.setItem("dele_sound", "false");
    const raf0 = requestAnimationFrame.bind(window), now0 = performance.now.bind(performance); let T = 0, libre = true, real = now0(), id = 1; const cola = new Map();
    performance.now = () => T; window.requestAnimationFrame = (f) => { cola.set(id, f); return id++; }; window.cancelAnimationFrame = (n) => cola.delete(n);
    const da = (dt) => { T += dt; const l = [...cola.values()]; cola.clear(); for (const f of l) try { f(T); } catch (e) { console.error(e); } };
    const solo = () => { if (libre) { const n = now0(); da(Math.min(60, n - real)); real = n; } raf0(solo); }; raf0(solo);
    window.parar = () => { libre = false; }; window.paso = async (dt) => { if (window.M) { M.mediaCorta = 16; M.ahorro = 0; } da(dt); await new Promise((o) => setTimeout(o, 0)); };
  });
  await p.route(/deepseek\.com|workers\.dev/, (r) => r.abort());
  await p.route(/ViajePartida\.jsx/, async (r) => { const x = await r.fetch(); let t = await x.text(); if (!t.includes("escena.current = m;")) errores.push("la prueba ya no encaja"); t = t.replace("escena.current = m;", "escena.current = window.M = m;"); if (E.QUIEN) t = t.replace(/color: config\.heroe/, `color: "${E.QUIEN}"`); await r.fulfill({ response: x, body: t }); });
  await p.goto(`http://127.0.0.1:${E.P || 5190}/#/juegos/viaje-mono?m=3`); await p.waitForSelector(".jp34-jugar", { timeout: 60000 }); await p.waitForTimeout(1000); await p.evaluate(() => document.querySelector(".jp34-jugar").click());
  await p.waitForFunction(() => window.M?.fichas?.length && true, null, { timeout: 90000, polling: 200 }); await p.waitForTimeout(4000);
  await p.evaluate(async (n) => { window.parar(); const f = M.fichas[0], s = Math.round(f.s) || 1; f.s = s; M.andar(0, Array.from({ length: n }, (_, k) => s + k + 1), { ms: 240 }).then(() => { window.FIN = 1; }); }, +E.CASILLAS || 4);
  const c = E.CORTA?.split(",").map(Number); let n = 0, cola = 0; const t0 = Date.now(), poses = [];
  while (cola < 8 && n < 240 && Date.now() - t0 < 240000) { const e = await p.evaluate(async (dt) => { await window.paso(dt); const f = M.fichas[0]; return [window.FIN, +f.s.toFixed(3), +f.hop.toFixed(3)]; }, 1000 / FPS); n++; poses.push(e.slice(1).join(" ")); await p.screenshot({ path: `${DIR}/f${String(n).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90, ...(c && { clip: { x: c[0], y: c[1], width: c[2], height: c[3] } }) }); if (e[0]) cola++; }
  fs.writeFileSync(`${DIR}.txt`, poses.join("\n")); await b.close();
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${DIR}/f%04d.jpg`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", `${DIR}.mp4`]);
  console.log(N, n, "fotogramas", `${Math.round((Date.now() - t0) / 1000)} s`, errores.length ? "ERRORES:\n" + [...new Set(errores)].join("\n") : "sin errores");
})().catch((e) => { console.log(e.message.slice(0, 600)); process.exit(1); });
