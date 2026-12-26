// v41 · Viaje del Rey Mono · grullas en 3D: cuerpo, cuello, patas y dos alas con tres articulaciones que baten en el sombreador.
import { BufferAttribute, BufferGeometry, DoubleSide, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Vector3 } from "three";

const TAU = Math.PI * 2;
function forma() { // vuela hacia +x
  const p = [], c = [], a = [], ix = [], BL = [1, 1, 1], NE = [0.07, 0.08, 0.13];
  const tubo = (l, color) => { const N = 8, o = p.length / 3; for (const [x, y, r, k] of l) for (let i = 0; i <= N; i++) { const t = (i / N) * TAU; p.push(x, y + Math.cos(t) * r, Math.sin(t) * r); c.push(...(k || color)); a.push(0); } for (let j = 0; j < l.length - 1; j++) for (let i = 0; i < N; i++) { const q = o + j * (N + 1) + i; ix.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); } };
  tubo([[-0.42, 0.03, 0.005], [-0.3, 0.02, 0.055], [-0.08, 0, 0.105], [0.12, 0, 0.1], [0.27, 0.02, 0.05], [0.33, 0.03, 0.032]], BL); tubo([[0.33, 0.03, 0.032, NE], [0.5, 0.05, 0.022, NE], [0.66, 0.065, 0.024, BL], [0.72, 0.07, 0.036, BL], [0.77, 0.075, 0.03, [0.85, 0.08, 0.1]], [0.8, 0.07, 0.012, [0.75, 0.65, 0.4]], [0.93, 0.06, 0.002, [0.75, 0.65, 0.4]]], BL); tubo([[-0.38, 0.01, 0.012], [-0.85, -0.03, 0.006]], NE);
  for (const s of [-1, 1]) { const N = 12, o = p.length / 3; for (let i = 0; i <= N; i++) { const k = i / N, z = s * (0.06 + k * 0.92), del = 0.17 + Math.sin(k * 2.4) * 0.09 - k ** 3 * 0.18, an = 0.36 * (1 - k ** 3) ** 0.7 + 0.05; for (let j = 0; j <= 4; j++) { const m = j / 4, pluma = m > 0.9 ? (i % 2) * 0.05 : 0; p.push(del - an * m - pluma, 0.05 + Math.sin(m * Math.PI) * 0.02, z); c.push(...(m > 0.62 && k > 0.05 ? NE : k > 0.88 ? NE : BL)); a.push(k); } } for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const q = o + i * 5 + j; ix.push(q, q + 1, q + 5, q + 1, q + 6, q + 5); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3)); g.setAttribute("ala", new BufferAttribute(new Float32Array(a), 1)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export class Grullas {
  constructor(mundo, n = 7) {
    this.n = n; this.t = { value: 0 }; const g = forma(), f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = i * 0.75; g.setAttribute("fase", new InstancedBufferAttribute(f, 1));
    this.mat = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.75, fog: false, emissive: "#fff1e6", emissiveIntensity: 0.34 });
    this.mat.onBeforeCompile = (s) => { s.uniforms.gT = this.t; s.vertexShader = `attribute float ala, fase; uniform float gT;\n${s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      float plan = smoothstep(-.2, .5, sin(gT * .45 + fase * .5)), w = gT * 5.2 - fase, am = mix(.16, .72, plan), k1 = min(ala, .45), k2 = max(0., ala - .45), a1 = sin(w) * am + .12, a2 = a1 + sin(w - .9) * am * .8 - .1; // aletean y planean
      if (ala > 0.) { float z0 = sign(position.z), l1 = .06 + k1 * .92, l2 = k2 * .92; transformed.z = z0 * (l1 * cos(a1) + l2 * cos(a2)); transformed.y += l1 * sin(a1) + l2 * sin(a2); }
      transformed.y -= sin(w) * am * .07;`)}`; };
    this.o = new InstancedMesh(g, this.mat, n); this.o.frustumCulled = false; mundo.add(this.o); this.M = new Matrix4(); this.x = new Vector3(); this.y = new Vector3(); this.z = new Vector3();
  }
  /** `d`: rumbo · `inc`: cuánto se ladean. */
  poner(i, p, d, inc, e) { this.x.copy(d).normalize(); this.z.set(-this.x.z, 0, this.x.x).normalize(); this.y.crossVectors(this.z, this.x); this.z.addScaledVector(this.y, inc).normalize(); this.y.crossVectors(this.z, this.x); this.x.multiplyScalar(e); this.y.multiplyScalar(e); this.z.multiplyScalar(e); this.M.makeBasis(this.x, this.y, this.z).setPosition(p); this.o.setMatrixAt(i, this.M); }
  listo(t) { this.t.value = t; this.o.instanceMatrix.needsUpdate = true; }
  soltar() { this.o.removeFromParent(); this.o.geometry.dispose(); this.o.dispose(); this.mat.dispose(); }
}
