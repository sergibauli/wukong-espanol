// Tablero de «El viaje del Rey Mono» visto de frente, para convertirlo en un tablero 3D gigante
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--mute-audio'] }), c = await b.newContext({ viewport: { width: 1200, height: 1300 }, deviceScaleFactor: 2 }); await c.route(/deepseek\.com|workers\.dev|clerk\.accounts/, (r) => r.abort());
  await c.addInitScript(() => { sessionStorage.setItem('dele_auth', 'true'); sessionStorage.setItem('dele_expiry', String(Date.now() + 36e6)); }); await c.addInitScript({ path: __dirname + '/../../herramientas/semilla-progreso.js' });
  const p = await c.newPage(); await p.goto('http://127.0.0.1:5190/#/juegos/viaje-mono?m=14', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.vm-empezar:not([disabled])', { timeout: 60000 }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.vm-empezar').click()); await p.waitForTimeout(6000);
  console.log(await p.evaluate(() => { const t = document.querySelector('.vm-tablero'); const s = document.createElement('style'); s.textContent = '.vm-props,[class*=vm-ficha],.vm-modal-fondo,.vm-tiro,[class*=sombra]{display:none!important} *{animation:none!important;transition:none!important}'; document.head.append(s); document.body.replaceChildren(t); document.body.style.cssText = 'margin:0;background:none'; t.style.cssText = 'position:fixed!important;left:0;top:0;width:1024px;height:1024px;transform:none!important;margin:0;inset:auto;left:0;top:0'; return t.outerHTML.slice(0, 700); }));
  await p.waitForTimeout(1500); await p.screenshot({ path: __dirname + '/../capturas/tablero.png', clip: { x: 0, y: 0, width: 1024, height: 1024 } }); await b.close();
})();
