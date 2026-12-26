// Ruleta: partida entera hasta el final y otra partida, a cámara rápida (sin esperar a los relojes ni pintar cada fotograma).
// node scripts/calidad/ruleta-partida.cjs SALIDA pc|tableta|movil|bajo [quieto|plana]   (BASE=http://127.0.0.1:5190/#, M=unidad)
const { chromium } = require("playwright");
const [out, t = "pc", extra = ""] = process.argv.slice(2), BASE = process.env.BASE || "http://127.0.0.1:5190/#", M = process.env.M || 3;
const T = { pc: [1440, 900, 0], tableta: [820, 1180, 1], movil: [390, 844, 1], bajo: [844, 390, 1] }, VELOZ = 11;
(async () => {
  const nav = await chromium.launch({ args: extra === "plana" ? ["--disable-gpu", "--disable-3d-apis"] : ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }), [width, height, tac] = T[t];
  const c = await nav.newContext({ viewport: { width, height }, hasTouch: !!tac, isMobile: !!tac, reducedMotion: extra === "quieto" ? "reduce" : "no-preference" });
  await c.addInitScript((v) => {
    sessionStorage.setItem("dele_auth", "true"); sessionStorage.setItem("dele_expiry", String(Date.now() + 3600e3)); window.__feriaSinAhorro = true;
    const st = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => st(f, ms > 200 && window.__rapido ? ms / v : ms, ...a);
  }, VELOZ);
  await c.route(/deepseek\.com|workers\.dev/, (r) => r.abort());
  const p = await c.newPage(), err = []; p.on("pageerror", (e) => err.push(e.message.slice(0, 300))); p.on("console", (m) => m.type() === "error" && err.push(m.text().slice(0, 300)));
  const mal = []; const ok = (q, m) => q || mal.push(m);
  const foto = async (n) => { await p.evaluate(() => { const f = window.__feria; if (f?.lista && f.pinta) f.pinta(); }); await p.screenshot({ path: `${out}/juego-${t}${extra}-${n}.jpg`, type: "jpeg", quality: 85 }).catch(() => {}); };
  const mira = async (n) => {
    const m = await p.evaluate(() => { const v = [...document.querySelectorAll(".jp34-partida *, .rf-suelta *, .jp34-fin *")].filter((e) => e.getClientRects().length && !e.closest(".rf-plana, .rf-mando")); return {
      desborda: document.documentElement.scrollWidth > innerWidth + 1, letra: [...new Set(v.filter((e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.className || e.tagName))],
      tacto: [...new Set(v.filter((e) => e.matches("button, a") && !e.closest(".jp34-teclado")).filter((e) => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 43.5; }).map((e) => e.className))],
      fuera: [...new Set(v.filter((e) => e.matches("button")).filter((e) => { const r = e.getBoundingClientRect(); return !e.closest(".jp34-fin__repaso") && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1); }).map((e) => e.className))] }; });
    ok(!m.desborda, `${n}: desborda`); for (const k of ["letra", "tacto", "fuera"]) ok(!m[k].length, `${n}: ${k} ${m[k].join(",")}`);
  };
  await p.goto(`${BASE}/juegos/ruleta?m=${M}`); await p.waitForSelector(".jp34-accion", { timeout: 20000 });
  if (extra !== "plana") await p.waitForSelector(".rf-tres.es-lista", { timeout: 40000 });
  await p.waitForTimeout(500);
  // la escena avanza a paso rápido y solo se pinta para las fotos
  await p.evaluate((v) => { window.__rapido = true; const f = window.__feria; if (!f?.lista) return; f.manual = true; const real = f.revelado.pintar.bind(f.revelado); f.revelado.pintar = () => {}; f.pinta = () => { f.revelado.pintar = real; f.dibujar(0.001); f.revelado.pintar = () => {}; f.renderer.getContext().finish(); }; setInterval(() => { for (let i = 0; i < v; i++) f.dibujar(1 / 60); }, 16); }, VELOZ);
  const jugar = async (cual) => {
    const n = Number((await p.evaluate(() => document.querySelector(".jp34-hud__marcador")?.textContent.match(/\/(\d+)/)?.[1])) || 0), salidas = []; ok(n > 0, "sin palabras");
    for (let k = 0; k < n; k++) {
      await p.locator(".jp34-accion").first().click(); if (k % 2 && extra === "") { await p.waitForTimeout(120); await p.locator(".rf-frenar").click({ timeout: 800 }).catch(() => {}); }
      await p.waitForSelector(".jp34-teclado", { timeout: 15000 }); const zh = await p.evaluate(() => document.querySelector(".jp34-pista strong").textContent); salidas.push(zh);
      if (k === 1 && cual === 1) { await p.waitForTimeout(300); await foto("escribir"); await mira("escribir"); }
      const ang = await p.evaluate(() => { const f = window.__feria; if (!f?.lista) return null; const s = f.valores.sectores, w = f.rueda.sector, i = ((Math.round(-f.rueda.ang / w) % s.length) + s.length) % s.length; return s[i].texto; });
      ok(ang === null || ang === zh, `la rueda señala «${ang}» y sale «${zh}»`);
      if (k === n - 1 && cual === 1) await p.evaluate(() => { window.__rapido = false; }); // el final, a su ritmo
      await p.evaluate(async () => { for (const l of "AEIOURSNLTDCMPBGVHQFJÑZYXKW") { const b = [...document.querySelectorAll(".jp34-teclado button")].find((x) => x.textContent === l); if (!b) break; if (!b.disabled) b.click(); await new Promise((r) => requestAnimationFrame(r)); } });
      await p.waitForFunction(() => !document.querySelector(".jp34-teclado"), null, { timeout: 4000 });
      if (k === 0 && cual === 1) { await p.waitForTimeout(250); await foto("bien"); await mira("hecha"); }
    }
    ok(new Set(salidas).size === n || n !== salidas.length, "palabra repetida"); await p.waitForSelector(".rf-suelta", { timeout: 9000 }); await p.waitForTimeout(cual === 1 ? 900 : 100); if (cual === 1) { await foto("final"); await mira("final"); await p.locator(".rf-suelta button").click(); await p.evaluate(() => { window.__rapido = true; }); }
    await p.waitForSelector(".jp34-fin", { timeout: 15000 }); await p.waitForTimeout(700); if (cual === 1) await foto("resultado"); await mira("resultado"); const d = await p.evaluate(() => document.querySelector(".jp34-fin__datos").textContent); ok(d.includes(`${n}/${n}`), "resultado: " + d); return d;
  };
  await mira("girar"); console.log(t, extra, "1.ª", await jugar(1)); await p.locator(".jp34-fin .jfx-boton--oro").click(); await p.waitForTimeout(400); await foto("otra"); console.log(t, extra, "2.ª", process.env.UNA ? "" : await jugar(2));
  console.log(t, extra, mal.length ? "FALLA: " + mal.join(" | ") : "bien", "· errores:", [...new Set(err)].join(" | ") || "ninguno"); await nav.close(); process.exit(mal.length || err.length ? 1 : 0);
})().catch((e) => { console.log(t, extra, "ROTO:", e.message.slice(0, 400)); process.exit(1); });
