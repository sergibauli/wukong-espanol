// Qué se graba de la web y con qué gestos. Cada clip acaba en v2/capturas/<clip>/f_000.jpg a 30 fps.
const lugar = (t) => ({ txt: t, en: '.un34p-lugar' }), SIG = '[aria-label^="Unidad siguiente"]', LUG = '.un34p-lugar';
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
// desplaza el contenedor con scroll que haya bajo el centro de la pantalla
const baja = (p, y) => p.evaluate((v) => { let e = window.__sc; if (!e) { const t = [document.scrollingElement, ...document.querySelectorAll('*')].filter((x) => x.scrollHeight > x.clientHeight + 200 && x.clientHeight > 500 && (x === document.scrollingElement || /auto|scroll/.test(getComputedStyle(x).overflowY))); e = window.__sc = t.sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || document.scrollingElement; window.__y0 = e.scrollTop; } e.scrollTop = window.__y0 + v; }, y);
const nivel = (n) => ({ txt: n, en: 'button,[role=tab],[role=radio]' });
module.exports = {
  prueba: { ruta: '/modulos', lista: '[class*=un36l-]', async accion({ marcos, clic }) { await marcos(3); await clic(SIG); await marcos(9); } },
  portada: { ruta: '/', fuera: true, espera: 9000, async accion({ marcos }) { await marcos(75); } },
  unidades: { ruta: '/modulos', lista: '[class*=un36l-]', async accion({ marcos, clic }) { await marcos(6); await clic(SIG); await marcos(42); await clic(SIG); await marcos(42); } },
  niveles: { ruta: '/modulos', lista: '[class*=un36l-]', async accion({ marcos, clic, pasa }) { await marcos(2); for (const n of ['A2', 'B1', 'B2']) { await clic(nivel(n)); await marcos(45); await pasa(600); await marcos(4); } } },
  pabellon: { ruta: '/modulos/modulo-3', lista: LUG, async accion({ marcos, clic }) { await marcos(50); await clic(lugar('Diálogos')); await marcos(50); } },
  dialogo: { ruta: '/modulos/modulo-3', lista: LUG, async accion({ marcos, clic, pasa }) { await clic(lugar('Diálogos')); await pasa(4000); await clic({ txt: 'Presentando amigos', en: '.un34-cartel' }); await marcos(24); await pasa(2500); await marcos(70); } },
  guia: { ruta: '/modulos/modulo-3', lista: LUG, async accion({ p, marcos, clic, pasa }) { await clic(lugar('Guía')); await pasa(4000); await marcos(10); await marcos(50, (k) => baja(p, 900 * io(k))); await clic('.un34u-trad'); await marcos(24); } },
  dic: { ruta: '/diccionarios', lista: '.bt34-flecha', espera: 9000, async accion({ marcos, clic }) { await marcos(24); for (let i = 0; i < 2; i++) { await clic('[aria-label^="Tema siguiente"]'); await marcos(36); } } },
  gato: { ruta: '/diccionarios', lista: '.bt34-flecha', espera: 9000, async accion({ p, marcos, pasa }) { await p.evaluate(() => document.querySelector('input').focus()); await marcos(4); for (const c of 'gato') { await p.evaluate((c) => { const i = document.querySelector('input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, i.value + c); i.dispatchEvent(new Event('input', { bubbles: true })); }, c); await marcos(6); } await marcos(40); } },
  tablillas: { ruta: '/diccionarios?vista=temas', lista: '[class*=bt34-]', espera: 9000, async accion({ p, marcos }) { await marcos(70, (k) => baja(p, 1500 * io(k))); } },
  sonidos: { ruta: '/pronunciacion', lista: '.mp35-piedra', async accion({ p, marcos }) { await marcos(8); await marcos(50, (k) => baja(p, 700 * io(k))); } },
  rra: { ruta: '/pronunciacion?f=rr&s=rra', lista: '.ve35-placa', espera: 9000, async accion({ marcos, clic }) { await marcos(20); await clic({ txt: 'Escucha', en: '.ve35-placa' }); await marcos(80); } },
  ruta: { ruta: '/ruta', lista: '.path-node', espera: 9000, async accion({ p, marcos }) { await marcos(100, (k) => baja(p, 2600 * io(k))); } },
  biombo: { ruta: '/oficial', lista: '.de34o-btn', espera: 9000, async accion({ marcos, clic }) { await marcos(20); for (const n of ['B2', 'A2']) { await clic(nivel(n)); await marcos(40); } } },
  lectura: { ruta: '/oficial/A2/1', lista: '.de34n-op', async accion({ marcos, clic }) { await marcos(12); await clic({ txt: 'En Prado', en: '.de34n-op' }); await marcos(18); await clic({ txt: 'Comprobar' }); await marcos(34); } },
  auditiva: { ruta: '/oficial/A2/1', lista: '.de34n-op', async accion({ marcos, clic, pasa }) { await clic({ txt: 'Auditiva', en: 'button,[role=tab],a' }); await pasa(3000); await marcos(40); } },
  tv: { ruta: '/tv', lista: '.re34-principal', espera: 9000, async accion({ marcos, clic }) { await marcos(20); await clic('[aria-label^="Cara siguiente"]'); await marcos(50); } },
  juegos: { ruta: '/juegos', lista: '.jp34-hueco', espera: 9000, async accion({ p, marcos }) { await marcos(24); await marcos(46, (k) => baja(p, 420 * io(k))); } },
  fichas: { ruta: '/juegos/fichas-palacio?m=14', lista: 'button', espera: 9000, async accion({ marcos, clic }) { await clic({ txt: 'Jugar' }); await marcos(80); } },
  pinball: { ruta: '/juegos/pinball-dragon?m=14', lista: 'button', espera: 9000, async accion({ p, marcos, clic, pasa }) { await clic({ txt: 'Jugar' }); await pasa(1800); await p.keyboard.down('Space'); await marcos(16); await p.keyboard.up('Space'); await marcos(75, async (k, i) => { if (i % 14 === 6) { await p.keyboard.down('ArrowLeft'); await p.keyboard.down('ArrowRight'); } if (i % 14 === 10) { await p.keyboard.up('ArrowLeft'); await p.keyboard.up('ArrowRight'); } }); } },
  uno: { ruta: '/juegos/uno?m=14', lista: 'button', espera: 9000, async accion({ marcos, clic }) { await clic({ txt: 'Jugar' }); await marcos(80); } },
  viaje: { ruta: '/juegos/viaje-mono?m=14', lista: '.vm-empezar', async accion({ marcos, clic, pasa }) { await clic('.vm-empezar'); await marcos(60); await pasa(2500); await marcos(30); } },
  kartini: { ruta: '/juegos/turbo-kart?m=3', lista: '.wk-jade', async accion({ marcos }) { await marcos(45); } },
  kart: { ruta: '/juegos/turbo-kart?m=3', q: '?auto=1&sim=1', lista: '.wk-titulo', dpr: 1.5, async accion({ p, marcos, clic, pasa }) { await p.evaluate(() => document.querySelector('.wk-titulo').click()); await pasa(1200); await clic({ txt: 'SELECCIONAR', en: 'button' }); await pasa(1200); await clic({ txt: 'CORRER', en: 'button' });
    const est = () => p.evaluate(() => window.__tkr?.game?.state ?? null); for (let i = 0; i < 150 && (await est()) !== 'countdown'; i++) await pasa(200); console.log('kart', await est()); await pasa(2500, 20); await marcos(60); await pasa(9000, 10); await marcos(90); } },
  kartfondo: { ruta: '/juegos/turbo-kart?m=3', lista: '.wk-jade', async accion({ p, marcos }) { await p.addStyleTag({ content: 'button,a,.wk-titulo{opacity:0!important}' }); await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/BridgeMind|MIT/.test(n.nodeValue)) n.parentElement.style.visibility = 'hidden'; }); await marcos(75); } },
  movil: { ruta: '/modulos', lista: '[class*=un36l-]', tam: [390, 844], dpr: 3, async accion({ marcos }) { await marcos(1); } },
  escritorio: { ruta: '/modulos', lista: '[class*=un36l-]', tam: [1440, 900], dpr: 1.4, async accion({ marcos }) { await marcos(1); } },
};
