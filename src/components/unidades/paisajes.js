// v34 · Los lugares de los dioramas, en tres planos: "lejos" (cielo, luz y horizonte), "medio" (arquitectura o monte) y "cerca"
// (el suelo que se pisa); "orla" es lo que cuelga delante, casi fuera de plano. Todo se dibuja en las unidades de la composición
// (caja de 600 × 400, suelo en 350), así el lugar y sus objetos encajan a cualquier tamaño.
import { azarDe, cana, farol, forma, lienzo, lomas, mezcla, MUNDO, nubeP, olas, picos, pino, recorte, tejado } from "./papel.js";

// La luz de cada nivel: A1 mañana de jade con rayos · A2 noche de fiesta con fuegos · B1 bruma de tinta · B2 atardecer de oro
const CIELO = {
  A1: ["#0b4f4e", "#2f927c", "#f0d488"],
  A2: ["#22083a", "#7c1a4c", "#ff8c42"],
  B1: ["#16386e", "#4f8fc2", "#f6e2bc"],
  B2: ["#2c1060", "#97306f", "#ffb060"],
};
const elipse = (x, y, a, b = a) => forma((p) => p.ellipse(x, y, a, b, 0, 0, 7));
const cuadro = (x, y, w, h, r = 0) => forma((p) => (r ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h)));

function cielo(g, o) {
  const { nivel, x0, x1, y0, r } = o, c = CIELO[nivel], w = x1 - x0;
  const f = g.createLinearGradient(0, Math.max(y0, -120), 0, 340);
  f.addColorStop(0, c[0]);
  f.addColorStop(0.5, c[1]);
  f.addColorStop(1, c[2]);
  g.fillStyle = f;
  g.fillRect(x0, y0, w, 900);
  // el resplandor de donde sale la luz
  const l = g.createRadialGradient(300, 250, 10, 300, 250, 420);
  l.addColorStop(0, "rgba(255,246,204,.95)");
  l.addColorStop(0.35, nivel === "A2" ? "rgba(255,176,80,.6)" : "rgba(255,226,150,.5)");
  l.addColorStop(1, "rgba(255,230,160,0)");
  g.fillStyle = l;
  g.fillRect(x0, y0, w, 900);
  if (nivel === "A1" || nivel === "B2") {
    g.fillStyle = nivel === "A1" ? "rgba(255,240,190,.13)" : "rgba(255,214,120,.2)";
    for (let i = 0; i < 13; i++) {
      const a = Math.PI + ((i + 0.3) / 13) * Math.PI;
      g.beginPath();
      g.moveTo(300, 260);
      g.lineTo(300 + Math.cos(a) * 1500, 260 + Math.sin(a) * 1500);
      g.lineTo(300 + Math.cos(a + 0.12) * 1500, 260 + Math.sin(a + 0.12) * 1500);
      g.fill();
    }
  }
  if (nivel === "A2" || nivel === "B2") {
    g.fillStyle = nivel === "A2" ? "#ffe2a0" : "#ffd98a";
    for (let i = 0; i < 90; i++) (g.globalAlpha = 0.3 + r() * 0.6), g.beginPath(), g.arc(x0 + r() * w, y0 + r() * (250 - y0) * 0.9, 0.7 + r() * 1.3, 0, 7), g.fill();
    g.globalAlpha = 1;
  }
  if (nivel === "A2")
    for (const [x, y, s, k] of [[90, 20, 62, "#ffd35c"], [505, 40, 50, "#ff8fae"], [330, -40, 40, "#8fe0d0"]]) {
      g.strokeStyle = k;
      g.lineCap = "round";
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * 6.283;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * s * 0.35, y + Math.sin(a) * s * 0.35);
        g.quadraticCurveTo(x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8, x + Math.cos(a) * s, y + Math.sin(a) * s + s * 0.1);
        g.stroke();
      }
    }
}
/** Sierra, tejados o colinas del nivel, al fondo del todo. En B1 el pie de cada monte se pierde en la niebla. */
function horizonte(g, o, base = 318) {
  const { nivel, x0, x1, r, e, op } = o, w = x1 - x0;
  g.save();
  g.translate(x0, 0);
  if (nivel === "B1") {
    for (const [y, a, n, k] of [[base - 6, 250, 5, 0.42], [base + 4, 165, 7, 0.68], [base + 10, 90, 9, 0.92]]) {
      const p = picos(w, y, a, Math.max(4, Math.round((n * w) / 900)), r);
      recorte(g, p, mezcla(e[1], e[3], k), op);
      g.save();
      g.clip(p);
      const b = g.createLinearGradient(0, y - a * 0.75, 0, y);
      b.addColorStop(0, "rgba(255,255,255,0)");
      b.addColorStop(1, "rgba(250,250,245,.92)");
      g.fillStyle = b;
      g.fillRect(-100, y - 400, w + 200, 420);
      g.restore();
    }
  } else if (nivel === "B2") {
    recorte(g, forma((p) => { for (let x = 30, i = 0; x < w; x += 150, i++) tejado(p, x, base, i % 2 ? 46 : 64, i % 2 ? 2 : 3); }), mezcla(e[3], e[2], 0.35), op);
    recorte(g, lomas(w, base - 4, 34, Math.round(w / 150), r), mezcla(e[3], e[4], 0.25), op);
  } else if (nivel === "A2") {
    recorte(g, lomas(w, base - 20, 100, Math.max(3, Math.round(w / 260)), r), mezcla(e[4], e[3], 0.35), op);
    recorte(g, forma((p) => { for (let x = 20, i = 0; x < w; x += 92, i++) tejado(p, x, base + 2, 30 + (i % 3) * 8, 1 + (i % 2)); }), mezcla(e[4], e[5], 0.2), op);
    g.fillStyle = "#ffd35c";
    for (let x = 20; x < w; x += 92) for (const d of [-9, 4]) g.fillRect(x + d, base - 14, 6, 9);
  } else {
    recorte(g, lomas(w, base - 14, 170, Math.max(3, Math.round(w / 280)), r), mezcla(e[1], e[2], 0.75), op);
    recorte(g, lomas(w, base - 2, 90, Math.max(4, Math.round(w / 190)), r), mezcla(e[2], e[3], 0.55), op);
  }
  g.restore();
}
const astro = (g, o, x, y, s) => o.sinAstro || recorte(g, elipse(x, y, s), { A1: "#ffd65c", A2: "#ffe9b0", B1: "#f0604f", B2: "#ffcf66" }[o.nivel], { ...o.op, sombra: 26, cae: 0 });
const nubes = (g, o, lista) => lista.forEach(([x, y, s]) => recorte(g, forma((p) => nubeP(p, x, y, s)), { A1: "#e2efcf", A2: "#c43f5c", B1: "#eef2ee", B2: "#f0a868" }[o.nivel], o.op));

// Celosía de madera (窗棂) en un hueco redondo o cuadrado
function celosia(g, o, x, y, a, redonda) {
  const { e, op } = o, hueco = redonda ? elipse(x, y, a) : cuadro(x - a, y - a, a * 2, a * 2, 4);
  recorte(g, redonda ? elipse(x, y, a + 9) : cuadro(x - a - 8, y - a - 8, a * 2 + 16, a * 2 + 16, 6), "#74391f", op);
  g.save();
  g.clip(hueco);
  const l = g.createRadialGradient(x, y, 2, x, y, a * 1.4);
  l.addColorStop(0, "#fffbe0");
  l.addColorStop(1, "#ffc765");
  g.fillStyle = l;
  g.fillRect(x - a, y - a, a * 2, a * 2);
  g.strokeStyle = "#8a4526";
  g.lineWidth = Math.max(2.4, a * 0.06);
  const p = a / 1.5;
  for (let i = -2; i <= 2; i++) (g.beginPath(), g.moveTo(x + i * p, y - a), g.lineTo(x + i * p, y + a), g.moveTo(x - a, y + i * p), g.lineTo(x + a, y + i * p), g.stroke());
  g.strokeRect(x - p * 0.5, y - p * 0.5, p, p);
  g.restore();
}
// Hilera de tejas sobre un muro
function tejas(g, o, x0, x1, y, color) {
  recorte(g, forma((p) => (p.rect(x0, y - 26, x1 - x0, 22), p.closePath())), color, o.op);
  recorte(g, forma((p) => { for (let x = x0; x < x1; x += 17) p.roundRect(x, y - 24, 15, 34, [2, 2, 8, 8]); }), mezcla(color, "#ffffff", 0.12), { ...o.op, sombra: 5, cae: 3 });
  recorte(g, cuadro(x0, y - 34, x1 - x0, 12, 5), mezcla(color, "#000000", 0.25), o.op);
}
const losas = (g, o, y, color) => {
  const { x0, x1, e, r } = o, H = 340;
  recorte(g, cuadro(x0 - 60, y, x1 - x0 + 120, 900), color, { ...o.op, cae: -3 });
  // cada losa de su tono; las de delante, mayores
  const ys = [y];
  for (let i = 0, a = 10; i < 9; i++, a *= 1.42) ys.push(ys[i] + a);
  const en = (i, t) => 300 + i * (44 + (106 * (t - y)) / H);
  for (let f = 0; f < 9; f++)
    for (let i = -24; i < 24; i++) {
      if (en(i + 1, ys[f + 1]) < x0 || en(i, ys[f + 1]) > x1) continue;
      g.fillStyle = r() > 0.5 ? `rgba(255,250,225,${r() * 0.13})` : `rgba(20,0,40,${r() * 0.16})`;
      g.beginPath();
      g.moveTo(en(i, ys[f]), ys[f]), g.lineTo(en(i + 1, ys[f]), ys[f]), g.lineTo(en(i + 1, ys[f + 1]), ys[f + 1]), g.lineTo(en(i, ys[f + 1]), ys[f + 1]);
      g.fill();
    }
  for (const [d, k, w] of [[0, "rgba(20,0,30,.4)", 1.8], [1.6, "rgba(255,250,220,.22)", 1]]) {
    g.strokeStyle = k;
    g.lineWidth = w;
    g.beginPath();
    for (const t of ys.slice(1)) g.moveTo(x0, t + d), g.lineTo(x1, t + d);
    for (let i = -26; i <= 26; i++) g.moveTo(en(i, y) + d, y), g.lineTo(en(i, y + H) + d, y + H);
    g.stroke();
  }
  // lejos de la luz, el suelo se hunde en la sombra del nivel
  const l = g.createRadialGradient(300, y + 30, 90, 300, y + 30, 640);
  l.addColorStop(0, "rgba(255,196,104,.4)");
  l.addColorStop(0.35, "rgba(255,170,90,.1)");
  l.addColorStop(1, `${e[6]}d0`);
  g.fillStyle = l;
  g.fillRect(x0, y, x1 - x0, 600);
};
// El charco de luz que entra desde el fondo, sobre el suelo
const charco = (g, x, y, a, b, k = 0.75) => {
  g.save();
  g.translate(x, y);
  g.scale(1, b / a);
  const l = g.createRadialGradient(0, 0, 0, 0, 0, a);
  l.addColorStop(0, `rgba(255,244,190,${k})`);
  l.addColorStop(1, "rgba(255,236,170,0)");
  g.fillStyle = l;
  g.fillRect(-a, -a, a * 2, a * 2);
  g.restore();
};

/** Lo que se ve por la puerta de luna de la lista: montes cercanos, estanque y pinos (el pabellón de en medio es una imagen) */
function jardin(g, o) {
  const { e, op, x0, x1, r } = o, w = x1 - x0;
  g.save();
  g.translate(x0, 0);
  recorte(g, lomas(w, 306, 74, Math.max(3, Math.round(w / 210)), r), mezcla(e[3], e[4], 0.5), op);
  recorte(g, lomas(w, 326, 34, Math.max(3, Math.round(w / 240)), r), mezcla(e[4], e[5], 0.35), op);
  g.restore();
  // el estanque, con la luz del pabellón
  recorte(g, elipse(300, 334, 190, 17), mezcla(e[2], e[4], 0.35), op);
  charco(g, 300, 334, 130, 12, 0.85);
  for (const [x, s] of [[96, 74], [512, 80]]) pino(g, x, 338, s, e, r, op);
}
/** Relieve de la obra: un dibujo repetido (escamas en el muro, vetas en la madera) con su canto de luz y su sombra */
function relieve(g, forma2d, { x0, x1, y0, y1 = 340 }, hondo, luz) {
  g.save();
  g.clip(forma2d, "evenodd");
  const a = 34, h = 17;
  for (const [d, k, w] of [[1.1, hondo, 1.7], [0, luz, 1]]) {
    g.strokeStyle = k;
    g.lineWidth = w;
    g.beginPath();
    for (let y = y1, f = 0; y > y0 - h; y -= h, f++)
      for (let x = Math.floor(x0 / a) * a + (f % 2) * h; x < x1 + a; x += a) for (const t of [17, 12, 7]) (g.moveTo(x + t, y + d), g.arc(x, y + d, t, 0, Math.PI, true));
    g.stroke();
  }
  // la luz sale de la puerta y se pierde hacia los lados
  const l = g.createRadialGradient(300, 190, 150, 300, 190, 620);
  l.addColorStop(0, "rgba(255,205,120,.62)");
  l.addColorStop(0.28, "rgba(255,170,80,.2)");
  l.addColorStop(0.6, "rgba(20,0,20,.12)");
  l.addColorStop(1, "rgba(14,0,18,.55)");
  g.fillStyle = l;
  g.fillRect(x0 - 60, y0 - 60, x1 - x0 + 120, y1 - y0 + 120);
  g.restore();
}
/** Columna de laca con su basa y su capitel de oro, redonda por la luz */
function columna(g, o, x, a, y0, y1) {
  const f = g.createLinearGradient(x - a, 0, x + a, 0), izq = x > 300;
  ["#3f0510", "#b01c2a", "#e2483f", "#8c1220", "#33040c"].forEach((c, i) => f.addColorStop(izq ? i / 4 : 1 - i / 4, c));
  g.save();
  g.shadowColor = "rgba(10,0,10,.55)";
  g.shadowBlur = 26;
  g.shadowOffsetX = izq ? 14 : -14;
  g.fillStyle = f;
  g.fillRect(x - a, y0, a * 2, y1 - y0);
  g.restore();
  for (const [y, h, b] of [[y1 - 12, 14, 5], [y1 - 20, 6, 2], [y0 + 40, 7, 2], [y0 + 30, 5, 4]]) {
    const d = g.createLinearGradient(x - a - b, 0, x + a + b, 0);
    ["#7c4310", "#f3c25a", "#fff0b6", "#d08a2c", "#5e300c"].forEach((c, i) => d.addColorStop(izq ? i / 4 : 1 - i / 4, c));
    g.fillStyle = d;
    g.fillRect(x - a - b, y, (a + b) * 2, h);
  }
}
const zocalo = (g, o, pared) => {
  const { e, op, x0, x1 } = o;
  recorte(g, cuadro(x0 - 60, 290, x1 - x0 + 120, 60), mezcla(pared, e[5], 0.4), op);
  recorte(g, forma((q) => { for (let x = -1000; x < 1700; x += 78) if (x > x0 - 80 && x < x1) q.roundRect(x, 298, 66, 30, 3); }), mezcla(pared, e[5], 0.24), { ...op, sombra: 4, cae: 1 });
};
/** Sala abierta al jardín: columnas de laca, celosía de lado a lado, cortinas recogidas y farolillos */
function galeria(g, o, pared) {
  const { e, op, x0, x1, y0 } = o, vanos = [[-690, 250], [-410, 250], [-130, 210], [110, 380], [520, 210], [760, 250], [1040, 250]].filter(([x, w]) => x + w > x0 && x < x1);
  const p = cuadro(x0 - 60, y0 - 60, x1 - x0 + 120, 420 - y0);
  vanos.forEach(([x, w]) => p.addPath(cuadro(x, 30, w, 262)));
  recorte(g, p, pared, { ...op, regla: "evenodd", sombra: 18, cae: 7 });
  relieve(g, p, { x0, x1, y0: Math.min(0, y0), y1: 292 }, "rgba(8,0,20,.26)", "rgba(255,232,170,.2)");
  for (const [x, w] of vanos) {
    // celosía arriba y a los lados; el centro, despejado
    recorte(g, forma((q) => {
      q.rect(x, 30, w, 8), q.rect(x, 84, w, 7);
      for (let t = x + 9; t < x + w - 8; t += 34) q.rect(t, 38, 5, 46), q.rect(t, 58, 34, 4);
    }), "#7a3418", { ...op, sombra: 9 });
    g.strokeStyle = "#f0b848", g.lineWidth = 2, g.strokeRect(x + 1, 31, w - 2, 260);
    if (w < 300) recorte(g, forma((q) => { for (let y = 124; y < 290; y += 42) q.rect(x, y, w, 4); for (let t = x + 38; t < x + w; t += 42) q.rect(t, 91, 4, 200); }), "#7a3418", { ...op, sombra: 7 });
  }
  for (const l of [1, -1]) {
    const x = l > 0 ? 112 : 488;
    const f = forma((q) => (q.moveTo(x, 86), q.lineTo(x + l * 74, 86), q.bezierCurveTo(x + l * 66, 150, x + l * 30, 172, x + l * 16, 196), q.bezierCurveTo(x + l * 30, 230, x + l * 34, 262, x + l * 32, 292), q.lineTo(x, 292), q.closePath()));
    recorte(g, f, mezcla(e[2], "#c22a3a", 0.35), { ...op, sombra: 14 });
    g.save(), g.clip(f);
    for (let i = 0; i < 6; i++) (g.strokeStyle = i % 2 ? "rgba(255,240,200,.26)" : "rgba(30,0,20,.3)", g.lineWidth = 6, g.beginPath(), g.moveTo(x + l * (8 + i * 12), 86), g.quadraticCurveTo(x + l * (8 + i * 10), 160, x + l * (4 + i * 2.4), 196), g.lineTo(x + l * (3 + i * 5.4), 292), g.stroke());
    g.restore();
    recorte(g, cuadro(l > 0 ? x - 2 : x - 20, 190, 22, 9, 4), "#f0b848", op);
  }
  zocalo(g, o, pared);
  for (const x of [95, 505, -145, 745, -425, 1025]) if (x > x0 - 30 && x < x1 + 30) columna(g, o, x, 14, Math.min(-20, y0 - 40), 338);
  for (const x of [-25, 625, -285, 885]) farol(g, x, 62, 17, e, op, 40);
}
/** Estudio: biombo de seda con montes pintados, rollos colgados y una vasija a cada lado */
function estudio(g, o, pared) {
  const { e, op, x0, x1, y0, r, nivel } = o, p = cuadro(x0 - 60, y0 - 60, x1 - x0 + 120, 420 - y0);
  recorte(g, p, pared, { ...op, sombra: 0 });
  relieve(g, p, { x0, x1, y0: Math.min(0, y0), y1: 292 }, "rgba(8,0,20,.26)", "rgba(255,232,170,.2)");
  zocalo(g, o, pared);
  for (let i = 0; i < 4; i++) {
    const x = 92 + i * 104, y = i % 2 ? 26 : 32, h = i % 2 ? 306 : 300;
    recorte(g, cuadro(x, y, 104, h, 3), "#7a1a20", { ...op, sombra: 16 });
    g.strokeStyle = "#f0b848", g.lineWidth = 2.4, g.strokeRect(x + 6, y + 6, 92, h - 12);
    const s = g.createLinearGradient(0, y, 0, y + h);
    s.addColorStop(0, mezcla(e[1], "#fff0c8", 0.3)), s.addColorStop(0.6, "#fbe9bd"), s.addColorStop(1, mezcla(e[1], "#e9c98c", 0.5));
    g.fillStyle = s, g.fillRect(x + 10, y + 10, 84, h - 20);
    if (i % 2) g.fillStyle = "rgba(60,10,20,.13)", g.fillRect(x + 10, y + 10, 84, h - 20);
  }
  // la pintura pasa de una hoja a otra
  g.save();
  g.clip(forma((q) => { for (let i = 0; i < 4; i++) q.rect(102 + i * 104, 38, 84, 284); }));
  recorte(g, elipse(372, 96, 24), nivel === "B1" ? "#e8604c" : "#f0b23c", { ...op, sombra: 6 });
  for (const [y, a, n, k] of [[250, 210, 4, 0.2], [282, 130, 5, 0.5], [322, 80, 5, 0.8]]) (g.save(), g.translate(60, 0), recorte(g, picos(480, y, a, n, r), mezcla(e[2], e[4], k), { ...op, sombra: 7 }), g.restore());
  g.restore();
  for (const x of [-10, 610, -190, 790, -370, 970]) {
    if (x < x0 - 60 || x > x1 + 60) continue;
    recorte(g, cuadro(x - 33, 52, 66, 190, 2), "#f7e6bd", op);
    recorte(g, forma((q) => (q.roundRect(x - 40, 46, 80, 9, 4), q.roundRect(x - 40, 238, 80, 9, 4))), "#7a3418", op);
    recorte(g, elipse(x, 100, 17), e[3], { ...op, sombra: 3 });
    g.save(), g.clip(cuadro(x - 27, 60, 54, 172)), g.translate(x - 40, 0), recorte(g, picos(80, 226, 90, 3, r), mezcla(e[2], e[4], 0.5), { ...op, sombra: 4 }), g.restore();
  }
}
const LUGAR = {
  // Un patio: muro con puerta de luna, la calle al otro lado y los farolillos encendidos
  patio: {
    lejos(g, o) {
      astro(g, o, 300, 72, 30);
      horizonte(g, o, 300);
      const { e, op } = o;
      for (const [x, s, k] of [[165, 34, 0.3], [440, 38, 0.3], [105, 56, 0.6], [505, 60, 0.6]]) {
        recorte(g, forma((p) => tejado(p, x, 326, s, 2)), mezcla(e[3], e[5], k), op);
        g.fillStyle = "#ffdf86";
        for (const d of [-0.36, 0.08]) for (const f of [0, 1]) g.fillRect(x + s * d, 326 - s * (0.32 + f * 0.62), s * 0.24, s * 0.22);
      }
    },
    medio(g, o) {
      if (o.ojo) return jardin(g, o);
      const { e, op, x0, x1, y0, nivel } = o, muro = { A1: "#127159", A2: "#9c2440", B1: "#2b64a4", B2: "#8c2a72" }[nivel], teja = nivel === "B2" ? "#e9a63a" : e[4];
      const p = cuadro(x0 - 60, 44, x1 - x0 + 120, 320);
      p.addPath(elipse(300, 176, 188, 188));
      recorte(g, p, muro, { ...op, regla: "evenodd", sombra: 20, cae: 8, luz: { x: 300, y: 200, r: 330 }, w: 600, h: 400 });
      relieve(g, p, { x0, x1, y0: 44 }, "rgba(8,0,20,.34)", "rgba(255,232,170,.3)");
      recorte(g, cuadro(x0 - 60, 322, x1 - x0 + 120, 40), mezcla(muro, e[4], 0.45), op);
      for (const x of [-70, 670, -330, 930, -590, 1190]) if (x > x0 - 40 && x < x1 + 40) celosia(g, o, x, 180, 38, 1);
      for (const x of [20, 580, -200, 800, -460, 1060]) if (x > x0 - 40 && x < x1 + 40) columna(g, o, x, 13, 44, 330);
      if (y0 < 60) tejas(g, o, x0 - 60, x1 + 60, 52, teja);
      for (const [x, y, z] of [[-26, 104, 17], [626, 104, 17], [-250, 100, 17], [850, 100, 17]]) farol(g, x, y, z, e, op, 44);
    },
    cerca: (g, o) => (losas(g, o, 326, { A1: "#93b183", A2: "#7a2347", B1: "#7fa6c4", B2: "#7d3277" }[o.nivel]), charco(g, 300, 356, 300, 46)),
  },
  campo: {
    lejos: (g, o) => (astro(g, o, 420, 96, 46), nubes(g, o, [[150, 96, 34], [530, 60, 26], [-120, 130, 40], [760, 120, 38]]), horizonte(g, o)),
    medio(g, o) {
      const { e, op, x0, x1, r, nivel } = o, v = { A1: e[3], A2: "#8e1f4f", B1: "#2f6f8f", B2: "#8a2f94" }[nivel];
      g.save();
      g.translate(x0, 0);
      recorte(g, lomas(x1 - x0, 332, 62, Math.max(3, Math.round((x1 - x0) / 300)), r), v, op);
      g.restore();
      // un camino que viene desde el fondo y la casa de la que sale
      recorte(g, forma((p) => (p.moveTo(312, 286), p.bezierCurveTo(250, 300, 390, 312, 300, 326), p.bezierCurveTo(200, 342, 160, 360, 120, 420), p.lineTo(420, 420), p.bezierCurveTo(400, 360, 420, 344, 372, 326), p.bezierCurveTo(420, 306, 300, 298, 326, 286), p.closePath())), mezcla(e[0], "#ffd98a", 0.4), { ...op, sombra: 4, cae: 1 });
      recorte(g, forma((p) => tejado(p, 320, 288, 26, 1)), "#c8344a", op);
      g.fillStyle = "#ffe08a";
      g.fillRect(314, 279, 11, 9);
      for (const [x, s] of [[20, 58], [78, 38], [575, 62], [520, 36], [-140, 70], [740, 72], [-280, 60]])
        if (nivel === "B1") pino(g, x, 330, s * 0.8, e, r, op);
        else {
          recorte(g, cuadro(x - 3, 330 - s * 0.7, 6, s * 0.7), "#74391f", op);
          const h = { A1: ["#1f8a62", "#5fbf6a"], A2: ["#e0703a", "#ffb04a"], B2: ["#e56aa6", "#ff9fc0"] }[nivel];
          recorte(g, elipse(x, 330 - s * 0.95, s * 0.44, s * 0.5), h[0], op);
          recorte(g, elipse(x - s * 0.1, 330 - s * 1.05, s * 0.28, s * 0.32), h[1], { ...op, sombra: 5 });
        }
    },
    cerca(g, o) {
      const { e, op, x0, x1, r, nivel } = o, v = { A1: ["#4db35f", "#2f9152"], A2: ["#c2473f", "#8f2347"], B1: ["#5fa3c0", "#2f6f9f"], B2: ["#b0479a", "#7d2a8a"] }[nivel];
      g.save();
      g.translate(x0, 0);
      recorte(g, lomas(x1 - x0, 346, 16, Math.max(4, Math.round((x1 - x0) / 190)), r), v[0], op);
      recorte(g, lomas(x1 - x0, 378, 16, Math.max(4, Math.round((x1 - x0) / 170)), r), v[1], op);
      g.restore();
      charco(g, 300, 352, 280, 30, 0.6);
      for (let x = x0 + 12; x < x1; x += 34 + r() * 60) {
        const y = 366 + r() * 14;
        for (const a of [-0.5, 0, 0.5]) recorte(g, forma((p) => (p.moveTo(x - 2.4, y), p.quadraticCurveTo(x + a * 6, y - 12, x + a * 18, y - 20), p.quadraticCurveTo(x + a * 10 + 3, y - 8, x + 2.4, y))), v[1], { ...op, sombra: 3, cae: 1 });
        if (r() > 0.5) recorte(g, elipse(x, y - 18, 4.4), r() > 0.5 ? "#ffd35c" : "#ff8fae", { ...op, sombra: 3, cae: 1 });
      }
    },
  },
  // Una calle: casas a los dos lados, cada vez más pequeñas, con las ventanas encendidas y los toldos puestos
  ciudad: {
    lejos(g, o) {
      astro(g, o, 380, 84, 40);
      nubes(g, o, [[210, 60, 30], [700, 90, 36], [-90, 90, 36]]);
      horizonte(g, o, 312);
      const { e, op, r, x0, x1 } = o;
      recorte(g, forma((p) => { for (let x = x0; x < x1; ) { const w = 34 + r() * 34, h = 70 + r() * 130; p.rect(x, 330 - h, w, h + 30); if (r() > 0.6) (p.moveTo(x, 330 - h), p.lineTo(x + w / 2, 300 - h), p.lineTo(x + w, 330 - h)); x += w + 5; } }), mezcla(e[2], e[3], 0.45), op);
      g.fillStyle = "rgba(255,232,150,.75)";
      for (let i = 0; i < (x1 - x0) / 9; i++) g.fillRect(x0 + r() * (x1 - x0), 268 + r() * 50, 4, 6);
    },
    medio(g, o) {
      const { e, op, x0, x1 } = o, C = ["#d9485a", "#f2a03d", "#3f9f86", "#5a7fd0", "#e77fa0", "#8a5fc0"];
      const casa = (x, w, h, i) => {
        recorte(g, cuadro(x, 340 - h, w, h + 10, 1), mezcla(C[i % 6], e[4], 0.28), { ...op, sombra: 14 });
        recorte(g, forma((p) => (p.moveTo(x - 7, 342 - h), p.lineTo(x + 8, 318 - h), p.lineTo(x + w - 8, 318 - h), p.lineTo(x + w + 7, 342 - h), p.closePath())), mezcla(e[5], "#7a2a2a", 0.4), op);
        const n = Math.max(2, Math.floor(w / 34)), pw = w / n;
        for (let y = 340 - h + 18; y < 268; y += 46)
          for (let k = 0; k < n; k++) {
            recorte(g, cuadro(x + pw * (k + 0.24), y, pw * 0.52, 26, 2), (k * 3 + i + Math.round(y)) % 4 ? "#ffe08a" : e[5], { ...op, sombra: 3, cae: 1 });
            recorte(g, cuadro(x + pw * (k + 0.14), y + 26, pw * 0.72, 4, 1), "#fff3d6", { ...op, sombra: 3, cae: 1 });
          }
        recorte(g, cuadro(x + 7, 296, w - 14, 44, 2), "#ffe7a0", { ...op, sombra: 4 });
        recorte(g, forma((p) => { for (let t = x + 2; t < x + w - 6; t += 13) p.roundRect(t, 278, 12, 22, [0, 0, 6, 6]); }), i % 2 ? "#fff3d6" : "#e2354a", { ...op, sombra: 6 });
      };
      let i = 0;
      for (const [x, w, h] of [[92, 58, 128], [452, 58, 136], [8, 88, 196], [506, 92, 208], [-100, 112, 250], [594, 116, 262]]) casa(x, w, h, i++);
      for (let x = -230; x > x0 - 140; x -= 130) casa(x, 124, 220 + (i % 3) * 34, i++);
      for (let x = 716; x < x1 + 20; x += 130) casa(x, 124, 230 + (i % 3) * 30, i++);
      for (const [x, y] of [[180, 118], [240, 134], [300, 140], [360, 134], [420, 118]]) farol(g, x, y, 11, e, op, y - 22);
      g.strokeStyle = e[5];
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(96, 72);
      g.quadraticCurveTo(300, 150, 504, 72);
      g.stroke();
    },
    cerca: (g, o) => (losas(g, o, 336, { A1: "#a9ac78", A2: "#6e2046", B1: "#6f97b8", B2: "#74306f" }[o.nivel]), charco(g, 300, 352, 300, 44)),
  },
  mar: {
    lejos(g, o) {
      astro(g, o, 330, 196, 62);
      nubes(g, o, [[130, 90, 36], [500, 70, 30], [-110, 140, 40], [740, 110, 40]]);
      horizonte(g, o, 262);
    },
    medio(g, o) {
      const { e, op, x0, x1 } = o, w = x1 - x0;
      g.save();
      g.translate(x0, 0);
      for (const [y, s, k] of [[258, 20, 0], [276, 28, 0.34], [298, 38, 0.7]]) recorte(g, olas(w + 60, y, s), mezcla("#7fd0e0", e[4], 0.12 + k * 0.6), op);
      g.restore();
      charco(g, 330, 276, 90, 44, 0.9);
    },
    cerca(g, o) {
      const { op, x0, x1, r, e } = o;
      g.save();
      g.translate(x0, 0);
      recorte(g, olas(x1 - x0 + 60, 334, 48), mezcla("#4aa8c8", e[4], 0.6), op);
      recorte(g, lomas(x1 - x0, 356, 22, Math.max(3, Math.round((x1 - x0) / 260)), r), "#ffd88c", op);
      g.restore();
      charco(g, 300, 360, 260, 26, 0.5);
    },
  },
  // Dentro de casa: ventana redonda por la que entra el sol, estantes, lámpara y alfombra
  sala: {
    lejos: (g, o) => (astro(g, o, 380, 130, 30), horizonte(g, o, 260)),
    medio(g, o) {
      const { e, op, x0, x1, y0, nivel } = o, pared = { A1: "#1d7a60", A2: "#a52c44", B1: "#2f6cab", B2: "#80307f" }[nivel];
      if (o.semilla) return (o.semilla === 1 ? galeria : estudio)(g, o, pared);
      const p = cuadro(x0 - 60, y0 - 60, x1 - x0 + 120, 420 - y0);
      p.addPath(elipse(300, 150, 150, 138));
      recorte(g, p, pared, { ...op, regla: "evenodd", sombra: 18, cae: 7, luz: { x: 300, y: 160, r: 330 }, w: 600, h: 400 });
      relieve(g, p, { x0, x1, y0: Math.min(0, y0), y1: 292 }, "rgba(8,0,20,.26)", "rgba(255,232,170,.2)");
      const m = elipse(300, 150, 163, 151);
      m.addPath(elipse(300, 150, 147, 135));
      recorte(g, m, "#8a4526", { ...op, regla: "evenodd" });
      for (const [r, k, w] of [[161, "#7c4310", 4], [160, "#f0b848", 2.6], [150, "#f0b848", 2]]) (g.strokeStyle = k, g.lineWidth = w, g.beginPath(), g.ellipse(300, 150, r, r - 12, 0, 0, 7), g.stroke());
      g.save();
      g.clip(elipse(300, 150, 150, 138));
      for (const t of [[226, 0, 7, 300], [367, 0, 7, 300]]) recorte(g, cuadro(...t), "#8a4526", { ...op, sombra: 6 });
      recorte(g, forma((q) => (q.rect(140, 88, 320, 6), q.rect(140, 208, 320, 6))), "#8a4526", { ...op, sombra: 6 });
      g.restore();
      recorte(g, cuadro(x0 - 60, 290, x1 - x0 + 120, 60), mezcla(pared, e[5], 0.4), op);
      recorte(g, forma((q) => { for (let x = -1000; x < 1700; x += 78) if (x > x0 - 80 && x < x1) q.roundRect(x, 298, 66, 30, 3); }), mezcla(pared, e[5], 0.24), { ...op, sombra: 4, cae: 1 });
      for (const [x, y] of [[30, 96], [30, 176], [570, 120], [570, 200], [-190, 130], [790, 130], [-420, 130]]) {
        if (x < x0 - 60 || x > x1 + 60) continue;
        recorte(g, cuadro(x - 62, y, 124, 9, 2), "#8a4526", op);
        [[-46, 34, "#e2354a", 15], [-28, 27, "#ffc83f", 13], [-12, 38, "#3b8ade", 14]].forEach(([d, h, k, w]) => recorte(g, cuadro(x + d, y - h, w, h, 2), k, { ...op, sombra: 5 }));
        recorte(g, elipse(x + 33, y - 14, 15, 14), "#fff3d6", { ...op, sombra: 5 });
        recorte(g, cuadro(x + 26, y - 34, 14, 10, 2), "#fff3d6", { ...op, sombra: 5 });
      }
    },
    cerca(g, o) {
      const { op, x0, x1, e, nivel } = o;
      recorte(g, cuadro(x0 - 60, 334, x1 - x0 + 120, 900), { A1: "#8f5630", A2: "#702a2a", B1: "#5a4a58", B2: "#6b2c48" }[nivel], { ...op, cae: -3 });
      g.strokeStyle = "rgba(40,0,20,.26)";
      g.lineWidth = 1.8;
      for (let i = -26; i <= 26; i++) (g.beginPath(), g.moveTo(300 + i * 40, 335), g.lineTo(300 + i * 130, 665), g.stroke());
      recorte(g, elipse(300, 366, 276, 26), mezcla(e[3], "#e2354a", 0.5), { ...op, sombra: 6, cae: 2 });
      recorte(g, elipse(300, 366, 246, 21), mezcla(e[1], "#ffd98a", 0.4), { ...op, sombra: 2, cae: 0 });
      charco(g, 300, 360, 260, 30, 0.6);
    },
  },
  // El escenario de un teatro: focos, decorado y telón recogido
  teatro: {
    lejos: (g, o) => (astro(g, o, 300, 170, 104), horizonte(g, o, 322)),
    medio(g, o) {
      const { op, x0, x1, y0 } = o, alto = Math.max(y0, -140) - 60;
      for (const [x, b, a] of [[60, 210, 0.3], [540, 390, 0.3]]) {
        const l = g.createLinearGradient(x, 0, b, 340);
        l.addColorStop(0, "rgba(255,250,214,.75)");
        l.addColorStop(1, "rgba(255,250,214,.06)");
        g.fillStyle = l;
        g.beginPath();
        g.moveTo(x - 8, -30);
        g.lineTo(x + 8, -30);
        g.lineTo(b + 300 * a, 350);
        g.lineTo(b - 300 * a, 350);
        g.fill();
      }
      const pliegue = (x, w, k) => {
        const f = g.createLinearGradient(x - w, 0, x + w, 0);
        f.addColorStop(0, `rgba(30,0,14,${k})`), f.addColorStop(0.42, "rgba(255,150,120,.3)"), f.addColorStop(0.6, "rgba(255,120,90,.08)"), f.addColorStop(1, `rgba(30,0,14,${k})`);
        g.fillStyle = f;
        g.fillRect(x - w * 1.6, alto, w * 3.2, 500 - alto);
      };
      for (const l of [1, -1])
        for (let i = 24; i >= 0; i--) {
          const x = l > 0 ? 24 - i * 34 : 576 + i * 34, w = 46;
          if (x < x0 - 80 || x > x1 + 80) continue;
          const f = forma((p) => (p.moveTo(x - w * 0.6, alto), p.lineTo(x + w * 0.6, alto), p.bezierCurveTo(x + w * 0.7 + l * 20, 120, x + w * 0.5 - l * 12, 240, x + w * 0.62, 350), p.lineTo(x - w * 0.62, 350), p.bezierCurveTo(x - w * 0.5 - l * 12, 240, x - w * 0.5 + l * 20, 120, x - w * 0.6, alto)));
          recorte(g, f, i % 2 ? "#b5182f" : "#a01028", { ...op, sombra: 14 });
          g.save(), g.clip(f), pliegue(x, w * 0.62, 0.62), g.restore();
        }
      // bambalina: tres filas de paño recogido con fleco de oro, la de arriba encima
      const d = 118, filas = Math.max(1, Math.min(3, Math.ceil((44 - y0) / 62)));
      for (let n = 0; n < filas; n++) {
        const y = 34 - n * 62;
        for (let x = 300 - d / 2 - d * 9 + (n % 2) * (d / 2); x < x1 + d; x += d) {
          if (x < x0 - d * 1.2) continue;
          const f = forma((p) => (p.moveTo(x - 4, y - 90), p.lineTo(x + d + 4, y - 90), p.lineTo(x + d + 4, y - 14), p.bezierCurveTo(x + d * 0.8, y + 34, x + d * 0.2, y + 34, x - 4, y - 14), p.closePath()));
          recorte(g, f, "#a5122b", { ...op, sombra: 16, cae: 6 });
          g.save();
          g.clip(f);
          const s = g.createLinearGradient(0, y - 60, 0, y + 24);
          s.addColorStop(0, "rgba(30,0,14,.6)"), s.addColorStop(0.7, "rgba(255,120,90,.16)"), s.addColorStop(1, "rgba(30,0,14,.3)");
          g.fillStyle = s;
          g.fillRect(x - 10, y - 90, d + 20, 140);
          for (const [e, k, w] of [[-7, "rgba(30,0,14,.42)", 5], [-3, "rgba(255,150,120,.2)", 3]])
            for (let q = 1; q < 4; q++) (g.strokeStyle = k, g.lineWidth = w, g.beginPath(), g.moveTo(x - 4, y - 14 - q * 14 + e), g.bezierCurveTo(x + d * 0.22, y + 32 - q * 11 + e, x + d * 0.78, y + 32 - q * 11 + e, x + d + 4, y - 14 - q * 14 + e), g.stroke());
          g.restore();
          for (const [e, k, w] of [[1.5, "#7c4310", 7], [0, "#f0b848", 5], [-1.4, "#fff0b6", 1.4]]) (g.strokeStyle = k, g.lineWidth = w, g.beginPath(), g.moveTo(x - 4, y - 14 + e), g.bezierCurveTo(x + d * 0.2, y + 34 + e, x + d * 0.8, y + 34 + e, x + d + 4, y - 14 + e), g.stroke());
          recorte(g, elipse(x, y - 12, 7), "#f4c35a", op);
          recorte(g, forma((p) => (p.moveTo(x - 4, y - 6), p.lineTo(x + 4, y - 6), p.lineTo(x + 7, y + 22), p.lineTo(x - 7, y + 22), p.closePath())), "#dc9c3c", op);
        }
      }
    },
    cerca(g, o) {
      const { op, x0, x1 } = o;
      recorte(g, cuadro(x0 - 60, 334, x1 - x0 + 120, 900), "#a9582f", { ...op, cae: -3 });
      g.strokeStyle = "rgba(60,10,10,.3)";
      g.lineWidth = 2;
      for (let i = -26; i <= 26; i++) (g.beginPath(), g.moveTo(300 + i * 42, 335), g.lineTo(300 + i * 120, 665), g.stroke());
      charco(g, 300, 352, 250, 34, 0.9);
    },
  },
  cielo: {
    lejos(g, o) {
      astro(g, o, 430, 80, 44);
      horizonte(g, o, 420);
      nubes(g, o, [[70, 120, 50], [520, 150, 44], [300, 40, 30], [-150, 90, 60], [760, 90, 60]]);
    },
    medio(g, o) {
      const { e, op, nivel, x0, x1, r } = o, c = { A1: "#c6ead0", A2: "#e0607a", B1: "#cfe3f0", B2: "#f08fb4" }[nivel];
      recorte(g, forma((p) => { for (let x = x0; x < x1 + 100; x += 120) nubeP(p, x, 336 + r() * 14, 74 + r() * 22); }), mezcla(c, e[3], 0.25), op);
      // un islote que flota al fondo, con su pabellón
      recorte(g, forma((p) => (p.moveTo(-30, 250), p.quadraticCurveTo(40, 236, 108, 250), p.quadraticCurveTo(70, 300, 34, 312), p.quadraticCurveTo(0, 292, -30, 250))), mezcla(e[4], "#8a5a3a", 0.35), op);
      recorte(g, forma((p) => tejado(p, 38, 246, 24, 2)), "#d8394e", op);
    },
    cerca(g, o) {
      const { e, op, nivel, x0, x1, r } = o, c = { A1: "#f0fae4", A2: "#ff9a86", B1: "#f6f9fa", B2: "#ffc0c4" }[nivel];
      recorte(g, forma((p) => { p.rect(x0 - 60, 366, x1 - x0 + 120, 900); for (let x = x0 - 20; x < x1 + 100; x += 104) nubeP(p, x, 380, 62 + r() * 16); }), c, op);
      recorte(g, forma((p) => { p.rect(x0 - 60, 396, x1 - x0 + 120, 900); for (let x = x0 - 60; x < x1 + 100; x += 118) nubeP(p, x, 406, 56 + r() * 16); }), mezcla(c, e[3], 0.35), op);
    },
  },
};

/** m: medidas de la escena (Diorama.jsx): W, H, x (centro de las piezas), suelo y k (píxeles por unidad). */
export function pintarPaisaje(c, { m, nivel, lugar, semilla, q, capa, sinAstro, ojo }) {
  const { W, H, k, x, suelo } = m, g = lienzo(c, W, H, q), e = MUNDO[nivel], r = azarDe(semilla * 17 + 9);
  if (capa === "orla") return orla(g, { W, H, suelo, nivel, e, r });
  g.translate(x - 300 * k, suelo - 350 * k);
  g.scale(k, k);
  const x0 = 300 - x / k, y0 = 350 - suelo / k;
  const o = { nivel, e, r, x0, x1: x0 + W / k, y0, sinAstro, ojo, semilla, op: { w: Math.max(1200, W / k), h: Math.max(1000, H / k), sombra: 10, cae: 2, canto: nivel === "B2" ? 0.7 : 0.5 } };
  if (capa === "lejos") cielo(g, o);
  LUGAR[lugar][capa](g, o);
}

function orla(g, { W, H, suelo, nivel, e, r }) {
  const chico = W < 700, k = Math.min(1, W / 900), s = Math.min(W, 1300), op = { w: W, h: H, sombra: 16, cae: 4, canto: 0.4 };
  if (chico) H = suelo + 30;
  if (nivel === "A1") {
    const w = 27 * k + 5;
    cana(g, W + w * 0.1, H + 20, H * 1.2, w, -0.02, e, r, { ...op, hojas: 0.6 });
  } else if (nivel === "A2") for (const [x, y, z] of [[0.985, 0.36, 44], [0.92, 0.12, 24]]) farol(g, W * x, H * y, z * (0.45 + 0.55 * k), e, op);
  else if (nivel === "B1") pino(g, W + s * 0.012, suelo + s * 0.075, s * 0.085, e, r, op);
  else {
    for (const [x, y, z] of [[0.94, 0.2, 0.034], [1, 0.32, 0.026]]) recorte(g, forma((p) => nubeP(p, W * x, H * y, s * z)), "#e9b04e", op);
  }
}
