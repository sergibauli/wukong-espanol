// v38 · Qué apartados de la guía se tocan, y cómo queda su hoja. Se decide por lo que dice el texto; los datos no cambian.
//   apartado.acto = { tipo: "abaco" | "genero" | "y", … }
//   bloques nuevos: numeros (cifra y palabra, que mandan en el ábaco) · contraste (lo correcto junto a lo incorrecto)
import { limpio, sinParentesis } from "../teoria-tipos.js";
import { piezasDe } from "./numeros.js";

/** Unidades cuya guía ya tiene escenas. */
export const CON_ACTOS = new Set([5]);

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

export function conActos(puntos, numero) {
  if (!CON_ACTOS.has(Number(numero))) return null;
  return puntos.map((p) => {
    let abaco = false;
    const secciones = p.secciones.map((s) => {
      let bloques = s.bloques.flatMap(repartir);
      const texto = todo(s);
      let acto = null;
      const lista = bloques.find((b) => b.tipo === "numeros");
      if (lista && !abaco) {
        abaco = true;
        const cifras = lista.items.map((x) => x.n);
        const max = Math.max(...p.secciones.flatMap((z) => z.bloques.flatMap(repartir)).flatMap((b) => (b.tipo === "numeros" ? b.items.map((x) => x.n) : [])));
        const cien = Math.min(...cifras) >= 100;
        acto = { tipo: "abaco", ini: cien ? 121 : 32, min: cien ? 101 : 21, max: Math.max(99, max), varillas: cien ? 3 : 2 };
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
    return { ...p, secciones };
  });
}
