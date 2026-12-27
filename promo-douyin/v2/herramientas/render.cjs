// Render completo por trozos en paralelo: node render.cjs SALIDA [desde hasta] [procesos=3] [escala=1]
// Cada trozo se guarda como SALIDA/t_NNNN.mp4; si se corta, al repetir solo hace los que falten (borra los que quieras rehacer).
// PAGINA='viaje.html?lista=viaje60.js,viaje60-fin.js&' pinta el Viaje; PAGINA='viaje.html?lista=remates.js&' pinta los remates (reloj propio en los dos casos).
const { chromium } = require('playwright'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
(async () => { const [, , S, a = 0, b = 196.875, np = 3, esc = 1] = process.argv, TR = 60, F0 = Math.round(a * 30), F1 = Math.round(b * 30); fs.mkdirSync(S, { recursive: true });
  const cola = []; for (let f = F0 - (F0 % TR); f < F1; f += TR) if (!fs.existsSync(`${S}/t_${String(f).padStart(5, '0')}.mp4`)) cola.push(f); const total = cola.length; let hechos = 0; const t0 = Date.now();
  await Promise.all([...Array(+np)].map(async () => { const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let p = null, n = 0;
    while (cola.length) { const f0 = cola.shift(), out = `${S}/t_${String(f0).padStart(5, '0')}.mp4`; if (!p || n++ % 6 === 0) { if (p) await p.close(); p = await nav.newPage({ viewport: { width: Math.round(1080 * esc), height: Math.round(1920 * esc) } }); p.on('console', (m) => { if (/sin fotograma|rror/.test(m.text())) console.log(f0, m.text().slice(0, 200)); }); p.on('pageerror', (e) => console.log('ERR', f0, e.message)); await p.goto('http://127.0.0.1:8765/promo-douyin/v2/film/' + (process.env.PAGINA || 'index.html?') + 'escala=' + esc); await p.waitForFunction(() => window.LISTO, null, { timeout: 60000 }); }
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-threads', '1', out + '.tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = f0; f < Math.min(f0 + TR, F1); f++) { await p.evaluate((t) => window.pintar(t), f / 30); const im = await p.screenshot({ type: 'jpeg', quality: 96 }); if (!ff.stdin.write(im)) await new Promise((r) => ff.stdin.once('drain', r)); }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r)); fs.renameSync(out + '.tmp.mp4', out); console.log(`${++hechos}/${total}`, ((Date.now() - t0) / 60000).toFixed(1) + ' min'); }
    await nav.close(); }));
})();
