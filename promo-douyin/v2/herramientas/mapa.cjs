// Mapa de sonidos: una captura alta; mapa.py hace el desplazamiento (NODE_PATH=$(npm root -g) node herramientas/mapa.cjs)
const { chromium } = require('playwright'), fs = require('fs'), D = __dirname + '/../capturas/mapa';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const c = await b.newContext({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1.5, hasTouch: true, permissions: ['microphone'] }); await c.route(/deepseek\.com|workers\.dev/, (r) => r.abort());
  await c.addInitScript(() => { sessionStorage.setItem('dele_auth', 'true'); sessionStorage.setItem('dele_expiry', String(Date.now() + 36e6)); sessionStorage.setItem('mono-fab-pista', '1'); }); await c.addInitScript({ path: __dirname + '/../../herramientas/semilla-progreso.js' });
  const p = await c.newPage(); await p.goto('http://127.0.0.1:' + (process.env.PUERTO || 5190) + '/#/pronunciacion?f=rr&s=rra', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.ve35-placa', { timeout: 40000 }); await p.waitForTimeout(2500);
  await p.getByText('Mapa de sonidos').first().click({ force: true }); await p.waitForTimeout(2500); fs.mkdirSync(D, { recursive: true });
  await p.setViewportSize({ width: 820, height: 1900 }); await p.waitForTimeout(3000); await p.screenshot({ path: D + '/../mapa-alto.png' });
  await b.close();
})();
