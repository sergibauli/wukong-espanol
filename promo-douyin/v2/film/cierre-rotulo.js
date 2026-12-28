// El rótulo nuevo del cierre, solo, sobre negro (0–1 s) y sobre blanco (1–2 s): de ahí sale su transparencia (herramientas/cierre-sin-web.py).
// Con ?titulo=1 sale solo «悟空西语», que en el cierre pasa por encima del rótulo.
// Mismo dibujo, tamaño, sitio y entrada que «frase» en resto.js; aparece en el fotograma 149 del cierre.
import * as M from "./motor.js"; const { THREE, texto, rotulo, reb, tr, lim, mez } = M;
const TEXTO = new URLSearchParams(location.search).get("viejo") ? "*微信扫码*，立即咨询" : "感兴趣？*微信扫码联系*";
const TIT = new URLSearchParams(location.search).get("titulo");
export const FIN = 2;
export const ESCENAS = [{ id: "rotulo", ini: 0, fin: FIN, mundo: "nubes",
  monta(E) { E.fo = new THREE.Mesh(new THREE.PlaneGeometry(40, 60), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform float k;void main(){gl_FragColor=vec4(vec3(k),1.);}" })); E.fo.renderOrder = -300; E.g.add(E.fo); const r = (E.r = rotulo(TEXTO, { alto: 0.56 })); r.position.set(-0.35, 4.35, 0.2); E.k = Math.min(1, 8.6 / r.w); E.tx.add(r); if (TIT) { r.visible = false; const t = (E.t = texto("悟空*西语*", { alto: 2.3, brillo: false })); t.scale.setScalar(Math.min(1, 8.6 / t.ancho)); t.position.set(-0.35, 6.1, 0); E.tx.add(t); } },
  pinta(E, t) { if (TIT) { E.t.entra(9); E.t.letras.forEach((L) => { L.rotation.set(0, 0, 0); L.position.z = 0; L.scale.setScalar(1); L.visible = true; }); E.t.brillo(-99); } Object.assign(E.v, { crudo: true, luz: 0, foco: 0, rayos: 0, glow: 0, vin: 0, umbral: 0.95, zoom: 0, flash: 0 }); E.fo.material.uniforms.k.value = t >= 1 ? 1 : 0; const u = (t % 1) + 0.5 / 30, p = reb(tr(u, 0, 0.4)); E.r.scale.setScalar(E.k * mez(0.8, 1, p)); E.r.alfa(lim(u / 0.1)); } }];
