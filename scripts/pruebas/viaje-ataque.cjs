// Graba un duelo del Viaje fotograma a fotograma, con el tiempo parado entre foto y foto: así se ve el ritmo real aunque aquí no haya tarjeta gráfica.
// node scripts/pruebas/viaje-ataque.cjs ANCHO ALTO NOMBRE [quieto|sinwebgl|lento]
// Variables: P (puerto de vite sin login), QUIENES='jade,oro' (quien reta y su rival), RONDAS='5,2,ataque,ataque;…' (dado y bola de cada uno, y lo que saca al repetir tras el abanico, ronda a ronda; lo que falte es «5,2,ataque,ataque»), VIDA='3,3',
// GRABA='0,2' (tandas que se graban; «todo», entero desde la primera tirada), FPS (30; con menos de 30 el ataque pasa a su versión ligera), DPR (1), SAL (carpeta: SAL/NOMBRE/f0001.jpg, SAL/NOMBRE.mp4 y SAL/NOMBRE.txt con la fase de cada fotograma), CALLA=1 (sonido apagado). Apunta también cada sonido con su instante (NOMBRE.txt, líneas «son»).
const { chromium } = require("playwright"), fs = require("fs"), { execFileSync } = require("child_process");
const E = process.env, [, , W, H, N, X = ""] = process.argv, DIR = `${E.SAL || require("os").tmpdir()}/${N}`, FPS = +E.FPS || 30;
const HEROE = (E.QUIENES || "jade,oro").split(","), RON = (E.RONDAS || "").split(";").filter(Boolean).map((r) => r.split(",")), VIDA = `[${E.VIDA || "3,3"}]`, GRABA = E.GRABA === "todo" ? null : new Set((E.GRABA || "0").split(","));
(async () => {
  fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch({ args: X === "sinwebgl" ? ["--disable-gpu", "--disable-3d-apis"] : ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ reducedMotion: X === "quieto" ? "reduce" : "no-preference", viewport: { width: +W, height: +H }, deviceScaleFactor: +E.DPR || 1 }), errores = [];
  p.on("pageerror", (e) => errores.push((e.stack || e.message).slice(0, 500))); p.on("console", (m) => /shader|WebGLProgram|is not a function|Maximum update/i.test(m.text()) && m.type() === "error" && errores.push(m.text().slice(0, 400)));
  await p.addInitScript(([RON, HEROE, calla]) => {
    sessionStorage.dele_auth = "true"; sessionStorage.dele_expiry = String(Date.now() + 9e7); window.RON = RON; window.HEROE = HEROE; window.SONES = []; if (calla) localStorage.setItem("dele_sound", "false");
    // Reloj propio: corre solo hasta `parar`, y luego solo cuando se pide un paso
    const raf0 = requestAnimationFrame.bind(window), now0 = performance.now.bind(performance), date0 = Date.now(); let T = now0(), real = now0(), libre = true, id = 1; const cola = new Map(), citas = new Map(), vistas = new WeakSet();
    performance.now = () => T; Date.now = () => date0 + T; window.requestAnimationFrame = (f) => { cola.set(id, f); return id++; }; window.cancelAnimationFrame = (n) => cola.delete(n);
    window.setTimeout = (f, ms = 0, ...a) => { citas.set(id, { f, a, t: T + Math.max(0, +ms || 0) }); return id++; }; window.setInterval = (f, ms = 0, ...a) => { citas.set(id, { f, a, t: T + ms, cada: Math.max(4, ms) }); return id++; }; window.clearTimeout = window.clearInterval = (n) => citas.delete(n);
    const da = (dt) => {
      const hasta = T + dt; for (let n = 0; n < 4000; n++) { let q = null, k = 0; for (const [i, c] of citas) if (c.t <= hasta && (!q || c.t < q.t)) { q = c; k = i; } if (!q) break; T = Math.max(T, q.t); if (q.cada) q.t += q.cada; else citas.delete(k); try { typeof q.f === "function" && q.f(...q.a); } catch (e) { console.error(e); } }
      T = hasta; const l = [...cola]; cola.clear(); for (const [, f] of l) try { f(T); } catch (e) { console.error(e); }
      if (!libre) for (const a of document.getAnimations()) { if (!vistas.has(a)) { vistas.add(a); a.pause(); } else if (a.playState === "paused") { const fin = a.effect?.getComputedTiming().endTime ?? Infinity, v = (+a.currentTime || 0) + dt; if (v >= fin) a.finish(); else a.currentTime = v; } }
    };
    const solo = () => { if (libre) { const n = now0(); da(Math.min(60, n - real)); real = n; } raf0(solo); }; raf0(solo);
    window.parar = () => { libre = false; }; window.paso = async (dt) => { if (window.M) { M.mediaCorta = window.LENTO ? 60 : 16; if (!window.LENTO) M.ahorro = 0; } da(dt); await new Promise((o) => { const m = new MessageChannel(); m.port1.onmessage = o; m.port2.postMessage(0); }); };
    window.reloj = () => T;
  }, [RON, HEROE, !!E.CALLA]);
  if (X === "lento") await p.addInitScript(() => { window.LENTO = true; Object.defineProperty(navigator, "deviceMemory", { value: 2 }); Object.defineProperty(navigator, "hardwareConcurrency", { value: 4 }); });
  await p.route(/deepseek\.com|workers\.dev/, (r) => r.abort());
  const cambia = (de, a, t) => { if (!(de instanceof RegExp ? de.test(t) : t.includes(de))) errores.push("la prueba ya no encaja: " + de); return t.replace(de, a); };
  await p.route(/ViajePartida\.jsx/, async (r) => {
    const x = await r.fetch(); let t = await x.text(); const suya = `(window.RON[tanda] || ["5", "2", "ataque", "ataque"])`;
    t = cambia("const vida = [RONDAS, RONDAS]", `const vida = ${VIDA}`, t);
    t = cambia(/if \(\w+\.cpu\) \{\s*va\(\{ fase: "elige", turno: (\w+)/, 'if (true) { va({ fase: "elige", turno: $1', t); t = cambia(/bola = piensa\(\w+, vida\[(\w+)\][^;]*;/, `bola = ${suya}[2 + $1];`, t);
    let vez = 0; t = t.replace(/val\[(\w+)\] = await tirarDuelo\(id, dos\[\w+\], \w+\)/g, (_, k) => `window.DADO = +(${vez++ ? `${suya}[4] ?? ` : ""}${suya}[${k}]); val[${k}] = await tirarDuelo(id, { ...dos[${k}], cpu: true }, ${k})`); if (vez !== 2) errores.push("la prueba ya no encaja: tirarDuelo");
    t = t.replaceAll("1 + Math.floor(Math.random() * 6)", "(window.DADO || 2)");
    t = cambia("escena.current = m;", "escena.current = window.M = m;", t); t = cambia("if (!hayCine(n)) return false;", 'if (n === "reto" || !hayCine(n)) return false;', t);
    t = cambia(/const otra = await jugarTurno/, "if (!window.HECHO) { await esperar(1500, id); window.HECHO = 1; s2.jugadores.forEach((j, i) => { j.color = window.HEROE[i]; }); window.EMPIEZA = 1; await duelar(id, s2.jugadores[0], s2.jugadores[1], false); window.ACABA = 1; await esperar(1e7, id); } const otra = await jugarTurno", t);
    t = t.replace(/const pone = |pone = \(o\) => \{/, (m) => (m.startsWith("pone") ? "pone = (o) => { window.FASE = [o.fase, o.tanda ?? '', o.vida?.join?.('-') ?? ''];" : m)); await r.fulfill({ response: x, body: t });
  });
  await p.route(/viaje\/voces\.js/, async (r) => { const x = await r.fetch(); const t = (await x.text()).replace(/export (async )?function (voz|golpeDado|decirChino|combate)\(([^)]*)\) \{/g, (m, a, n) => `${m} window.SONES?.push([window.reloj?.() || 0, "${n}", ...[...arguments].slice(0, 3)]);`); await r.fulfill({ response: x, body: t }); });
  await p.goto(`http://127.0.0.1:${E.P || 5190}/#/juegos/viaje-mono?m=3`); await p.waitForSelector(".jp34-jugar", { timeout: 60000 }); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector(".jp34-jugar").click());
  await p.evaluate(() => window.parar());
  for (let i = 0; i < 400 && !(await p.evaluate(async () => { await window.paso(window.M ? 200 : 60); return window.EMPIEZA; })); i++) await p.waitForTimeout(15);
  if (errores.some((e) => /encaja/.test(e))) throw new Error(errores.join("\n"));
  let window_n = 0, sigue = false, n = 0, t0 = null, fin = false, extra = 0; const log = [], inicio = Date.now(), DT = 1000 / FPS;
  while (!fin && Date.now() - inicio < (+E.MAX || 900) * 1000) {
    const [f, listo, T] = await p.evaluate(async (dt) => { await window.paso(dt); return [window.FASE || [], window.ACABA, window.reloj()]; }, sigue ? DT : 150);
    if (await p.evaluate(() => /ha fallado/.test(document.body.innerText))) { errores.push("LA PANTALLA HA FALLADO"); break; }
    if (E.DIME && (window_n = (window_n || 0) + 1) % 20 === 0) console.log(Math.round((Date.now() - inicio) / 1000), Math.round(T), f.join(" "), n);
    const suya = GRABA ? (/choque|golpe|fenix|empate|vendaval|escena/.test(f[0]) && GRABA.has(String(f[1]))) || (f[0] === "fin" && GRABA.has("fin")) : /tira|sale|escena|choque|golpe|fenix|empate|vendaval|ronda|fin/.test(f[0] || ""); sigue = suya;
    if (suya) { t0 ??= T; await p.waitForTimeout(12); n++; await p.screenshot({ path: `${DIR}/f${String(n).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90 }); log.push(`${n} ${((T - t0) / 1000).toFixed(3)} ${f.join(" ")}`); } else await p.waitForTimeout(4);
    if (listo && ++extra > 2) fin = true; if (GRABA && !GRABA.has("fin") && n && !suya && +f[1] > Math.max(...[...GRABA].map(Number))) fin = true; if (GRABA && !GRABA.has("fin") && f[0] === "fin") fin = true;
  }
  const sones = await p.evaluate(() => window.SONES); fs.writeFileSync(`${DIR}.txt`, [...log, ...sones.filter((s) => t0 != null && s[0] >= t0 - 40).map((s) => `son ${((s[0] - t0) / 1000).toFixed(3)} ${s.slice(1).join(" ")}`)].join("\n"));
  await b.close(); if (n) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${DIR}/f%04d.jpg`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", `${DIR}.mp4`]);
  console.log(N, n, "fotogramas", fin ? "" : "SIN ACABAR", `${Math.round((Date.now() - inicio) / 1000)} s`, errores.length ? "ERRORES:\n" + [...new Set(errores)].join("\n") : "sin errores");
})().catch((e) => { console.log(e.message.slice(0, 600)); process.exit(1); });
