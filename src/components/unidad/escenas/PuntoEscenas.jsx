// v34 · Un punto de gramática contado con escenas: portada, un escenario 3D por regla y hojas de papel recortado con lo demás.
// Todo sale de los capítulos que forma SalaGuia (teoria.js + portadaDe): aquí solo se decide qué va en cada hoja.
import * as React from "react";
import { Volteable } from "../../ui/Volteable.jsx";
import { Rico, frase, limpio, traducciones } from "../GuiaBloques.jsx";
import { LARGA, titular } from "../Portada.jsx";
import { EJEMPLOS, tipoLista } from "../teoria-tipos.js";
import { BloquePapel, Charla, Raros, esTablaVerbos } from "./BloquesPapel.jsx";
import { Escenario } from "./Escenario.jsx";
import { Papel } from "./Papel.jsx";
import { fichaDe } from "./cambios.js";

const AVISOS = ["note", "tip", "error"];
const MONO = "./theme/bienvenida/mono.webp";

/** Hojas de un capítulo: un subtítulo, una tabla o un aviso abren hoja nueva; lo demás sigue en la misma. */
function hojasDe(resto, enEjemplos) {
  const hojas = [];
  let ej = enEjemplos;
  let hay = false; // la hoja abierta ya tiene algo más que frases de entrada
  resto.forEach(([b, z]) => {
    if (b.type === "h") ej = EJEMPLOS.test(b.text);
    const suelta = esTablaVerbos(b) || AVISOS.includes(b.type);
    const abre = !hojas.length || (hay && (b.type === "h" || suelta)) || hojas.at(-1).cerrada;
    if (abre) {
      hojas.push({ bloques: [] });
      hay = false;
    }
    const h = hojas.at(-1);
    h.bloques.push({ b, z, enEjemplos: ej });
    if (b.type !== "h" && b.type !== "p") hay = true;
    if (suelta) h.cerrada = true;
  });
  return hojas;
}

/** ¿Este capítulo levanta una palabra gigante? La regla de cada grupo o, en un punto sin reglas escritas, su primer grupo. */
function gigante(c, punto) {
  const k = c.p.resto[0]?.[0].type === "h" ? 1 : 0; // la lista puede ir bajo un subtítulo
  const lista = c.p.resto[k];
  if (lista?.[0].type !== "list" || (lista[0].tipo || tipoLista(lista[0], false)) !== "cambio") return null;
  const conRegla = /-\p{Lu}{2}/u.test(c.p.regla || "");
  if (!conRegla && (punto.some((x) => /-\p{Lu}{2}/u.test(x.p.regla || "")) || punto.find((x) => x.p.tipo === "cambio") !== c)) return null;
  const item = lista[0].items[0];
  const ficha = fichaDe(item, !/ar$/.test(limpio(item.term)));
  return ficha && { item, ficha, k };
}

function Hoja({ titulo, zh, nivel = 4, children, semilla, mono, cresta, fleco, pocas }) {
  const H = `h${nivel}`;
  return (
    <section className="un34e-hoja" data-parada="" data-mono={mono ? "" : undefined} data-pocas={pocas ? "" : undefined}>
      <Papel semilla={semilla} motivo={semilla % 3} cresta={cresta} fleco={fleco} />
      <div className="un34e-hoja__in">
        {titulo && (
          <header className="un34e-cab" data-doble="">
            <H style={{ "--c": titulo.length }}>{titular(titulo)}</H>
            {zh && (
              <p className="zhx" lang="zh">
                {limpio(zh)}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
      {mono && <img className="un34e-mono" src={MONO} alt="" aria-hidden="true" loading="lazy" />}
    </section>
  );
}

const Capitulo = React.memo(function Capitulo({ c, ficha, variante, semilla }) {
  const { p } = c;
  // El verbo que se levanta en el escenario no se repite en la hoja
  let resto = p.resto;
  let tr = "";
  if (ficha) {
    const { k } = ficha;
    const [b, z] = p.resto[k];
    tr = traducciones(b.items, z?.items)[0];
    const zi = z?.items?.length === b.items.length ? { ...z, items: z.items.slice(1) } : z;
    if (b.items.length > 2) resto = [...p.resto.slice(0, k), [{ ...b, items: b.items.slice(1) }, zi], ...p.resto.slice(k + 1)];
  }
  const hojas = hojasDe(resto, p.tipo === "frases");
  const propio = p.titulo === c.t.titulo ? null : p.titulo;
  const mas = ficha && !ficha.k && `Más ${p.titulo.charAt(0).toLowerCase() === p.titulo.charAt(0) || /^\p{Lu}{2}/u.test(p.titulo) ? p.titulo : p.titulo.charAt(0).toLowerCase() + p.titulo.slice(1)}`;
  return (
    <section className="un34t-cap un34e-cap" data-cap={c.id} data-tipo={p.tipo} data-gigante={ficha ? "" : undefined} aria-label={p.titulo}>
      {ficha && <Escenario p={p} item={ficha.item} ficha={ficha.ficha} tr={tr} variante={variante} />}
      {hojas.map((h, i) => {
        const aviso = AVISOS.includes(h.bloques[0].b.type) && h.bloques[0].b;
        const ultima = i === hojas.length - 1;
        const titulo = i === 0 ? mas || (ficha ? null : propio) : aviso ? (aviso.titulo ? frase(aviso.titulo) : { note: "Ojo", tip: "Consejo", error: "Error típico" }[aviso.type]) : null;
        const zh = i === 0 && ficha?.k ? null : i === 0 ? (ficha ? `更多：${limpio(p.zh || "").split(/[:：]/)[0]}` : p.zh) : aviso ? limpio(h.bloques[0].z?.titulo) || { note: "注意", tip: "小贴士", error: "常见错误" }[aviso.type] : null;
        return (
          <Hoja key={i} titulo={titulo} zh={zh} semilla={semilla + i} mono={!!aviso} fleco={ultima} pocas={h.bloques.every(({ b }) => b.type === "p" || AVISOS.includes(b.type))}>
            <div className="gx-cuerpo" lang="es">
              {h.bloques.map((x, k) => (
                <BloquePapel key={k} {...x} semilla={semilla} />
              ))}
            </div>
          </Hoja>
        );
      })}
      {(c.ejemplos?.length > 0 || !hojas.length) && (
        <Hoja titulo={hojas.length ? "Ejemplos" : propio} zh={hojas.length ? "例句" : p.zh} semilla={semilla + hojas.length}>
          <div className="gx-cuerpo" lang="es">
            {c.ejemplos?.length > 0 && (
              <Charla frases={c.ejemplos.map((e) => [e.espanol, e.chino])} semilla={semilla} />
            )}
          </div>
        </Hoja>
      )}
    </section>
  );
});

// La portada mira hacia donde está el ratón: cada plano se desplaza según su distancia
const mirar = (e) => {
  if (e.pointerType === "touch") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
};
const Farol = ({ c }) => (
  <span className={`un34e-farol ${c}`}>
    <svg viewBox="0 0 80 190">
      <path d="M40 0V70" stroke="var(--e6)" strokeWidth="2.5" />
      <path d="M24 68h32v8H24zM24 146h32v8H24z" fill="var(--sello)" />
      <path d="M40 75C-2 75-2 147 40 147S82 75 40 75Z" fill="var(--e2)" />
      <path d="M40 75C22 82 22 140 40 147M40 75c18 7 18 65 0 72M40 75v72" fill="none" stroke="var(--e0)" strokeOpacity=".55" strokeWidth="2.5" />
      <path d="M33 154v26M40 154v32M47 154v26" stroke="var(--sello)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  </span>
);

function Portada({ t, dice, n, k, gesto }) {
  const letras = limpio(t.titulo).length;
  return (
      <header className="un34e-hoja un34e-portada" data-parada="" onPointerMove={mirar} data-doble="" style={{ "--p": (LARGA(t.titulo) * 1.55).toFixed(2), "--l": letras }}>
        <Papel semilla={41 + k * 6} motivo={k % 3} amplio cresta={k > 0} />
        <i className="un34e-sol" aria-hidden="true" />
        <span className="un34e-faroles" aria-hidden="true">
          <Farol c="a" />
          <Farol c="b" />
          <Farol c="c" />
        </span>
        <img className="un34e-portada__mono un34e-tocable" src={MONO} alt="" aria-hidden="true" />
        <div className="un34e-portada__txt">
          {n !== null && (
            <p className="un34e-punto-n">
              Punto <b>{n + 1}</b>
            </p>
          )}
          <h3>{titular(t.titulo)}</h3>
          {t.tituloChino && (
            <p className="zhx" lang="zh">
              {limpio(t.tituloChino)}
            </p>
          )}
          <Volteable as="p" cara="un34e-presenta" es={<Rico t={dice?.es || "¡Vamos a verlo juntos!"} />} zh={dice ? (dice.zh ? limpio(dice.zh) : null) : "我们一起来看看吧！"} />
          {gesto}
        </div>
      </header>
  );
}

/** Verbos que los propios datos dan como irregulares (tabla bajo un título que lo dice): su ficha lo avisa aunque salga en otra lista. */
const rarosDe = (caps) =>
  new Set(
    caps.flatMap((c) => {
      let rotulo = c.p.titulo || "";
      return c.p.resto.flatMap(([b]) => {
        if (b.type === "h") rotulo = b.text;
        return /irregular/i.test(rotulo) && esTablaVerbos(b) ? b.rows.slice(1).map((r) => `${limpio(r[0])}|${limpio(r[1])}`) : [];
      });
    }),
  );

export function PuntoEscenas({ t, i, total, caps, desde, gesto }) {
  const raros = React.useMemo(() => rarosDe(caps), [caps]);
  let gigantes = desde;
  let hoja = i * 11;
  return (
    <article className="un34t-punto un34e-punto">
      <Portada t={caps[0]?.t || t} dice={caps[0]?.p.dice} n={total > 1 ? i : null} k={i} gesto={gesto} />
      <Raros.Provider value={raros}>
        {caps.map((c) => {
        const g = gigante(c, caps);
        const semilla = hoja;
        hoja += 5;
        return <Capitulo key={c.id} c={c} ficha={g} variante={g ? gigantes++ : 0} semilla={semilla} />;
        })}
      </Raros.Provider>
    </article>
  );
}
/** Cuántas palabras gigantes tiene cada punto, para que las variantes sigan de uno a otro sin repetirse. */
export const gigantesDe = (caps) => caps.filter((c) => gigante(c, caps)).length;

/** Final: el pabellón del nivel, dentro de la última ventana de papel. */
export function FinEscenas({ nivel, siguiente }) {
  return (
    <footer className="un34e-hoja un34e-fin un34t-fin" data-parada="" data-doble="">
      <Papel semilla={77} motivo={2} amplio fleco={false} />
      <i className="un34e-sol" aria-hidden="true" />
      <span className="un34e-faroles" aria-hidden="true">
        <Farol c="a" />
        <Farol c="b" />
        <Farol c="c" />
      </span>
      <div className="un34e-fin__pabellon" aria-hidden="true">
        <img src={`./theme/ruta/pabellones/${nivel.toUpperCase()}-abierto.webp`} alt="" loading="lazy" />
      </div>
      <div className="un34e-fin__txt">
        <h3>¡Explicación completa!</h3>
        <p>Ahora te espera la siguiente sala: {siguiente.es}</p>
        <p className="zhx" lang="zh">
          讲解完成！下一站：{siguiente.zh}
        </p>
      </div>
    </footer>
  );
}
