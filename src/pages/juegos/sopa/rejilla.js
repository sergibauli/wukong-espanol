// Sopa de letras: cómo se reparten las palabras en la rejilla y la geometría del trazo. Sin React ni DOM.
export const DIRECCIONES = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]]; // cada 45°, desde la derecha
const RELLENO = "AAABCDEEEFGHIIJLMNÑOOOPQRSTUUVXYZ";

export const clave = (f, c) => `${f},${c}`;
export const alineada = (a, b) => a[0] === b[0] || a[1] === b[1] || Math.abs(a[0] - b[0]) === Math.abs(a[1] - b[1]);
export const celdaDe = (p, lado) => p.map((v) => Math.max(0, Math.min(lado - 1, Math.round(v))));
export const barajar = (lista) => {
  const c = [...lista];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};

/** Coloca las palabras; si alguna no cabe devuelve null */
function colocar(palabras, lado) {
  const letras = Array.from({ length: lado }, () => Array(lado).fill(""));
  for (const p of [...palabras].sort((a, b) => b.word.length - a.word.length)) {
    let puesta = false;
    for (let intento = 0; intento < 200 && !puesta; intento++) {
      const [df, dc] = DIRECCIONES[Math.floor(Math.random() * 8)];
      const n = p.word.length - 1;
      const f0 = (df < 0 ? n : 0) + Math.floor(Math.random() * (lado - (df ? n : 0)));
      const c0 = (dc < 0 ? n : 0) + Math.floor(Math.random() * (lado - (dc ? n : 0)));
      if (![...p.word].every((l, i) => ["", l].includes(letras[f0 + df * i][c0 + dc * i]))) continue;
      p.cells = [...p.word].map((l, i) => {
        letras[f0 + df * i][c0 + dc * i] = l;
        return [f0 + df * i, c0 + dc * i];
      });
      puesta = true;
    }
    if (!puesta) return null;
  }
  return letras.map((fila) => fila.map((l) => l || RELLENO[Math.floor(Math.random() * RELLENO.length)]));
}

/** Rejilla lo más pequeña posible (fichas grandes para el dedo): de 10 × 10 a 13 × 13 */
export function crearSopa(palabras) {
  const letras = palabras.reduce((s, p) => s + p.word.length, 0);
  for (let lado = letras > 58 ? 11 : 10; lado < 14; lado++) {
    for (let k = 0; k < 12; k++) {
      const rejilla = colocar(palabras, lado);
      if (rejilla) return rejilla;
    }
  }
  return null;
}

/** Celdas desde `a` hacia el punto (f, c), en la dirección de 45° más cercana. `largo` va con decimales: es la punta del trazo */
export function linea([f0, c0], f, c, lado) {
  const dy = f - f0, dx = c - c0;
  const [df, dc] = DIRECCIONES[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  const tope = Math.min(df > 0 ? lado - 1 - f0 : df < 0 ? f0 : 99, dc > 0 ? lado - 1 - c0 : dc < 0 ? c0 : 99);
  const largo = Math.max(0, Math.min(tope, (dx * dc + dy * df) / (dc * dc + df * df)));
  return { df, dc, largo, celdas: Array.from({ length: Math.round(largo) + 1 }, (_, i) => [f0 + df * i, c0 + dc * i]) };
}

/** Cápsula sobre las fichas del tablero de HTML */
export const capsulaDe = (celdas) => {
  const [a, b] = [celdas[0], celdas.at(-1)], df = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]);
  return { transform: `translate(${a[1] + 0.5} ${a[0] + 0.5}) rotate(${(Math.atan2(df, dc) * 180) / Math.PI})`, width: (celdas.length - 1) * Math.hypot(df, dc) + 0.88 };
};
