// Graba la web a cámara lenta (reloj falso) para que salga a 30 fps perfectos aunque el equipo no pueda.
// Uso: NODE_PATH=$(npm root -g) node v2/herramientas/grabar.cjs [clip…]   → v2/capturas/<clip>/f_000.jpg
// Necesita la web en http://127.0.0.1:5190 (VITE_SIN_CLERK=1). No gasta IA: se bloquea cualquier llamada.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..'), CLIPS = { ...require('./clips.cjs') }, PASO = 1000 / 30;
const TAPAR = () => { // nada de «DELE», «IA» ni la barra de la clave en el vídeo
  const css = '.mf,[class*="MonoFlot"],[class*="mono-flot"]{display:none!important}*{cursor:none!important}'; const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  const limpia = () => {
    for (const b of document.querySelectorAll('button,a')) if (/^\s*API\s*IA/.test(b.textContent) && b.textContent.length < 30) b.style.display = 'none';
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const v = n.nodeValue; if (/DELE|\bIA\b|\bAI\b|AI生成/.test(v)) { if (/Creado con IA|AI生成/.test(v)) { const e = n.parentElement; e.style.visibility = 'hidden'; } else { const q = v.replace(/\s*DELE\s*/g, ' ').replace(/\b(IA|AI)\b/g, ''); if (q !== v) n.nodeValue = q; } } }
  };
  limpia(); new MutationObserver(limpia).observe(document.body, { subtree: true, childList: true, characterData: true });
};
const EX = require('./clips-examen.cjs'), { VOZ, D: EJ } = EX; delete EX.VOZ; delete EX.D; Object.assign(CLIPS, EX.conTapar(TAPAR));
(async () => {
  const solo = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  for (const [nombre, k] of Object.entries(CLIPS)) {
    if (solo.length && !solo.includes(nombre)) continue;
    const t0 = Date.now(), [w, h] = k.tam || [820, 1180], ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: k.dpr || 2, hasTouch: true, permissions: ['microphone'] });
    await ctx.route(/deepseek\.com|workers\.dev|clerk\.accounts/, (x) => x.abort()); let suelta = null;
    // corrección de ejemplo: la contesta el propio navegador, nada sale a la red
    if (k.ia) { const ya = new Promise((r) => (suelta = r)); await ctx.route(/api\.deepseek\.com\/chat/, async (r) => { await ya; await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(EJ[k.ia]) } }] }) }); }); await ctx.addInitScript(() => { try { localStorage.setItem('ai-espanol:api-ia', 'ejemplo-sin-valor'); } catch {} }); }
    if (k.voz) await ctx.addInitScript(VOZ, EJ.dicho); if (k.audio) await ctx.addInitScript(CLIPS.auditivam.antes);
    if (!k.fuera) await ctx.addInitScript(() => { try { sessionStorage.setItem('dele_auth', 'true'); sessionStorage.setItem('dele_expiry', String(Date.now() + 36e6)); } catch {} });
    await ctx.addInitScript(() => { try { sessionStorage.setItem('mono-fab-pista', '1'); } catch {} window.__animVistas = new WeakMap(); });
    if (!k.vacio) await ctx.addInitScript({ path: path.join(R, '../herramientas/semilla-progreso.js') });
    if (k.antes) await ctx.addInitScript(k.antes);
    const p = await ctx.newPage(); p.on('pageerror', (e) => console.log(nombre, 'ERR', e.message.slice(0, 120)));
    await p.clock.install(); await p.goto('http://127.0.0.1:' + (process.env.PUERTO || k.puerto || 5190) + '/' + (k.q || '') + '#' + k.ruta); await p.waitForFunction((s) => document.querySelector(s), k.lista || '#root *', { timeout: 40000 }); await p.waitForTimeout(k.espera || 7000);
    await p.evaluate(TAPAR); if (k.prepara) await k.prepara(p); await p.waitForTimeout(300);
    const dir = path.join(R, 'capturas', nombre); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (let i = 1; ; i++) { try { await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 1500 * i)); break; } catch (e) { if (i > 8) throw e; } } let n = 0;
    const avanza = (paso) => p.evaluate((dt) => { for (const a of document.getAnimations()) { try { let c = window.__animVistas.get(a); if (c === undefined) { c = a.effect && a.playState === 'running' ? Math.min(+a.currentTime || 0, a.effect.getComputedTiming().iterations === Infinity ? 1e9 : dt) : null; if (c === null) continue; a.pause(); } c += dt; const fin = a.effect.getComputedTiming().endTime; if (c >= fin) { a.finish(); window.__animVistas.delete(a); } else { a.currentTime = c; window.__animVistas.set(a, c); } } catch { } } for (const v of document.querySelectorAll('video')) if (v.dataset.va) { v.pause(); v.currentTime = Math.min(v.duration || 1e9, v.currentTime + dt / 1000); } }, paso);
    const api = { p, suelta: () => suelta?.(), async marcos(m, cada) { for (let i = 0; i < m; i++) {
      if (cada) await cada(i / Math.max(1, m - 1), i);
      await p.clock.runFor(Math.round((n + 1) * PASO) - Math.round(n * PASO));
      await avanza(PASO);
      await p.screenshot({ path: path.join(dir, `f_${String(n).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 88, caret: 'hide', animations: 'allow', timeout: 60000 }); n++;
    } }, clic: (s) => p.evaluate((q) => { const e = typeof q === 'string' ? document.querySelector(q) : [...document.querySelectorAll(q.en || 'button,a')].filter((x) => x.offsetParent && x.textContent.replace(/\s+/g, ' ').includes(q.txt))[q.n || 0]; if (!e) { console.log('sin', JSON.stringify(q)); return false; } e.click(); return true; }, s).then((ok) => ok || console.log(nombre, 'NO ENCUENTRO', JSON.stringify(s))), foto: () => n, async pasa(ms, real = 60) { for (let t = 0; t < ms; t += 100) { await p.clock.runFor(100); await avanza(100); await p.waitForTimeout(real); } } };
    try { await k.accion(api); } catch (e) { console.log(nombre, 'FALLO', e.message.slice(0, 300)); }
    console.log(nombre, n, 'fotogramas', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); await ctx.close();
  }
  await b.close();
})();
