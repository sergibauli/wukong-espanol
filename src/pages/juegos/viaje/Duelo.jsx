// v60, v65 · Viaje del Rey Mono · el reto 战 es un duelo de dados en diagonal, sin preguntas: quien reta, abajo a la izquierda y cerca; el rival, arriba a la derecha y al fondo; cada uno con su dragón detrás, y fuego y hielo chocando entre los dos. Se cuenta como un combate por turnos: vida, golpe y caja de texto.
// El campo y la frontera son un shader (campo.js) en el lienzo de la montaña, que queda entre DueloEscena (detrás) y DueloFrente (delante). Sin WebGL los dibujan estas piezas.
import { arte } from "./arte.js";
import * as React from "react";
import { lamina, ondaDe } from "./laminas.js";
import "../../../styles/v67-viaje-duelo.css";
import { HEROES, QUIEN, cara } from "./personajes.js";
import { FIRMA, girado } from "./embestida.js";
import { Ataque } from "./Ataque.jsx";
import { hora, nace } from "./camara.js";
import { Cuerpo } from "./Cuerpo.jsx";
import { Grieta } from "./Grieta.jsx";
import { Versus } from "./Versus.jsx";
import { BOLAS, Elige, fotoOrbe } from "./Elige.jsx";
import { encaje, esAlta } from "./mundos.js";
import { Orbes } from "./orbes.js";

const LADO = ["255,120,40", "80,170,255"]; // rojo, quien reta; azul, el rival
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Detrás del lienzo: nada, o el campo entero si no hay WebGL.
 *  `d`: { a, b, fase: cartel (solo si no hay vídeo) | entra | ronda | tira | sale | choque | golpe | empate | fin, turno (0 o 1), val: [de a, de b], ronda, tanda, vida: [de a, de b], ganador?, ko?, burla? } con `a` quien reta. */
export function DueloEscena({ d, plana }) {
  return (
    <div className="vj-duelo" aria-hidden="true">
      {plana ? <Grieta mundos lucha={d.fase === "choque" || d.fase === "golpe"} /> : <i className="vj-mundos__noche" />}
    </div>
  );
}

/** El tamaño de la ventana, para saber dónde ha caído cada mundo. */
function useVentana() { const [v, pon] = React.useState([innerWidth, innerHeight]); React.useEffect(() => { const f = () => pon([innerWidth, innerHeight]); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []); return v; }
/** En apaisado, el sitio de la meseta de su mundo. */
const pisa = ([W, H], i) => { if (esAlta(W, H)) return {}; const e = encaje(W, H, i, false); return { "--mx": `${e.meseta[0] * 100}%`, "--my": `${e.meseta[1] * 100}%`, "--mw": `${e.w * W * 0.31}px` }; };
/** Lo que hace la bola sobre quien la eligió, en las láminas de ocho instantes del dueño: el loto que se abre y se deshace en pétalos (loto-abre) y la cúpula que para el golpe (escudo-golpe). `pasos`: segundo en que manda cada dibujo. */
const PODERES = {
  loto: { lamina: "loto-abre", lado: 512, pasos: [0, 0.16, 0.32, 0.5, 0.7, 0.95, 1.25, 1.62, 1.95], fija: 5 },
  fuego: { lamina: "impacto-fuego", lado: 384, pasos: [0.001, 0.08, 0.24, 0.5, 0.95, 1.45], cuadros: [2, 4, 5, 6, 7], fija: 3, corte: 1, gran: { lamina: "remate-fuego", lado: 512, pasos: [0.001, 0.05, 0.12, 0.27, 0.5, 0.85, 1.25, 1.8], cuadros: [1, 2, 3, 4, 5, 6, 7], corte: -1 } }, // el golpe de una bola: estalla delante y enseguida queda detrás, para que se vea a quien lo recibe
  hielo: { lamina: "impacto-hielo", lado: 384, pasos: [0.001, 0.03, 0.07, 0.28, 0.55, 0.95, 1.35, 1.85], cuadros: [1, 2, 3, 4, 5, 6, 7], fija: 3, corte: 2, gran: { lamina: "remate-hielo", lado: 512, pasos: [0.001, 0.05, 0.12, 0.27, 0.5, 0.85, 1.25, 1.8], corte: -1 } },
  abanico: { lamina: "poder-abanico", lado: 416, pasos: [0.01, 0.2, 0.42, 0.62, 0.9, 1.3, 1.6, 1.85, 2.1], fija: 3 },
  fenix: { lamina: "poder-fenix", lado: 416, pasos: [0.01, 0.3, 0.6, 0.9, 1.3, 1.75, 2.2, 2.55, 2.8], fija: 3 },
  // Estos empiezan ya en el choque y dan justo cuando acaba (CHOQUE, 2,3 s)
  baston: { lamina: "poder-baston", lado: 416, pasos: [2.02, 2.1, 2.19, 2.29, 2.37, 2.6, 2.85, 3.15, 3.5], cuadros: [0, 1, 2, 3, 5, 5, 6, 7], cae: 1, fija: 5, corte: 3, onda: 4, sube: 5, haz: [1, 2] },
  escudo: { frio: { lamina: "escudo-hielo", pasos: [1.4, 1.62, 1.85, 2.28, 2.35, 2.47, 2.7, 3.0, 3.45, 4], cuadros: [0, 1, 1, 2, 3, 4, 5, 6, 7] }, lamina: "escudo-golpe", lado: 384, pasos: [1.4, 1.6, 1.8, 2.28, 2.3, 2.42, 2.7, 3.4, 3.85, 4.2], cuadros: [0, 1, 2, 2, 5, 5, 5, 6, 7], fija: 2 }, // la cúpula sube antes de que llegue el golpe, y lo para. `frio`: la del lado de hielo, que recibe el golpe, se agrieta y estalla
  espejo: { lamina: "poder-espejo", lado: 416, pasos: [1.4, 1.58, 1.74, 2.28, 2.33, 2.42, 2.72, 2.95, 3.3], cuadros: [0, 1, 2, 4, 4, 5, 6, 7], fija: 2, base: [2, 1.74, 2.86] },
  rayo: { lamina: "poder-rayo", lado: 416, pasos: [1.45, 2.06, 2.22, 2.28, 2.5, 2.76, 3.02, 3.28, 3.55], fija: 3 },
  polvo: { lamina: "polvo-aterriza", lado: 384, pasos: [1.5, 1.55, 1.6, 1.68, 1.8, 1.96, 2.14, 2.32, 2.5], fija: 7 }, // cae con todo su peso después del vendaval
  derrumbe: { lamina: ["derrumbe-fuego", "derrumbe-hielo"], lado: 384, pasos: [0.1, 0.19, 0.32, 0.52, 0.85, 1.25, 1.75], cuadros: [2, 3, 4, 5, 6, 7], fija: 5 }, // su plataforma se parte con el último golpe
  carga: { lamina: ["carga-fuego", "carga-hielo"], lado: 320, pasos: [0.2, 1.2, 2.02], cuadros: [3, 6], fija: 3 }, // el remolino que se cierra detrás de quien junta fuerzas (gira en el CSS)
  onda: { lamina: "onda", lado: 320, pasos: [0.001, 0.06, 0.13, 0.22, 0.36, 0.52, 0.72, 0.95], cuadros: [1, 2, 3, 4, 5, 6, 7], fija: 3 }, // la onda que corre por la roca, detrás de quien recibe
  falla: { lamina: "poder-rayo", lado: 416, pasos: [1.1, 1.75, 2.0, 2.2, 2.4, 3.1], cuadros: [0, 1, 0, 1, 0], fija: 0 },
};
/** Solo el bastón, sin el polvo que lo rodea: crece y se va por arriba, y el polvo se queda en la roca. */
const tira = (i, q, L) => { const c = document.createElement("canvas"), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, L, 0); c.width = c.height = L; [[0.44, 0], [0.468, 1], [0.532, 1], [0.56, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(0,0,0,${a})`)); x.drawImage(i, (q % 4) * L, (q >> 2) * L, L, L, 0, 0, L, L); x.globalCompositeOperation = "destination-in"; x.fillStyle = g; x.fillRect(0, 0, L, L); return c; };
/** El haz del bastón sigue hasta el cielo: la luz de lo alto del dibujo, estirada y perdiéndose hacia arriba. Así nunca acaba en un corte. */
const HACES = new Map(), cielo = (i, q, L) => { if (!HACES.has(q)) { const c = document.createElement("canvas"), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, L); c.width = c.height = L; x.drawImage(i, (q % 4) * L, ((q >> 2) + 0.062) * L, L, 3, 0, 0, L, L); g.addColorStop(0, "transparent"); g.addColorStop(0.5, "rgba(0,0,0,.6)"); g.addColorStop(0.9, "#000"); g.addColorStop(1, "transparent"); x.globalCompositeOperation = "destination-in"; x.fillStyle = g; x.fillRect(0, 0, L, L); HACES.set(q, c); } return HACES.get(q); };
/** El estallido pasa deprisa por delante y se demora detrás, ya con quien lo recibe a la vista. */
const pronto = (t, v) => { const q = 0.28 / v; return t < q ? t * v : 0.28 + (t - q) * 0.8; };
function Poder({ tipo, k, capa = "", grande, detras }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    let r = 0, vale = true; const t0 = nace(), real0 = performance.now(), estalla = tipo === "fuego" || tipo === "hielo", /* el fogonazo no se queda parado: taparía a quien lo recibe */ { lamina: suya, lado: L, pasos: P, fija, cuadros: C = [0, 1, 2, 3, 4, 5, 6, 7], cae = -1, corte, onda, sube, base, haz } = { ...PODERES[tipo], ...(k && PODERES[tipo].frio), ...(grande && PODERES[tipo].gran), ...(detras && { corte: -1 }) }, n = Array.isArray(suya) ? suya[k] : suya, F = C.length - 1, toca = (q) => corte == null || (capa === "atras" ? q > corte : q <= corte), c = lienzo.current, x = c.getContext("2d"); c.width = L; c.height = haz ? L * 2 : L;
    (tipo === "onda" ? ondaDe(k) : lamina(n)).then((i) => {
      if (!vale) return; const cuadro = (n, a, y = 0) => { const q = C[n] ?? n; if (a > 0.01 && toca(n) && q === sube) { const e = 1, f = 0; vara ||= tira(i, q, L); if (!n || C[n - 1] !== q) { x.globalAlpha = a; } else x.globalAlpha = a * Math.max(0, 1 - f * 0.8); x.drawImage(i, (q % 4) * L, (q >> 2) * L, L, L, 0, 0, L, L); x.globalAlpha = a; x.drawImage(vara, va + (L * (1 - e)) / 2, L * 0.93 * (1 - e) - 1.5 * f * f * L, L * e, L * e); } else if (a > 0.01 && toca(n)) { x.globalAlpha = a; if (haz?.includes(q)) x.drawImage(cielo(i, q, L), va, y * L - L * 0.895); x.drawImage(i, (q % 4) * L, (q >> 2) * L, L, L, va, y * L, L, L); } }; let va = 0, seg = 0, vara = null; if (quieto()) { if (toca(fija)) x.drawImage(i, (fija % 4) * L, (fija >> 2) * L, L, L, 0, 0, L, L); return; }
      if (haz) x.setTransform(1, 0, 0, 1, 0, L);
      const pinta = (ahora) => { const t = estalla ? pronto((ahora - real0) / 1000 - (grande ? 0.1 : 0), grande ? 1 : 1.6) /* el que decide: primero se ve el contacto, y el estallido llega por detrás */ : Math.max(0, hora(ahora) - t0) / 1000; x.clearRect(0, haz ? -L : 0, L, haz ? 2 * L : L); if (!vale || t >= P[F + 1]) return; r = requestAnimationFrame(pinta); if (t < P[0]) return; if (onda && capa !== "atras" && t > 2.28 && t < 2.8) { x.globalAlpha = 1 - ((t - 2.28) / 0.52) ** 2; x.drawImage(i, (onda % 4) * L, (onda >> 2) * L, L, L, 0, 0, L, L); } const tiembla = onda && t > P[4] ? 7 * Math.sin(t * 85) * Math.exp(-(t - P[4]) * 6) : 0; let q = F; while (q && P[q] > t) q--; const f = (t - P[q]) / (P[q + 1] - P[q]), s = f * f * (3 - 2 * f), nace = P[0] && !q ? Math.min(1, f * 3) : 1; va = tipo === "espejo" && t > 2.86 ? (k ? -1 : 1) * (t - 2.86) * L * 0.5 : tiembla; seg = t; if (base && t > base[1] && t < base[2]) { x.globalAlpha = 1; x.drawImage(i, (base[0] % 4) * L, (base[0] >> 2) * L, L, L, 0, 0, L, L); } if (q === cae) return cuadro(q, 1, -0.55 * (1 - f * f)); // cae del cielo, cada vez más deprisa
        cuadro(q, (q > F - 2 && C[q] !== C[q + 1] ? 1 - s : 1) * nace); if (q < F && q + 1 !== cae && C[q] !== C[q + 1]) cuadro(q + 1, s); if (haz && !haz.includes(C[q])) { const g = x.createLinearGradient(0, 0, 0, L * 0.12); g.addColorStop(0, "#000"); g.addColorStop(1, "transparent"); x.globalAlpha = 1; x.globalCompositeOperation = "destination-out"; x.fillStyle = g; x.fillRect(0, -L, L, L * 1.12); x.globalCompositeOperation = "source-over"; } };
      r = requestAnimationFrame(pinta);
    }).catch(() => {});
    return () => { vale = false; cancelAnimationFrame(r); };
  }, [tipo, capa]);
  return <div className={`vj-poder es-${tipo} es-${k ? "hielo" : "fuego"}${capa && ` es-${capa}`}${grande ? " es-grande" : ""}`} aria-hidden="true"><canvas ref={lienzo} /></div>;
}
/** La roca flotante de cada uno: entera, agrietada o a punto de romperse según las vidas que le quedan. Con el último golpe se le desprende la mitad de abajo y solo queda la losa. */
function Roca({ k, vida, rota, marca }) {
  const n = Math.max(1, Math.min(3, RONDAS + 1 - vida)), foto = (v) => arte(`./juegos/viaje/plataforma-${k ? "hielo" : "fuego"}-${v}.webp`);
  return <div className={`vj-duelo__risco${rota ? " es-rota" : ""}`}>{[1, 2, 3].map((v) => <img key={v} src={foto(v)} alt="" className={v === (rota ? 3 : n) ? "es-esta" : ""} />)}{rota && <img src={foto(3)} alt="" className="es-suelta" />}{marca && <i className={`vj-marca es-${marca}`} />}</div>;
}
/** La bola de Yumimi está dibujada naranja y la del Rey Mono azul, al revés que sus dragones: en el ataque que decide se les da la vuelta al color. */
/** Lo que se gira el color de su bola, en grados: el Rey Mono la tiene dibujada azul y Yumimi, naranja. Va del color del lado y, en el golpe que decide (`firma`), del de su ataque. */
const giroBola = (color, lado, firma) => ((color === "oro" && !lado) || (color === "jade" && (lado || firma)) ? 180 : 0);
/** Uno de los dos rivales, en su esquina. */
function Rival({ d, i }) {
  const ventana = useVentana();
  const { fase, turno } = d, j = i ? d.b : d.a, mio = d.ganador === j.id, fin = fase === "fin", ileso = fase === "golpe" && !mio && d.efecto?.quita === 0, herido = fase === "golpe" && !mio && !ileso, loto = fase === "golpe" && mio && !!d.efecto?.cura; // el loto se abre bajo sus pies: medio por detrás y medio por delante
  const cae = d.efecto?.poder && d.val[i] < d.val[1 - i] && (fase === "golpe" || (fase === "choque" && !quieto())) ? d.efecto.poder : null; // el bastón o el rayo del otro, que le cae encima
  const espejo = d.efecto?.devuelve && d.val[i] < d.val[1 - i] && (fase === "golpe" || (fase === "choque" && !quieto())), sopla = fase === "vendaval" && turno === i, renace = fase === "fenix" && turno === i, bola = d.efecto?.devuelve ? i : 1 - i, impacto = herido && !cae && (bola ? "hielo" : "fuego"), rayo = cae === "rayo" || cae === "falla"; // si vuelve del espejo, le estalla su propia bola
  const alzado = fase === "fenix" && turno === i ? (d.alza ? 2 : 1) : 0; // sigue caído hasta que el fénix abre las alas
  const pose = alzado ? (alzado > 1 ? "triunfo" : "triste") : ileso ? "frente" : fin ? (mio ? (d.burla && j.color !== "laca" ? "rie" : "triunfo") : "triste") : herido || sopla ? "triste" : fase === "empate" ? "piensa" : fase === "elige" || (fase === "tira" && turno !== i) ? "frente" : fase === "sale" ? (turno === i ? "salto" : "frente") : fase === "choque" && d.ataca !== i ? "frente" : "lanza";
  const estado = sopla ? "soplado" : alzado ? (alzado > 1 ? "renace" : "pierde") : fin ? (mio ? "gana" : "pierde") : fase === "elige" ? "normal" : fase === "tira" ? (turno === i ? "tira" : "espera") : fase === "golpe" ? (mio ? (d.efecto?.quita === 0 && !d.efecto.para ? "normal" : "remata") : ileso ? (d.efecto?.para ? "encaja" : "normal") : d.ko ? "ko" : cae === "rayo" ? "electro" : "herido") : fase === "choque" ? (d.ataca === i ? "ataca" : "cubre") : "normal"; // lo que hace su cuerpo (cuerpo.js)
  return (
    <div className={`vj-duelo__lado es-${i ? "der" : "izq"}${d.efecto?.poder && !d.efecto.devuelve && (fase === "choque" || fase === "golpe") ? (cae ? " es-cielo" : " es-sobre") : ""}${fin ? (mio ? " es-gana" : " es-pierde") : fase === "tira" ? (turno === i ? " es-tira" : " es-espera") : herido ? ` es-herido${d.ko ? " es-ko" : ""}` : fase === "choque" && d.ataca === i ? " es-ataca" : fase === "vendaval" && turno === i ? " es-soplado" : ""}`} style={{ "--aura": LADO[i], ...pisa(ventana, i) }}>
      <Roca k={i} vida={d.vida ? d.vida[i] : RONDAS} rota={!mio && ((fase === "golpe" && d.ko) || fin)} marca={herido && (bola ? "hielo" : "fuego")} />{fase === "golpe" && !mio && d.ko && <Poder key="cascotes" tipo="derrumbe" k={i} />}{loto && <Poder tipo="loto" k={i} capa="atras" />}{cae === "baston" && <Poder key="polvo" tipo="baston" k={i} capa="atras" />}{rayo && <Poder key="cielo" tipo={cae} k={i} capa="atras" />}{impacto && !d.ligera && !quieto() && <Poder key="onda" tipo="onda" k={bola} grande={d.ko} />}{impacto && <Poder key="tras" tipo={impacto} k={bola} capa="atras" grande={d.ko} detras={d.embiste} />}{fase === "choque" && d.ataca === i && !d.ligera && !quieto() && <Poder key={`carga${d.tanda}`} tipo="carga" k={i} />}{renace && <Poder tipo="fenix" k={i} />}<Cuerpo color={j.color} pose={pose} estado={estado} lado={i} clave={d.tanda} gira={estado === "ataca" || estado === "remata" ? giroBola(j.color, i, d.firma) : 0} embiste={!!d.embiste && d.ataca === i && !quieto()} temen={!!d.embiste && fase === "choque" && d.ataca !== i} volado={!!d.embiste && herido && !quieto()} final={d.luce === 2} />
      {d.efecto?.para && d.val[i] < d.val[1 - i] && (fase === "golpe" || (fase === "choque" && !quieto())) && <Poder key="escudo" tipo="escudo" k={i} />}{loto && <Poder tipo="loto" k={i} capa="delante" />}{impacto && <Poder key="ante" tipo={impacto} k={bola} capa="delante" grande={d.ko} detras={d.embiste} />}{cae && <Poder key="cae" tipo={cae} k={i} capa={rayo ? "delante" : ""} />}{espejo && <Poder key="espejo" tipo="espejo" k={i} />}{sopla && <><Poder tipo="abanico" k={i} /><Poder key="polvo" tipo="polvo" k={i} /><i className="vj-mareo" aria-hidden="true"><b>★</b><b>★</b><b>★</b></i></>}
    </div>
  );
}

/** Hay que ganar 3 rondas: es la vida de cada uno, en tres tramos. */
export const RONDAS = 3;
const NUEVAS = new Set(["yumimi", "mono"]); // su cara, sacada de los dibujos del combate
function Placa({ j, i, vida, gana, cae = 0, cura, orbe }) {
  return (
    <div className={`vj-placa es-${i ? "der" : "izq"} ${i ? "es-zafiro" : "es-fuego"}${vida === 1 && !gana ? " es-poca" : ""}${gana ? " es-campeon" : ""}`} style={{ "--aura": LADO[i] }}>
      <span className={`vj-cara es-${j.color}`}><img src={NUEVAS.has(QUIEN[j.color]) ? cara(j.color).replace(".webp", "-duelo.webp") : cara(j.color)} alt="" /></span>
      <p><b>{j.nombre}</b><span lang="zh-CN">{HEROES[j.color].mote}</span></p>
      <div className="vj-placa__vida" role="img" aria-label={`Vida de ${j.nombre}: ${vida} de ${RONDAS}`}>{Array.from({ length: RONDAS }, (_, n) => <i key={n} className={n < vida ? (cura && n === vida - 1 ? "es-cura" : "") : n < vida + cae ? "es-vacia es-cae" : "es-vacia"} />)}</div>
      {orbe && <img key={orbe} className="vj-placa__orbe" src={fotoOrbe(orbe, i)} alt={BOLAS[orbe].es[i]} />}
    </div>
  );
}

/** Lo que se lee abajo. Los carteles con letra vienen ya pintados con su letra (`dibujo`); los demás, el mismo marco sin letra (cartel-marco-*) y el texto encima. `premio`: el sello de las casillas ganadas. */
function Letrero({ texto: [es, zh], dibujo, lado, grande, premio }) {
  return <div className={`vj-caja ${lado ? "es-hielo" : "es-fuego"}${grande ? " es-grande" : ""}${premio ? " es-premio" : ""}`} role="status">{dibujo ? <img src={arte(`./juegos/viaje/cartel-${dibujo}.webp`)} alt={es} /> : <b className={es.length > 17 ? "es-larga" : ""}><span>{es}</span></b>}{premio && <em className={premio === "vida" ? "es-vida" : ""}>{premio === "vida" ? <>+1<small>vida</small></> : `+${premio}`}</em>}<i lang="zh-CN">{zh}</i></div>;
}

const NUMERO = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis"], CIFRA = "〇一二三四五六";
// El golpe se llama según lo que ha salido en el dado: [fuego, hielo]
const GOLPES = [[["Chispa", "火花"], ["Llamarada", "烈焰"], ["Tormenta de fuego", "火焰风暴"]], [["Escarcha", "寒霜"], ["Aliento helado", "冰息"], ["Ventisca", "暴风雪"]]], FURIA = ["¡Furia del dragón!", "神龙之怒！"];

/** Lo que cuenta la caja de abajo en cada momento: [español, chino]. */
function narra({ firma, embiste, luce, fase, turno, val, a, b, ganador, ronda, vida, efecto, ataca }) {
  const quien = turno ? b : a, tu = quien.nombre === "Tú", v = val[turno], g = ganador === b.id ? 1 : 0;
  if (fase === "entra") return ["Gana quien vence 3 rondas", "先赢三回合者胜"];
  if (fase === "ronda") return vida[0] === 1 && vida[1] === 1 ? ["¡Ronda decisiva!", "决胜回合！"] : [`Ronda ${ronda}`, `第${CIFRA[ronda]}回合`];
  if (fase === "tira") return quien.cpu ? [`Tira ${quien.nombre}…`, "对手掷骰子……"] : tu ? ["¡Tira tu dado!", "掷你的骰子！"] : [`¡Tira, ${quien.nombre}!`, "轮到你掷！"];
  if (fase === "sale") return [`${tu ? "Sacas" : `${quien.nombre} saca`} un ${NUMERO[v]}`, `掷出${CIFRA[v]}点`];
  if (fase === "elige") return [`Elige ${quien.nombre}…`, "对手选择法球……"];
  if (fase === "vendaval") return ["¡Vendaval! Repite la tirada", "狂风！重新掷骰"];
  if (fase === "fenix") return ["¡Renace el fénix! +1 vida", "凤凰重生，恢复1命！"];
  if (fase === "golpe" && efecto?.devuelve) return ["¡Golpe devuelto!", "攻击反弹！"];
  if (fase === "golpe" && efecto?.para) return ["¡El escudo aguanta!", "护盾挡住了！"];
  if (fase === "golpe" && efecto?.poder) return efecto.poder === "baston" ? ["¡Bastón gigante!", "金箍棒从天而降！"] : efecto.poder === "rayo" ? ["¡Rayo del cielo!", "天雷劈下！"] : ["¡El rayo falla!", "雷电落空！"];
  if (fase === "golpe" && efecto?.cura) return ["¡Loto! +1 vida", "莲花绽放，恢复1命！"];
  if (fase === "golpe" && firma) return embiste && luce === 2 ? ["¡K.O.!", "击倒！"] : FIRMA[(g ? b : a).color];
  if (fase === "golpe") return val[g] > 5 ? FURIA : GOLPES[g][val[g] > 3 ? 2 : val[g] > 1 ? 1 : 0];
  if (fase === "choque" && embiste) return FIRMA[(ataca ? b : a).color];
  return fase === "empate" ? ["¡Empate! Otra vez", "平局！再来一次"] : (ataca ? b : a).nombre === "Tú" ? ["¡Atacas tú!", "你来进攻！"] : [`¡Ataca ${(ataca ? b : a).nombre}!`, "对手进攻，快防守！"];
}

/** Los puntos de cada cara, en una rejilla de 3 × 3. */
const PUNTOS = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

/** Delante de los dados: los rivales, sus placas de vida, el choque de fuego y hielo y la caja que lo cuenta. */
export function DueloFrente({ d, alElegir }) {
  React.useEffect(() => { for (const n of ["cartel-marco-fuego", "cartel-marco-hielo", "cartel-tormenta", "cartel-furia", "cartel-ganas", "cartel-escudo", "cartel-loto", "cartel-empate", "cartel-baston", "cartel-rayo", "cartel-abanico", "cartel-espejo", "cartel-fenix", "cartel-ventisca", "cartel-aliento", "cartel-llamarada"]) new Image().src = arte(`./juegos/viaje/${n}.webp`); for (const n of ["impacto-fuego", "impacto-hielo", ...(d.ligera || quieto() ? [] : ["carga-fuego", "carga-hielo", "onda"])]) lamina(n).catch(() => {}); }, []); // que ningún letrero entre sin su marco
  const { fase, turno, val, vida = [RONDAS, RONDAS] } = d, g = d.ganador === d.a.id ? d.a : d.b, k = g === d.b ? 1 : 0, lucha = fase === "choque" || fase === "golpe" || fase === "empate", ataque = fase === "choque" || fase === "golpe";
  const enJuego = [...(d.lista || []), ...(d.orbes || [])].filter(Boolean).join(); // las láminas de los poderes pesan: solo se traen las de las bolas que hay sobre la mesa
  React.useEffect(() => { for (const id of enJuego.split(",")) if (PODERES[id]) for (const n of [PODERES[id].lamina, PODERES[id].frio?.lamina]) if (n) lamina(n).catch(() => {}); }, [enJuego]);
  const firma = ataque && d.firma ? [(d.ataca ?? k ? d.b : d.a).color, d.ataca ?? k] : null, alLimite = vida.includes(1), viento = enJuego.includes("abanico");
  React.useEffect(() => { for (const n of [...(alLimite ? [...PODERES.derrumbe.lamina, "remate-fuego", "remate-hielo"] : []), ...(viento ? ["polvo-aterriza"] : [])]) lamina(n).catch(() => {}); }, [alLimite, viento]);
  if (fase === "cartel") return <div className="vj-frente es-cartel"><Versus a={d.a} b={d.b} solo /></div>;
  const elige = fase === "elige" && d.lista, texto = fase !== "fin" && !elige && narra(d), lema = fase === "fin" && (g.nombre === "Tú" ? ["¡Ganas el duelo!", "你赢了！前进3格"] : [`¡Gana ${g.nombre}!`, "赢了！前进3格"]);
  return (
    <div className={`vj-frente es-${fase}${elige ? " es-escoge" : ""}${ataque && d.luce === 2 && !quieto() ? " es-final" : ""}${firma && girado(...firma) ? " es-firma" : ""}${ataque && d.embiste && !quieto() ? " es-embiste" : ""}`} style={{ ...(d.rebota && { "--rebota": `${d.rebota}ms` }), ...(firma && { "--vj-gira-color": `${girado(...firma)}deg` }) }}>
      <div className="vj-camara"><i className="vj-velo" />
      {ataque && !quieto() && <Ataque key={`c${d.tanda}`} embiste={d.embiste ? QUIEN[(d.ataca ?? k ? d.b : d.a).color] : null} gira={giroBola((d.ataca ?? k ? d.b : d.a).color, d.ataca ?? k, !!firma) - (firma ? girado(...firma) : 0)} val={val} luce={d.luce} ligera={d.ligera} quita={d.efecto?.quita ?? 1} devuelve={!!d.efecto?.devuelve} para={!!d.efecto?.para} rompe={d.efecto?.poder && !d.efecto.devuelve ? "cielo" : !!d.efecto && !d.efecto.devuelve && (!!d.efecto.poder || (!d.efecto.quita && !d.efecto.para))} calla={!!d.efecto && (!!d.efecto.poder || (!d.efecto.quita && !d.efecto.para))} />}
      <Rival d={d} i={0} /><Rival d={d} i={1} /></div>
      {[d.a, d.b].map((j, i) => <Placa key={i} j={j} i={i} vida={vida[i]} gana={fase === "fin" && i === k} cae={fase === "golpe" && i !== k ? d.efecto?.quita ?? 1 : 0} cura={(fase === "golpe" && i === k && d.efecto?.cura) || (fase === "fenix" && i === turno)} orbe={fase !== "fin" && d.orbes?.[i]} />)}
      {(fase === "golpe" || fase === "empate") && <i className="vj-duelo__golpe" />}
      {[0, 1].map((i) => ((fase === "sale" && turno === i) || lucha) && <p key={`v${i}${d.tanda}`} className={`vj-cara-dado es-${i ? "der" : "izq"}`} aria-hidden="true">{PUNTOS[val[i]].map((n) => <i key={n} style={{ gridArea: `${1 + ((n / 3) | 0)} / ${1 + (n % 3)}` }} />)}</p>) /* sin WebGL no hay dado de verdad: se dibuja su cara. Con él, lo que ha salido se lee en el propio dado (montana.js) */}
      {elige && <Elige key={`e${d.tanda}${turno}`} lista={d.lista} k={turno} alElegir={alElegir} />}
      {lema && <Letrero texto={lema} dibujo={lema[0] === "¡Ganas el duelo!" ? "ganas" : null} lado={k} grande premio={3} />}
      {texto && <Letrero key={`${fase}${turno}${d.tanda}`} texto={texto} dibujo={fase === "choque" ? null : fase === "empate" ? "empate" : fase === "vendaval" ? "abanico" : fase === "fenix" ? "fenix" : fase === "golpe" && d.efecto?.devuelve ? "espejo" : fase === "golpe" && d.efecto?.para ? "escudo" : fase === "golpe" && d.efecto?.cura ? "loto" : fase === "golpe" && d.efecto?.poder ? (d.efecto.poder === "falla" ? null : d.efecto.poder) : fase === "golpe" && d.firma ? null : fase === "golpe" ? (val[k] === 6 ? (k ? null : "furia") : val[k] > 3 ? (k ? "ventisca" : "tormenta") : k ? "aliento" : "llamarada") : null} lado={fase === "golpe" ? (d.efecto?.para ? 1 - k : k) : fase === "choque" ? d.ataca : turno ?? 0} premio={(fase === "fenix" && d.alza) || (fase === "golpe" && d.efecto?.cura) ? "vida" : undefined} grande={fase === "golpe" || fase === "vendaval" || fase === "fenix" || fase === "empate" || fase === "ronda" || fase === "escena"} />}
    </div>
  );
}
