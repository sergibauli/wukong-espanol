// v38 · El bastón de Wukong: golpea el final de la palabra y le pone otro. Sirve para conjugar, para el masculino y el femenino
// y para las palabras que se vuelven otra (hablar → habla, abrir → abierto). La raíz no se mueve: se ve qué cambia y qué no.
import * as React from "react";
import { RotateCcwIcon } from "lucide-react";
import { Img, Recado } from "./piezas.jsx";
import { suena } from "./sonidos.js";
import { Tablilla } from "./Tablillas.jsx";
import { useVoz } from "./useVoz.js";

const PERSONAS = [["yo", "我"], ["tú", "你"], ["él · ella · usted", "他·她·您"], ["nosotros", "我们"], ["vosotros", "你们"], ["ellos · ustedes", "他们·您们"]];
const DICE = ["yo", "tú", "él", "nosotros", "vosotros", "ellos"];
const GENERO = [["masculino", "阳性"], ["femenino", "阴性"]];
const escrito = (ps) => ps.reduce((s, p, i, t) => s + p.t + (p.pega || i === t.length - 1 ? "" : " "), "");

export function ActoBaston({ acto }) {
  const { modo, cosas } = acto;
  const [k, setK] = React.useState(0);
  const [f, setF] = React.useState(modo === "genero" ? 0 : -1); // -1: la palabra sin golpear
  const [golpe, setGolpe] = React.useState(0);
  const [cae, setCae] = React.useState(null); // el final que sale volando
  const decir = useVoz();
  const reloj = React.useRef(0);
  const tira = React.useRef(null);
  React.useEffect(() => () => clearTimeout(reloj.current), []);
  const c = cosas[k];
  const piezas = f < 0 ? c.base : c.formas[f];
  const letras = Math.max(...[c.base, ...c.formas].filter(Boolean).map((p) => escrito(p).length + p.length * 0.8));

  const pegar = (j) => {
    if (j === f) return;
    const viejo = piezas.at(-1);
    setGolpe((g) => g + 1);
    clearTimeout(reloj.current);
    reloj.current = setTimeout(() => {
      setCae({ t: viejo.t, k: viejo.k, id: Date.now() });
      setF(j);
      suena("golpe");
    }, 210);
    const forma = j < 0 ? c.nombre : c.voz || escrito(c.formas[j]);
    decir(modo === "verbo" && j >= 0 ? `${DICE[j]} ${forma}` : forma, 640);
  };
  const elegir = (n) => {
    clearTimeout(reloj.current);
    setK(n);
    setF(modo === "genero" ? 0 : -1);
    setCae(null);
    suena("tablilla");
    decir(cosas[n].nombre, 260);
    const b = tira.current?.children[n];
    b && tira.current.scrollTo({ left: b.offsetLeft - tira.current.clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" });
  };
  const cambia = piezas.some((p) => p.pega);
  return (
    <div className="un38g-acto" data-acto="baston" data-modo={modo}>
      <div className="un38g-escena">
        <div className="un38g-tronco" style={{ "--n": Math.max(7, letras) }}>
          <span className="un38g-palabra" key={k}>
            {piezas.map((p, i) => (
              <Tablilla key={`${i}-${p.t}-${p.k}`} k={p.k} pega={p.pega} pegada={piezas[i - 1]?.pega}>
                {p.t}
              </Tablilla>
            ))}
            {cae && (
              <Tablilla key={cae.id} k={cae.k} className="un38g-cae" aria-hidden="true">
                {cae.t}
              </Tablilla>
            )}
          </span>
          <Img n="baston" key={`g${golpe}`} className="un38g-baston" data-pega={golpe > 0 || undefined} />
        </div>
        <img className="un38g-mono" src="./theme/bienvenida/mono.webp" alt="" />
      </div>
      <div className="un38g-frente">
        {modo === "verbo" ? (
          f < 0 ? <Recado es="Elige quién y mira el final" zh="选人称，看词尾变化" /> : <Recado es={`${PERSONAS[f][0]} → ${escrito(piezas)}`} zh={cambia ? "红色不变，绿色变" : "整个词都变"} />
        ) : modo === "genero" ? (
          <Recado es={c.pais || (cambia ? "Solo cambia el final" : "La palabra, tal cual")} zh={c.zh || (cambia ? "只变词尾" : "")} />
        ) : f < 0 ? (
          <Recado es={c.regla || "Golpea la palabra"} zh="敲一下，看它怎么变" />
        ) : (
          <Recado es={c.voz} zh={c.zh || (cambia ? "只变词尾" : "整个词都变")} />
        )}
        <div className="un38g-mandos">
          {modo === "cambio" ? (
            <button type="button" className={`un38g-boton ${f < 0 ? "es-oro" : ""}`} onClick={() => pegar(f < 0 ? 0 : -1)}>
              {f < 0 ? (
                <>
                  ¡Golpe! <i lang="zh">敲！</i>
                </>
              ) : (
                <>
                  <RotateCcwIcon size={19} aria-hidden="true" /> Volver a {c.nombre}
                </>
              )}
            </button>
          ) : (
            <span className="un38g-teclas" data-n={modo === "verbo" ? 6 : 2} role="group" aria-label={modo === "verbo" ? "Persona · 人称" : "Género · 阴阳性"}>
              {(modo === "verbo" ? PERSONAS : GENERO).map(([es, zh], j) => (
                <button key={es} type="button" aria-pressed={j === f} data-g={modo === "genero" ? "mf"[j] : undefined} onClick={() => pegar(j)}>
                  <b>{es}</b>
                  <i lang="zh">{zh}</i>
                </button>
              ))}
            </span>
          )}
        </div>
        {cosas.length > 1 && (
          <div className="un38g-tira" ref={tira} role="group" aria-label={modo === "genero" ? "Palabras · 单词" : "Verbos · 动词"}>
            {cosas.map((x, i) => (
              <button key={i} type="button" aria-pressed={i === k} onClick={() => elegir(i)}>
                {x.nombre}
                {modo === "cambio" && x.zh && <i lang="zh">{x.zh}</i>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
