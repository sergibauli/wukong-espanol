import * as React from "react";
import { ArrowRightIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, LightbulbIcon, MicIcon, PlayIcon, SearchIcon, SnailIcon, Volume2Icon, XIcon } from "lucide-react";
import OndaViva from "./OndaViva.jsx";
import { BocaPerfil } from "./Emblemas.jsx";
import { SALAS, salaDeFamilia, duracionVoz } from "./salas.js";
import { FAMILIAS, materialDe, cargarSilabas, silabasCargadas } from "./datos.js";
import { Segmentos, useInclina } from "../herramientas/comun.jsx";

// Pronunciación en PC y tableta: una sola pantalla. La ciudad de los templos gira hasta poner delante el de la sala
// elegida; debajo se escoge el sonido y su sílaba, y al lado está siempre la práctica.
const FAMILIAS_POR_SALA = SALAS.flatMap((s) => s.familias.map((id) => FAMILIAS.find((f) => f.id === id)).filter(Boolean));
const PESTANAS = [
  { clave: "palabras", es: "Palabras", zh: "单词" },
  { clave: "frases", es: "Frases", zh: "句子" },
  { clave: "textos", es: "Textos", zh: "文本" },
];

export function SalaSonidos({ familia, silaba, letraDe, normalizar, todas, totalSilabas, voz, reproducir, oidas, dominadas, escuchadas, totalDominadas, recien, ir, practicar, Resaltar, Lista, perfectas, perfecta }) {
  const sala = salaDeFamilia(familia.id);
  const { nivel, texto: sonando, hablar } = voz;
  const [dificiles, setDificiles] = React.useState("todas");
  const [busqueda, setBusqueda] = React.useState("");
  const [pestana, setPestana] = React.useState("palabras");
  const [completas, setCompletas] = React.useState(silabasCargadas);
  const [enCadena, setEnCadena] = React.useState(false);
  const relojes = React.useRef([]);
  const ciudad = React.useRef(null);
  useInclina(ciudad);
  React.useEffect(() => () => relojes.current.forEach(clearTimeout), []);
  React.useEffect(() => {
    if (completas) return undefined;
    let vivo = true;
    cargarSilabas().then((ok) => vivo && ok && setCompletas(true));
    return () => {
      vivo = false;
    };
  }, [completas]);
  const material = React.useMemo(() => materialDe(silaba), [silaba, completas]);
  const activa = material[pestana].length ? pestana : "palabras";

  const parar = () => {
    relojes.current.forEach(clearTimeout);
    setEnCadena(false);
  };
  const elegir = (f, s, sonar = true) => {
    parar();
    ir(f, s, { reemplazar: true });
    if (sonar) reproducir(s.s);
  };
  const escucharTodas = () => {
    parar();
    setEnCadena(true);
    let espera = 0;
    relojes.current = familia.silabas.map((s) => {
      const t = setTimeout(() => reproducir(s.s), espera);
      espera += Math.max(1100, duracionVoz(s.s) + 250);
      return t;
    });
    relojes.current.push(setTimeout(() => setEnCadena(false), espera));
  };
  const nSala = SALAS.indexOf(sala);
  const entrar = (s) => {
    const f = FAMILIAS.find((x) => s.familias.includes(x.id));
    if (f && s !== sala) elegir(f, f.silabas[0]);
  };
  const girar = (paso) => entrar(SALAS[(nSala + paso + SALAS.length) % SALAS.length]);
  // Flechas dentro de un grupo de botones (sonidos o sílabas)
  const conFlechas = (e) => {
    const botones = [...e.currentTarget.querySelectorAll("button")];
    const i = botones.indexOf(document.activeElement);
    const columnas = Math.max(1, botones.filter((b) => b.offsetTop === botones[0]?.offsetTop).length);
    const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columnas, ArrowUp: -columnas }[e.key];
    if (i < 0 || !paso) return;
    e.preventDefault();
    botones[Math.max(0, Math.min(botones.length - 1, i + paso))]?.focus();
  };

  const q = normalizar(busqueda);
  // «ña» se busca tal cual antes que sin virgulilla («na»)
  const tal = busqueda.trim().toLowerCase();
  const halladas = q ? [...todas.filter((x) => x.silaba.s.startsWith(tal)), ...todas.filter((x) => !x.silaba.s.startsWith(tal) && x.silaba.s.startsWith(q)), ...todas.filter((x) => !x.silaba.s.startsWith(tal) && !x.silaba.s.startsWith(q) && (x.silaba.s.includes(q) || normalizar(x.silaba.ej).includes(q)))].slice(0, 28) : null;
  const familias = FAMILIAS_POR_SALA.filter((f) => dificiles === "todas" || f.dificil);
  const n = familia.silabas.indexOf(silaba);
  const siguiente = familia.silabas[n + 1] || null;
  const dominada = dominadas.has(silaba.s);
  const vocal = silaba.s.match(/[aeiouáéíóú]+$/)?.[0] || "";
  const consonante = silaba.s.slice(0, silaba.s.length - vocal.length);

  return (
    <div className="hh hp" style={{ "--sala": sala.color, "--tinta": sala.tinta }}>
      <section ref={ciudad} className="hp-ciudad" aria-label={`${sala.es} · ${sala.zh}`}>
        <span className="hp-luna" aria-hidden="true" />
        <header>
          <h1 className="hh-titulo">
            El templo de los sonidos <span lang="zh-Hans">声音殿堂</span>
          </h1>
          <p title="Escuchadas y dominadas · 已听 / 已掌握">
            <b>{escuchadas}</b>/{totalSilabas} escuchadas · 已听<i style={{ "--p": escuchadas / totalSilabas }} aria-hidden="true" />
            <b>{totalDominadas}</b> dominadas · 已掌握
          </p>
        </header>
        <div className="hp-rueda">
          {SALAS.map((s, i) => {
            let d = i - nSala;
            if (d > 3) d -= SALAS.length;
            if (d < -2) d += SALAS.length;
            return (
              <button key={s.id} type="button" className={`hp-templo${d === 0 ? " is-on" : ""}`} style={{ "--d": d, "--ad": Math.abs(d), zIndex: 10 - Math.abs(d) }} onClick={() => (d === 0 ? reproducir(silaba.s, 0.8) : entrar(s))} aria-label={`${s.es} · ${s.zh}`} aria-current={d === 0 || undefined}>
                <img src={`./theme/templos/${s.id}.webp`} alt="" draggable="false" />
              </button>
            );
          })}
        </div>
        <div className="hp-placa">
          <button type="button" onClick={() => girar(-1)} aria-label="Templo anterior · 上一个殿堂">
            <ChevronLeftIcon size={22} />
          </button>
          <p aria-live="polite">
            <b>{sala.es}</b> <span lang="zh-Hans">{sala.zh}</span>
            <small>
              {sala.rasgo} · {sala.rasgoZh}
            </small>
          </p>
          <button type="button" onClick={() => girar(1)} aria-label="Templo siguiente · 下一个殿堂">
            <ChevronRightIcon size={22} />
          </button>
        </div>
      </section>

      <section className="hp-tablero" aria-label="Elige un sonido · 选择发音">
        <div className="hp-tablero__cab">
          <Segmentos
            etiqueta="Filtro · 筛选"
            valor={dificiles}
            onCambiar={setDificiles}
            opciones={[
              { clave: "todas", es: "Todos", zh: "全部" },
              { clave: "dificiles", es: "Difíciles", zh: "难点" },
            ]}
          />
          <label className="hh-buscar">
            <SearchIcon size={18} aria-hidden="true" />
            <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onKeyDown={(e) => e.key === "Enter" && halladas?.[0] && elegir(halladas[0].familia, halladas[0].silaba)} placeholder="Sílaba o palabra · 搜索音节" aria-label="Buscar sílaba o palabra · 搜索音节" />
            {busqueda && (
              <button type="button" onClick={() => setBusqueda("")} aria-label="Borrar · 清除">
                <XIcon size={16} />
              </button>
            )}
          </label>
        </div>
        {halladas ? (
          halladas.length ? (
            <div className="hp-silabas" onKeyDown={conFlechas}>
              {halladas.map((x) => (
                <Silaba key={x.familia.id + x.silaba.s} s={x.silaba} color={salaDeFamilia(x.familia.id).color} activa={x.silaba.s === silaba.s} oidas={oidas} dominadas={dominadas} sonando={sonando} onClick={() => elegir(x.familia, x.silaba)} />
              ))}
            </div>
          ) : (
            <p className="hp-nada">No hay ninguna sílaba con «{busqueda}» · 没有找到这个音节</p>
          )
        ) : (
          <>
            <div className="hp-familias" role="group" aria-label="Sonidos · 发音" onKeyDown={conFlechas}>
              {familias.map((f) => {
                const hechas = f.silabas.filter((s) => oidas.has(s.s)).length;
                return (
                  <button key={f.id} type="button" className={`hp-familia${f === familia ? " is-on" : ""}`} style={{ "--sala": salaDeFamilia(f.id).color, "--p": hechas / f.silabas.length }} onClick={() => f !== familia && elegir(f, f.silabas[0])} aria-current={f === familia || undefined} aria-label={`${f.titulo} · ${f.tituloZh}${f.dificil ? " · difícil 难点" : ""} · ${hechas}/${f.silabas.length}`} title={`${f.titulo} · ${f.tituloZh}`}>
                    <b translate="no">{letraDe(f)}</b>
                    {f.dificil && (
                      <i translate="no" aria-hidden="true">
                        难
                      </i>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="hp-elegida">
              <h2>
                {familia.titulo} <span lang="zh-Hans">{familia.tituloZh}</span>
              </h2>
              <button type="button" className={`hh-boton${enCadena ? " is-on" : ""}`} onClick={enCadena ? parar : escucharTodas}>
                <PlayIcon size={15} fill="currentColor" aria-hidden="true" /> {enCadena ? "Parar · 停止" : "Escuchar todas · 连续播放"}
              </button>
            </div>
            <div className="hp-silabas" role="group" aria-label="Sílabas · 音节" onKeyDown={conFlechas}>
              {familia.silabas.map((s) => (
                <Silaba key={s.s} s={s} color={sala.color} activa={s === silaba} oidas={oidas} dominadas={dominadas} sonando={sonando} onClick={() => elegir(familia, s)} />
              ))}
            </div>
          </>
        )}
      </section>

      <aside className="hp-practica" aria-label="Práctica · 跟练">
        <div className="hp-practica__in" key={familia.id + silaba.s}>
          <button type="button" className={`hp-grande${nivel > 0 && sonando === silaba.s ? " is-sonando" : ""}`} onClick={() => reproducir(silaba.s, 0.8)} aria-label={`Escuchar «${silaba.s}» · 听`}>
            <span translate="no">{silaba.s}</span>
            <small className={familia.id === "h" ? "is-muda" : ""} translate="no">
              <s>{consonante}</s> + {vocal}
            </small>
            <Volume2Icon size={22} aria-hidden="true" />
            {dominada && (
              <em className={recien === silaba.s ? "is-recien" : ""}>
                <CheckIcon size={15} strokeWidth={3} aria-hidden="true" /> Dominada · 掌握
              </em>
            )}
          </button>
          <OndaViva nivel={nivel > 0 ? nivel : 0.3} color={sala.color} alto={38} />
          <button type="button" className="hh-principal is-ancho" onClick={practicar}>
            <MicIcon size={19} aria-hidden="true" /> Practicar con el Rey Mono · 跟练
          </button>
          <div className="hp-dos">
            <button type="button" className="hh-boton is-papel" onClick={() => reproducir(silaba.s, 0.55)}>
              <SnailIcon size={18} aria-hidden="true" /> Lento · 慢速
            </button>
            <button type="button" className="hh-boton is-papel" onClick={() => siguiente && elegir(familia, siguiente)} disabled={!siguiente}>
              {siguiente ? (
                <>
                  Siguiente: <b translate="no">{siguiente.s}</b> <ArrowRightIcon size={16} aria-hidden="true" />
                </>
              ) : (
                "Última · 最后一个"
              )}
            </button>
          </div>
          <button type="button" className={`hp-ejemplo${sonando === silaba.ej ? " is-sonando" : ""}`} onClick={() => reproducir(silaba.ej)} aria-label={`Ejemplo · 例词: ${silaba.ej}`}>
            <b>
              <Resaltar texto={silaba.ej} silaba={silaba.s} />
            </b>
            <span lang="zh-Hans">{silaba.ejZh}</span>
            <Volume2Icon size={18} aria-hidden="true" />
          </button>
          <div className="hp-boca">
            <BocaPerfil sala={sala} sonando={nivel > 0} />
            <div>
              <h3>
                <LightbulbIcon size={17} aria-hidden="true" /> Consejo · 发音要诀
              </h3>
              <p>{familia.pista || sala.pista}</p>
              <p lang="zh-Hans">{familia.consejoZh || sala.pistaZh}</p>
            </div>
          </div>
        </div>
      </aside>

      <section className="hp-material" aria-label={`Material de ${silaba.s}`}>
        <Segmentos
          etiqueta="Material · 材料"
          valor={activa}
          onCambiar={(c) => material[c].length && setPestana(c)}
          opciones={PESTANAS.filter((p) => material[p.clave].length).map((p) => ({ ...p, zh: `${p.zh} ${material[p.clave].length}` }))}
        />
        <Lista key={silaba.s + activa} tipo={activa} items={material[activa]} silaba={silaba} hablar={hablar} sonando={sonando} perfectas={perfectas} perfecta={perfecta} />
      </section>
    </div>
  );
}

function Silaba({ s, color, activa, oidas, dominadas, sonando, onClick }) {
  const estado = dominadas.has(s.s) ? "Dominada · 掌握" : oidas.has(s.s) ? "Escuchada · 已听" : "Nueva · 新";
  return (
    <button type="button" className={`hp-silaba${activa ? " is-on" : ""}${sonando === s.s ? " is-sonando" : ""}${dominadas.has(s.s) ? " is-dominada" : oidas.has(s.s) ? " is-oida" : ""}`} style={{ "--sala": color }} onClick={onClick} aria-current={activa || undefined} title={estado}>
      <b translate="no">{s.s}</b>
      <small>{s.ej}</small>
      <i aria-label={estado} />
    </button>
  );
}
