// v38 · Qué escena lleva cada apartado de la guía. Se decide por lo que dice el texto; los datos no cambian.
//   apartado.acto = { tipo, … }: abaco, genero, y · baston (verbos, masculino/femenino, cambios) · puertas (dos opciones) · gabinete (vocabulario)
//   faroles (explicaciones) · tipos (montar la frase) · campana (escucharla) · reloj · rueda (días, meses) · torre (ordinales) · lugar
//   bloques nuevos: numeros (cifra y palabra, que mandan en el ábaco) · contraste (lo correcto junto a lo incorrecto)
import { limpio, sinParentesis } from "../teoria-tipos.js";
import { cajonesDe, cambiosDe, campanaDe, farolesDe, lugarDe, parejasDe, puertasDe, ruedaDe, tiposDe, torreDe, verbosDe } from "./materia.js";
import { piezasDe } from "./numeros.js";

// «20 → veinte (VEIN-te)», «42 = cuarenta y dos»
function numeroDe(x) {
  const m = limpio(x.def ? `${x.term} = ${x.def}` : x.raw ?? x.term).match(/^(\d{1,3})\s*=\s*([^()]+?)\s*(\([^)]*\))?$/);
  const piezas = m && piezasDe(m[1], m[2]);
  return piezas ? { n: Number(m[1]), palabra: m[2], pron: m[3] || "", piezas } : null;
}
function repartir(b) {
  if (!b.items || !["pares", "defs", "frases"].includes(b.tipo)) return [b];
  const con = b.items.map((x) => ({ x, num: numeroDe(x) }));
  const numeros = con.filter((c) => c.num).map((c) => c.num);
  if (numeros.length >= 3) {
    const resto = con.filter((c) => !c.num && !/^…$|^\.\.\.$/.test(limpio(c.x.term))).map((c) => c.x);
    return [{ tipo: "numeros", items: numeros }, ...(resto.length ? [{ ...b, items: resto }] : [])];
  }
  // Correcto / Incorrecto, por parejas
  if (b.tipo === "defs" && b.items.length >= 2 && b.items.length % 2 === 0 && b.items.every((x, i) => (i % 2 ? /^incorrecto$/i : /^correcto$/i).test(limpio(x.term))))
    return [{ tipo: "contraste", items: b.items.flatMap((x, i, t) => (i % 2 ? [] : [{ bien: limpio(x.def), mal: limpio(t[i + 1].def) }])) }];
  return [b];
}
const todo = (s) => [s.titulo, s.regla, ...s.bloques.flatMap((b) => (b.items ? b.items.flatMap((x) => [x.term, x.def]) : [b.es]))].filter(Boolean).map(limpio).join(" · ");

/** Los números de las unidades 4 y 5: el ábaco, el género del «uno» y la «y». */
function deNumeros(p) {
  let abaco = false;
  return p.secciones.map((s) => {
    let bloques = s.bloques.flatMap(repartir);
    const texto = todo(s);
    let acto = null;
    const lista = bloques.find((b) => b.tipo === "numeros");
    if (lista && !abaco) {
      abaco = true;
      const cifras = lista.items.map((x) => x.n);
      const max = Math.max(...p.secciones.flatMap((z) => z.bloques.flatMap(repartir)).flatMap((b) => (b.tipo === "numeros" ? b.items.map((x) => x.n) : [])));
      const cien = Math.min(...cifras) >= 100;
      acto = cien ? { tipo: "abaco", ini: 121, min: 101, max: Math.max(99, max), varillas: 3 } : max <= 10 ? { tipo: "abaco", ini: 7, min: 1, max: 10, varillas: 2 } : max <= 20 ? { tipo: "abaco", ini: 16, min: 11, max: 20, varillas: 2 } : { tipo: "abaco", ini: 32, min: 21, max: Math.max(99, max), varillas: 2 };
      // La primera lista vive en la escena: sus números mueven el ábaco
      if (lista.items.length <= 9) {
        acto.lista = lista;
        const i = bloques.indexOf(lista);
        bloques = bloques.filter((_, j) => j !== i && !(j === i - 1 && bloques[j].tipo === "sub"));
        acto.rotulo = s.bloques[s.bloques.findIndex((b) => repartir(b).some((x) => x.tipo === "numeros")) - 1];
        if (acto.rotulo?.tipo !== "sub") acto.rotulo = null;
      }
    } else if (/veintiún/i.test(texto) && /veintiuna/i.test(texto)) acto = { tipo: "genero" };
    else if (/^"?cien"? vs "?ciento"?/i.test(sinParentesis(s.regla || s.titulo))) acto = { tipo: "abaco", ini: 100, min: 101, max: 199, varillas: 3 };
    else if (/^la "?y"? en/i.test(sinParentesis(s.regla || s.titulo))) acto = { tipo: "y" };
    return { ...s, bloques, acto };
  });
}

const RELOJ = { 0: { h: 3, m: 0 }, 1: { h: 2, m: 10 }, 2: { h: 4, m: 45 } };
/** La escena propia de un punto: la que mejor cuenta lo que explica. */
function propia(puntos, k, unidad, usadas) {
  const p = puntos[k];
  if (unidad === 11 && RELOJ[k]) return { tipo: "reloj", ...RELOJ[k] };
  const rueda = ruedaDe(p);
  if (rueda) return { tipo: "rueda", ...rueda };
  const torre = torreDe(p);
  if (torre) return { tipo: "torre", ...torre };
  const lugar = lugarDe(p);
  if (lugar) return { tipo: "lugar", ...lugar };
  const puertas = puertasDe(puntos, k, unidad, usadas);
  const verbos = verbosDe(p);
  if (puertas && verbos.length < 2) return { tipo: "puertas", ...puertas };
  if (verbos.length) return { tipo: "baston", modo: "verbo", cosas: verbos.slice(0, 12), sec: verbos[0].sec };
  const parejas = parejasDe(p);
  if (parejas.length >= 4) return { tipo: "baston", modo: "genero", cosas: parejas.slice(0, 16), sec: parejas[0].sec };
  const cambios = cambiosDe(p);
  if (cambios.length >= 3) return { tipo: "baston", modo: "cambio", cosas: cambios.slice(0, 16), sec: cambios[0].sec };
  const f = farolesDe(p);
  const g = cajonesDe(p);
  if (g && (!f || g.cuerpos.reduce((n, c) => n + c.items.length, 0) >= f.items.length)) return { tipo: "gabinete", ...g };
  return f && { tipo: "faroles", ...f };
}

export function conActos(puntos, numero) {
  const unidad = Number(numero);
  const usadas = new Set(); // frases que ya han salido en otras puertas de la unidad
  return puntos.map((p, k) => {
    let secciones = deNumeros(p);
    const pon = (acto) => {
      let i = acto.sec ? secciones.findIndex((s) => s.id === acto.sec) : 0;
      if (i < 0) i = 0;
      if (secciones[i].acto) return false;
      const { sec, ...a } = acto;
      secciones = secciones.map((s, j) => (j === i ? { ...s, acto: a } : s));
      return true;
    };
    if (!secciones.some((s) => s.acto)) {
      const suya = propia(puntos, k, unidad, usadas);
      if (suya) pon(suya);
    }
    // Y al llegar a los ejemplos, las frases se montan o se escuchan: un punto sí y otro no
    if (secciones.filter((s) => s.acto).length < 2) {
      const dos = [["tipos", tiposDe(p)], ["campana", campanaDe(p)]];
      if ((k + unidad) % 2) dos.reverse();
      for (const [tipo, x] of dos) if (x && pon({ tipo, ...x })) break;
    }
    return { ...p, secciones };
  });
}
