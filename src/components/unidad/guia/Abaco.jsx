// v38 · El ábaco (算盘): se mueven las cuentas y la palabra se forma con sus piezas.
// El marco y las cuentas son imágenes de la misma cámara (scripts/guia-arte/piezas.py); aquí solo suben y bajan.
// Cada varilla es un mando deslizante de verdad: dedo, ratón y flechas del teclado.
import * as React from "react";
import { MinusIcon, PlusIcon, RotateCcwIcon, SwordsIcon, XIcon } from "lucide-react";
import { sfx } from "../../lesson/fx.js";
import { Zh } from "../GuiaBloques.jsx";
import { enPalabras, partes } from "./numeros.js";
import { suena } from "./sonidos.js";
import { Palabra } from "./Tablillas.jsx";
import { useVoz } from "./useVoz.js";

// En % de la imagen del marco; las escribe piezas.py al hacer el arte
const MEDIDAS = {
  2: { proporcion: 0.6352, x: [32.02, 67.98], suelo: 82.36, viga: [43.48, 40.37], techo: 20.92, placa: 89.45, cuenta: [35.12, 6.48, 9.71] },
  3: { proporcion: 0.8635, x: [23.56, 50, 76.44], suelo: 82.36, viga: [43.48, 40.37], techo: 20.92, placa: 89.45, cuenta: [25.84, 6.48, 9.71] },
};
const VARILLA = [
  { es: "centenas", zh: "百位", color: "oro", peso: 100 },
  { es: "decenas", zh: "十位", color: "roja", peso: 10 },
  { es: "unidades", zh: "个位", color: "jade", peso: 1 },
];

function Varilla({ v, x, m, cifra, tope, onCambio }) {
  const [ancho, alto, altoImg] = m.cuenta;
  const cielo = cifra >= 5;
  const tierra = cifra % 5;
  const sitio = (i) => (i < 2 ? m.techo + alto * (i + 0.5 + (i === 1 && cielo ? 1 : 0)) : m.viga[0] + alto * (i - 2 + 0.5 + (i - 2 >= tierra ? 1 : 0)));
  const poner = (n) => {
    const y = Math.max(0, Math.min(tope, n));
    if (y !== cifra) onCambio(y);
  };
  // Las dos de arriba valen 5; las de abajo, 1. La quinta de abajo se cambia sola por una de arriba, como se hace en el ábaco
  const mover = (i, junta) => {
    if (i < 2) return poner(tierra + ((junta ?? !cielo) ? 5 : 0));
    const j = i - 2;
    const sube = junta ?? j >= tierra;
    if (sube === j < tierra) return undefined;
    return poner((cielo ? 5 : 0) + (sube ? j + 1 : j));
  };
  const mano = React.useRef(null);
  const abajo = (e) => {
    if (e.button > 0) return;
    const i = e.target.closest("[data-i]")?.dataset.i;
    if (i === undefined) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    mano.current = { i: Number(i), y: e.clientY, hecho: false };
  };
  const arrastra = (e) => {
    const M = mano.current;
    if (!M || M.hecho || Math.abs(e.clientY - M.y) < 9) return;
    M.hecho = true;
    mover(M.i, M.i < 2 ? e.clientY > M.y : e.clientY < M.y);
  };
  const suelta = () => {
    const M = mano.current;
    mano.current = null;
    if (M && !M.hecho) mover(M.i);
  };
  const tecla = (e) => {
    const n = { ArrowUp: cifra + 1, ArrowRight: cifra + 1, ArrowDown: cifra - 1, ArrowLeft: cifra - 1, Home: 0, End: tope }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    poner(n);
  };
  return (
    <>
      <div className="un38g-varilla" role="slider" tabIndex={0} aria-orientation="vertical" aria-label={`${v.es} · ${v.zh}`} aria-valuemin={0} aria-valuemax={tope} aria-valuenow={cifra} style={{ left: `${x - ancho / 2}%`, width: `${ancho}%` }} onPointerDown={abajo} onPointerMove={arrastra} onPointerUp={suelta} onPointerCancel={() => (mano.current = null)} onKeyDown={tecla}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <i key={i} data-i={i} data-junta={(i < 2 ? i === 1 && cielo : i - 2 < tierra) || undefined} style={{ height: `${altoImg}%`, transform: `translateY(${((sitio(i) - altoImg / 2) / altoImg) * 100}%)`, backgroundImage: `url(./theme/guia/cuenta-${v.color}.webp)` }} />
        ))}
      </div>
      <output className="un38g-cifra" style={{ left: `${x}%`, top: `${m.placa}%` }} aria-hidden="true">
        {cifra}
      </output>
    </>
  );
}

export function Abaco({ valor, varillas, max, onCambio }) {
  const n = Math.max(varillas, valor > 99 ? 3 : 2);
  const m = MEDIDAS[n];
  return (
    <div className="un38g-abaco" data-n={n} style={{ aspectRatio: m.proporcion }}>
      <img src={`./theme/guia/abaco-${n}.webp`} alt="" draggable="false" />
      {VARILLA.slice(3 - n).map((v, i) => {
        const cifra = Math.floor(valor / v.peso) % 10;
        return <Varilla key={v.es} v={v} x={m.x[i]} m={m} cifra={cifra} tope={v.peso === 100 ? Math.floor(max / 100) : 9} onCambio={(c) => onCambio(Math.min(max, valor + (c - cifra) * v.peso))} />;
      })}
    </div>
  );
}

const REGLA = (n) =>
  n === 100 ? ["100 justo: cien", "正好 100：cien"]
  : n > 100 ? ["Con algo detrás, «cien» pasa a «ciento». Entre centena y decena no va «y»", "后面还有数时 cien 变成 ciento；百位和十位之间不加 y"]
  : n < 16 ? ["Del 0 al 15, cada número tiene su palabra", "0 到 15：每个数都有自己的词"]
  : n < 20 ? ["Del 16 al 19: una sola palabra", "16 到 19：合成一个词"]
  : n % 10 === 0 ? ["Decena justa: una palabra", "整十数：一个词"]
  : n < 30 ? ["Del 21 al 29: las dos piezas se funden en una palabra", "21 到 29：两部分合成一个词"]
  : ["Del 31 al 99: «y» entre decena y unidad", "31 到 99：十位和个位之间加 y"];

const VUELTAS = 3;
const alAzar = (min, max, menos) => {
  let n;
  do n = min + Math.floor(Math.random() * (max - min + 1));
  while (n === menos || n % 10 === 0);
  return n;
};

export function ActoAbaco({ acto, lista, brotar, mandos }) {
  const { ini, min, max, varillas } = acto;
  const [valor, setValor] = React.useState(ini);
  const [reto, setReto] = React.useState(null); // { n, van, bien }
  const decir = useVoz();
  const caja = React.useRef(null);
  const relojes = React.useRef([]);
  React.useEffect(() => () => relojes.current.forEach(clearTimeout), []);
  const cambiar = (n) => {
    if (n === valor || reto?.bien) return;
    setValor(n);
    suena("cuenta");
    if (!reto) {
      const p = partes(n);
      if (p.some((x) => x.pega) || (n === 100 && valor !== 100)) setTimeout(() => suena("soldar"), 200);
      decir(enPalabras(n), 520);
      return;
    }
    if (n !== reto.n) return;
    // Formado: se celebra, se oye y viene el siguiente
    setReto({ ...reto, bien: true });
    sfx("ok");
    const r = caja.current.getBoundingClientRect();
    brotar?.("fiesta", r.left + r.width / 2, r.top + r.height / 2);
    decir(enPalabras(n), 260);
    relojes.current.push(setTimeout(() => (reto.van + 1 < VUELTAS ? setReto({ n: alAzar(min, max, n), van: reto.van + 1, bien: false }) : setReto({ n, van: VUELTAS, bien: true })), 1900));
  };
  mandos.current = (n) => {
    setReto(null);
    setValor(n);
  };
  const empezar = () => {
    const n = alAzar(min, max, valor);
    setReto({ n, van: 0, bien: false });
    decir(enPalabras(n), 200);
  };
  const acabado = reto?.van === VUELTAS;
  const visto = reto ? reto.n : valor;
  const [es, zh] = REGLA(valor);
  return (
    <div className="un38g-acto" data-acto="abaco" data-lista={lista ? "" : undefined} data-reto={reto ? (reto.bien ? "bien" : "va") : undefined}>
      <div className="un38g-escena" ref={caja}>
        <Abaco valor={valor} varillas={varillas} max={max} onCambio={cambiar} />
        <img className="un38g-mono" src="./theme/bienvenida/mono.webp" alt="" />
      </div>
      <div className="un38g-frente">
        <div className="un38g-dicho" aria-live="polite">
          <Palabra piezas={partes(visto)} notas={!reto} />
        </div>
        {reto ? (
          <p className="un38g-regla">
            <b>{acabado ? "¡Reto superado!" : reto.bien ? "¡Muy bien!" : "Fórmalo en el ábaco"}</b> <i lang="zh">{acabado ? "挑战成功！" : reto.bien ? "很好！" : "请在算盘上拨出来"}</i>
          </p>
        ) : (
          <p className="un38g-regla" data-doble="">
            {es}
            <Zh t={zh} />
          </p>
        )}
        <div className="un38g-mandos">
          {reto ? (
            <>
              <span className="un38g-vueltas" aria-label={`${Math.min(reto.van + (reto.bien ? 1 : 0), VUELTAS)} de ${VUELTAS}`}>
                {Array.from({ length: VUELTAS }, (_, i) => <i key={i} data-on={i < reto.van || (i === reto.van && reto.bien) || undefined} />)}
              </span>
              {acabado && (
                <button type="button" className="un38g-boton es-oro" onClick={empezar}>
                  <RotateCcwIcon size={19} aria-hidden="true" /> Otra vez <i lang="zh">再来</i>
                </button>
              )}
              <button type="button" className="un38g-boton" onClick={() => setReto(null)}>
                <XIcon size={19} aria-hidden="true" /> Salir del reto <i lang="zh">退出</i>
              </button>
            </>
          ) : (
            <>
              <button type="button" className="un38g-boton es-redondo" aria-label="Uno menos · 减一" disabled={valor <= 0} onClick={() => cambiar(valor - 1)}>
                <MinusIcon size={22} strokeWidth={2.6} />
              </button>
              <button type="button" className="un38g-boton es-oro" onClick={empezar}>
                <SwordsIcon size={19} aria-hidden="true" /> Reto <i lang="zh">挑战</i>
              </button>
              <button type="button" className="un38g-boton es-redondo" aria-label="Uno más · 加一" disabled={valor >= max} onClick={() => cambiar(valor + 1)}>
                <PlusIcon size={22} strokeWidth={2.6} />
              </button>
            </>
          )}
        </div>
      </div>
      {lista}
    </div>
  );
}
