import * as React from "react";
import { Link } from "react-router";
import { SearchIcon, XIcon, Dice5Icon, ClockIcon, PlayIcon } from "lucide-react";
import { Portada } from "../../pages/juegos/PortadasJuegos.jsx";

// Juegos en la app: estilo tienda de apps. Carrusel «Destacados» (juego del día y los últimos jugados),
// chips de categoría y rejilla de tarjetas (2 columnas en el teléfono, 3–4 en tableta).
function Icono({ game, tonos, grande = false }) {
  const Ic = game.icon;
  return (
    <span className={`apj-icono ${grande ? "grande" : ""}`} style={{ background: tonos[game.tono] || tonos.laca }} aria-hidden="true">
      {Ic ? <Ic size={grande ? 26 : 22} strokeWidth={2.4} /> : <b translate="no">{game.sello}</b>}
    </span>
  );
}

export function JuegosApp({ games, categorias, contar, categoria, onCategoria, query, onQuery, featured, recent, tonos, onJugar, onAzar }) {
  const destacados = [featured, ...recent.filter((g) => g.id !== featured.id)].slice(0, 5);
  const filtrando = categoria !== "todos" || query.trim();
  return (
    <div className="apj ap-superficie">
      <header className="apu-cab">
        <div className="apu-cab__fila">
          <h1 className="ap-titulo-l">
            Juegos <span lang="zh">游戏</span>
          </h1>
          <button type="button" className="ap-chip ap-chip--tono apj-azar" onClick={onAzar}>
            <Dice5Icon size={16} /> Partida rápida
          </button>
        </div>
        <label className="ap-buscar">
          <SearchIcon size={20} aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Buscar juego · 搜索游戏" aria-label="Buscar juego · 搜索游戏" enterKeyHint="search" />
          {query && (
            <button type="button" onClick={() => onQuery("")} aria-label="Borrar · 清除">
              <XIcon size={20} />
            </button>
          )}
        </label>
      </header>

      {!filtrando && (
        <section className="apj-dest" aria-label="Destacados · 推荐">
          <h2 className="ap-titulo-m apj-sec">
            Destacados <span lang="zh">推荐</span>
          </h2>
          <div className="apj-carrusel">
            {destacados.map((game, i) => (
              <Link key={game.id} to={game.path} onClick={() => onJugar(game)} className="apj-dest__carta" aria-label={`${game.name} · ${game.nameCn}`}>
                <span className="apj-dest__arte">
                  <Portada id={game.id} />
                  <span className="apj-dest__marca">{i === 0 ? "Juego del día · 今日推荐" : "Jugado · 玩过"}</span>
                </span>
                <span className="apj-dest__pie">
                  <Icono game={game} tonos={tonos} />
                  <span className="apj-txt">
                    <b>{game.name}</b>
                    <small lang="zh">{game.nameCn}</small>
                  </span>
                  <span className="apj-jugar">
                    <PlayIcon size={14} fill="currentColor" /> Jugar
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav className="ap-chips apj-cats" aria-label="Categorías · 分类">
        {categorias.map((cat) => (
          <button key={cat.key} type="button" className={`ap-chip ap-chip--filtro ${categoria === cat.key ? "on" : ""}`} aria-pressed={categoria === cat.key} onClick={() => onCategoria(cat.key)}>
            {cat.es} <small lang="zh">{cat.zh}</small> <small>{contar(cat.key)}</small>
          </button>
        ))}
      </nav>

      {games.length ? (
        <ul className="apj-rejilla">
          {games.map((game) => (
            <li key={game.id}>
              <Link to={game.path} onClick={() => onJugar(game)} className="apj-carta" aria-label={`${game.name} · ${game.nameCn}`}>
                <span className="apj-carta__arte">
                  <Portada id={game.id} className="is-mini" />
                </span>
                <span className="apj-carta__cuerpo">
                  <Icono game={game} tonos={tonos} />
                  <span className="apj-txt">
                    <b>{game.name}</b>
                    <small lang="zh">{game.nameCn}</small>
                  </span>
                </span>
                <span className="apj-carta__tags">
                  <span>{game.habilidad.es}</span>
                  <span>
                    <ClockIcon size={12} /> {game.minutos}′
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ap-vacio">
          No hay juegos con «{query}» · <span lang="zh">没有找到相关游戏</span>
        </p>
      )}
    </div>
  );
}
