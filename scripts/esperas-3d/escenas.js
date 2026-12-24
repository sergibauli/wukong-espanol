// Lista de las imágenes de espera. Una entrada por imagen:
//   nombre    fichero en public/theme/esperas/ (y clave en src/components/tres/esperas.json)
//   modulo    fichero con la función crear(vista, valores) · valores: los que le pasa <Objeto valores={…}>
//   caja      [ancho, alto] en px CSS de la caja .tres al pintarla · escala: px de la imagen por px CSS
//   quieto    true: la pose final (movimiento reducido o sin WebGL) · pasos: fotogramas que avanza antes de la foto (1)
//   lienzo    tamaño del canvas respecto a la caja (si su CSS lo agranda) · css: variables que lea la pieza del suyo
//   sangrado  imagen de más a cada lado, en anchos · sangradoY: arriba y abajo, en altos (la foto mide entonces 1 + 2 × sangradoY altos)
//   anclas    (escena, plano) → matrices para escribir encima con SVG lo que cambia de un alumno a otro
const T = "/src/components/tres/";
const NIVELES = ["A1", "A2", "B1", "B2"];
const nada = () => {};
const R = "/src/components/recursos/", V = "/src/components/voz/3d/";

const datos = [["A1", "入门级", "竹林春晓"], ["A2", "基础级", "元宵灯会"], ["B1", "进阶级", "水墨山河"], ["B2", "高阶级", "紫禁之巅"]].map(([nivel, zh, mundoZh]) => ({ nivel, zh, mundoZh, hechos: 0, total: 25 }));
// los clavos del zócalo de cada hoja (de oro, los modelos hechos): plano de 1 × 1 unidades con origen en el centro del suelo
const hojas = (escena, plano) => {
  const v = [];
  escena.children[0].children.forEach((h) => h.type === "Group" && v.push(h.visible ? plano(h, [0, 0, 0.02], [0.5, 0, 0.02], [0, 0.3, 0.02], 0.5, 0.3) : null));
  return v;
};
const biombo = (nombre, elegido, caja, quieto, escala, calidad) => ({ nombre, modulo: T + "biombo.js", valores: { datos, elegido, entrar: false }, caja, quieto, escala, calidad, anclas: hojas });

const etiqueta = (escena, plano) => {
  let m; escena.traverse((o) => { if (o.geometry?.type === "ExtrudeGeometry") m = o; });
  return { etiqueta: plano(m, [-0.18, 0, 0.022], [0.18, 0, 0.022], [-0.18, -0.7, 0.022], 256, 498) };
};
const papel = (escena, plano) => { // la parte lisa del papel, por sus coordenadas de textura
  let m; escena.traverse((o) => { if (o.geometry?.attributes.uv1) m = o; });
  const u = m.geometry.attributes.uv1, p = m.geometry.attributes.position, cerca = (a, b) => { let k = 0, d = 9; for (let i = 0; i < u.count; i += 2) { const q = Math.hypot(u.getX(i) - a, u.getY(i) - b); if (q < d) { d = q; k = i; } } return [p.getX(k), p.getY(k), p.getZ(k), u.getX(k), u.getY(k)]; };
  const o = cerca(0.5, 0.95), a = cerca(1, 0.95), b = cerca(0.5, 0.05), W = 1024, H = 635;
  const [ma, mb, mc, md, x, y] = plano(m, o.slice(0, 3), a.slice(0, 3), b.slice(0, 3), (a[3] - o[3]) * W, (o[4] - b[4]) * H), X = o[3] * W, Y = (1 - o[4]) * H;
  return { papel: [ma, mb, mc, md, +(x - ma * X - mc * Y).toFixed(4), +(y - mb * X - md * Y).toFixed(4)] };
};
const rollo = (nombre, valores, caja, extra) => ({ nombre, modulo: T + "rollo.js", valores: { titulo: "", tituloZh: "", abierto: false, sellado: null, pose: "mesa", ...valores }, caja, ...extra });

const POCOS = [["vocabulario", 7], ["gramatica", 7], ["uso", 7], ["comprension", 4]];
const palillos = (nombre, lista, caja, extra) => ({ nombre, modulo: T + "palillos.js", valores: { palillos: lista, agitado: 0, vuelo: null, alLlegar: nada }, caja, ...extra });
const sinan = (nombre, modo, nivel, caja, extra) => ({ nombre, modulo: T + "sinan.js", valores: { modo, nivel, alLlegar: nada }, caja, lienzo: 1.16, calidad: 0.5, ...extra });

// las testas del cerrojo que se ven de frente: el texto de cada tema va encima, sobre un cuadro de 256 × 256
const testas = (escena, plano) => {
  const v = {};
  escena.traverse((m) => {
    if (!m.userData.materiales?.length || !Array.isArray(m.material)) return;
    const n = ["p2", "p1", "n1", "n2", "h1", "h2"][m.parent.parent.children.indexOf(m.parent)], g = m.geometry, { uv, position: p } = g.attributes;
    if (!n || n[0] === "n") return;
    const { start, count } = g.groups.find((q) => q.materialIndex === 2), cerca = (a, b) => { let k = start, d = 9; for (let i = start; i < start + count; i++) { const q = Math.hypot(uv.getX(i) - a, uv.getY(i) - b); if (q < d) { d = q; k = i; } } return k; };
    const [o, a, b] = [cerca(0, 1), cerca(1, 1), cerca(0, 0)], pt = (i) => [p.getX(i), p.getY(i), p.getZ(i)];
    v[n] = plano(m, pt(o), pt(a), pt(b), 256 * (uv.getX(a) - uv.getX(o)), 256 * (uv.getY(o) - uv.getY(b)));
  });
  return v;
};
const cerrojo = (nivel, resuelto) => ({ nombre: `cerrojo-${resuelto ? "hecho-" : ""}${nivel}`, modulo: R + "gramatica/cerrojo.js", valores: { tema: "", nivel, hanzi: "  ", partes: [" ", " "], resuelto, accion: { n: 0, tipo: "" } }, caja: [500, 440], anclas: testas });
const SEDAS = { general: ["通", "#a3122a", "#c8962e"], reading: ["读", "#17407f", "#b3202f"], listening: ["听", "#116143", "#c8962e"], writing: ["写", "#262433", "#b3202f"], speaking: ["说", "#bd4a12", "#17407f"], grammar: ["法", "#5a2375", "#c8962e"] };
const globo = (nombre, caja, extra) => ({ nombre, modulo: R + "videos/globo.js", valores: { pais: "Todos", activos: { Todos: 16, España: 5, México: 6, Colombia: 2, Argentina: 1, Varios: 2 } }, caja, ...extra });
const tomo = (nombre, caja, mini, extra) => ({ nombre, modulo: V + "tomo.js", valores: { palabra: null, tomo: { zh: "西汉词典", color: "#16305e" }, voz: { n: 0 }, mini }, caja, css: mini ? "" : "--vz34-arriba:56", ...extra });
// en reposo la boca enseña la consonante: basta una sílaba por familia (los ids de components/pron/datos.js)
const SONIDOS = Object.entries({ b: "ba", "c-qu": "ca", "ce-ci-z": "ce", ch: "cha", d: "da", f: "fa", "g-gu": "ga", "ge-gi-j": "ge", l: "la", "ll-y": "lla", m: "ma", n: "na", ñ: "ña", p: "pa", "r-suave": "ra", rr: "rra", s: "sa", t: "ta", v: "va", x: "xa", z: "za", h: "ha" });
// (quieto: la pieza no toca entonces el tamaño del lienzo; la pose es la misma)
const boca = (nombre, valores, caja, extra) => ({ nombre, modulo: V + "boca.js", valores: { texto: "", toma: 0, corrido: false, plano: "busto", familia: "b", silaba: "ba", ...valores }, caja, ...extra });
const sello = (nombre, apto, estampado) => ({ nombre, modulo: T + "sello.js", valores: { probabilidad: apto ? 100 : 0, umbral: 100, estampado, texto: " ", dorado: apto }, caja: [500, 400], escala: 1.6, anclas: (escena, plano) => { let m; escena.traverse((o) => { if (Array.isArray(o.material) && o.material.length === 6) m = o; }); return { frente: plano(m, [-0.43, 0.51, 0.5], [0.43, 0.51, 0.5], [-0.43, -0.51, 0.5], 860, 1020) }; } });
const medalla = (nombre, nivel, entrada, caja, extra) => ({ nombre, modulo: T + "medallon.js", valores: { unidad: "", nivel, motivo: "numero", progreso: 0, entrada }, caja, anclas: (escena, plano) => { const g = escena.children.find((o) => o.type === "Group"); return { cara: plano(g, [-0.05, 0.05, 0.075], [0.05, 0.05, 0.075], [-0.05, -0.05, 0.075], 10, 10) }; }, ...extra });

export const ESCENAS = [
  // #/oficial · cerradas al llegar (en móvil y tableta se ve una, la elegida) y abiertas para quien no tiene movimiento
  biombo("biombo", 0, [1330, 640], false, 0.92, 0.5),
  ...NIVELES.map((n, i) => biombo(`biombo-${n}`, i, [900, 600], false, 1, 0.74)),
  ...NIVELES.map((n, i) => biombo(`biombo-abierto-${n}`, i, [1330, 640], true, 0.9, 0.5)),
  ...NIVELES.map((n, i) => biombo(`biombo-abierto-uno-${n}`, i, [900, 600], true, 1, 0.68)),
  // #/oficial/A1 y #/examenes-nivel/A1 · atado al llegar, abierto sin movimiento
  ...NIVELES.map((nivel) => rollo(`rollo-${nivel}`, { nivel, numero: "  " }, [620, 620], { escala: 1.3, anclas: etiqueta })),
  ...NIVELES.map((nivel) => rollo(`rollo-abierto-${nivel}`, { nivel, numero: "  ", abierto: true }, [960, 560], { quieto: true, anclas: papel, calidad: 0.72 })),
  // #/examenes · de pie en el nicho; en el móvil el rollo es más largo
  ...datos.map(({ nivel, zh }) => rollo(`rollo-nicho-${nivel}`, { nivel, tituloZh: zh, pose: "nicho" }, [300, 640], { escala: 1.4 })),
  ...datos.map(({ nivel, zh }) => rollo(`rollo-nicho-largo-${nivel}`, { nivel, tituloZh: zh, pose: "nicho" }, [96, 600], { escala: 2, sangrado: 0.06 })),
  // #/examenes/generador · el tubo llega vacío y caen los palillos; lleno, para quien no tiene movimiento
  palillos("palillos", [], [560, 800], { escala: 1.25 }),
  palillos("palillos-bajo", [], [430, 400], { escala: 2 }),
  ...NIVELES.map((nivel) => palillos(`palillos-lleno-${nivel}`, POCOS.map(([destreza, n]) => ({ nivel, destreza, n })), [560, 800], { quieto: true, calidad: 0.74 })),
  // #/diagnostico · la cuchara llega meciéndose; en reposo y en el resultado, para quien no tiene movimiento
  ...[null, 0, 1, 2, 3].flatMap((n) => [
    sinan(`sinan-${n == null ? "x" : NIVELES[n]}`, "libre", n, [700, 795], { escala: 0.95 }),
    sinan(`sinan-ancha-${n == null ? "x" : NIVELES[n]}`, "libre", n, [670, 540], { escala: 1.1 }),
    sinan(`sinan-quieta-${n == null ? "x" : NIVELES[n]}`, "libre", n, [700, 795], { quieto: true, escala: 0.9 }),
  ]),
  ...[0, 1, 2, 3].map((n) => sinan(`sinan-fin-${NIVELES[n]}`, "fin", n, [700, 795], { quieto: true, escala: 0.9 })),
  // #/mi-dele · en obras, sin notas todavía: una por columna elegida, y para móvil otro encuadre
  ...[0, 1, 2, 3].flatMap((elegida) => [["", [940, 620]], ["movil-", [430, 206]]].map(([t, caja]) => ({
    nombre: `pabellon-${t}${elegida}`, modulo: T + "pabellon.js", valores: { notas: [null, null, null, null], apto: false, elegida, nivel: "A1" }, caja, escala: t ? 2 : 1, calidad: t ? 0.7 : 0.6,
  }))),
  // #/gramatica · por nivel, con la llave fuera o ya encajada; el texto de las testas cambia con el tema
  ...[false, true].flatMap((hecho) => NIVELES.map((n) => cerrojo(n, hecho))),
  // #/consejos · la bolsa cerrada de cada prueba
  ...Object.entries(SEDAS).map(([id, [sello, color, forro]], prueba) => ({ nombre: `bolsa-${id}`, modulo: R + "consejos/bolsa.js", valores: { prueba, sello, color, forro, abierta: false, consejo: 0, consejos: [] }, caja: [760, 680] })),
  // #/generador · apagado al llegar; con su fuego, para quien no tiene movimiento
  ...[false, true].flatMap((quieto) => NIVELES.map((n, nivel) => ({ nombre: `horno-${quieto ? "vivo-" : ""}${n}`, modulo: R + "generador/horno.js", valores: { nivel, tema: "", fase: "reposo", intento: 1 }, caja: [808, 902], sangrado: 0.2, quieto, calidad: 0.5 }))),
  // #/videos · de pie, y apaisado
  globo("globo", [666, 738], { sangrado: 0.12, calidad: 0.6 }), globo("globo-corto", [696, 406], { escala: 1.5, calidad: 0.65 }),
  // #/ayudas · la mesa con la hoja en blanco: la frase y el sello van encima
  ...[["escritorio-ancho", [1160, 211], { escala: 1.3, sangradoY: 0.12 }], ["escritorio", [366, 253], { escala: 2, sangrado: 0.15, sangradoY: 0.15 }]].map(([nombre, caja, e]) => ({ nombre, modulo: R + "ayudas/escritorio.js", valores: { frase: "", hanzi: "" }, caja, ...e })),
  // #/diccionarios · cerrado al llegar
  tomo("tomo-ancho", [1160, 608], false, { sangrado: 0.08, sangradoY: 0.12, calidad: 0.35 }), tomo("tomo", [708, 558], false, { sangrado: 0.2, sangradoY: 0.12, calidad: 0.45 }), tomo("tomo-mini", [202, 196], true, { escala: 2, sangrado: 0.25, sangradoY: 0.12 }),
  // #/audicion · apagada; encendida, para quien no tiene movimiento
  ...[false, true].map((quieto) => ({ nombre: quieto ? "radio-viva" : "radio", modulo: V + "radio.js", valores: { emisora: 0, banda: 0, sonando: false }, caja: [1168, 588], sangradoY: 0.2, quieto, calidad: 0.6 })),
  // #/pronunciacion · el busto cerrado de la primera visita, y ya abierto con la boca de cada sonido
  boca("boca", {}, [700, 600], { escala: 1.3 }),
  ...SONIDOS.flatMap(([familia, silaba]) => [boca(`boca-busto-${familia.replace("ñ", "nn")}`, { familia, silaba, entrada: "nada" }, [860, 580], { quieto: true, sangradoY: 0.25, calidad: 0.6 }), boca(`boca-${familia.replace("ñ", "nn")}`, { familia, silaba, plano: "boca", entrada: "nada" }, [700, 560], { quieto: true, sangrado: 0.2, sangradoY: 0.25, calidad: 0.6 })]),
  // resultado de un examen · la nota va encima
  sello("sello", false, false), sello("sello-apto", true, true), sello("sello-animo", false, true),
  // unidad (de canto, girando al llegar) y final de lección (de frente) · el número va encima
  ...NIVELES.map((n) => medalla(`medalla-canto-${n}`, n, true, [200, 200], { escala: 2 })),
  ...NIVELES.map((n) => medalla(`medalla-${n}`, n, false, [430, 430], { escala: 1.4, calidad: 0.65 })),
  // #/tutor-voz y #/examinador-oral · la máscara esperando turno
  ...["mono", "juez"].map((personaje) => ({ nombre: `mascara-${personaje}`, modulo: V + "mascara.js", valores: { personaje, estado: "turno", golpe: 0, micro: false }, caja: [700, 600], sangrado: 0.35, sangradoY: 0.15, calidad: personaje === "mono" ? 0.45 : 0.6 })),
];
