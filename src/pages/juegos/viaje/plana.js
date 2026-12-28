// v34 · Viaje del Rey Mono sin WebGL: mismas órdenes que la montaña 3D (montana.js), sobre el tablero plano.
import { sinMovimiento } from "../tablero/mesa3d.js";

const espera = (ms) => new Promise((ok) => setTimeout(ok, sinMovimiento() ? Math.min(ms, 60) : ms));
export class Plana {
  constructor(pintar) { this.pintar = pintar; this.fichas = []; this.palabras = []; this.plana = true; this.altura = 0; }
  ponerFichas(jugadores) { this.fichas = jugadores.map((j) => ({ s: j.pos || 0, color: j.color, mono: j.color === "oro" })); this.palabras = []; this.valor = null; this.pintar(); }
  async andar(i, camino, { ms = 300, alPisar } = {}) { for (let k = 0; k < camino.length; k++) { this.fichas[i].s = camino[k]; this.luces = camino.slice(0, k + 1); this.pintar(); await espera(ms); alPisar?.(camino[k], k); } this.luces = []; this.pintar(); }
  async volar(i, destino) { this.fichas[i].s = destino; this.pintar(); await espera(700); }
  hundir(i, si) { this.fichas[i].hunde = si; this.pintar(); }
  escudo(i, si) { this.fichas[i].escudo = si; this.pintar(); }
  objetivo(s) { this.destino = s; this.pintar(); }
  leer() {}
  tapar() {}
  mostrarDado() { this.valor = null; this.pintar(); }
  async lanzar(valor, _f, alGolpe) { await espera(450); alGolpe?.(0); this.valor = valor; this.pintar(); }
  async pergamino(i, es, zh) { this.palabras = [{ es, zh }, ...this.palabras]; this.pintar(); }
  async casilla(_tipo, _i, alEstallar) { if (typeof alEstallar === "function") alEstallar(); }
  async congelar() {}
  async cambiar(i, k) { const a = this.fichas[i].s; this.fichas[i].s = this.fichas[k].s; this.fichas[k].s = a; this.pintar(); await espera(500); }
  aparecer(i, a) { this.fichas[i].s = a; this.pintar(); }
  async tragar(i, a) { this.fichas[i].s = a; this.pintar(); await espera(400); }
  async colgar() {}
  async choque(_i, _o, alGolpe) { alGolpe?.(); }
  async viento(_s, { alGolpe, alRugir } = {}) { alRugir?.(); alGolpe?.(); await espera(300); }
  async celebrar() { await espera(300); }
  dondeFicha() { return null; }
  dondeDado() { return null; }
}
for (const n of ["arena", "cerrarAgujero", "limpiarArena", "ponerDado", "fijarDado", "enfrentar", "premiar", "ponerLibre", "general", "seguir", "mirar", "recolocar", "arrastrar", "sacudir", "pose", "postura", "arder", "onda", "destello", "pilar", "agitar", "ocultarDado", "limpiarPergaminos", "destruir", "gesto", "cortar", "bajada", "asomarse", "senda", "romperNubes", "despertar", "soplar"]) Plana.prototype[n] = () => {};
