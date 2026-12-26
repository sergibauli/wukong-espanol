import * as React from "react";
import { sinMovimiento } from "../herramientas/comun.jsx";
import { BuscarJuego, Carta, CartaAzar, EscenarioJuego, Medallones, MundoJuego, SinJuegos, useCatalogo, useSaltos } from "../juegos/PabellonJuegos.jsx";

// Centro de juegos en el teléfono: arriba el destacado en su pedestal (se desliza al siguiente) y debajo los carteles de todos; un toque entra.
const MOTIVOS = {
  dia: { es: "Juego del día", zh: "今日推荐" },
  ultimo: { es: "Tu última partida", zh: "上次玩的" },
  jugado: { es: "Jugado hace poco", zh: "最近玩过" },
  nuevo: { es: "Para probar", zh: "试一试" },
};

/** Hasta cinco: el del día, los últimos jugados y, si faltan, otros del catálogo sin jugar. */
function destacar(juegos, delDia, recientes) {
  const lista = [{ juego: delDia, motivo: "dia" }];
  const poner = (juego, motivo) => lista.length < 5 && !lista.some((d) => d.juego.id === juego.id) && lista.push({ juego, motivo });
  recientes.slice(0, 3).forEach((j, i) => poner(j, i ? "jugado" : "ultimo"));
  const desde = juegos.indexOf(delDia);
  for (let i = 1; i < juegos.length; i++) {
    const j = juegos[(desde + i * 4) % juegos.length]; // de cuatro en cuatro: salen categorías distintas
    if (!recientes.includes(j)) poner(j, "nuevo");
  }
  return lista;
}

export function JuegosApp({ juegos, categorias, niveles, recientes, delDia, buscarEn, onJugar, onAzar, tirando }) {
  const { categoria, setCategoria, consulta, setConsulta, opciones, lista } = useCatalogo({ juegos, categorias, recientes, buscarEn });
  const [destacados] = React.useState(() => destacar(juegos, delDia, recientes));
  const [i, setI] = React.useState(0);
  const salto = useSaltos(tirando, lista);
  const escena = React.useRef(null);
  const gesto = React.useRef(null);
  const { juego, motivo } = destacados[i];
  const ir = (n) => setI((n + destacados.length) % destacados.length);

  // El objeto y el texto siguen al dedo; al soltar pasa al siguiente o vuelve a su sitio. Un toque sobre el objeto lo pone en marcha.
  const correr = (x) => escena.current?.style.setProperty("--dx", `${x}px`);
  const alBajar = (e) => {
    if (e.button || e.target.closest("a, .jc41-acciones, .jc41-puntos")) return;
    gesto.current = { x: e.clientX, y: e.clientY, id: e.pointerId, corre: false };
  };
  const alMover = (e) => {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (!g.corre && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - g.y)) {
      g.corre = true;
      escena.current.setPointerCapture?.(e.pointerId);
      escena.current.classList.add("is-corriendo");
    }
    if (g.corre && !sinMovimiento()) correr(dx * 0.6);
  };
  const alSoltar = (e) => {
    const g = gesto.current;
    gesto.current = null;
    if (!g || !escena.current) return;
    escena.current.classList.remove("is-corriendo");
    correr(0);
    if (e.type !== "pointerup") return;
    const dx = e.clientX - g.x;
    if (g.corre) Math.abs(dx) > 48 && ir(i + (dx < 0 ? 1 : -1));
    if (g.corre) escena.current.dataset.arrastre = "1"; // al soltar tras deslizar, el toque no cuenta
    setTimeout(() => escena.current && delete escena.current.dataset.arrastre, 60);
  };

  return (
    <div className="jc41 es-app gm-no-adapt">
      <MundoJuego juego={juego} />
      <h1 className="jc41-oculto">Juegos <span lang="zh-Hans">游戏</span></h1>
      {!consulta.trim() && (
        <div ref={escena} className="jc41-desliza" data-no-section-swipe onClickCapture={(e) => escena.current?.dataset.arrastre && (e.preventDefault(), e.stopPropagation())} onPointerDown={alBajar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar}>
          <EscenarioJuego juego={juego} motivo={MOTIVOS[motivo]} niveles={niveles} onJugar={onJugar} onAzar={onAzar} tirando={tirando}>
            <div className="jc41-puntos" role="group" aria-label="Destacados · 推荐" onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); ir(i + d); } }}>
              {destacados.map((d, n) => (
                <button key={d.juego.id} type="button" className={n === i ? "is-on" : ""} aria-current={n === i || undefined} aria-label={`${d.juego.name} · ${d.juego.nameCn}`} onClick={() => ir(n)} />
              ))}
            </div>
          </EscenarioJuego>
        </div>
      )}
      <section className="jc41-catalogo" aria-label="Todos los juegos · 全部游戏">
        <div className="jc41-cab" data-no-section-swipe>
          <BuscarJuego valor={consulta} onCambiar={(q) => { setConsulta(q); setCategoria("todos"); }} />
          <Medallones opciones={opciones} valor={categoria} onCambiar={setCategoria} />
        </div>
        {lista.length ? (
          <div className="jc41-cartas">
            {lista.map((j, n) => (
              <Carta key={j.id} i={n} juego={j} salto={j.id === salto} onClick={() => onJugar(j)} />
            ))}
            {lista.length === juegos.length && <CartaAzar i={lista.length} onAzar={onAzar} tirando={tirando} />}
          </div>
        ) : (
          <SinJuegos consulta={consulta} onTodos={() => setConsulta("")} />
        )}
      </section>
    </div>
  );
}
