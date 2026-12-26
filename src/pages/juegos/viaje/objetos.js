// v43 · Viaje del Rey Mono · los objetos de las casillas especiales: ilustraciones del dueño de la app en un solo atlas de 4 × 3,
// siempre de cara a la cámara y en un único dibujado. Cada una se balancea o flota según lo que es, y la sombra la une al suelo.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader, Vector2 } from "three";
// Celda del atlas, alto del dibujo dentro de la celda, alto en el mundo y cuánto flota
const DIBUJO = {
  cofre: [0, 0.797, 0.92], abierto: [1, 0.963, 1.18], reto: [2, 0.977, 1.42], espejo: [3, 0.977, 1.42, 0.16], pagoda: [4, 0.977, 1.95],
  melocoton: [5, 0.932, 1.0, 0.5], pozo: [6, 0.977, 1.4], linterna: [7, 0.977, 1.22, 0.42], hechizo: [8, 0.977, 1.24, 0.22], puente: [9, 0.666, 1.12], viento: [10, 0.977, 1.4], laberinto: [11, 0.977, 1.5],
};
const LADOS = [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]];

/** `puestos`: [{ s, tipo, p (Vector3 del suelo), e (escala) }]. */
export class Objetos {
  constructor(mundo, puestos, { base, alCargar, movil }) {
    this.puestos = puestos.filter((o) => DIBUJO[o.tipo]); const n = this.puestos.length;
    this.u = { der: { value: new Vector2(1, 0) }, reloj: { value: 0 } };
    const g = this.g = new BufferGeometry(), idx = [], pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), esq = new Float32Array(n * 16), suelo = new Float32Array(n * 8);
    this.puestos.forEach((o, i) => { idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); for (let k = 0; k < 4; k++) { o.p.toArray(pos, (i * 4 + k) * 3); suelo.set(LADOS[k], (i * 4 + k) * 2); } });
    g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("uv", this.uv = new BufferAttribute(uv, 2)); g.setAttribute("aE", this.esq = new BufferAttribute(esq, 4)); g.setIndex(idx);
    this.puestos.forEach((o, i) => this.cara(i, o.tipo));
    const mapa = this.mapa = new TextureLoader().load(`${base}juegos/viaje/objetos.webp`, alCargar); mapa.colorSpace = SRGBColorSpace; mapa.minFilter = LinearMipmapLinearFilter; mapa.anisotropy = movil ? 2 : 6;
    this.material = new MeshBasicMaterial({ map: mapa, transparent: true, alphaTest: 0.02, side: DoubleSide, toneMapped: false, depthWrite: false });
    // aE: lado, alto, cuánto flota, fase. Se adelanta un poco en profundidad para que la pared curva no lo corte
    this.material.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u); s.vertexShader = `attribute vec4 aE; uniform vec2 der; uniform float reloj;\n${s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
  { float flota = step(.01, aE.z), gi = sin(reloj * 1.3 + aE.w) * mix(.006, .05, flota), y = aE.y; vec2 q = vec2(aE.x * cos(gi) - y * sin(gi), aE.x * sin(gi) + y * cos(gi));
    transformed += vec3(der.x * q.x, q.y + aE.z + flota * sin(reloj * 1.1 + aE.w * 2.) * .05, der.y * q.x); }`).replace("#include <project_vertex>", "#include <project_vertex>\n  vec4 oP = projectionMatrix * (mvPosition + vec4(0., 0., .5, 0.)); gl_Position.z = oP.z / oP.w * gl_Position.w;")}`; };
    this.o = new Mesh(g, this.material); this.o.frustumCulled = false; this.o.renderOrder = 1; mundo.add(this.o);
    // Sombra de contacto: una mancha suave tumbada bajo cada objeto
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), d = x.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, "rgba(24,10,20,.62)"); d.addColorStop(0.55, "rgba(24,10,20,.3)"); d.addColorStop(1, "rgba(24,10,20,0)"); x.fillStyle = d; x.fillRect(0, 0, 64, 64);
    const sg = new BufferGeometry(), sp = new Float32Array(n * 12), su = new Float32Array(n * 8);
    this.puestos.forEach((o, i) => LADOS.forEach(([a, b], k) => { const r = (o.tipo === "pagoda" || o.tipo === "puente" ? 1.35 : 1.1) * o.e; sp.set([o.p.x + a * r, o.p.y + 0.02, o.p.z + (b - 0.5) * r], (i * 4 + k) * 3); su.set([a + 0.5, b], (i * 4 + k) * 2); }));
    sg.setAttribute("position", new BufferAttribute(sp, 3)); sg.setAttribute("uv", new BufferAttribute(su, 2)); sg.setIndex(idx);
    this.sombra = new Mesh(sg, new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.sombra.frustumCulled = false; mundo.add(this.sombra);
  }
  /** Pone en el puesto `i` el dibujo `tipo`. */
  cara(i, tipo) {
    const o = this.puestos[i], [celda, lleno, alto, flota = 0] = DIBUJO[tipo], lado = (alto * o.e) / lleno, cx = celda % 4, cy = Math.floor(celda / 4), m = 0.004;
    LADOS.forEach(([a, b], k) => { const j = i * 4 + k; this.uv.setXY(j, (cx + a + 0.5) / 4 + (a < 0 ? m : -m), 1 - (cy + 1 - b) / 3 + (b ? -m : m)); this.esq.setXYZW(j, a * lado, b * lado - lado * 0.012, flota * o.e, o.s * 1.7); });
    this.uv.needsUpdate = this.esq.needsUpdate = true;
  }
  /** El cofre de la casilla `s` se abre; sin casilla, se cierran todos. */
  abrir(s) { this.puestos.forEach((o, i) => { if (o.tipo === "cofre" && (s == null || o.s === s)) this.cara(i, s == null ? "cofre" : "abierto"); }); }
  girar(fi, t) { this.u.der.value.set(-Math.sin(fi), -Math.cos(fi)); this.u.reloj.value = t; }
  luz(k, tinte) { this.material.color.setScalar(k); if (tinte) this.material.color.multiply((this.c ||= new Color()).copy(tinte)); }
  soltar() { for (const o of [this.o, this.sombra]) { o.removeFromParent(); o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }
}
