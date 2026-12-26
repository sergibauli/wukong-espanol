// v38 · Sopa de letras: lo que da profundidad al tablero. Los pilares bajo las fichas, los haces de luz que salen de los
// huecos, el paisaje en relieve del final y el resplandor (bloom) de todo lo que es luz.
import { BoxGeometry, CylinderGeometry, InstancedBufferAttribute, InstancedMesh, Object3D, ShaderMaterial } from "three";
import { SUMA } from "./marco3d.js";

/** Hondura del pozo bajo las fichas, en fichas */
export const HONDO = 3.4;
/** Capa de three en la que está lo que resplandece */
export const LUZ = 1;
const DIV = 4; // cada ficha se parte en 4 × 4 columnas al levantar el paisaje

/** Pilares: el canto se enciende hacia el fondo con la luz del pozo */
export function crearPilares(n, U) {
  const g = new BoxGeometry(0.86, HONDO, 0.86).translate(0, -HONDO / 2, 0), dato = new InstancedBufferAttribute(new Float32Array(n * n), 1);
  g.setAttribute("aLuz", dato);
  const m = new InstancedMesh(g, new ShaderMaterial({
    uniforms: U,
    vertexShader: "attribute float aLuz; varying float vH, vL, vC; varying vec3 vN; void main(){ vec4 p = instanceMatrix * vec4(position, 1.); vH = p.y; vL = aLuz; vC = max(abs(uv.x - .5), 0.) * 2.; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * p; }",
    fragmentShader: `uniform vec3 uEsmalte, uEsmalte2, uCalor, uPozo; uniform float uT; varying float vH, vL, vC; varying vec3 vN;
      void main(){ if (vH < -${HONDO.toFixed(1)}) discard; float h = clamp(-vH / ${HONDO.toFixed(1)}, 0., 1.), cara = .55 + .45 * abs(vN.z) + .2 * vN.x;
        vec3 c = mix(uEsmalte, uEsmalte2, h) * cara * (.30 + .5 * h);
        c += uPozo * (pow(h, 1.6) * 1.15 + .10) + uCalor * vL * (.25 + h);
        c += vec3(1., .74, .3) * smoothstep(.93, .97, vC) * .28;
        if (vN.y > .5) c = mix(uEsmalte, uEsmalte2, .5) * .5 + uCalor * vL * .5 + uPozo * h * .55;
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), n * n);
  m.frustumCulled = false;
  return { malla: m, dato };
}

/** Haces: un prisma de luz por hueco. poner(i, x, z, fuerza, alto) */
export function crearHaces(cuantos, calor) {
  const g = new CylinderGeometry(0.78, 0.6, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.5, 0), dato = new InstancedBufferAttribute(new Float32Array(cuantos), 1), o = new Object3D();
  g.setAttribute("aLuz", dato);
  const m = new InstancedMesh(g, new ShaderMaterial({
    ...SUMA, side: 2, uniforms: { uCalor: calor },
    vertexShader: "attribute float aLuz; varying float vL; varying vec2 vU; void main(){ vL = aLuz; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }",
    fragmentShader: "uniform vec3 uCalor; varying float vL; varying vec2 vU; void main(){ if (vL < .004) discard; float k = pow(1. - vU.y, 1.7) * vL; vec3 c = mix(uCalor, vec3(1., .95, .8), .35 * (1. - vU.y)) * k * .27; gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)), 0., 1.)); }",
  }), cuantos);
  m.frustumCulled = false; m.renderOrder = 6; m.layers.enable(LUZ);
  return { malla: m, poner(i, x, z, k, alto) { o.position.set(x, -0.6, z); o.scale.set(1, Math.max(0.01, alto), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); dato.setX(i, k); }, listo() { m.instanceMatrix.needsUpdate = dato.needsUpdate = true; } };
}

/** Altura de cada columna: lo cercano (abajo) y lo oscuro (montes, tejados, árboles) sube; el cielo y el agua quedan bajos */
function alturas(im, vista, M) {
  const c = document.createElement("canvas"); c.width = c.height = M;
  const x = c.getContext("2d", { willReadFrequently: true }), [u, v, w, h] = vista;
  x.imageSmoothingQuality = "high";
  x.drawImage(im, u * im.width, (1 - v - h) * im.height, w * im.width, h * im.height, 0, 0, M, M);
  const d = x.getImageData(0, 0, M, M).data, l = new Float32Array(M * M);
  for (let i = 0; i < l.length; i++) l[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.2) / 255;
  const media = l.reduce((a, b) => a + b, 0) / l.length;
  const orden = [...l].sort((a, b) => a - b), a = orden[Math.floor(l.length * 0.06)], b = orden[Math.floor(l.length * 0.92)], s = new Float32Array(M * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    let suma = 0, k = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const X = i + p, Y = j + q; if (X < 0 || Y < 0 || X >= M || Y >= M) continue; const e = p || q ? 0.5 : 2; suma += l[Y * M + X] * e; k += e; }
    s[j * M + i] = Math.pow(1 - Math.min(1, Math.max(0, (suma / k - a) / (b - a || 1))), 1.25);
  }
  s.brillo = Math.min(1.75, Math.max(1, 0.46 / media));
  return s;
}

/** El paisaje levantado en columnas. Al estallar, los cubos encogen antes de llegar a la cámara: pegados a ella taparían la pantalla. `uniforms`: uSube 0–1 · uIdo segundos desde que estalla */
export function crearRelieve(n, U, im, alto, D) {
  const M = n * DIV, N = M * M, g = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), sit = new Float32Array(N * 4), luz = new Float32Array(N), s = alturas(im, U.uVista.value.toArray(), M);
  for (let i = 0; i < N; i++) {
    const c = i % M, f = Math.floor(i / M);
    sit.set([(c + 0.5) / M, (f + 0.5) / M, s[i], ((i * 7919) % 997) / 997], i * 4);
    // sombra arrojada: se camina hacia el sol (arriba a la izquierda) y se mira si algo lo tapa
    let sombra = 0; for (let k = 1; k < 9; k++) { const X = c - k, Y = f - k; if (X < 0 || Y < 0) break; sombra = Math.max(sombra, s[Y * M + X] - s[i] - k * 0.055); }
    luz[i] = 1 - Math.min(0.62, sombra * 3);
  }
  g.setAttribute("aSit", new InstancedBufferAttribute(sit, 4)); g.setAttribute("aSol", new InstancedBufferAttribute(luz, 1));
  // los paisajes de noche se aclaran para que el relieve se lea
  const uniforms = { ...U, uBrillo: { value: s.brillo }, uSube: { value: 0 }, uIdo: { value: -1 } };
  const m = new InstancedMesh(g, new ShaderMaterial({
    uniforms,
    vertexShader: `attribute vec4 aSit; attribute float aSol; uniform float uSube, uIdo, uN, uT; varying vec2 vDonde, vU; varying float vSol, vY, vK; varying vec3 vN;
      mat3 gira(float a, float b){ float c = cos(a), s = sin(a), d = cos(b), e = sin(b); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.) * mat3(1., 0., 0., 0., d, e, 0., -e, d); }
      void main(){ vec2 q = aSit.xy - .5; float r = length(q) * 1.42;
        float k = clamp(uSube * 2. - r, 0., 1.), e = k - 1.; k = k <= 0. ? 0. : 1. + 2.4 * e * e * e + 1.4 * e * e;
        float h = aSit.z * 3.1 * k + sin(uT * 2.4 + r * 9.) * .07 * k;
        float paso = uN / ${M.toFixed(1)}, w = paso * mix(1.004, .93, clamp(uSube * 3., 0., 1.));
        vec3 p = vec3(position.x * w, position.y > .5 ? ${alto.toFixed(3)} + h : ${(alto - 0.7).toFixed(3)}, position.z * w), n = normal;
        vec2 en = q * uN; vY = position.y; vK = k;
        if (uIdo > 0.) { float g = max(0., uIdo - (.72 - r) * .55 - aSit.w * .22) / 1.05, z = g * g, a = z * (1.5 + aSit.w);
          p.y = mix(p.y, ${alto.toFixed(3)} + h + (position.y - .5) * paso, min(1., g * 6.)); vec3 m = vec3(0., ${alto.toFixed(3)} + h, 0.); mat3 R = gira(z * (aSit.w * 14. - 7.), z * (aSit.w * 9. + 3.));
          p = m + R * (p - m) * (1. + z * 1.1) * smoothstep(1., .62, g); n = R * n; mat2 v = mat2(cos(a), sin(a), -sin(a), cos(a)); en = v * en * (1. + z * 1.5) + normalize(q + .001) * z * 1.6; p.y += z * ${(D * 1.05).toFixed(1)}; if (g > 1.) p *= 0.; }
        p.xz += en; vDonde = vec2(aSit.x, 1. - aSit.y) + vec2(position.x, -position.z) / ${M.toFixed(1)}; vU = uv; vSol = aSol; vN = n;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D uPaisaje; uniform vec4 uVista; uniform vec3 uCalor, uPozo; uniform float uSube, uBrillo; varying vec2 vDonde, vU; varying float vSol, vY, vK; varying vec3 vN;
      void main(){ vec3 b = texture2D(uPaisaje, uVista.xy + clamp(vDonde, 0., 1.) * uVista.zw).rgb, c; b *= mix(1., uBrillo, clamp(uSube * 2., 0., 1.));
        float sol = max(0., dot(normalize(vN), normalize(vec3(-.55, .62, -.35)))), arriba = smoothstep(.5, .9, vN.y), s = clamp(uSube * 2., 0., 1.);
        c = mix(b * (.38 + 1.15 * sol) * (.35 + .75 * vY) + uPozo * .30 * (1. - vY), b * mix(1., vSol * 1.32 + .10, s), arriba);
        vec2 e = abs(vU - .5) * 2.; float filo = smoothstep(.80, .97, max(e.x, e.y)) * s;
        c += vec3(1., .80, .45) * filo * arriba * .20 * vSol;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }), N);
  const I = new Object3D(); I.updateMatrix(); for (let i = 0; i < N; i++) m.setMatrixAt(i, I.matrix);
  m.frustumCulled = false; m.visible = false;
  return { malla: m, uniforms };
}

/** Resplandor: se vuelve a pintar en pequeño solo lo que es luz (capa LUZ) y se suma desenfocado al ampliarlo */
export function crearResplandor() {
  const a = document.createElement("canvas"), b = document.createElement("canvas"), xa = a.getContext("2d"), xb = b.getContext("2d");
  return function resplandor({ motor, escena, camara, canvas, ctx }, fuerza = 1) {
    const w = canvas.width, h = canvas.height, r = motor.renderer, W = Math.max(8, Math.round(w / 5)), H = Math.max(8, Math.round(h / 5));
    if (a.width !== W || a.height !== H) { a.width = W; a.height = H; b.width = Math.ceil(W / 4); b.height = Math.ceil(H / 4); }
    const sombras = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.setViewport(0, 0, W, H); r.setScissor(0, 0, W, H);
    camara.layers.set(LUZ); r.render(escena, camara); camara.layers.set(0); r.shadowMap.autoUpdate = sombras;
    xa.clearRect(0, 0, W, H); xa.drawImage(motor.canvas, 0, motor.alto - H, W, H, 0, 0, W, H);
    xb.clearRect(0, 0, b.width, b.height); xb.drawImage(a, 0, 0, b.width, b.height);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = 0.34 * fuerza; ctx.drawImage(a, 0, 0, w, h);
    ctx.globalAlpha = 0.6 * fuerza; ctx.drawImage(b, 0, 0, w, h);
    ctx.restore();
  };
}
