// Reparto en páginas A4 reales de todo lo que se imprime (exámenes, cuadernos y deberes).
// Trabaja con alturas ya medidas en el navegador, así que la vista previa es exactamente lo que sale en el papel.
//
// unidad = { id, bloques, flujo?, apertura?, sinNotas?, extra? }
//   Por defecto cada unidad (un ejercicio, una tarea) empieza página. `flujo` = teoría y listas: sigue donde quedó la anterior.
//   `apertura` = cabecera ilustrada de una clase o prueba: la unidad siguiente va debajo. Si no cabe debajo,
//   la apertura se queda sola en su página con su bloque `extra` (el índice de tareas), para no dejarla vacía.
// bloque = { id, el, pegado?, item?, grupo? }
//   `pegado`: no se separa del bloque siguiente (títulos, instrucciones). `item`: recibe parte del aire que sobra.
//   `relevo`: líneas para notas; si no se ahorra papel las sustituye la zona de apuntes, con todo el sitio que quede.
//   `grupo` = { id, clase, cab? }: bloques seguidos que forman una pieza (un texto, una tabla, un diálogo).
//   Un grupo que cabe en una página no se parte nunca. Si no cabe, se corta entre sus bloques y repite `cab`.
// Un bloque nunca se parte.

const TOLERANCIA = 0.5;

function atomosDe(unidad, alto) {
  const atomos = [];
  for (const b of unidad.bloques) {
    if (!b.grupo) {
      atomos.push({ tipo: "bloque", b, h: alto(b.id), pegado: b.pegado, item: b.item ? 1 : 0 });
      continue;
    }
    let a = atomos[atomos.length - 1];
    if (a?.tipo !== "grupo" || a.g.id !== b.grupo.id) {
      a = { tipo: "grupo", g: b.grupo, bloques: [], marco: alto(`${b.grupo.id}#marco`), cab: b.grupo.cab ? alto(`${b.grupo.id}#cab`) : 0, h: 0, item: 0, pegado: false };
      a.h = a.marco + a.cab;
      atomos.push(a);
    }
    a.bloques.push(b);
    a.h += alto(b.id);
    a.pegado = b.pegado;
    if (b.item) a.item++;
  }
  return atomos;
}

export function paginar(unidades, { alturas, U, ahorrar = false, px = 1 }) {
  const alto = (id) => alturas.get(id) || 0;
  const paginas = [];
  let p = null;
  const nueva = () => {
    p = { piezas: [], usado: 0, items: 0, unidades: [] };
    paginas.push(p);
  };
  const cabe = (h) => p.usado + h <= U + TOLERANCIA;
  const poner = (pieza, h, u, items = 0) => {
    p.piezas.push({ ...pieza, unidad: u.id });
    p.usado += h;
    p.items += items;
    p.apertura = Boolean(u.apertura);
    p.fresca = pieza.tipo === "cont";
    if (!p.unidades.includes(u)) p.unidades.push(u);
  };
  let aperturaPrevia = null;
  const pasar = (u, empezada) => {
    if (p?.apertura && aperturaPrevia?.extra) {
      const h = alto(aperturaPrevia.extra.id);
      if (cabe(h)) poner({ tipo: "bloque", b: aperturaPrevia.extra }, h, aperturaPrevia);
    }
    nueva();
    if (empezada) poner({ tipo: "cont", u }, alto("#cont"), u);
  };

  for (const u of unidades) {
    const atomos = atomosDe(u, alto);
    const total = atomos.reduce((s, a) => s + a.h, 0);
    if (!p || u.apertura || u.salto) pasar(u, false);
    else if (!p.apertura && !u.flujo && p.usado > 0 && (!ahorrar || !cabe(total))) pasar(u, false);

    for (let i = 0; i < atomos.length; ) {
      if (atomos[i].b?.relevo && !ahorrar && i === atomos.length - 1) {
        if (U - p.usado < 48 * px) pasar(u, true);
        break;
      }
      let j = i;
      while (atomos[j].pegado && j < atomos.length - 1) j++;
      const cadena = atomos.slice(i, j + 1);
      const h = cadena.reduce((s, a) => s + a.h, 0);
      const ultimo = cadena[cadena.length - 1];
      if (cabe(h)) {
        const a = atomos[i];
        poner(a.tipo === "grupo" ? { tipo: "grupo", g: a.g, bloques: a.bloques } : { tipo: "bloque", b: a.b }, a.h, u, a.item);
        i++;
        continue;
      }
      const cont = i > 0 ? alto("#cont") : 0;
      const partir = ultimo.tipo === "grupo" && ultimo.bloques.length > 1 && h + cont > U + TOLERANCIA;
      const limpia = p.usado === 0 || p.fresca;
      if (!limpia && !(partir && U - p.usado - (h - ultimo.h) > U * 0.34)) {
        pasar(u, i > 0);
        continue;
      }
      // Página limpia (o sitio de sobra para empezar un texto que de todos modos ocupa más de una página)
      for (const a of cadena.slice(0, -1)) poner(a.tipo === "grupo" ? { tipo: "grupo", g: a.g, bloques: a.bloques } : { tipo: "bloque", b: a.b }, a.h, u, a.item);
      if (partir) partirGrupo(ultimo, u);
      else poner(ultimo.tipo === "grupo" ? { tipo: "grupo", g: ultimo.g, bloques: ultimo.bloques } : { tipo: "bloque", b: ultimo.b }, ultimo.h, u, ultimo.item);
      i = j + 1;
    }
    if (u.apertura) aperturaPrevia = u;
  }
  if (p?.apertura) {
    const h = aperturaPrevia?.extra ? alto(aperturaPrevia.extra.id) : 0;
    if (h && cabe(h)) poner({ tipo: "bloque", b: aperturaPrevia.extra }, h, aperturaPrevia);
  }

  function partirGrupo(a, u) {
    const resto = [...a.bloques];
    let vuelta = 0;
    while (resto.length) {
      const base = a.marco + (vuelta || a.cab ? a.cab : 0);
      let h = base;
      const trozo = [];
      while (resto.length && (cabe(h + alto(resto[0].id)) || !trozo.length)) {
        h += alto(resto[0].id);
        trozo.push(resto.shift());
      }
      // Ni una línea suelta al principio de la página siguiente, ni un subtítulo solo al final de esta
      while (trozo.length > 1 && ((resto.length === 1 && trozo.length > 3) || (resto.length && trozo[trozo.length - 1].pegado))) {
        const b = trozo.pop();
        h -= alto(b.id);
        resto.unshift(b);
        if (!trozo[trozo.length - 1].pegado) break;
      }
      poner({ tipo: "grupo", g: a.g, bloques: trozo, continua: vuelta > 0, sigue: resto.length > 0 }, h, u, trozo.filter((b) => b.item).length);
      vuelta++;
      if (resto.length) pasar(u, true);
    }
  }

  // El espacio que sobra: primero aire entre las preguntas y, si queda sitio de verdad, una zona de apuntes
  for (const q of paginas) {
    let libre = Math.max(0, U - q.usado);
    q.aire = 0;
    if (q.items) {
      const maximo = (q.items <= 5 ? 9 : 5) * px;
      q.aire = Math.min(maximo, libre / q.items);
      libre -= q.aire * q.items;
    }
    q.libre = libre;
    q.notas = libre > 34 * px && !q.unidades.some((u) => u.sinNotas);
    q.desborda = q.usado > U + 1;
  }
  return paginas;
}

/** Dos columnas por página (solucionario). `arriba` = altura de la cabecera, solo en la primera página. */
export function paginarColumnas(bloques, { alturas, U, arriba = 0, columnas = 2 }) {
  const alto = (id) => alturas.get(id) || 0;
  const llenar = (lista, tope) => {
    const cols = [[]];
    let usado = 0;
    for (let i = 0; i < lista.length; i++) {
      let j = i;
      let h = 0;
      while (lista[j].pegado && j < lista.length - 1) h += alto(lista[j++].id);
      h += alto(lista[j].id);
      const ultima = cols[cols.length - 1];
      if (ultima.length && usado + h > tope(cols.length - 1) + TOLERANCIA && !(lista[i - 1]?.pegado)) {
        cols.push([]);
        usado = 0;
      }
      cols[cols.length - 1].push(lista[i]);
      usado += alto(lista[i].id);
    }
    return cols;
  };
  const tope = (c) => (c < columnas ? U - arriba : U);
  let cols = llenar(bloques, tope);
  // La última página se equilibra: columnas de la misma altura
  const enteras = Math.floor((cols.length - 1) / columnas) * columnas;
  const cola = cols.slice(enteras).flat();
  const maximo = tope(enteras);
  let equilibrada = cols.slice(enteras);
  for (let h = Math.max(40, cola.reduce((s, b) => s + alto(b.id), 0) / columnas); h <= maximo; h += 12) {
    const prueba = llenar(cola, () => h);
    if (prueba.length <= columnas) {
      equilibrada = prueba;
      break;
    }
  }
  cols = [...cols.slice(0, enteras), ...equilibrada];
  const paginas = [];
  for (let i = 0; i < cols.length; i += columnas) {
    const alturasCol = cols.slice(i, i + columnas).map((c) => c.reduce((s, b) => s + alto(b.id), 0));
    paginas.push({ columnas: cols.slice(i, i + columnas), libre: tope(i) - Math.max(...alturasCol) });
  }
  return paginas;
}
