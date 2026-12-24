// v34 · Dibujos del rollo de examen: el dibujo tejido de la seda y la aguada del papel de cada nivel.
export const MUNDO = {
  A1: { seda: "#14603f", clara: "#4fa37c", hilo: "#e6cf83", tinta: "#1d5a3c", cordon: "#c22a2f", remate: "#7fc49a", jade: true },
  A2: { seda: "#b23a0c", clara: "#e98540", hilo: "#ffd98a", tinta: "#9a3208", cordon: "#7a1020", remate: "#c98a45", jade: false },
  B1: { seda: "#1b3a72", clara: "#5a84c0", hilo: "#dfe0c8", tinta: "#1d3f78", cordon: "#c22a2f", remate: "#bcd9d2", jade: true },
  B2: { seda: "#4a1c80", clara: "#8b5cc4", hilo: "#ffd061", tinta: "#552390", cordon: "#d8a02c", remate: "#dba03c", jade: false },
};

const nube = (x, cx, cy, s, giro = 0) => { // nube ruyi (如意云)
  x.save(); x.translate(cx, cy); x.rotate(giro); x.scale(s, s); x.lineWidth = 0.09; x.lineCap = "round";
  for (const m of [-1, 1]) { x.beginPath(); x.arc(m * 0.42, 0.05, 0.3, Math.PI * (m > 0 ? 1.1 : -0.1), Math.PI * (m > 0 ? 2.75 : -1.75), m < 0); x.arc(m * 0.42, 0.07, 0.13, Math.PI * (m > 0 ? 0.75 : 0.25), Math.PI * (m > 0 ? 1.9 : -0.9), m < 0); x.stroke(); }
  x.beginPath(); x.arc(0, -0.2, 0.33, Math.PI * 1.02, Math.PI * 1.98); x.stroke();
  x.beginPath(); x.moveTo(-0.95, 0.42); x.quadraticCurveTo(0, 0.2, 0.95, 0.42); x.quadraticCurveTo(0, 0.4, -0.95, 0.42); x.fill(); x.stroke();
  x.restore();
};
const hojaB = (x, px, py, a, l) => { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.35, -l * 0.15, l, 0); x.quadraticCurveTo(l * 0.35, l * 0.13, 0, 0); x.fill(); x.restore(); };

const FIGURA = {
  A1(x) { // ramo de bambú dentro de un aro
    x.lineWidth = 0.07;
    for (const [px, k, i] of [[-0.16, 1, -0.08], [0.2, 0.86, 0.07]]) for (let j = 0; j < 4; j++) { const y0 = 0.86 * k - j * 0.42 * k; x.beginPath(); x.lineWidth = 0.1; x.moveTo(px + i * j, y0); x.lineTo(px + i * (j + 0.9), y0 - 0.36 * k); x.stroke(); }
    for (const [px, py, a, l] of [[-0.2, 0.2, 2.6, 0.56], [-0.22, 0.2, 3.05, 0.52], [-0.24, 0.2, 2.15, 0.46], [0.25, -0.05, 0.5, 0.56], [0.25, -0.05, 0.1, 0.52], [0.25, -0.05, 0.95, 0.46], [-0.42, -0.55, 3.5, 0.42], [-0.42, -0.55, 2.8, 0.46], [0.42, -0.56, -0.5, 0.42], [0.4, -0.56, 0.2, 0.46], [0, -0.5, -1.5, 0.42], [0, -0.45, -1.05, 0.4]]) hojaB(x, px, py, a, l);
  },
  A2(x) { // farol
    x.lineWidth = 0.075; x.beginPath(); x.ellipse(0, -0.05, 0.62, 0.5, 0, 0, 7); x.stroke();
    x.lineWidth = 0.045; for (const k of [0.36, 0.12]) { x.beginPath(); x.ellipse(0, -0.05, 0.62 * k * 1.4, 0.5, 0, 0, 7); x.stroke(); }
    x.fillRect(-0.32, -0.66, 0.64, 0.13); x.fillRect(-0.32, 0.43, 0.64, 0.13); x.fillRect(-0.03, -0.92, 0.06, 0.26);
    for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 0.075, 0.6); x.lineTo(i * 0.095, 0.95 - Math.abs(i) * 0.03); x.stroke(); }
  },
  B1(x) { // montañas sobre olas
    x.beginPath(); x.moveTo(-0.72, 0.22); x.lineTo(-0.44, -0.3); x.lineTo(-0.28, -0.08); x.lineTo(0, -0.82); x.lineTo(0.26, -0.12); x.lineTo(0.44, -0.38); x.lineTo(0.72, 0.22); x.closePath(); x.lineWidth = 0.07; x.lineJoin = "round"; x.stroke();
    x.lineWidth = 0.045; for (const [a, b, c] of [[0, -0.6, 0.2], [0, -0.4, 0.34], [-0.44, -0.14, 0.14], [0.44, -0.2, 0.14]]) { x.beginPath(); x.moveTo(a - c * 0.55, b + c); x.lineTo(a, b); x.lineTo(a + c * 0.55, b + c); x.stroke(); }
    for (let f = 0; f < 3; f++) for (let i = -3; i <= 3; i++) { const cx = i * 0.28 + (f % 2) * 0.14, cy = 0.5 + f * 0.17; if (Math.hypot(cx, cy) > 1.02) continue; for (const r of [0.15, 0.08]) { x.beginPath(); x.arc(cx, cy, r, Math.PI, 0); x.stroke(); } }
  },
  B2(x) { // 团寿: medallón imperial
    x.lineWidth = 0.075; x.beginPath(); x.arc(0, 0, 0.84, 0, 7); x.stroke();
    const l = (a, b, c, d) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
    l(0, -0.72, 0, 0.72); l(-0.36, -0.52, 0.36, -0.52); l(-0.56, -0.26, 0.56, -0.26); l(-0.66, 0, 0.66, 0); l(-0.56, 0.26, 0.56, 0.26); l(-0.36, 0.52, 0.36, 0.52);
    for (const s of [-1, 1]) { l(s * 0.56, -0.26, s * 0.56, -0.13); l(s * 0.56, 0.26, s * 0.56, 0.13); l(s * 0.36, -0.52, s * 0.36, -0.4); l(s * 0.36, 0.52, s * 0.36, 0.4); l(s * 0.28, -0.26, s * 0.28, 0); l(s * 0.28, 0.26, s * 0.28, 0.13); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0.055, 0, 7); x.fill(); }
  },
};

/** Dibujo de oro del brocado en una loseta de S × S (repetible, en tresbolillo). */
export function motivo(x, S, nivel) {
  x.fillStyle = x.strokeStyle = "#fff"; x.lineCap = "round";
  for (const [cx, cy] of [[0.27, 0.27], [0.77, 0.77]]) {
    x.save(); x.translate(cx * S, cy * S); x.scale(S * 0.2, S * 0.2);
    // hueco limpio alrededor de la figura
    FIGURA[nivel](x);
    x.restore();
  }
  nube(x, 0.77 * S, 0.27 * S, S * 0.115); nube(x, 0.27 * S, 0.77 * S, S * 0.115);
  for (const [a, b] of [[0.52, 0.02], [0.02, 0.52], [0.52, 0.52], [0.02, 0.02]]) { x.save(); x.translate(a * S, b * S); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.ellipse(S * 0.024, 0, S * 0.02, S * 0.011, 0, 0, 7); x.fill(); } x.restore(); }
}

/** Aguada tenue al pie del papel. */
export function paisaje(x, W, H, nivel) {
  const c = MUNDO[nivel].tinta;
  x.save(); x.fillStyle = x.strokeStyle = c;
  if (nivel === "A1") {
    for (const [px, g, i, a] of [[W - 226, 15, 24, 0.24], [W - 278, 9, -14, 0.15], [W - 188, 8, 12, 0.14]]) {
      x.globalAlpha = a; for (let j = 0; j < 6; j++) { const y = H - j * 112, k = j / 6; x.beginPath(); x.moveTo(px + i * k - g, y - 4); x.quadraticCurveTo(px + i * k - g + 3, y - 54, px + i * k - g, y - 106); x.lineTo(px + i * k + g, y - 106); x.quadraticCurveTo(px + i * k + g - 3, y - 54, px + i * k + g, y - 4); x.fill(); }
      for (const [y, d] of [[130, 1], [250, -1], [372, 1], [470, -1]]) for (const q of [0.25, 0.6, 0.95, -0.1]) hojaB(x, px, H - y, d > 0 ? q : Math.PI - q, 96);
    }
  } else if (nivel === "A2") {
    for (const [px, py, s, a] of [[W - 250, 120, 52, 0.34], [W - 340, 290, 34, 0.2], [W - 214, 400, 40, 0.26], [W - 470, 90, 24, 0.18]]) { x.globalAlpha = a; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, py - s); x.lineWidth = 2; x.stroke(); x.save(); x.translate(px, py); x.scale(s, s); x.beginPath(); x.ellipse(0, -0.05, 0.62, 0.5, 0, 0, 7); x.globalAlpha = a * 0.6; x.fill(); x.globalAlpha = a; FIGURA.A2(x); x.restore(); }
  } else if (nivel === "B1") {
    [[0.1, 250, 5], [0.12, 180, 9], [0.15, 104, 14]].forEach(([a, h, s]) => { const g = x.createLinearGradient(0, H - h - 90, 0, H); g.addColorStop(0, c); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.globalAlpha = a * 2.6; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 6) { const t = i / W; x.lineTo(i, H - h * (0.25 + 0.75 * t) - 50 * Math.sin(t * s + s) - 24 * Math.sin(t * s * 2.7) - 4 * Math.sin(i * 0.13 + s)); } x.lineTo(W, H); x.fill(); });
  } else {
    const pal = (cx, y, w, a) => { x.globalAlpha = a; x.beginPath(); x.moveTo(cx - w * 0.62, y); x.quadraticCurveTo(cx - w * 0.44, y - w * 0.05, cx - w * 0.33, y - w * 0.2); x.lineTo(cx + w * 0.33, y - w * 0.2); x.quadraticCurveTo(cx + w * 0.44, y - w * 0.05, cx + w * 0.62, y); x.quadraticCurveTo(cx, y - w * 0.045, cx - w * 0.62, y); x.fill(); };
    pal(W - 330, H - 200, 300, 0.26); pal(W - 330, H - 96, 420, 0.26); x.globalAlpha = 0.17; for (let i = 0; i < 7; i++) x.fillRect(W - 330 - 168 + i * 53, H - 104, 18, 104); x.fillRect(W - 330 - 105, H - 210, 210, 60); x.fillRect(0, H - 30, W, 30);
  }
  x.restore();
}
