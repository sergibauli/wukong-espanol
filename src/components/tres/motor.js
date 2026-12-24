// v30 · Motor compartido: UN solo WebGLRenderer (y un solo contexto) para todos los objetos 3D de la pantalla.
// Cada objeto se pinta en este lienzo oculto y se copia a su propio <canvas> 2D: montar otro objeto no gasta contextos,
// y si el sistema retira el contexto WebGL el último fotograma se queda a la vista en vez de un hueco negro.
import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, PCFShadowMap, PMREMGenerator,
  PlaneGeometry, Scene, SphereGeometry, SRGBColorSpace, WebGLRenderer,
} from "three";
import { esMovilLigero, pedirLatido, soltarLatido } from "../../lib/latido.js";

// Estudio de fotografía de joyería: sala oscura y cálida con ventanas de luz. El oro solo parece oro si refleja contraste.
function escenaEstudio() {
  const s = new Scene();
  const sala = new Mesh(new SphereGeometry(20, 32, 20), new MeshBasicMaterial({ side: BackSide, vertexColors: false }));
  sala.material.color.setRGB(0.09, 0.055, 0.04);
  s.add(sala);
  const luz = (w, h, x, y, z, r, g, b) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ side: 2 }));
    m.material.color = new Color().setRGB(r, g, b);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  luz(9, 5, -5, 10, 7, 11, 9.6, 7.8); // principal, arriba a la izquierda
  luz(2.2, 12, -13, 1, 5, 6, 4.9, 3.7); // tira lateral
  luz(1.6, 10, 12, 3, 6, 4.2, 4.4, 5); // filo frío a la derecha
  luz(16, 3, 0, 13, -7, 5, 4.4, 3.6); // contra
  luz(10, 6, 3, -9, 7, 0.95, 0.4, 0.2); // rebote de laca desde la mesa
  luz(9, 5, -1.5, 5.4, 12, 3.4, 2.8, 2.1); // relleno frontal alto
  luz(12, 7, 2, -1.5, 14, 1.25, 0.95, 0.66); // y bajo, más oscuro: da degradado a las caras planas
  const suelo = new Mesh(new BoxGeometry(40, 0.2, 40), new MeshBasicMaterial());
  suelo.material.color.setRGB(0.05, 0.02, 0.014);
  suelo.position.y = -12;
  s.add(suelo);
  return s;
}

class Motor {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.renderer = new WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    const r = this.renderer;
    // Pedir el registro de cada sombreador obliga a esperar a la gráfica (hasta 1 s en un móvil): solo al desarrollar
    r.debug.checkShaderErrors = Boolean(import.meta.env.DEV);
    r.outputColorSpace = SRGBColorSpace;
    r.toneMapping = ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    r.setClearColor(0, 0);
    r.autoClear = true;
    r.info.autoReset = false;
    this.vistas = new Set();
    this.usos = 0;
    this.ancho = this.alto = 0;
    this.perdido = false;
    this.pintados = 0;
    this.msCpu = 0;
    this.cuadro = 0;
    this.antes = 0;
    this.toque = 0;
    this.ligero = esMovilLigero();
    this.entorno();
    this.alPerder = (e) => { e.preventDefault(); this.perdido = true; };
    this.alVolver = () => {
      this.perdido = false;
      this.entorno(true);
      for (const v of this.vistas) v.sucia = true;
      this.pedir();
    };
    this.alOcultar = () => { this.antes = 0; if (!document.hidden) this.pedir(); };
    this.canvas.addEventListener("webglcontextlost", this.alPerder);
    this.canvas.addEventListener("webglcontextrestored", this.alVolver);
    document.addEventListener("visibilitychange", this.alOcultar);
  }

  entorno(repetir) {
    if (!repetir) this.rtEntorno?.dispose();
    const p = new PMREMGenerator(this.renderer), s = escenaEstudio();
    this.rtEntorno = p.fromScene(s, 0.015, 0.1, 60);
    s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    p.dispose();
    for (const v of this.vistas) if (v.escena) v.escena.environment = this.rtEntorno.texture;
  }

  poner(v) { this.vistas.add(v); v.escena.environment = this.rtEntorno.texture; }
  quitar(v) { this.vistas.delete(v); }
  // Alguien lo pide (entrada, puntero, cambio de valores): a toda velocidad durante un rato
  pedir() {
    this.toque = performance.now();
    this.seguir(this.toque);
  }
  // Siguiente fotograma. En reposo (4 s sin que nadie lo toque), en el móvil y donde pintar cuesta más de medio fotograma,
  // va con el reloj común de los adornos
  seguir(t) {
    if (this.cuadro || this.perdido || document.hidden) return;
    if (t - this.toque > 4000 && (this.ligero || this.msCpu > 9)) pedirLatido(this.latido);
    else {
      soltarLatido(this.latido);
      this.cuadro = requestAnimationFrame(this.latido);
    }
  }

  latido = (t) => {
    this.cuadro = 0;
    if (this.perdido || document.hidden) return;
    // Tiempo real: en un equipo lento se saltan fotogramas, no se alarga la animación. Tope de 0,2 s, que evita el brinco
    // al volver a la pestaña y mantiene estables las escenas que suman velocidad × dt sin partir el paso.
    const dt = this.antes ? Math.min(0.2, (t - this.antes) / 1000) : 1 / 60;
    let sigue = false;
    for (const v of this.vistas) {
      if (!v.visible) continue;
      const vivo = v.paso(dt);
      if (vivo || v.sucia) { v.sucia = false; this.pintar(v); }
      sigue = sigue || vivo;
    }
    this.antes = sigue ? t : 0;
    if (sigue) this.seguir(t);
  };

  pintar(v) {
    const w = v.canvas.width, h = v.canvas.height, r = this.renderer;
    if (!w || !h) return;
    const t0 = performance.now();
    if (w > this.ancho || h > this.alto) {
      this.ancho = Math.max(w, this.ancho);
      this.alto = Math.max(h, this.alto);
      r.setSize(this.ancho, this.alto, false);
    }
    r.info.reset();
    r.setViewport(0, 0, w, h);
    r.setScissor(0, 0, w, h);
    r.setScissorTest(true);
    r.render(v.escena, v.camara);
    v.ctx.clearRect(0, 0, w, h);
    v.ctx.drawImage(this.canvas, 0, this.alto - h, w, h, 0, 0, w, h);
    this.pintados++;
    this.msCpu = performance.now() - t0;
    v.datos = { llamadas: r.info.render.calls, triangulos: r.info.render.triangles, ms: this.msCpu };
    v.pintada?.();
  }

  destruir() {
    cancelAnimationFrame(this.cuadro);
    soltarLatido(this.latido);
    document.removeEventListener("visibilitychange", this.alOcultar);
    this.canvas.removeEventListener("webglcontextlost", this.alPerder);
    this.canvas.removeEventListener("webglcontextrestored", this.alVolver);
    this.rtEntorno.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

let motor = null, fin = 0;
export const contextos = { creados: 0, destruidos: 0 };
export function tomarMotor() {
  clearTimeout(fin);
  if (!motor) { motor = new Motor(); contextos.creados++; }
  motor.usos++;
  return motor;
}
export function soltarMotor() {
  if (--motor.usos > 0) return;
  // margen para no rehacer el contexto al pasar de una pantalla a otra
  fin = setTimeout(() => { motor.destruir(); motor = null; contextos.destruidos++; }, 5000);
}
export const verMotor = () => motor;

/** Libera geometrías, materiales, texturas y mapas de sombra de un árbol. */
export function limpiar(raiz) {
  const vistos = new Set();
  const fuera = (x) => { if (x && !vistos.has(x)) { vistos.add(x); x.dispose(); } };
  raiz.traverse((o) => {
    fuera(o.geometry);
    for (const m of [].concat(o.material || [], o.userData.materiales || [])) {
      for (const k in m) if (m[k]?.isTexture) fuera(m[k]);
      fuera(m);
    }
    if (o.isLight) o.dispose?.();
  });
}

/** Muelle amortiguado; devuelve true mientras se mueva. */
export function muelle(s, meta, dt, k = 90, c = 14) {
  const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-k * (s.x - meta) - c * s.v) * h;
    s.x += s.v * h;
  }
  if (Math.abs(s.x - meta) < 0.0006 && Math.abs(s.v) < 0.004) { s.x = meta; s.v = 0; return false; }
  return true;
}
export const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
export const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
