import * as React from "react";
import { escribiendo } from "./comun.jsx";
import { BuscarJuego, Carta, CartaAzar, EscenarioJuego, Medallones, MundoJuego, SinJuegos, useCatalogo, useInclinaCartas, useSaltos } from "../juegos/PabellonJuegos.jsx";

// Centro de juegos en PC y tableta: a la izquierda, el juego elegido en su pedestal; a la derecha, los carteles de todos (en vertical, uno encima de otro). Las flechas mueven la elección y Enter juega; con el dedo, un toque elige y el segundo juega.
export function JuegosConsola({ juegos, categorias, niveles, recientes, delDia, buscarEn, onJugar, onAzar, tirando }) {
  const { categoria, setCategoria, consulta, setConsulta, filtrar, opciones, lista } = useCatalogo({ juegos, categorias, recientes, buscarEn });
  const [elegido, setElegido] = React.useState(() => (recientes[0] || delDia).id);
  const rejilla = React.useRef(null);
  const espera = React.useRef(0);
  const dedo = React.useRef(false);
  React.useEffect(() => () => clearTimeout(espera.current), []);
  useInclinaCartas(rejilla);
  const salto = useSaltos(tirando, lista);
  // De qué cartel sale el mundo nuevo
  const origen = () => {
    const r = rejilla.current?.querySelector(`[data-juego="${elegido}"]`)?.getBoundingClientRect();
    return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const juego = juegos.find((j) => j.id === elegido);
  const seguir = juego.id === recientes[0]?.id;
  const motivo = seguir ? { es: "Tu última partida", zh: "上次玩的" } : juego.id === delDia.id ? { es: "Juego del día", zh: "今日推荐" } : null;

  const cambiarFiltro = (cat, q) => {
    setCategoria(cat);
    setConsulta(q);
    const nueva = filtrar(cat, q);
    if (nueva.length && !nueva.some((j) => j.id === elegido)) setElegido(nueva[0].id);
  };
  const enfocar = (id) => rejilla.current?.querySelector(`[data-juego="${id}"]`)?.focus();
  const moverA = (tecla) => {
    const fichas = [...(rejilla.current?.querySelectorAll("[data-juego]") || [])];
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

  const alcanzable = lista.some((x) => x.id === elegido) ? elegido : lista[0]?.id;
  return (
    <div className="jc41 es-consola gm-no-adapt">
      <MundoJuego juego={juego} origen={origen} />
      <h1 className="jc41-oculto">Juegos <span lang="zh-Hans">游戏</span></h1>
      <div className="jc41-dos">
        <EscenarioJuego juego={juego} motivo={motivo} seguir={seguir} niveles={niveles} onJugar={onJugar} onAzar={onAzar} tirando={tirando} />
        <section className="jc41-catalogo" aria-label="Catálogo de juegos · 全部游戏">
          <div className="jc41-cab">
            <Medallones opciones={opciones} valor={categoria} onCambiar={(c) => cambiarFiltro(c, consulta)} />
            <BuscarJuego
              valor={consulta}
              onCambiar={(q) => cambiarFiltro("todos", q)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && lista.length) (e.preventDefault(), enfocar(alcanzable));
                if (e.key === "Escape") cambiarFiltro("todos", "");
              }}
            />
          </div>
          {lista.length ? (
            <div
              ref={rejilla}
              className="jc41-cartas"
              data-pocas={lista.length < 7 || undefined}
              role="group"
              aria-label="Juegos · 游戏"
              onKeyDown={(e) => {
                if (moverA(e.key)) (e.preventDefault(), e.stopPropagation());
              }}
              onPointerLeave={() => clearTimeout(espera.current)}
            >
              {lista.map((j, i) => (
                <Carta
                  key={j.id}
                  juego={j}
                  i={i}
                  elegido={j.id === elegido}
                  salto={j.id === salto}
                  tabIndex={j.id === alcanzable ? 0 : -1}
                  aria-current={j.id === elegido || undefined}
                  onPointerDown={(e) => {
                    // Con el dedo: el primer toque elige; el segundo, sobre el ya elegido, juega
                    dedo.current = e.pointerType !== "mouse" && j.id !== elegido;
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    clearTimeout(espera.current);
                    espera.current = setTimeout(() => setElegido(j.id), 260);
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
                />
              ))}
              {lista.length === juegos.length && <CartaAzar i={lista.length} onAzar={onAzar} tirando={tirando} />}
            </div>
          ) : (
            <SinJuegos consulta={consulta} onTodos={() => cambiarFiltro("todos", "")} />
          )}
        </section>
      </div>
    </div>
  );
}
