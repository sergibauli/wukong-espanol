import * as React from "react";
import { Link } from "react-router";
import { ClockIcon, Dice5Icon, PlayIcon, SearchIcon, TargetIcon, UsersIcon, XIcon } from "lucide-react";
import { Portada } from "../../pages/juegos/PortadasJuegos.jsx";
import { Segmentos, escribiendo, useInclina } from "./comun.jsx";

// Biblioteca de juegos (PC y tableta), como la de una consola: arriba el juego elegido con su arte grande, debajo todo el
// catálogo. Las flechas mueven la elección y Enter juega; con el dedo, un toque elige y el segundo juega.
const RECIENTES = "recientes";

export function JuegosConsola({ juegos, categorias, niveles, recientes, delDia, tonos, buscarEn, onJugar, onAzar, tirando }) {
  const [categoria, setCategoria] = React.useState("todos");
  const [consulta, setConsulta] = React.useState("");
  const [elegido, setElegido] = React.useState(() => (recientes[0] || delDia).id);
  const rejilla = React.useRef(null);
  const escena = React.useRef(null);
  const espera = React.useRef(0);
  const dedo = React.useRef(false);
  useInclina(escena);
  React.useEffect(() => () => clearTimeout(espera.current), []);

  const filtrar = (cat, q) => (cat === RECIENTES ? recientes : juegos.filter((j) => cat === "todos" || j.category === cat)).filter((j) => buscarEn(j, q));
  const lista = filtrar(categoria, consulta);
  const juego = juegos.find((j) => j.id === elegido);
  const motivo = juego.id === recientes[0]?.id ? { es: "Tu última partida", zh: "继续玩" } : juego.id === delDia.id ? { es: "Juego del día", zh: "今日推荐" } : null;
  const nivel = niveles[juego.nivel];
  const opciones = [...categorias, ...(recientes.length ? [{ key: RECIENTES, es: "Recientes", zh: "最近" }] : [])].map((c) => ({ clave: c.key, es: c.es, zh: c.zh }));

  const cambiarFiltro = (cat, q) => {
    setCategoria(cat);
    setConsulta(q);
    const nueva = filtrar(cat, q);
    if (nueva.length && !nueva.some((j) => j.id === elegido)) setElegido(nueva[0].id);
  };
  const enfocar = (id) => rejilla.current?.querySelector(`[data-juego="${id}"]`)?.focus();
  const moverA = (tecla) => {
    const fichas = [...(rejilla.current?.children || [])];
    if (!fichas.length) return false;
    const i = Math.max(0, lista.findIndex((j) => j.id === elegido));
    const columnas = Math.max(1, fichas.filter((f) => f.offsetTop === fichas[0].offsetTop).length);
    const destino = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + columnas, ArrowUp: i - columnas, Home: 0, End: lista.length - 1 }[tecla];
    if (destino === undefined) return false;
    // Hacia abajo desde una fila sin nada debajo: al último de la fila incompleta
    const j = tecla === "ArrowDown" && destino >= lista.length && Math.floor(i / columnas) < Math.floor((lista.length - 1) / columnas) ? lista.length - 1 : destino;
    if (j >= 0 && j < lista.length) enfocar(lista[j].id);
    return true;
  };
  // Las flechas funcionan nada más entrar, sin tener que pulsar antes en el catálogo
  const refMover = React.useRef(null);
  refMover.current = { moverA, jugar: () => rejilla.current?.querySelector(`[data-juego="${elegido}"]`)?.click(), enfocar: () => enfocar(elegido) };
  React.useEffect(() => {
    const alPulsar = (e) => {
      if (escribiendo(e) || (document.activeElement && document.activeElement !== document.body)) return;
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        refMover.current.enfocar();
      }
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);

  return (
    <div className="hh hj" style={{ "--luz": tonos[juego.tono] }}>
      <section ref={escena} className="hj-escena" aria-label="Juego elegido · 已选游戏">
        <span key={`luz-${juego.id}`} className="hj-escena__luz" aria-hidden="true" />
        <div className="hj-escena__texto" key={juego.id} aria-live="polite">
          {motivo && (
            <p className="hj-motivo">
              {motivo.es} <span lang="zh-Hans">{motivo.zh}</span>
            </p>
          )}
          <h2>
            {juego.name} <span lang="zh-Hans">{juego.nameCn}</span>
          </h2>
          <p className="hj-escena__desc">
            {juego.desc}
            <span lang="zh-Hans">{juego.descCn}</span>
          </p>
          <ul className="hj-datos">
            <li>
              <TargetIcon size={16} aria-hidden="true" /> {juego.habilidad.es} <span lang="zh-Hans">{juego.habilidad.zh}</span>
            </li>
            <li>
              <span className="hj-puntos" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <i key={n} className={n <= juego.nivel ? "is-on" : ""} />
                ))}
              </span>
              {nivel.es} <span lang="zh-Hans">{nivel.zh}</span>
            </li>
            <li>
              <ClockIcon size={16} aria-hidden="true" /> {juego.minutos} min
            </li>
            {juego.jugadores !== "1" && (
              <li>
                <UsersIcon size={16} aria-hidden="true" /> {juego.jugadores}
              </li>
            )}
          </ul>
          <div className="hj-acciones">
            <Link to={juego.path} className="hh-principal" onClick={() => onJugar(juego)}>
              <PlayIcon size={18} fill="currentColor" aria-hidden="true" />
              {juego.id === recientes[0]?.id ? "Seguir jugando · 继续玩" : "Jugar · 开始"}
            </Link>
            <button type="button" className={`hh-boton hj-azar${tirando ? " is-tirando" : ""}`} onClick={onAzar} title="Partida rápida · 随机一局" aria-label="Al azar · 随机">
              <Dice5Icon size={19} aria-hidden="true" />
              <span>Al azar · 随机</span>
            </button>
          </div>
        </div>
        <Link to={juego.path} className="hj-arte" onClick={() => onJugar(juego)} tabIndex={-1} aria-hidden="true">
          <span className="hj-arte__caja" key={juego.id}>
            <Portada id={juego.id} />
            <i className="hj-arte__brillo" />
          </span>
        </Link>
      </section>

      <div className="hj-barra">
        <h1 className="hh-oculto">
          Juegos <span lang="zh-Hans">游戏</span>
        </h1>
        <Segmentos opciones={opciones} valor={categoria} onCambiar={(c) => cambiarFiltro(c, consulta)} etiqueta="Categorías · 类别" />
        <label className="hh-buscar">
          <SearchIcon size={18} aria-hidden="true" />
          <input
            value={consulta}
            onChange={(e) => cambiarFiltro(categoria, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && lista.length) (e.preventDefault(), enfocar(lista.some((j) => j.id === elegido) ? elegido : lista[0].id));
              if (e.key === "Escape") cambiarFiltro(categoria, "");
            }}
            placeholder="Buscar juego · 搜索游戏"
            aria-label="Buscar juego · 搜索游戏"
          />
          {consulta && (
            <button type="button" onClick={() => cambiarFiltro(categoria, "")} aria-label="Borrar · 清除">
              <XIcon size={16} />
            </button>
          )}
        </label>
      </div>

      {lista.length ? (
        <div
          ref={rejilla}
          className="hj-rejilla"
          role="group"
          aria-label="Catálogo de juegos · 全部游戏"
          onKeyDown={(e) => {
            if (moverA(e.key)) (e.preventDefault(), e.stopPropagation());
          }}
          onPointerLeave={() => clearTimeout(espera.current)}
        >
          {lista.map((j) => (
            <Link
              key={j.id}
              to={j.path}
              data-juego={j.id}
              className={`hj-ficha${j.id === elegido ? " is-on" : ""}`}
              tabIndex={j.id === (lista.some((x) => x.id === elegido) ? elegido : lista[0].id) ? 0 : -1}
              aria-label={`${j.name} · ${j.nameCn}`}
              aria-current={j.id === elegido || undefined}
              onPointerDown={(e) => {
                // Con el dedo: el primer toque elige; el segundo, sobre el ya elegido, juega
                dedo.current = e.pointerType !== "mouse" && j.id !== elegido;
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                clearTimeout(espera.current);
                espera.current = setTimeout(() => setElegido(j.id), 220);
              }}
              onFocus={() => !dedo.current && setElegido(j.id)}
              onClick={(e) => {
                if (dedo.current) {
                  dedo.current = false;
                  e.preventDefault();
                  setElegido(j.id);
                  return;
                }
                onJugar(j);
              }}
            >
              <span className="hj-ficha__arte">
                <Portada id={j.id} />
                <PlayIcon size={22} fill="currentColor" className="hj-ficha__jugar" aria-hidden="true" />
              </span>
              <b>{j.name}</b>
              <small lang="zh-Hans">{j.nameCn}</small>
            </Link>
          ))}
        </div>
      ) : (
        <div className="hh-vacio">
          <p>
            No hay juegos con «{consulta}». <span lang="zh-Hans">没有找到相关游戏。</span>
          </p>
          <button type="button" className="hh-boton" onClick={() => cambiarFiltro("todos", "")}>
            Ver todos · 查看全部
          </button>
        </div>
      )}
    </div>
  );
}
