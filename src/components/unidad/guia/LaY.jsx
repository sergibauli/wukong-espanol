// v38 · «¿Dónde va la y?»: se toca el hueco. Solo cabe entre decena y unidad; en el 28 las piezas se funden.
import * as React from "react";
import { ChevronRightIcon } from "lucide-react";
import { sfx } from "../../lesson/fx.js";
import { enPalabras, partes } from "./numeros.js";
import { suena } from "./sonidos.js";
import { Palabra, Tablilla } from "./Tablillas.jsx";
import { useVoz } from "./useVoz.js";

// va = tras qué pieza entra la «y»; -1, en ninguna
const CASOS = [
  { n: 32, sueltas: [["treinta", "d"], ["dos", "u"]], va: 0 },
  { n: 120, sueltas: [["ciento", "c"], ["veinte", "d"]], va: -1, por: ["Entre centena y decena no va «y»", "百位和十位之间不加 y"] },
  { n: 28, sueltas: [["veinte", "d"], ["ocho", "u"]], va: -1, funde: true, por: ["Del 21 al 29 no se separa: veinte + ocho = veintiocho", "21 到 29 不分开写"] },
  { n: 145, sueltas: [["ciento", "c"], ["cuarenta", "d"], ["cinco", "u"]], va: 1 },
];

export function ActoY({ brotar }) {
  const [i, setI] = React.useState(0);
  const [bien, setBien] = React.useState(false);
  const [mal, setMal] = React.useState(null); // hueco que rebota
  const decir = useVoz();
  const c = CASOS[i];
  const probar = (hueco, e) => {
    if (bien) return;
    if (hueco !== c.va) {
      setMal(hueco);
      suena("no");
      return;
    }
    setMal(null);
    setBien(true);
    sfx("ok");
    if (c.funde) suena("soldar");
    const r = e.currentTarget.getBoundingClientRect();
    brotar?.("fiesta", r.left + r.width / 2, r.top);
    decir(enPalabras(c.n), 380);
  };
  const siguiente = () => {
    setI((i + 1) % CASOS.length);
    setBien(false);
    setMal(null);
  };
  const aviso = bien ? c.por || ["La «y» une decena y unidad", "y 连接十位和个位"] : mal !== null ? (mal < 0 ? ["Aquí sí hace falta: busca la decena y la unidad", "这里需要 y：找出十位和个位"] : c.por || ["Ahí no: la «y» va entre decena y unidad", "不对：y 放在十位和个位之间"]) : ["¿Dónde va la «y»? Toca el hueco", "y 应该放在哪里？点击空位"];
  return (
    <div className="un38g-acto" data-acto="y">
      <div className="un38g-escena">
        <b className="un38g-numero" key={c.n}>{c.n}</b>
        <img className="un38g-mono" src="./theme/bienvenida/mono.webp" alt="" />
      </div>
      <div className="un38g-frente">
        <div className="un38g-dicho" aria-live="polite">
          {bien ? (
            <Palabra key={c.n} piezas={partes(c.n)} />
          ) : (
            <span className="un38g-palabra" key={`${c.n}?`}>
              {c.sueltas.map(([t, k], j) => (
                <React.Fragment key={t}>
                  <Tablilla k={k}>{t}</Tablilla>
                  {j < c.sueltas.length - 1 && (
                    <button type="button" className="un38g-hueco" data-mal={mal === j || undefined} aria-label={`Poner «y» entre ${t} y ${c.sueltas[j + 1][0]}`} onClick={(e) => probar(j, e)}>
                      <b aria-hidden="true">{mal === j ? "y" : "?"}</b>
                    </button>
                  )}
                </React.Fragment>
              ))}
            </span>
          )}
        </div>
        <p className="un38g-regla" data-tono={bien ? "bien" : mal !== null ? "mal" : undefined} role="status">
          <b>{aviso[0]}</b> <i lang="zh">{aviso[1]}</i>
        </p>
        <div className="un38g-mandos">
          <span className="un38g-vueltas" aria-label={`${i + 1} de ${CASOS.length}`}>
            {CASOS.map((x, j) => <i key={x.n} data-on={j < i || (j === i && bien) || undefined} />)}
          </span>
          {bien ? (
            <button type="button" className="un38g-boton es-oro" onClick={siguiente}>
              {i + 1 < CASOS.length ? "Otro número" : "Empezar de nuevo"} <i lang="zh">{i + 1 < CASOS.length ? "下一个" : "再来"}</i> <ChevronRightIcon size={19} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="un38g-boton" onClick={(e) => probar(-1, e)}>
              No lleva «y» <i lang="zh">不加 y</i>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
