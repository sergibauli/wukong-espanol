import * as React from "react";
import { sinMovimiento } from "../herramientas/comun.jsx";
import { BuscarJuego, EscenarioJuego, Hueco, HuecoAzar, SinJuegos, Tablillas, useCatalogo } from "../juegos/PabellonJuegos.jsx";

// Pabellón de juegos en el teléfono: el destacado llena la pantalla (se desliza al siguiente) y debajo está el mueble con todos.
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
  const escena = React.useRef(null);
  const gesto = React.useRef(null);
  const { juego, motivo } = destacados[i];
  const ir = (n) => setI((n + destacados.length) % destacados.length);

  // El objeto y el texto siguen al dedo; al soltar pasa al siguiente o vuelve a su sitio. Un toque sobre el objeto lo pone en marcha.
  const correr = (x) => escena.current?.style.setProperty("--dx", `${x}px`);
  const alBajar = (e) => {
    if (e.button || e.target.closest("a, .jp34-esc__acciones, .jp34-puntos")) return;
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
    else if (Math.hypot(dx, e.clientY - g.y) < 8 && e.target.closest(".jp34-puerta")) escena.current.querySelector(".jp34-obj")?.click();
  };

  return (
    <div className="jp34-hub es-app gm-no-adapt">
      <h1 className="jp34-oculto">Juegos <span lang="zh-Hans">游戏</span></h1>
      {!consulta.trim() && (
        <div ref={escena} className="jp34-desliza" data-no-section-swipe onPointerDown={alBajar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar}>
          <EscenarioJuego juego={juego} motivo={MOTIVOS[motivo]} niveles={niveles} onJugar={onJugar} onAzar={onAzar} tirando={tirando}>
            <div className="jp34-puntos" role="group" aria-label="Destacados · 推荐" onKeyDown={(e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); ir(i + d); } }}>
              {destacados.map((d, n) => (
                <button key={d.juego.id} type="button" className={n === i ? "is-on" : ""} aria-current={n === i || undefined} aria-label={`${d.juego.name} · ${d.juego.nameCn}`} onClick={() => ir(n)} />
              ))}
            </div>
          </EscenarioJuego>
        </div>
      )}
      <section className="jp34-mueble" aria-label="Todos los juegos · 全部游戏">
        <div className="jp34-mueble__cab" data-no-section-swipe>
          <BuscarJuego valor={consulta} onCambiar={(q) => { setConsulta(q); setCategoria("todos"); }} />
          <Tablillas opciones={opciones} valor={categoria} onCambiar={setCategoria} />
        </div>
        {lista.length ? (
          <div className="jp34-mueble__huecos">
            {lista.map((j) => (
              <Hueco key={j.id} juego={j} onClick={() => onJugar(j)} />
            ))}
            {lista.length === juegos.length && <HuecoAzar onAzar={onAzar} tirando={tirando} />}
          </div>
        ) : (
          <SinJuegos consulta={consulta} onTodos={() => setConsulta("")} />
        )}
      </section>
    </div>
  );
}
