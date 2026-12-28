// Nota de la clave propia, en una capa aparte (PNG transparente 1080×1920): node nota-clave.cjs SALIDA.png [texto]
// Se pone con ffmpeg sobre el render; así se quita o se cambia sin volver a calcular (ver herramientas/examenes.sh).
const { chromium } = require('playwright'); (async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('http://127.0.0.1:8765/promo-douyin/v2/film/viaje.html?lista=examenes.js&escala=0.1'); await p.waitForFunction(() => window.LISTO);
  await p.setContent(`<link rel="stylesheet" href="http://127.0.0.1:8765/promo-douyin/node_modules/@fontsource/noto-sans-sc/700.css"><style>html,body{margin:0;background:transparent}div{position:absolute;left:0;width:1000px;top:1436px;text-align:center}span{display:inline-block;font:700 38px "Noto Sans SC";line-height:64px;padding:0 30px;color:#fff3d6;background:rgba(16,6,10,.86);border-radius:34px;border:2px solid rgba(240,190,90,.7)}</style><div><span>${process.argv[3] || '智能批改需自备密钥，费用另计'}</span></div>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); console.log(await p.evaluate(() => [document.fonts.check('700 38px "Noto Sans SC"'), JSON.stringify(document.querySelector('span').getBoundingClientRect())])); await p.screenshot({ path: process.argv[2], omitBackground: true }); await b.close();
})();
