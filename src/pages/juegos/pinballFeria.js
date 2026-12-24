// Pinball del dragón · la feria de noche que se ve alrededor de la máquina: puestos en sombra y faroles desenfocados.
// Un único dibujo quieto en canvas 2D, por debajo de la mesa.
export function pintarFeria(lienzo) {
  const w = lienzo.clientWidth, h = lienzo.clientHeight;
  if (!w || !h) return;
  lienzo.width = w; lienzo.height = h;
  const g = lienzo.getContext("2d");
  const cielo = g.createLinearGradient(0, 0, 0, h);
  cielo.addColorStop(0, "#140a22");
  cielo.addColorStop(0.45, "#3a0d22");
  cielo.addColorStop(0.75, "#4e1218");
  cielo.addColorStop(1, "#170508");
  g.fillStyle = cielo;
  g.fillRect(0, 0, w, h);
  let semilla = 11;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const mancha = (x, y, r, color, a) => {
    const m = g.createRadialGradient(x, y, 0, x, y, r);
    m.addColorStop(0, `rgba(${color},${a})`);
    m.addColorStop(0.72, `rgba(${color},${a * 0.72})`);
    m.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = m;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  };
  // Tejados de los puestos a los lados, cada vez más oscuros hacia el centro
  const u = Math.min(h, 1100) / 10;
  for (const lado of [-1, 1]) for (let i = 2; i >= 0; i--) {
    const cx = lado < 0 ? u * (0.6 + i * 1.7) : w - u * (0.6 + i * 1.7), y = h * (0.46 - i * 0.06), a = u * (2 - i * 0.28);
    mancha(cx, y + u * 1.3, a * 1.5, "255,150,60", 0.3);
    g.fillStyle = ["#1d060c", "#2a0a13", "#380f1a"][i];
    g.beginPath();
    g.moveTo(cx - a * 1.25, y + u * 0.1);
    g.quadraticCurveTo(cx - a * 0.7, y - u * 0.15, cx - a * 0.42, y - u * 0.72);
    g.lineTo(cx + a * 0.42, y - u * 0.72);
    g.quadraticCurveTo(cx + a * 0.7, y - u * 0.15, cx + a * 1.25, y + u * 0.1);
    g.quadraticCurveTo(cx, y + u * 0.36, cx - a * 1.25, y + u * 0.1);
    g.fill();
    g.fillRect(cx - a * 0.94, y, u * 0.16, h);
    g.fillRect(cx + a * 0.94 - u * 0.16, y, u * 0.16, h);
    g.fillRect(cx - a * 0.94, y + u * 2.5, a * 1.88, h);
  }
  // Guirnaldas de faroles, de lejos a cerca
  for (const [n, y0, r, caida, a] of [[15, 0.09, 0.2, 0.05, 0.5], [9, 0.2, 0.36, 0.08, 0.62], [6, 0.34, 0.6, 0.05, 0.5]]) {
    for (let i = 0; i <= n; i++) {
      const x = (w * i) / n + (azar() - 0.5) * 12, y = h * (y0 + caida * Math.sin(((i % 5) / 5) * Math.PI)), R = u * r;
      mancha(x, y, R * 2.6, "255,110,40", a * 0.26);
      mancha(x, y, R, i % 3 ? "226,48,38" : "255,170,70", a);
      mancha(x, y + R * 0.1, R * 0.5, "255,214,140", a * 0.8);
    }
  }
  for (let i = 0; i < 46; i++) mancha(azar() * w, h * (0.35 + azar() * 0.6), u * (0.06 + azar() * 0.2), azar() > 0.3 ? "255,176,84" : "240,70,60", 0.1 + azar() * 0.22);
  const vela = g.createRadialGradient(w / 2, h * 0.55, h * 0.2, w / 2, h * 0.55, Math.max(w, h) * 0.75);
  vela.addColorStop(0, "rgba(14,2,6,.12)");
  vela.addColorStop(1, "rgba(14,2,6,.62)");
  g.fillStyle = vela;
  g.fillRect(0, 0, w, h);
}
