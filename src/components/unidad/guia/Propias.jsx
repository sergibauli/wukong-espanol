// v38 · Escenas con un objeto que solo sirve para su tema: el reloj (hora), la rueda (días y meses), la torre (ordinales) y el melocotón (lugares).
import * as React from "react";
import { MinusIcon, PlusIcon } from "lucide-react";
import { Img, Explica, Recado } from "./piezas.jsx";
import { SITIOS } from "./materia.js";
import { suena } from "./sonidos.js";
import { Tablilla } from "./Tablillas.jsx";
import { useVoz } from "./useVoz.js";

const Redondo = ({ children, ...x }) => <button type="button" className="un38g-boton es-redondo" {...x}>{children}</button>;

// ---------- Reloj ----------
const HORA = ["doce", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once"];
const MIN = { 5: "cinco", 10: "diez", 15: "cuarto", 20: "veinte", 25: "veinticinco", 30: "media" };
export function partesHora(t) {
  const m = t % 60;
  const menos = m > 30;
  const h = (Math.floor(t / 60) + (menos ? 1 : 0)) % 12;
  const ps = [{ t: h === 1 ? "es la" : "son las", k: "n" }, { t: HORA[h], k: "d" }];
  if (!m) return [...ps, { t: "en punto", k: "c" }];
  return [...ps, { t: menos ? "menos" : "y", k: "y" }, { t: MIN[menos ? 60 - m : m], k: "u" }];
}
export function ActoReloj({ acto }) {
  const [t, setT] = React.useState(acto.h * 60 + acto.m);
  const decir = useVoz();
  const cara = React.useRef(null);
  const ps = partesHora(t);
  const cambiar = (n) => {
    const v = (n + 720) % 720;
    if (v === t) return;
    setT(v);
    suena("cuenta");
    decir(partesHora(v).map((p) => p.t).join(" "), 560);
  };
  // La mano lleva la aguja larga; al pasar por las doce, la corta cambia de hora
  const angulo = (e) => {
    const r = cara.current.getBoundingClientRect();
    const a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2));
    return (Math.round(((a / (2 * Math.PI)) * 60 + 60) / 5) * 5) % 60;
  };
  const llevar = (e) => {
    const m = angulo(e);
    let d = m - (t % 60);
    if (d > 30) d -= 60;
    if (d < -30) d += 60;
    cambiar(t + d);
  };
  const m = t % 60;
  return (
    <div className="un38g-acto" data-acto="reloj">
      <div className="un38g-escena">
        <div className="un38g-reloj" ref={cara} role="slider" tabIndex={0} aria-label="Reloj: arrastra la aguja larga · 拨动长针" aria-valuemin={0} aria-valuemax={719} aria-valuenow={t} aria-valuetext={ps.map((p) => p.t).join(" ")}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); llevar(e); }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture?.(e.pointerId) && llevar(e)}
          onKeyDown={(e) => { const d = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 60, PageDown: -60 }[e.key]; if (d) { e.preventDefault(); cambiar(t + d); } }}>
          <Img n="reloj" />
          {Array.from({ length: 12 }, (_, i) => <b key={i} style={{ "--a": `${(i + 1) * 30}deg` }} aria-hidden="true">{i + 1}</b>)}
          <Img n="aguja-h" style={{ rotate: `${t / 2}deg` }} />
          <Img n="aguja-m" style={{ rotate: `${m * 6}deg` }} />
        </div>
        <img className="un38g-mono" src="./theme/bienvenida/mono.webp" alt="" />
      </div>
      <div className="un38g-frente">
        <div className="un38g-dicho" aria-live="polite">
          <span className="un38g-palabra">{ps.map((p) => <Tablilla key={`${p.k}-${p.t}`} k={p.k}>{p.t}</Tablilla>)}</span>
        </div>
        {m > 30 ? <Explica es="Después de la media se cuenta lo que falta: «menos»" zh="过了半点，用 menos 说还差几分" /> : m === 30 ? <Explica es="30 minutos: «y media»" zh="30 分：y media（半）" /> : m === 15 ? <Explica es="15 minutos: «y cuarto»" zh="15 分：y cuarto（一刻）" /> : Math.floor(t / 60) % 12 === 1 ? <Explica es="Con la una, en singular: «es la una»" zh="一点用单数：es la una" /> : <Explica es="Arrastra la aguja larga o usa los botones" zh="拨动长针，或用按钮" />}
        <div className="un38g-mandos">
          <Redondo aria-label="Cinco minutos menos · 减五分钟" onClick={() => cambiar(t - 5)}><MinusIcon size={22} strokeWidth={2.6} /></Redondo>
          <button type="button" className="un38g-boton" onClick={() => cambiar(t + 60)}>+ 1 hora <i lang="zh">加一小时</i></button>
          <Redondo aria-label="Cinco minutos más · 加五分钟" onClick={() => cambiar(t + 5)}><PlusIcon size={22} strokeWidth={2.6} /></Redondo>
        </div>
      </div>
    </div>
  );
}

// ---------- Rueda de los días y de los meses ----------
const DIAS = [..."一二三四五六日"];
export function ActoRueda({ acto }) {
  const { items } = acto;
  const n = items.length;
  const dias = n === 7;
  const [giro, setGiro] = React.useState(0); // pasos dados: no vuelve a cero para no girar al revés
  const decir = useVoz();
  const i = ((giro % n) + n) % n;
  const girar = (d) => {
    if (!d) return decir(items[i].es, 60);
    setGiro(giro + d);
    suena("cuenta");
    decir(items[(((giro + d) % n) + n) % n].es, 480);
  };
  const a = (d) => items[(i + d + n) % n];
  return (
    <div className="un38g-acto" data-acto="rueda">
      <div className="un38g-escena">
        <div className="un38g-rueda" data-n={n}>
          <div style={{ rotate: `${(-giro * 360) / n}deg` }}>
            <Img n={`rueda-${n}`} />
            {items.map((x, k) => {
              const d = ((k - i + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
              return (
                <button key={x.es} type="button" aria-label={`${x.es}, ${x.zh}`} aria-current={k === i || undefined} style={{ "--a": `${(k * 360) / n}deg` }} onClick={() => girar(d)}>
                  <b lang="zh">{dias ? DIAS[k] : k + 1}</b>
                </button>
              );
            })}
          </div>
          <i className="un38g-aguja" aria-hidden="true" />
        </div>
      </div>
      <div className="un38g-frente">
        <div className="un38g-tres" aria-live="polite">
          <span><small>{dias ? "ayer" : "antes"} <i lang="zh">{dias ? "昨天" : "上个月"}</i></small>{a(-1).es}</span>
          <span className="un38g-palabra"><Tablilla key={i} k="d" nota={dias ? "hoy" : "este mes"} zh={dias ? "今天" : "这个月"}>{items[i].es}</Tablilla></span>
          <span><small>{dias ? "mañana" : "después"} <i lang="zh">{dias ? "明天" : "下个月"}</i></small>{a(1).es}</span>
        </div>
        <Recado es={items[i].pron || items[i].es} zh={items[i].zh} />
        <div className="un38g-mandos">
          <Redondo aria-label={dias ? "Día anterior · 前一天" : "Mes anterior · 上个月"} onClick={() => girar(-1)}><MinusIcon size={22} strokeWidth={2.6} /></Redondo>
          <Redondo aria-label={dias ? "Día siguiente · 后一天" : "Mes siguiente · 下个月"} onClick={() => girar(1)}><PlusIcon size={22} strokeWidth={2.6} /></Redondo>
        </div>
      </div>
    </div>
  );
}

// ---------- Torre de los ordinales ----------
// «primero» y «tercero» pierden la «o» delante de un nombre masculino
const corto = (m) => (/(primer|tercer)o$/.test(m) ? m.slice(0, -1) : m);
export function ActoTorre({ acto }) {
  const { items } = acto;
  const [k, setK] = React.useState(0);
  const [g, setG] = React.useState("m");
  const decir = useVoz();
  const torre = React.useRef(null);
  const x = items[k];
  const dice = (q, w) => (w === "m" ? `${corto(items[q].m)} piso` : `${items[q].f} planta`);
  const ir = (q, w = g) => {
    const v = Math.max(0, Math.min(items.length - 1, q));
    if (v === k && w === g) return;
    setK(v);
    setG(w);
    suena("cuenta");
    decir(dice(v, w), 420);
  };
  const tocar = (e) => {
    const r = torre.current.getBoundingClientRect();
    ir(Math.floor(((r.bottom - e.clientY) / r.height - 0.045) / 0.0803));
  };
  const pierde = g === "m" && corto(x.m) !== x.m;
  return (
    <div className="un38g-acto" data-acto="torre">
      <div className="un38g-escena">
        <div className="un38g-torre" ref={torre} role="slider" tabIndex={0} aria-label="Torre: elige un piso · 选楼层" aria-valuemin={items[0].n} aria-valuemax={items.at(-1).n} aria-valuenow={x.n} aria-valuetext={dice(k, g)}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); tocar(e); }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture?.(e.pointerId) && tocar(e)}
          onKeyDown={(e) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ir(k + d); } }}>
          <Img n="torre" />
          <i style={{ "--k": k }} aria-hidden="true"><b>{x.n}.º</b></i>
        </div>
        <img className="un38g-mono" src="./theme/bienvenida/mono.webp" alt="" />
      </div>
      <div className="un38g-frente">
        <div className="un38g-dicho" aria-live="polite">
          <span className="un38g-palabra">
            <Tablilla key={`${k}${g}`} k={g} nota={g === "m" ? "masculino" : "femenino"} zh={g === "m" ? "阳性" : "阴性"}>{g === "m" ? corto(x.m) : x.f}</Tablilla>
            <Tablilla key={g} k="n" nota="nivel" zh="楼层">{g === "m" ? "piso" : "planta"}</Tablilla>
          </span>
        </div>
        {pierde ? <Explica es={`«${x.m}» pierde la «o» delante de un nombre masculino`} zh={`${x.m} 在阳性名词前去掉 o`} /> : <Explica es="Toca un piso o sube con los botones" zh="点一层楼，或用按钮上下" />}
        <div className="un38g-mandos">
          <Redondo aria-label="Un piso menos · 下一层" disabled={!k} onClick={() => ir(k - 1)}><MinusIcon size={22} strokeWidth={2.6} /></Redondo>
          <span className="un38g-teclas" data-n="2" role="group" aria-label="Género · 阴阳性">
            <button type="button" data-g="m" aria-pressed={g === "m"} onClick={() => ir(k, "m")}><b>piso</b><i lang="zh">阳性</i></button>
            <button type="button" data-g="f" aria-pressed={g === "f"} onClick={() => ir(k, "f")}><b>planta</b><i lang="zh">阴性</i></button>
          </span>
          <Redondo aria-label="Un piso más · 上一层" disabled={k === items.length - 1} onClick={() => ir(k + 1)}><PlusIcon size={22} strokeWidth={2.6} /></Redondo>
        </div>
      </div>
    </div>
  );
}

// ---------- El melocotón y el armario ----------
export function ActoLugar({ acto }) {
  const sitios = SITIOS.filter((x) => acto.sitios.includes(x[0]));
  const [k, setK] = React.useState(0);
  const [antes, setAntes] = React.useState(null);
  const decir = useVoz();
  const partes = ([id, es]) => (id === "entre" ? [es, "los armarios"] : [`${es}el`, "armario"]);
  const quien = ([id]) => (id === "alrededor" ? "Los melocotones están" : "El melocotón está");
  const s = sitios[k];
  const ir = (i) => {
    if (i === k) return;
    setAntes(s[0]);
    setK(i);
    suena("salto");
    decir(`${quien(sitios[i])} ${partes(sitios[i]).join(" ")}.`, 420);
  };
  const [donde, que] = partes(s);
  return (
    <div className="un38g-acto" data-acto="lugar">
      <div className="un38g-escena">
        <div className="un38g-lugar">
          {antes && <Img n={`lugar-${antes}`} key={`a${k}`} data-sale="" loading="eager" />}
          <Img n={`lugar-${s[0]}`} key={k} alt={`${quien(s)} ${donde} ${que}`} loading="eager" />
        </div>
      </div>
      <div className="un38g-frente">
        <p className="un38g-pista es-grande">{quien(s)}…</p>
        <div className="un38g-dicho" aria-live="polite">
          <span className="un38g-palabra">
            <Tablilla key={k} k="u">{donde}</Tablilla>
            <Tablilla k="n">{que}</Tablilla>
          </span>
        </div>
        <Recado es="Elige un sitio" zh={`桃子在柜子${s[2]}`} />
        <div className="un38g-sitios" role="group" aria-label="Lugares · 位置">
          {sitios.map((x, i) => (
            <button key={x[0]} type="button" aria-pressed={i === k} onClick={() => ir(i)}>
              <b>{x[0] === "entre" ? "entre" : `${x[1]}e`}</b>
              <i lang="zh">{x[2]}</i>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
