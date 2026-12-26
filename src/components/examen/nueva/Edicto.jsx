import * as React from "react";
import { ArrowRightIcon, CheckIcon, MinusIcon, RotateCcwIcon, SearchCheckIcon, XIcon } from "lucide-react";
import { Link } from "react-router";
import { PRUEBAS_SX, reducirMovimiento } from "../SalaExamen.jsx";
import { Zh } from "./Marco.jsx";
import { Plan } from "./Plan.jsx";
import "../../../styles/v34-dele-nueva-nota.css";

// La nota de un modelo oficial: el edicto (金榜) se desenrolla, cae el sello y las columnas suben hasta los puntos de cada
// grupo, con la marca del mínimo. Todas las cifras llegan calculadas de OficialExamPage.jsx: aquí solo se enseñan.

const juntar = (lista) => lista.join(", ").replace(/, ([^,]*)$/, (_t, x) => ` y ${/^[A-Z]/.test(lista[0]) ? x.toLowerCase() : x}`);
const numero = (v) => v.toFixed(1).replace(".", ",").replace(",0", "");
const DURA = 3000; // lo que dura la entrada entera; al tocar, se salta
const FAROLES = [[236, 214, 0.62], [1218, 372, 0.42], [262, 372, 0.32], [36, 372, 0.44], [1406, 250, 0.6], [30, 150, 0.42], [1392, 420, 0.3]];

/** Pan de oro: solo con apto y solo durante la entrada. No cae encima de lo que se lee. */
function PanDeOro() {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    const c = lienzo.current;
    const o = c.getContext("2d");
    const W = c.offsetWidth, H = c.offsetHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    const movil = W < 900;
    c.width = W * d;
    c.height = H * d;
    o.scale(d, d);
    const laminas = Array.from({ length: movil ? 50 : 120 }, () => ({
      x: Math.random() * W, y: (Math.random() * 1.2 - 0.95) * H, v: 130 + Math.random() * 170, r: (2.5 + Math.random() ** 2.4 * 11) * Math.min(1.2, W / 1100 + 0.35), a: Math.random() * 6.3, g: 1.4 + Math.random() * 3, f: Math.random() * 6.3, k: Math.random(),
    }));
    const inicio = performance.now();
    let turno = 0;
    const pinta = (ahora) => {
      const t = (ahora - inicio) / 1000;
      o.clearRect(0, 0, W, H);
      if (t * 1000 >= DURA - 200) return;
      o.globalAlpha = Math.max(0, Math.min(1, t * 3, (DURA / 1000 - 0.2 - t) * 1.6));
      for (const p of laminas) {
        const y = p.y + p.v * t, x = p.x + Math.sin(t * 1.3 + p.f) * 26, cara = Math.abs(Math.cos(p.f + t * p.g));
        if (y < -20 || y > H * 0.48 || (y > H * 0.04 && x > W * (movil ? 0.09 : 0.21) && x < W * (movil ? 0.91 : 0.79))) continue;
        o.save();
        o.translate(x, y);
        o.rotate(p.a + t * 0.6);
        o.scale(1, 0.18 + 0.82 * cara);
        const luz = 0.35 + 0.65 * cara, q = o.createLinearGradient(-p.r, -p.r, p.r, p.r);
        q.addColorStop(0, `rgb(255,${200 + 50 * luz},${110 + 120 * luz})`);
        q.addColorStop(1, `rgb(${190 + 40 * luz},${110 + 50 * luz},30)`);
        o.fillStyle = q;
        o.beginPath();
        o.moveTo(-p.r, -p.r * 0.5);
        o.lineTo(p.r * 0.7, -p.r * (0.5 + 0.3 * p.k));
        o.lineTo(p.r, p.r * 0.4);
        o.lineTo(-p.r * 0.4, p.r * (0.5 + 0.3 * p.k));
        o.fill();
        o.restore();
      }
      turno = requestAnimationFrame(pinta);
    };
    turno = requestAnimationFrame(pinta);
    return () => cancelAnimationFrame(turno);
  }, []);
  return <canvas ref={lienzo} className="de34nn-oro" aria-hidden="true" />;
}

const MARCAS = { ok: ["acierto · 正确", CheckIcon], ko: ["fallo · 错误", XIcon], nada: ["en blanco · 未答", MinusIcon] };

function Prueba({ p, detalle, onIr, onPrueba }) {
  const c = PRUEBAS_SX[p.num];
  const conFichas = p.num <= 2 && p.puntos !== null;
  const accion = p.puntos !== null ? ["Ver", "查看"] : p.respondidas ? ["Seguir", "继续"] : ["Hacer", "去做"];
  return (
    <section className={`de34nn-prueba ${conFichas ? "" : "corta"}`}>
      <header>
        <span className="de34nn-glifo" aria-hidden="true" translate="no">{c.glifo}</span>
        <h3>{c.es} <Zh>{c.zh}</Zh></h3>
        <small>{detalle[0]} <Zh>{detalle[1]}</Zh></small>
        {p.puntos !== null && <p className="de34nn-puntos"><b>{numero(p.puntos)}</b> / 25</p>}
        {!conFichas && (
          <button type="button" className="de34n-lac negra" onClick={() => onPrueba(p.num)} aria-label={`${accion[0]}: ${c.es} · ${accion[1]}`}>
            <span>{accion[0]} <Zh>{accion[1]}</Zh></span>
          </button>
        )}
      </header>
      {conFichas && (
        <div className="de34nn-tareas" data-larga={p.tareas.some((t) => t.preguntas.length > 8) || undefined}>
          {p.tareas.map((t) => (
            <div key={t.num}>
              <p><b>Tarea {t.num}</b> {t.preguntas.filter((x) => x.estado === "ok").length} de {t.preguntas.length}</p>
              <div className="de34nn-casillas">
                {t.preguntas.map((x) => {
                  const [leido, Icono] = MARCAS[x.estado] || MARCAS.nada;
                  return (
                    <button key={x.key} type="button" className="de34nn-casilla" data-estado={x.estado} onClick={() => onIr(x.key)} aria-label={`Tarea ${t.num}, pregunta ${x.num}: ${leido}`}>
                      {x.num}<Icono size={13} strokeWidth={4} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Columna({ lado, nombre, nombreZh, valor, minimo, falta }) {
  const pasa = valor !== null && valor >= minimo;
  return (
    <div className={`de34nn-columna ${lado}`} data-pasa={pasa ? "si" : "no"} style={{ "--lleno": valor === null ? 0 : Math.min(1, valor / 50), "--meta": minimo / 50 }}>
      <div className="de34nn-fuste" aria-hidden="true">
        <i className="de34nn-marco" />
        <div className="de34nn-tubo"><i /></div>
        <div className="de34nn-meta30"><b>{minimo}</b></div>
      </div>
      <div className="de34nn-rotulo de34nn-tabla">
        <strong>{nombre} <Zh>{nombreZh}</Zh></strong>
        <b>{valor === null ? "—" : numero(valor)} <small>/ 50</small></b>
        <span>
          {falta.length ? (
            <>Mínimo {minimo} · falta {falta.map((n) => PRUEBAS_SX[n].es.toLowerCase()).join(" y ")} <Zh>{falta.map((n) => PRUEBAS_SX[n].zh).join("、")}</Zh></>
          ) : pasa ? (
            <>Supera el mínimo de {minimo} <Zh>已达标</Zh></>
          ) : (
            <>{minimo - valor === 1 ? "Te falta 1 punto" : `Te faltan ${numero(minimo - valor)} puntos`} <Zh>还差{numero(minimo - valor)}分</Zh></>
          )}
        </span>
      </div>
    </div>
  );
}

/** El estado que viste la sala: apto, noapto o, mientras falte alguna de las cuatro pruebas, provisional. */
export const estadoNota = (apto) => (apto === true ? "apto" : apto === false ? "noapto" : "provisional");

/**
 * pruebas: [{ num, puntos (null si falta), parcial, corregidas, respondidas, bien, total, tareas }], en orden 1–4.
 * apto: true | false, y null mientras falte alguna de las cuatro pruebas (entonces nunca se habla de aprobar).
 * entrar: la nota acaba de salir y se enseña con su entrada; si se vuelve a ella, sale ya puesta.
 */
export function NotaEdicto({ nivel, pruebas, grupo1, grupo2, minimo, apto, entrar, porTiempo, onIr, onPrueba, onFallos, otroModelo, onRepetir, masas, raiz, children }) {
  const estado = estadoNota(apto);
  const hechas = pruebas.filter((p) => p.puntos !== null);
  const faltan = pruebas.filter((p) => p.puntos === null || p.parcial);
  const suma = hechas.reduce((s, p) => s + p.puntos, 0);
  const hayNota = hechas.length > 0;
  const fallos = pruebas.filter((p) => p.num <= 2 && p.puntos !== null).flatMap((p) => p.tareas.flatMap((t) => t.preguntas)).filter((q) => q.estado !== "ok");
  const blancos = fallos.filter((q) => q.estado === "nada").length;
  const malas = fallos.length - blancos;
  const queRevisar = [malas && `${malas} ${malas === 1 ? "fallo" : "fallos"}`, blancos && `${blancos} en blanco`].filter(Boolean).join(" · ");
  const siguiente = faltan[0];
  const nombres = juntar(faltan.map((p) => PRUEBAS_SX[p.num].es.toLowerCase()));
  const nombresZh = faltan.map((p) => PRUEBAS_SX[p.num].zh).join("、");
  const titulo = apto === true ? ["Apto en este modelo", "本卷合格"] : apto === false ? ["Todavía no llegas al apto", "暂未合格"] : hayNota ? ["Nota provisional", "暂定成绩"] : ["Aún no hay nota", "暂无成绩"];
  // No apto: cuánto falta en cada grupo, y por qué no basta con sumar 60
  const cortos = [["lectura y escrita", "阅读与写作", grupo1], ["auditiva y oral", "听力与口语", grupo2]].filter(([, , v]) => v !== null && v < minimo);
  const pie =
    apto === false
      ? [`${suma >= minimo * 2 ? `Sumas ${numero(suma)}, pero cada grupo necesita ${minimo}. ` : ""}${cortos.length && minimo - cortos[0][2] === 1 ? "Te falta" : "Te faltan"} ${cortos.map(([es, , v], i) => `${numero(minimo - v)}${i ? "" : minimo - v === 1 ? " punto" : " puntos"} en ${es}`).join(" y ")}.${suma >= minimo * 2 ? "" : " Escrita y oral son una estimación."}`, `${suma >= minimo * 2 ? `总分够了，但每组都要达到${minimo}分。` : ""}${cortos.map(([, zh, v]) => `${zh}还差${numero(minimo - v)}分`).join("，")}。${suma >= minimo * 2 ? "" : "写作与口语为估分。"}`]
      : apto !== null
      ? [`Escrita y oral van con la corrección automática: es una estimación. Hacen falta ${minimo} puntos en cada grupo.`, `写作与口语为自动批改估分；每组至少${minimo}分。`]
      : hayNota
        ? [`${porTiempo ? "Se acabó el tiempo. " : ""}Falta ${nombres}: hasta entonces no se puede saber si apruebas.`, `${porTiempo ? "时间到。" : ""}还差${nombresZh}，暂时无法判断是否合格。`]
        : ["Corrige una prueba y verás aquí tus puntos y tus fallos.", "批改任意一项后，这里会显示得分和错题。"];
  const detalle = (p) =>
    p.num <= 2
      ? p.puntos === null
        ? [`${p.respondidas} de ${p.total} respondidas`, "已答"]
        : [`${p.bien} de ${p.total} aciertos`, "答对"]
      : p.puntos === null
        ? ["Pide la corrección en cada tarea", "请逐项提交批改"]
        : [p.parcial ? `Corregidas ${p.corregidas} de ${p.total} tareas` : "Estimación automática", p.parcial ? "部分已批改" : "自动估分"];

  const [entra, setEntra] = React.useState(() => hayNota && !!entrar && !reducirMovimiento());
  React.useEffect(() => {
    if (!entra) return undefined;
    const saltar = () => setEntra(false);
    const reloj = setTimeout(saltar, DURA);
    window.addEventListener("pointerdown", saltar);
    window.addEventListener("keydown", saltar);
    return () => {
      clearTimeout(reloj);
      window.removeEventListener("pointerdown", saltar);
      window.removeEventListener("keydown", saltar);
    };
  }, [entra]);

  const enlaceModelo = (clase) => (
    <Link to={otroModelo} className={`de34n-lac ${clase}`}>
      <span>Otro modelo <Zh>换一套</Zh></span> {clase === "oro" && <ArrowRightIcon size={19} aria-hidden="true" />}
    </Link>
  );
  // Con doble clic en «Corregir», el segundo caía aquí («Hacer», «Otro modelo»…) y se iba sin ver la nota
  React.useEffect(() => {
    const sala = raiz?.current;
    if (!sala) return undefined;
    const aunNo = (e) => { if (e.detail) { e.preventDefault(); e.stopPropagation(); } }; // con teclado, detail es 0
    const quita = () => sala.removeEventListener("click", aunNo, true);
    sala.addEventListener("click", aunNo, true);
    const reloj = setTimeout(quita, 600);
    return () => { clearTimeout(reloj); quita(); };
  }, [raiz]);

  return (
    <>
      {apto === true && <i className="de34nn-rayos" data-entra={entra || undefined} aria-hidden="true" />}
      <i className="de34nn-mueble" aria-hidden="true" />
      <div className="de34nn-pagina" ref={raiz} tabIndex={0} role="region" aria-label="Nota y claves · 成绩与答案" data-entra={entra || undefined}>
        <div className="de34nn-lienzo">
          {apto === true && (
            <div className="de34nn-faroles" aria-hidden="true">
              {FAROLES.map(([x, y, s]) => <i key={x} className="de34nn-farol" style={{ left: `calc(var(--u) * ${x})`, top: `calc(var(--u) * ${y})`, scale: String(s) }} />)}
            </div>
          )}
          <section className="de34nn-edicto" aria-label="Resultado · 成绩">
            <div className="de34nn-sombra"><div className="de34nn-telon"><div className="de34nn-seda" /></div></div>
            <i className="de34nn-cabeza" aria-hidden="true" />
            <i className="de34n-rodillo arriba" aria-hidden="true" /><div className="de34nn-carrera" aria-hidden="true"><i className="de34n-rodillo abajo" /></div>
            <div className="de34nn-letra">
              <h2>{titulo[0]} <Zh>{titulo[1]}</Zh></h2>
              {hayNota && hechas.length < 4 && <p className="de34nn-cual">{juntar(hechas.map((p) => PRUEBAS_SX[p.num].es))} <Zh>{hechas.map((p) => PRUEBAS_SX[p.num].zh).join("、")}</Zh></p>}
              {hayNota && <p className="de34nn-cifra"><b>{numero(suma)}</b> <span>/ {hechas.length * 25} puntos</span></p>}
              <p className="de34nn-pie">{pie[0]} <Zh>{pie[1]}</Zh></p>
            </div>
            {hayNota && <i className="de34nn-sellado" aria-hidden="true" />}
            <i className="de34nn-jade" aria-hidden="true" />
            <div className="de34nn-lema" aria-hidden="true"><i /></div>
          </section>
          <i className="de34nn-mono" aria-hidden="true" />
          <div className="de34nn-actos" data-largo={malas > 0 && blancos > 0 ? "" : undefined}>
            {siguiente && (
              <button type="button" className="de34n-lac oro" onClick={() => onPrueba(siguiente.num)}>
                <span>{!hayNota && !pruebas.some((p) => p.respondidas) ? "Empezar" : "Seguir"}: {PRUEBAS_SX[siguiente.num].es} <Zh>{PRUEBAS_SX[siguiente.num].zh}</Zh></span> <ArrowRightIcon size={19} aria-hidden="true" />
              </button>
            )}
            {apto === true && enlaceModelo("oro")}
            {fallos.length > 0 && (
              <button type="button" className={`de34n-lac ${apto === false ? "oro" : "negra"}`} onClick={onFallos}>
                <SearchCheckIcon size={19} aria-hidden="true" /> <span>Revisar {queRevisar} <Zh>看错题</Zh></span>
              </button>
            )}
            {apto === false && enlaceModelo(fallos.length ? "negra" : "oro")}
            {apto !== null && (
              <button type="button" className="de34n-lac negra" onClick={onRepetir}>
                <RotateCcwIcon size={18} aria-hidden="true" /> <span>Repetir <Zh>再做一遍</Zh></span>
              </button>
            )}
          </div>
          <div className="de34nn-columnas">
            <Columna lado="izq" nombre="Lectura y escrita" nombreZh="阅读与写作" valor={grupo1} minimo={minimo} falta={faltan.map((p) => p.num).filter((n) => n % 2)} />
            <Columna lado="der" nombre="Auditiva y oral" nombreZh="听力与口语" valor={grupo2} minimo={minimo} falta={faltan.map((p) => p.num).filter((n) => n % 2 === 0)} />
          </div>
          <Plan nivel={nivel} pruebas={pruebas} grupos={[grupo1, grupo2]} minimo={minimo} apto={apto} onIr={onIr} onPrueba={onPrueba} />
          <div className="de34nn-pruebas">
            {pruebas.map((p) => <Prueba key={p.num} p={p} detalle={detalle(p)} onIr={onIr} onPrueba={onPrueba} />)}
          </div>
          <div className="de34nn-masas">
            {masas.filter(Boolean).map((m) => (
              <button key={m.es} type="button" onClick={m.onClick}><m.Icono size={17} aria-hidden="true" /> {m.es} <Zh>{m.zh}</Zh></button>
            ))}
          </div>
          {children}
        </div>
      </div>
      {apto === true && entra && <PanDeOro />}
    </>
  );
}
