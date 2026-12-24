// v34 · El contenido de una hoja de papel. Un bloque de la teoría = un solo nodo, en su orden: de eso dependen las marcas de leído.
// Lo que no tiene pieza propia (conjugaciones, pasos, definiciones, tablas largas) usa las fichas de siempre, sobre una cartulina.
import * as React from "react";
import { Volume2Icon } from "lucide-react";
import { Volteable } from "../../ui/Volteable.jsx";
import { speak } from "../../lesson/fx.js";
import { GuiaBloques, Rico, frase, traducciones } from "../GuiaBloques.jsx";
import { limpio, tipoLista } from "../teoria-tipos.js";
import { fichaDe } from "./cambios.js";
import { Dibujo, FondoVineta, hayDibujo } from "./dibujos.jsx";

// Letras de la palabra más larga: la frase se parte entre palabras, nunca dentro
const masLarga = (s) => Math.max(...s.split(/\s+/).map((x) => x.length));
const HAN = /\p{Script=Han}/u;
const Zh = ({ t }) =>
  t ? (
    <small className="zhx" lang="zh">
      {t}
    </small>
  ) : null;

// «vivir → ¡Vive!»: la orden y su acción dibujada. Lo que se va, siempre en rojo y tachado; lo que nace, siempre en oro
export const Raros = React.createContext(new Set()); // «salir|¡Sal!»: lo que las tablas del punto dan como irregular
function Verbo({ x, tr, i }) {
  const raros = React.useContext(Raros);
  const de = limpio(x.term);
  const a = limpio(x.def);
  const f = fichaDe(x, !/ar$/.test(de));
  const dibujo = hayDibujo(de);
  return (
    <Volteable
      cara={`un34e-verbo ${dibujo ? "" : "sin"}`}
      style={{ "--i": i, "--c": a.length }}
      onToque={() => speak(a)}
      aria-label={`${de} → ${a}. Toca para escuchar`}
      es={
        <span className="un34e-caja">
          {dibujo && <Dibujo palabra={de} no={/^[¡¿]?no\s/i.test(a)} />}
          <span className="un34e-verbo__in">
            <span className="un34e-de">
              {f ? (
                <>
                  {f.de.slice(0, f.corte)}
                  <s>{f.de.slice(f.corte)}</s>
                </>
              ) : (
                de
              )}
            </span>
            <b>
              {f ? (
                <>
                  {f.ini}
                  {f.previa && `${f.previa} `}
                  {f.forma.slice(0, f.corte)}
                  <i>{f.forma.slice(f.corte)}</i>
                  {f.fin}
                </>
              ) : (
                a
              )}
            </b>
            <Zh t={tr} />
          </span>
          {raros.has(`${de}|${a}`) && (
            <small className="un34e-raro">
              irregular <i lang="zh">不规则</i>
            </small>
          )}
        </span>
      }
      zh={tr ? <span className="un34e-verbo__in">{tr}</span> : null}
    />
  );
}

// Tabla «verbo · imperativo · ejemplo»: un farolillo por verbo. En la tapa, apagado, el infinitivo; dentro, encendida, la forma
// nueva (no se parece: cambia de golpe); en la borla, la frase
export const esTablaVerbos = (b) => b.type === "table" && b.rows[0]?.length === 3 && b.rows.length > 2 && b.rows.slice(1).every((r) => /^¡[^!\s]+!$/.test(limpio(r[1])) && /^\p{L}+$/u.test(limpio(r[0])));
function Irregular({ r, z, i }) {
  const [verbo, forma, ejemplo] = r.map(limpio);
  const tr = limpio(z?.[2]).match(/[（(]([^）)]+)[）)]/)?.[1] || "";
  return (
    <Volteable
      cara="un34e-luz"
      style={{ "--i": i, "--c": forma.length }}
      onToque={() => speak(`${forma} ${ejemplo}`)}
      aria-label={`${verbo}: ${forma} ${ejemplo} Toca para escuchar`}
      es={
        <span className="un34e-caja">
          <span className="un34e-luz__tapa">{verbo}</span>
          <b className="un34e-luz__globo">{forma}</b>
          <span className="un34e-luz__borla">
            {ejemplo}
            <Zh t={tr} />
          </span>
        </span>
      }
      zh={tr ? <span className="un34e-verbo__in">{tr}</span> : null}
    />
  );
}

// Una frase entera, dicha por alguien: una viñeta con su fondo, su personaje y su bocadillo
const ELENCO = ["chico", "rosa", "maestro", "senora", "estudiante", "vendedor", "dependienta", "senor", "azul"];
const ENTEROS = ["chico", "maestro", "senora", "vendedor", "senor"]; // láminas de cuerpo entero: se acercan más
const CENTRO = { vendedor: "-11%", dependienta: "-12%", chico: "-3%" }; // láminas con el brazo a un lado: se centran por la cara
function Vineta({ texto, tr, i, semilla }) {
  const [, dicho, nota] = texto.match(/^(.*\S)\s*[（(]([^）)]{3,})[）)]$/) || [null, texto, ""];
  const quien = ELENCO[(semilla * 2 + i * 1) % ELENCO.length];
  return (
    <Volteable
      cara={`un34e-vineta ${ENTEROS.includes(quien) ? "entera" : ""}`}
      className={i % 2 ? "otro" : ""}
      style={{ "--i": i, "--c": masLarga(dicho), "--dx": CENTRO[quien] }}
      onToque={() => speak(dicho)}
      es={
        <span className="un34e-caja">
          <FondoVineta k={semilla + i} />
          <img src={`./dialogo/pj-${quien}.webp`} alt="" loading="lazy" />
          <span className="un34e-bocadillo">
            <b>
              <Rico t={dicho} />
            </b>
            {nota && <em>{nota}</em>}
            <Zh t={tr} />
          </span>
        </span>
      }
      zh={tr ? <span className="un34e-bocadillo">{tr}</span> : null}
    />
  );
}

function Palabra({ x, tr, i }) {
  const w = limpio(x.raw ?? x.term);
  return (
    <Volteable
      cara={`un34e-verbo sin ${w.length > 16 ? "dos" : ""} ${w.length > 11 ? "largo" : ""}`}
      style={{ "--i": i, "--c": w.length > 16 ? Math.max(masLarga(w), Math.ceil(w.length / 2) + 2) : w.length }}
      onToque={() => speak(w)}
      aria-label={`${w}. Toca para escuchar`}
      es={
        <span className="un34e-verbo__in">
          <b>{w}</b>
          <Zh t={tr} />
        </span>
      }
      zh={tr ? <span className="un34e-verbo__in">{tr}</span> : null}
    />
  );
}

// «El imperativo de "hablar" es "habla", no "hablas"» → la buena enorme y la mala tachada, y la frase entera debajo
const contraste = (l) => {
  const m = l.match(/\b(?:es|son)\s+["«“]([^"»”]{2,16})["»”],?\s+(?:y\s+)?no\s+["«“]([^"»”]{2,16})["»”]/i);
  return m && { si: m[1], no: m[2] };
};
function Aviso({ b, z }) {
  const zhDe = (k) => limpio(z?.lines?.length === b.lines.length ? z.lines[k] : k === b.lines.length - 1 ? (z?.lines || []).join(" ") : "") || null;
  return (
    <aside className={`un34e-aviso ${b.type}`}>
      {b.lines.map((l, k) => {
        const c = contraste(l);
        const zh = zhDe(k);
        return (
          <Volteable
            key={k}
            cara={`un34e-aviso__linea ${c ? "duelo" : ""} ${l[0] === "✓" ? "bien" : l[0] === "✗" ? "mal" : ""}`}
            style={{ "--c": c ? Math.max(c.si.length, 4) : undefined }}
            onToque={() => speak(c ? c.si : l.replace(/^[✓✗]\s*/, ""))}
            es={
              <span className="un34e-aviso__in">
                {c && (
                  <span className="un34e-duelo" aria-hidden="true">
                    <s>
                      <i>{c.no}</i>
                      <i>{c.no}</i>
                    </s>
                    <b>
                      <i>{c.si}</i>
                    </b>
                  </span>
                )}
                <span className="un34e-dice">
                  <Rico t={l.replace(/-(?=\p{Lu}{2})/gu, "-\u2060")} />
                  <Zh t={zh} />
                </span>
              </span>
            }
            zh={zh}
          />
        );
      })}
    </aside>
  );
}

/** Frases de ejemplo, cada una en su viñeta. */
export const Charla = ({ frases, semilla }) => (
  <div className="un34e-vinetas" data-n={frases.length}>
    {frases.map(([texto, tr], i) => (
      <Vineta key={i} texto={texto} tr={tr} i={i} semilla={semilla} />
    ))}
  </div>
);

export function BloquePapel({ b, z, enEjemplos, semilla = 0 }) {
  if (b.type === "h")
    return (
      <Volteable
        as="h5"
        cara="un34e-sub"
        es={
          <>
            <Rico t={frase(b.text)} />
            <Zh t={z?.text && limpio(z.text)} />
          </>
        }
        zh={z?.text ? limpio(z.text) : null}
      />
    );
  if (b.type === "p")
    return (
      <Volteable
        cara="un34e-idea"
        onToque={() => speak(limpio(b.text))}
        es={
          <>
            <Rico t={b.text} />
            <Zh t={z?.text && limpio(z.text)} />
          </>
        }
        zh={z?.text ? limpio(z.text) : null}
      />
    );
  if (["note", "tip", "error"].includes(b.type)) return <Aviso b={b} z={z} />;
  if (esTablaVerbos(b))
    return (
      <div className="un34e-luces" data-n={b.rows.length - 1}>
        {b.rows.slice(1).map((r, i) => (
          <Irregular key={i} r={r} z={z?.rows?.length === b.rows.length ? z.rows[i + 1] : null} i={i} />
        ))}
      </div>
    );
  if (b.type === "list") {
    const tipo = b.tipo || tipoLista(b, enEjemplos);
    const trs = traducciones(b.items, z?.items);
    if (tipo === "cambio" && b.items.every((x) => /^[¡¿]?[^\s].{0,22}$/u.test(limpio(x.def))))
      return (
        <div className="un34e-verbos" data-n={b.items.length}>
          {b.items.map((x, k) => (
            <Verbo key={k} x={x} tr={trs[k]} i={k} />
          ))}
        </div>
      );
    if (tipo === "frases" || (enEjemplos && b.items.every((x) => !x.sub)))
      return <Charla frases={b.items.map((x, k) => [limpio(x.raw ?? x.term), trs[k]])} semilla={semilla} />;
    if (tipo === "vocab" && b.items.every((x) => !x.def))
      return (
        <div className="un34e-verbos" data-n={b.items.length}>
          {b.items.map((x, k) => (
            <Palabra key={k} x={x} tr={trs[k]} i={k} />
          ))}
        </div>
      );
  }
  return (
    <div className="un34e-cartulina">
      <GuiaBloques bloques={[[b, z && HAN.test(JSON.stringify(z)) ? z : null]]} enEjemplos={enEjemplos} />
    </div>
  );
}
