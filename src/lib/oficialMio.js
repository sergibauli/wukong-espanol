// Exámenes modelo (#/oficial): lo que cada alumno tiene hecho o a medias. Solo lee lo que guarda la sala:
//   oficial_res_<nivel>_<modelo>            → { lectura, audicion, total, fecha } en % (null: esa prueba no está corregida)
//   dele_oficial_borrador_<nivel>_<modelo>  → { j: respuestas, E: textos, N: lectura corregida, O: auditiva corregida, b: prueba abierta, modo, fecha }
export const PRUEBAS_OFICIAL = { p1: ["Lectura", "阅读"], p2: ["Auditiva", "听力"], p3: ["Escrita", "写作"], p4: ["Oral", "口语"], claves: ["Nota", "成绩"] };
export const DONDE = { p1: "la lectura", p2: "la auditiva", p3: "la prueba escrita", p4: "la prueba oral", claves: "el resultado" };
const SEMANA = 6048e5;

const leer = (clave) => {
  try {
    return JSON.parse(localStorage.getItem(clave) || "null");
  } catch {
    return null;
  }
};
function claves(re) {
  const r = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const m = re.exec(localStorage.key(i) || "");
      if (m) r.push(m);
    }
  } catch {
    /* sin almacenamiento */
  }
  return r;
}

/** Lo hecho en un borrador: preguntas contestadas y textos escritos. `hay`: no se puede empezar de cero sin perder algo; un examen con el reloj en marcha cuenta aunque no tenga respuestas */
export function trabajoDe(borrador) {
  const preguntas = Object.values(borrador?.j || {}).filter((v) => v !== undefined && v !== null).length;
  const textos = Object.values(borrador?.E || {}).filter((t) => typeof t === "string" && t.trim()).length;
  const corregido = !!borrador?.N || !!borrador?.O || [borrador?.P, borrador?.K].some((o) => Object.values(o || {}).some(Boolean));
  return { preguntas, textos, hay: preguntas + textos > 0 || corregido || borrador?.modo === "examen" };
}

/** Los exámenes con algo hecho, del más reciente al más antiguo. `entregado`: lectura y auditiva corregidas y sin una redacción reciente por corregir */
export function borradoresOficiales() {
  return claves(/^dele_oficial_borrador_(A1|A2|B1|B2)_(\d+)$/)
    .map(([clave, nivel, id]) => {
      const d = leer(clave);
      const t = trabajoDe(d);
      const fecha = Number(d?.fecha) || 0;
      const redactando = Object.entries(d?.E || {}).some(([k, x]) => typeof x === "string" && x.trim() && !d.P?.[k]) && Date.now() - fecha < SEMANA;
      return t.hay ? { nivel, id: Number(id), ...t, prueba: PRUEBAS_OFICIAL[d.b] ? d.b : "p1", modo: d.modo === "examen" ? "examen" : "practica", entregado: !!(d.N && d.O) && !redactando, fecha } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.fecha - a.fecha);
}

/** Los resultados guardados, por nivel */
export function resultadosOficiales() {
  const r = { A1: [], A2: [], B1: [], B2: [] };
  for (const [clave, nivel, id] of claves(/^oficial_res_(A1|A2|B1|B2)_([\w-]+)$/)) {
    const d = leer(clave);
    if (d) r[nivel].push({ ...d, id });
  }
  return r;
}

const media = (l) => (l.length ? Math.round(l.reduce((a, x) => a + x, 0) / l.length) : null);
/** Media de lectura y de auditiva en esos resultados y cuál flojea (null si van bien, parejas o falta una con la que comparar) */
export function pulsoDe(resultados) {
  const de = (k) => media(resultados.map((r) => r[k]).filter((x) => typeof x === "number"));
  const lectura = de("lectura"), audicion = de("audicion");
  if (lectura === null && audicion === null) return null;
  let floja = null;
  if (lectura !== null && audicion !== null && Math.abs(lectura - audicion) >= 5) floja = lectura < audicion ? "lectura" : "audicion";
  if (floja && (floja === "lectura" ? lectura : audicion) >= 80) floja = null;
  return { lectura, audicion, floja };
}

/** [«hace 2 h», «2小时前»] */
export function hace(fecha) {
  const min = Math.max(0, Math.round((Date.now() - fecha) / 6e4));
  if (!fecha) return null;
  if (min < 60) return min < 2 ? ["ahora mismo", "刚刚"] : [`hace ${min} min`, `${min}分钟前`];
  const h = Math.round(min / 60);
  if (h < 24) return [`hace ${h} h`, `${h}小时前`];
  const d = Math.round(h / 24);
  return d === 1 ? ["ayer", "昨天"] : [`hace ${d} días`, `${d}天前`];
}

/** «4 respondidas», «1 texto» o las dos cosas; vacío si no hay ninguna */
export const trabajoEnPalabras = ({ preguntas, textos }) =>
  [preguntas && `${preguntas} ${preguntas === 1 ? "respondida" : "respondidas"}`, textos && `${textos} ${textos === 1 ? "texto" : "textos"}`].filter(Boolean).join(" y ");
