// v37 · Sopa de letras: lienzo 2D a pantalla completa con chispas, estallidos y el tiempo que hace en el escenario según la palabra.
// Solo trabaja mientras hay algo que pintar. Con movimiento reducido no hace nada.
import { sinMovimiento } from "../../../components/juegos/JuegoFx.jsx";

const TAU = Math.PI * 2, az = (a = 1, b = 0) => b + Math.random() * (a - b), uno = (l) => l[(Math.random() * l.length) | 0];
const guardados = new Map();
/** Dibujo pequeño que se repite (se pinta una vez y se copia) */
function estampa(clave, lado, pinta) {
  if (!guardados.has(clave)) {
    const c = document.createElement("canvas"); c.width = c.height = lado;
    const x = c.getContext("2d"); x.translate(lado / 2, lado / 2); x.scale(lado / 2, lado / 2); pinta(x); guardados.set(clave, c);
  }
  return guardados.get(clave);
}
const brillo = (color) => estampa(`b${color}`, 64, (x) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "#fff"); g.addColorStop(0.16, color); g.addColorStop(0.45, color + "55"); g.addColorStop(1, color + "00"); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); });
const petalo = (a, b) => estampa(`p${a}`, 48, (x) => { const g = x.createLinearGradient(0, -0.9, 0, 0.9); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0.9); x.bezierCurveTo(-0.95, 0.2, -0.6, -0.9, 0, -0.66); x.bezierCurveTo(0.6, -0.9, 0.95, 0.2, 0, 0.9); x.fill(); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 0.05; x.beginPath(); x.moveTo(0, 0.7); x.quadraticCurveTo(0.12, 0, 0, -0.45); x.stroke(); });
const hoja = (a, b) => estampa(`h${a}`, 48, (x) => { const g = x.createLinearGradient(-0.5, -0.8, 0.5, 0.8); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.moveTo(0, -0.95); x.quadraticCurveTo(0.7, 0, 0, 0.8); x.quadraticCurveTo(-0.7, 0, 0, -0.95); x.fill(); x.strokeStyle = "rgba(70,20,0,.55)"; x.lineWidth = 0.06; x.beginPath(); x.moveTo(0, -0.8); x.lineTo(0, 0.98); x.stroke(); });
const copo = () => estampa("copo", 64, (x) => { x.strokeStyle = "#fff"; x.lineCap = "round"; x.lineWidth = 0.09; for (let i = 0; i < 6; i++) { x.rotate(TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -0.88); x.moveTo(-0.2, -0.72); x.lineTo(0, -0.5); x.lineTo(0.2, -0.72); x.stroke(); } });
const corazon = () => estampa("cor", 64, (x) => { const g = x.createRadialGradient(-0.3, -0.35, 0.05, 0, 0, 1.1); g.addColorStop(0, "#ffc2cc"); g.addColorStop(0.35, "#ff4d6d"); g.addColorStop(1, "#a30f2d"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0.85); x.bezierCurveTo(-1.3, -0.1, -0.7, -1.05, 0, -0.42); x.bezierCurveTo(0.7, -1.05, 1.3, -0.1, 0, 0.85); x.fill(); });
const moneda = () => estampa("mon", 72, (x) => { const g = x.createLinearGradient(-0.8, -0.8, 0.8, 0.8); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.4, "#eebb45"); g.addColorStop(1, "#8f5d0d"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 0.92, 0, TAU); x.rect(0.27, -0.27, -0.54, 0.54); x.fill("evenodd"); x.strokeStyle = "#7a4d08"; x.lineWidth = 0.07; x.beginPath(); x.arc(0, 0, 0.74, 0, TAU); x.stroke(); x.strokeRect(-0.27, -0.27, 0.54, 0.54); });
const papel = () => estampa("pap", 64, (x) => { const g = x.createLinearGradient(-0.6, -0.8, 0.6, 0.8); g.addColorStop(0, "#fffdf3"); g.addColorStop(1, "#e9d6aa"); x.fillStyle = g; x.fillRect(-0.62, -0.85, 1.24, 1.7); x.fillStyle = "rgba(90,40,20,.5)"; for (let i = 0; i < 5; i++) x.fillRect(-0.42, -0.6 + i * 0.28, i === 4 ? 0.5 : 0.84, 0.07); });
const signo = (t, color) => estampa(`s${t}${color}`, 72, (x) => { x.scale(1 / 36, 1 / 36); x.font = '700 54px "Source Serif 4", "Noto Serif SC", serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.shadowColor = color; x.shadowBlur = 10; x.fillText(t, 0, 2); });
const huella = () => estampa("hue", 64, (x) => { x.fillStyle = "#ffe2a0"; for (const [a, b, r, s] of [[0, 0.32, 0.44, 0.36], [-0.56, -0.12, 0.17, 0.23], [-0.2, -0.5, 0.18, 0.25], [0.2, -0.5, 0.18, 0.25], [0.56, -0.12, 0.17, 0.23]]) { x.beginPath(); x.ellipse(a, b, r, s, 0, 0, TAU); x.fill(); } });
const panDeOro = () => estampa("pan", 40, (x) => { const g = x.createLinearGradient(-0.8, -0.8, 0.8, 0.8); g.addColorStop(0, "#fff6c9"); g.addColorStop(0.5, "#f2bd48"); g.addColorStop(1, "#a86d12"); x.fillStyle = g; x.beginPath(); x.moveTo(-0.7, -0.5); x.lineTo(0.1, -0.85); x.lineTo(0.85, -0.2); x.lineTo(0.5, 0.75); x.lineTo(-0.35, 0.6); x.fill(); });
const imagenes = new Map();
const imagen = (src) => { if (!imagenes.has(src)) { const i = new Image(); i.src = src; imagenes.set(src, i); } return imagenes.get(src); };

export class Efectos {
  constructor(canvas) {
    this.c = canvas; this.x = canvas.getContext("2d"); this.lista = []; this.velos = []; this.cuadro = 0; this.quieto = sinMovimiento(); this.tope = 420;
    this.medir = () => { this.d = Math.min(1.5, window.devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; canvas.width = this.W * this.d; canvas.height = this.H * this.d; };
    this.medir(); addEventListener("resize", this.medir);
  }
  destruir() { cancelAnimationFrame(this.cuadro); removeEventListener("resize", this.medir); this.lista = []; }
  arrancar() { if (!this.cuadro && !this.quieto) { this.antes = 0; this.cuadro = requestAnimationFrame(this.paso); } }
  /** p: { x, y, vx, vy, g gravedad, r radio, va giro, vida, im imagen, add, roce, retraso, mece, plano (gira como una moneda) } */
  echar(p) { if (this.quieto || this.lista.length > this.tope) return; this.lista.push({ vx: 0, vy: 0, g: 0, r: 6, a: az(TAU), va: 0, vida: 1, roce: 0, t: -(p.retraso || 0), ...p }); this.arrancar(); }
  paso = (ahora) => {
    const dt = this.antes ? Math.min(0.05, (ahora - this.antes) / 1000) : 1 / 60, x = this.x; this.antes = ahora; this.cuadro = 0;
    x.setTransform(this.d, 0, 0, this.d, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, this.W, this.H);
    this.velos = this.velos.filter((v) => { v.t += dt; const u = v.t / v.dura; if (u >= 1) return false; x.save(); v.pinta(x, u, this.W, this.H, v.t); x.restore(); return true; });
    this.lista = this.lista.filter((p) => {
      p.t += dt; if (p.t < 0) return true;
      const u = p.t / p.vida; if (u >= 1) return false;
      p.vy += p.g * dt; if (p.roce) { const k = Math.exp(-p.roce * dt); p.vx *= k; p.vy *= k; }
      p.x += p.vx * dt + (p.mece ? Math.sin(p.t * 2.4 + p.a) * p.mece * dt : 0); p.y += p.vy * dt; p.giro = (p.giro ?? p.a) + p.va * dt;
      const im = typeof p.im === "function" ? p.im() : p.im; if (!im || (im.complete === false) || !(im.width || im.naturalWidth)) return true;
      const e = p.r * (p.crece ? 0.3 + 0.7 * Math.min(1, u * 5) : 1) * (p.mengua ? 1 - u * p.mengua : 1);
      x.globalCompositeOperation = p.add ? "lighter" : "source-over"; x.globalAlpha = Math.max(0, (p.alfa ?? 1) * Math.min(1, u * 12) * Math.min(1, (1 - u) * 3));
      const c = Math.cos(p.giro) * e, s = Math.sin(p.giro) * e, k = p.plano ? Math.cos(p.t * p.plano + p.a) : 1;
      x.setTransform(c * k * this.d, s * k * this.d, -s * this.d, c * this.d, p.x * this.d, p.y * this.d);
      const pr = im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1; x.drawImage(im, -1, -pr, 2, 2 * pr);
      return true;
    });
    if (this.lista.length || this.velos.length) this.cuadro = requestAnimationFrame(this.paso);
    else { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, this.c.width, this.c.height); }
  };
  velo(dura, pinta) { if (this.quieto) return; this.velos.push({ t: 0, dura, pinta }); this.arrancar(); }

  /** Chispas que deja el dedo */
  estela(px, py, color, n = 2) { for (let i = 0; i < n; i++) this.echar({ x: px + az(9, -9), y: py + az(9, -9), vx: az(60, -60), vy: az(30, -90), g: 170, r: az(6, 2.2), vida: az(0.7, 0.3), im: brillo(color), add: true, mengua: 0.8 }); }
  estallido(px, py, color, n = 34, v = 420) { for (let i = 0; i < n; i++) { const a = az(TAU), s = az(v, v * 0.2); this.echar({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, g: 330, roce: 2.1, r: az(9, 3), vida: az(1.05, 0.45), im: brillo(uno([color, "#ffd25e", "#fff0b0"])), add: true, mengua: 0.8 }); } }
  aro(px, py, color, hasta = 260) { this.velo(0.6, (x, u) => { const q = 1 - (1 - u) ** 3; x.globalCompositeOperation = "lighter"; x.globalAlpha = (1 - u) * 0.85; x.strokeStyle = color; x.lineWidth = 12 * (1 - u) + 1; x.beginPath(); x.arc(px, py, 20 + q * hasta, 0, TAU); x.stroke(); }); }

  /** Lo que pasa en el escenario con cada palabra. (px, py) = dónde está · src = su dibujo */
  ambiente(tipo, px, py, src) {
    if (this.quieto) return;
    const { W, H } = this, m = W < 700 ? 0.62 : 1, cae = (n, f) => { for (let i = 0; i < n * m; i++) this.echar({ y: -30, x: az(W), retraso: az(1), alfa: 0.95, ...f(i) }); };
    const brota = (n, f) => { for (let i = 0; i < n * m; i++) { const a = -Math.PI / 2 + az(1.15, -1.15), s = az(620, 260); this.echar({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 640, va: az(5, -5), vida: az(1.7, 1.1), retraso: 0.1 + i * 0.018, crece: true, ...f(i) }); } };
    const tinte = (dura, color, modo = "source-over", k = 1) => this.velo(dura, (x, u) => { x.globalCompositeOperation = modo; x.globalAlpha = Math.sin(Math.PI * u) * k; x.fillStyle = color; x.fillRect(0, 0, W, H); });
    switch (tipo) {
      case "sol": this.velo(2, (x, u) => { const k = Math.sin(Math.PI * u); x.globalCompositeOperation = "lighter"; x.translate(px, py); for (let i = 0; i < 14; i++) { x.save(); x.rotate((i / 14) * TAU + u * 0.5); const L = Math.hypot(W, H), g = x.createLinearGradient(0, 0, L * 0.8, 0); g.addColorStop(0, `rgba(255,214,110,${0.42 * k})`); g.addColorStop(1, "rgba(255,170,60,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(L, -L * 0.07); x.lineTo(L, L * 0.07); x.fill(); x.restore(); } }); break;
      case "noche": tinte(2.4, "#050826", "source-over", 0.55); for (let i = 0; i < 70 * m; i++) this.echar({ x: az(W), y: az(H * 0.8), r: az(9, 3), vida: az(2.2, 1.2), retraso: az(0.5), im: brillo("#cfe0ff"), add: true }); for (let i = 0; i < 3; i++) this.velo(1.3 + i * 0.35, ((sx, sy) => (x, u) => { const q = Math.max(0, u * 1.6 - 0.6); if (!q) return; x.globalCompositeOperation = "lighter"; const a = sx - q * W * 0.4, b = sy + q * W * 0.17, g = x.createLinearGradient(a, b, a + 150, b - 64); g.addColorStop(0, `rgba(255,255,255,${1 - q})`); g.addColorStop(1, "rgba(160,190,255,0)"); x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 150, b - 64); x.stroke(); })(az(W, W * 0.5), az(H * 0.3))); break;
      case "lluvia": tinte(2.3, "#1b3350", "source-over", 0.34); this.velo(2.2, (x, u, w, h, t) => { x.strokeStyle = "rgba(205,230,255,.75)"; x.globalAlpha = Math.sin(Math.PI * u); x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < 190 * m; i++) { const a = (((i * 53) % 101) / 101) * w * 1.25, b = ((((i * 71) % 103) / 103 + t * (1.5 + (i % 5) * 0.14)) % 1) * (h + 60) - 40; x.moveTo(a - b * 0.14, b); x.lineTo(a - b * 0.14 - 4.5, b + 30); } x.stroke(); }); break;
      case "nieve": tinte(2.4, "#bfe0ff", "source-over", 0.14); cae(60, () => ({ y: az(H * 0.4, -60), vy: az(210, 90), mece: 60, r: az(14, 5), va: az(1.6, -1.6), vida: az(2.8, 1.8), im: copo(), retraso: az(0.7) })); break;
      case "viento": for (let i = 0; i < 46 * m; i++) this.echar({ x: -40, y: az(H), vx: az(1500, 800), vy: az(60, -60), r: az(13, 6), va: az(9, -9), vida: 2, retraso: az(0.8), im: uno([hoja("#9ccc5a", "#3f7a2a"), petalo("#ffe3ec", "#f29bb8")]) }); this.velo(1.7, (x, u, w, h, t) => { x.strokeStyle = "#fff"; x.lineCap = "round"; x.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const q = u * 1.9 - i * 0.09; if (q <= 0 || q >= 1) continue; const y = h * (0.08 + i * 0.1); x.globalAlpha = Math.sin(Math.PI * q) * 0.55; x.beginPath(); for (let k = 0; k < 14; k++) { const a = (q * 1.3 - 0.3 + k * 0.022) * w; k ? x.lineTo(a, y + Math.sin(k * 0.5 + t * 5 + i) * 12) : x.moveTo(a, y); } x.stroke(); } }); break;
      case "otono": cae(48, () => ({ vy: az(300, 150), mece: 170, r: az(18, 9), va: az(4, -4), vida: az(3, 2), plano: az(5, 2), im: uno([hoja("#ffb13d", "#c8451a"), hoja("#e8562a", "#8f1c14"), hoja("#f2d04e", "#b8741a")]) })); break;
      case "agua": tinte(1.9, "#1c86b8", "source-over", 0.2); for (let i = 0; i < 4; i++) this.velo(1 + i * 0.24, (x, u) => { const q = Math.max(0, (u - i * 0.13) / (1 - i * 0.13)); x.globalAlpha = (1 - q) * 0.8; x.strokeStyle = "#c9f1ff"; x.lineWidth = 7 * (1 - q) + 1; x.beginPath(); x.ellipse(px, py, 24 + q * 460 * m, 14 + q * 280 * m, 0, 0, TAU); x.stroke(); }); brota(40, () => ({ r: az(11, 4), im: estampa("gota", 40, (x) => { const g = x.createRadialGradient(-0.25, -0.3, 0, 0, 0, 0.95); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#9fe0ff"); g.addColorStop(1, "rgba(30,120,190,.75)"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 0.95, 0, TAU); x.fill(); }), g: 900 })); break;
      case "fuego": tinte(1.8, "#ff5a14", "lighter", 0.14); for (let i = 0; i < 90 * m; i++) this.echar({ x: px + az(150, -150) * m, y: py + az(60, -10), vx: az(70, -70), vy: az(-160, -470), mece: 90, r: az(24, 6), vida: az(1.5, 0.6), retraso: az(0.6), im: brillo(uno(["#ff7a1e", "#ffb53a", "#ff4a1a"])), add: true, mengua: 0.85 }); break;
      case "amor": brota(30, () => ({ r: az(20, 8), im: corazon(), g: -120, roce: 1.7, mece: 70, va: 0, a: 0, giro: az(0.4, -0.4), vida: az(2.2, 1.3) })); break;
      case "petalos": cae(56, () => ({ vy: az(250, 120), vx: az(60, -30), mece: 120, r: az(15, 7), va: az(3, -3), plano: az(4, 1.5), vida: az(3, 2), im: uno([petalo("#fff0f4", "#f58fb0"), petalo("#ffdbe6", "#e8638f")]) })); break;
      case "monedas": brota(40, () => ({ r: az(20, 11), im: moneda(), plano: az(13, 7), g: 1050 })); break;
      case "musica": brota(24, (i) => ({ r: az(26, 14), im: signo(uno(["♪", "♫", "♬"]), uno(["#ffe08a", "#ffffff", "#ffb0a0"])), g: -60, roce: 1.4, mece: 130, va: 0, a: 0, giro: az(0.4, -0.4), vida: az(2.3, 1.4), retraso: i * 0.05 })); break;
      case "fiesta": for (let k = 0; k < 5; k++) setTimeout(() => this.fuegos(az(W * 0.9, W * 0.1), az(H * 0.5, H * 0.1)), k * 190); break;
      case "vuelo": for (let i = 0; i < 9; i++) this.echar({ x: -260, y: H * (0.05 + i * 0.11), vx: az(1300, 700), r: az(170, 90) * m, a: 0, giro: 0, vida: 2.3, retraso: i * 0.07, alfa: 0.6, im: imagen("./theme/ruta/mundo/A1/nube1.webp") }); if (src) this.echar({ x: -100, y: H * 0.46, vx: W / 1.2, vy: -H * 0.2, r: 62 * m + 10, a: 0, giro: -0.1, vida: 1.6, retraso: 0.15, im: imagen(src) }); break;
      case "tiempo": this.velo(1.8, (x, u) => { const k = Math.sin(Math.PI * u), R = 190 * m + 40; x.translate(px, py); x.globalCompositeOperation = "lighter"; x.strokeStyle = x.fillStyle = "#ffd76e"; x.globalAlpha = k * 0.85; for (let i = 0; i < 60; i++) { x.save(); x.rotate((i / 60) * TAU); x.fillRect(-(i % 5 ? 1 : 2.5), -R, i % 5 ? 2 : 5, i % 5 ? 10 : 24); x.restore(); } for (const [v, l, g] of [[2, 0.55, 8], [14, 0.86, 4]]) { x.save(); x.rotate(u * u * v); x.fillRect(-g / 2, -R * l, g, R * l); x.restore(); } }); break;
      case "papel": brota(20, () => ({ r: az(28, 16), im: papel(), roce: 0.9, g: 420, plano: az(5, 2), vida: az(2.2, 1.4) })); break;
      case "rayo": tinte(0.5, "#fff6c8", "lighter", 0.3); this.velo(0.75, (x, u) => { x.globalCompositeOperation = "lighter"; x.globalAlpha = (1 - u) * (Math.sin(u * 60) > -0.4 ? 1 : 0.35); x.lineJoin = "round"; for (const [g, c] of [[14, "rgba(90,170,255,.4)"], [4, "#fff"]]) { x.strokeStyle = c; x.lineWidth = g; for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(px, py); for (let j = 1; j < 7; j++) { const a = (k / 7) * TAU + Math.sin(j * 7.3 + k * 3.1) * 0.24, d = j * 52 * m; x.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d); } x.stroke(); } } }); this.estallido(px, py, "#8fd0ff", 30, 620); break;
      case "huellas": { const dir = px > W / 2 ? -1 : 1; for (let i = 0; i < 12; i++) this.echar({ x: px + dir * i * 58 * m, y: py + (i % 2 ? 26 : -8) + Math.sin(i * 0.7) * 30, r: 21 * m + 5, a: 0, giro: (dir * Math.PI) / 2, vida: 1.7, retraso: 0.12 + i * 0.085, crece: true, im: huella() }); if (src) brota(7, () => ({ r: az(34, 22), im: imagen(src) })); break; }
      case "voz": for (let i = 0; i < 4; i++) this.velo(0.8 + i * 0.26, (x, u) => { const q = Math.max(0, (u - i * 0.16) / (1 - i * 0.16)); x.globalAlpha = (1 - q) * 0.75; x.strokeStyle = "#ffe7a6"; x.lineWidth = 5 * (1 - q) + 1; x.beginPath(); x.arc(px, py, 40 + q * 420 * m, 0, TAU); x.stroke(); }); cae(18, () => ({ y: az(H), r: az(7, 3), vy: -60, vida: 1.6, im: brillo("#ffd76e"), add: true })); break;
      case "oro": brota(44, () => ({ r: az(13, 4), im: panDeOro(), plano: az(9, 3), g: 300, roce: 0.9, mece: 50, vida: az(2.4, 1.4) })); this.estallido(px, py, "#ffc04d", 30, 560); break;
      default: if (src) brota(24, () => ({ r: az(32, 15), im: imagen(src), g: 900 }));
    }
  }
  fuegos(px, py) { const c = uno(["#ffb13d", "#ff5a5a", "#7fe0a8", "#ffe08a", "#ff9ad0", "#8fc8ff"]); for (let i = 0; i < 54; i++) { const a = (i / 54) * TAU, s = az(330, 270) * (i % 2 ? 1 : 0.62); this.echar({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 120, roce: 1.6, r: az(9, 5), vida: az(1.6, 1), im: brillo(c), add: true, mengua: 0.75 }); } this.echar({ x: px, y: py, r: 90, vida: 0.35, im: brillo("#fff0c0"), add: true }); }
}
