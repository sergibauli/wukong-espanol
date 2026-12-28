// Un tramo de la película, fotograma a fotograma y casi sin pérdida: node render-tramo.cjs SALIDA.mp4 PRIMERO CUANTOS [procesos=2] [escala=1] [cada=1]
// PRIMERO es el fotograma de la película (30 por segundo). Con cada>1 saca una muestra (hoja de contactos SALIDA.jpg).
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => { const [, , O, a, n, np = 2, esc = 1, cada = 1] = process.argv, D = O.replace(/\.mp4$/, '') + '-f'; fs.mkdirSync(D, { recursive: true });
  const L = []; for (let i = 0; i < +n; i += +cada) L.push(i); const tot = L.length, t0 = Date.now(), tr = Math.ceil(tot / np), nom = (i) => `${D}/f_${String(i / cada).padStart(4, '0')}.jpg`; let h = 0;
  await Promise.all([...Array(+np)].map(async (_, k) => { const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await nav.newPage({ viewport: { width: Math.round(1080 * esc), height: Math.round(1920 * esc) } });
    p.on('console', (m) => { if (/sin fotograma|rror/.test(m.text())) console.log(m.text().slice(0, 300)); }); p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto('http://127.0.0.1:8765/promo-douyin/v2/film/index.html?escala=' + esc); await p.waitForFunction(() => window.LISTO, null, { timeout: 60000 });
    for (const i of L.slice(k * tr, (k + 1) * tr)) { h++; if (fs.existsSync(nom(i))) continue; await p.evaluate((t) => window.pintar(t), (+a + i) / 30); await p.screenshot({ path: nom(i), type: 'jpeg', quality: cada > 1 ? 90 : 98 }); if (h % 20 === 0) console.log(`${h}/${tot}`, ((Date.now() - t0) / 60000).toFixed(1) + ' min'); }
    await nav.close(); }));
  if (+cada > 1) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${D}/f_%04d.jpg`, '-vf', 'scale=270:-1,tile=8x' + Math.ceil(tot / 8), '-frames:v', '1', O.replace(/\.mp4$/, '.jpg')]);
  else execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${D}/f_%04d.jpg`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '11', '-pix_fmt', 'yuv420p', '-threads', '2', O]);
  console.log('listo', O); })();
