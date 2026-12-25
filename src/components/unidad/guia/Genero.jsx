// v38 · «Veintiún libros, veintiuna manzanas»: los estantes guardan las decenas y el último, el «uno», manda en la palabra.
import * as React from "react";
import { Zh } from "../GuiaBloques.jsx";
import { suena } from "./sonidos.js";
import { Tablilla } from "./Tablillas.jsx";
import { useVoz } from "./useVoz.js";

const COSAS = [
  { img: "libro", es: "libros", zh: "书", g: "m" },
  { img: "manzana", es: "manzanas", zh: "苹果", g: "f" },
  { img: "farol", es: "faroles", zh: "灯笼", g: "m" },
  { img: "silla", es: "sillas", zh: "椅子", g: "f" },
];
const NUMEROS = [21, 31, 41];

export function ActoGenero() {
  const [n, setN] = React.useState(21);
  const [k, setK] = React.useState(0);
  const decir = useVoz();
  const c = COSAS[k];
  const decena = { 21: "veinti", 31: "treinta", 41: "cuarenta" }[n];
  const uno = c.g === "f" ? "una" : n === 21 ? "ún" : "un";
  const frase = (n2, c2) => `${{ 21: "veinti", 31: "treinta y ", 41: "cuarenta y " }[n2]}${c2.g === "f" ? "una" : n2 === 21 ? "ún" : "un"} ${c2.es}`;
  const elegir = (n2, k2) => {
    setN(n2);
    setK(k2);
    suena("tablilla");
    decir(frase(n2, COSAS[k2]), 500);
  };
  return (
    <div className="un38g-acto" data-acto="genero">
      <div className="un38g-escena">
        <div className="un38g-estantes" aria-hidden="true">
          {Array.from({ length: Math.floor(n / 10) }, (_, f) => (
            <div key={f} className="un38g-estante">
              {Array.from({ length: 10 }, (_, i) => <img key={`${k}-${i}`} src={`./theme/guia/${c.img}.webp`} alt="" style={{ animationDelay: `${f * 90 + i * 28}ms` }} />)}
              <em>10</em>
            </div>
          ))}
        </div>
        <div className="un38g-ultimo" data-g={c.g} aria-hidden="true">
          <img key={`${k}-${n}`} src={`./theme/guia/${c.img}.webp`} alt="" />
          <em>+1</em>
        </div>
      </div>
      <div className="un38g-frente">
        <div className="un38g-dicho" aria-live="polite">
          <span className="un38g-palabra" key={n}>
            <Tablilla k="d" pega={n === 21}>{decena}</Tablilla>
            {n !== 21 && <Tablilla k="y">y</Tablilla>}
            <Tablilla key={c.g} k={c.g} pegada={n === 21} className="es-giro" nota={c.g === "f" ? "femenino" : "masculino"} zh={c.g === "f" ? "阴性" : "阳性"}>{uno}</Tablilla>
            <Tablilla key={c.es} k="n">{c.es}</Tablilla>
          </span>
        </div>
        <p className="un38g-regla" data-doble="">
          {c.g === "f" ? "Palabra femenina: «uno» se vuelve «una»" : "Palabra masculina: «uno» pierde la «o»"}
          <Zh t={c.g === "f" ? "阴性名词：uno 变成 una" : "阳性名词：uno 去掉 o"} />
        </p>
        <div className="un38g-mandos">
          <span className="un38g-cosas" role="group" aria-label="Elige qué se cuenta · 选择名词">
            {COSAS.map((x, i) => (
              <button key={x.es} type="button" aria-pressed={i === k} onClick={() => elegir(n, i)}>
                <img src={`./theme/guia/${x.img}.webp`} alt="" />
                <b>{x.es}</b>
                <i lang="zh">{x.zh}</i>
              </button>
            ))}
          </span>
          <span className="un38g-cuantos" role="group" aria-label="Elige cuántos · 选择数量">
            {NUMEROS.map((x) => (
              <button key={x} type="button" aria-pressed={x === n} onClick={() => elegir(x, k)}>{x}</button>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
