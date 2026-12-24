// Fotogramas sueltos: node vistazo.cjs SALIDA escala t1 t2 …
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const [, , S, esc, ...ts] = process.argv; fs.mkdirSync(S, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: Math.round(1080 * esc), height: Math.round(1920 * esc) } }); p.on('console', (m) => { if (/error|warning/.test(m.type()) && !/GPU stall|favicon/.test(m.text())) console.log('·', m.text().slice(0, 900)); }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8765/promo-douyin/v2/film/index.html?escala=' + esc); await p.waitForFunction(() => window.LISTO, null, { timeout: 25000 });
  for (const t of ts) { const a = Date.now(); await p.evaluate((x) => window.pintar(x), +t); const m = Date.now() - a; await p.screenshot({ path: `${S}/v_${(+t).toFixed(2).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 93 }); console.log(t, m, 'ms', Date.now() - a - m); }
  await b.close(); })();
