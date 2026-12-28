// v77 · La foto del valle: en un equipo lento, mientras rueda el dado en la torre, la montaña (quieta y a oscuras detrás del dragón) no se repinta entera en cada fotograma. Se guarda tal cual sale en el lienzo y encima van el dragón, su aliento y el dado, siempre al día.
import { FramebufferTexture, LinearFilter, Matrix4, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from "three";

const CADA = 12; // fotogramas que dura una foto: pintar el valle cuesta más que todo lo demás junto, y hacerlo a menudo daba un ritmo a saltos
export class Foto {
  constructor(mesa) {
    this.mesa = mesa; this.tam = new Vector2(); this.vista = new Matrix4(); this.paso = new Vector3(); this.n = 0; this.camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.cuadro = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ gl_FragColor = texture2D(t, v + d); }", uniforms: { t: { value: null }, d: { value: new Vector2() } }, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false })); this.cuadro.frustumCulled = false;
  }
  olvidar() { this.hay = false; }
  /** ¿Sigue la cámara donde estaba? El temblor de los golpes la corre un poco sin girarla: entonces basta con correr la foto. `lejos`: a qué distancia está lo que se mira. */
  sirve(c, lejos) {
    const a = this.vista.elements, b = c.matrixWorld.elements; for (let i = 0; i < 12; i++) if (Math.abs(a[i] - b[i]) > 1e-4) return false;
    const p = this.paso.set(b[12] - a[12], b[13] - a[13], b[14] - a[14]); if (p.length() > 0.35) return false; const x = p.x * a[0] + p.y * a[1] + p.z * a[2], y = p.x * a[4] + p.y * a[5] + p.z * a[6], alto = 2 * lejos * Math.tan((c.fov * Math.PI) / 360); this.cuadro.material.uniforms.d.value.set(x / (alto * c.aspect), y / alto); return true;
  }
  /** Pinta la escena como `pinta(escena, camara)`, pero con el valle de la foto si la cámara no se ha movido. */
  pintar(pinta, lejos = 14) {
    const { mesa: m } = this, r = m.renderer, c = m.camara, t = r.getDrawingBufferSize(new Vector2()), limpia = r.autoClear, sombra = r.shadowMap.autoUpdate; c.updateMatrixWorld(); const quieta = this.hay && t.equals(this.tam) && this.sirve(c, lejos);
    if (!quieta || ++this.n >= CADA) {
      if (!this.textura || !t.equals(this.tam)) { this.textura?.dispose(); this.textura = new FramebufferTexture(t.x, t.y); this.textura.minFilter = this.textura.magFilter = LinearFilter; this.cuadro.material.uniforms.t.value = this.textura; this.tam.copy(t); }
      const ven = c.children.filter((o) => o.visible); for (const o of ven) o.visible = false; try { pinta(m.escena, c); } finally { for (const o of ven) o.visible = true; } r.copyFramebufferToTexture(this.textura); this.vista.copy(c.matrixWorld); this.n = 0; this.hay = true;
    } else pinta(this.cuadro, this.camara);
    m.mundo.visible = false; r.autoClear = false; r.shadowMap.autoUpdate = false; try { r.clearDepth(); pinta(m.escena, c); } finally { m.mundo.visible = true; r.autoClear = limpia; r.shadowMap.autoUpdate = sombra; }
  }
  /** Deja listo su sombreador antes de la primera tirada. */
  estrenar() { const r = this.mesa.renderer, limpia = r.autoClear; r.autoClear = false; r.setScissorTest(true); r.setScissor(0, 0, 1, 1); r.render(this.cuadro, this.camara); r.setScissorTest(false); r.setScissor(0, 0, this.mesa.w, this.mesa.h); r.autoClear = limpia; }
  soltar() { this.textura?.dispose(); this.cuadro.geometry.dispose(); this.cuadro.material.dispose(); }
}
