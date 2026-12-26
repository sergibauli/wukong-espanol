// v40 · La noche de los faroles en 3D · agua y cielo. El agua refleja de verdad la escena (Reflector de three) y la deforma con
// ondas, viento y los anillos que dejan los faroles al caer. El cielo es una esfera que acompaña a la cámara.
import { BackSide, Color, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector4 } from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

const RUIDO = `
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }`;
const NA = 10;

export class Agua {
  constructor(res) {
    this.anillos = Array.from({ length: NA }, () => new Vector4(0, 0, 9, 0)); this.sig = 0;
    this.malla = new Reflector(new PlaneGeometry(260, 260), {
      textureWidth: res, textureHeight: res, multisample: 0, clipBias: 0.003,
      shader: {
        name: "CanalFaroles",
        uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uViento: { value: 0 }, uLuz: { value: 1 }, uAnillos: { value: null }, uNiebla: { value: new Color() }, uDensidad: { value: 0.016 } },
        vertexShader: `uniform mat4 textureMatrix; varying vec4 q; varying vec3 w; varying float d;
          void main() { q = textureMatrix * vec4(position, 1.); vec4 m = modelMatrix * vec4(position, 1.); w = m.xyz; vec4 o = viewMatrix * m; d = -o.z; gl_Position = projectionMatrix * o; }`,
        fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 color, uNiebla; uniform float uT, uViento, uLuz, uDensidad; uniform vec4 uAnillos[${NA}]; varying vec4 q; varying vec3 w; varying float d;
          ${RUIDO}
          float alto(vec2 p) { return ru(p * vec2(.5, 1.1) + vec2(uT * .16, uT * .42)) * .6 + ru(p * vec2(1.5, 3.3) - vec2(uT * .3, -uT * .7)) * .28 + ru(p * vec2(4.2, 8.) + vec2(uT * .8, uT)) * .12; }
          void main() {
            vec2 p = w.xz; float e = .07, a = alto(p), fuerza = 1. + uViento * 1.8;
            vec2 n = vec2(alto(p + vec2(e, 0.)) - a, alto(p + vec2(0., e)) - a) / e * .34 * fuerza; float cresta = 0.;
            for (int i = 0; i < ${NA}; i++) { vec4 r = uAnillos[i]; if (r.w <= 0. || r.z > 5.) continue; vec2 v = p - r.xy; float l = length(v), f = l - r.z * 2.1, o = r.w * exp(-f * f * 1.1) * exp(-r.z * .75) * sin(f * 7.); n += v / max(l, .05) * o; cresta += max(0., o); }
            float cerca = 1. / (1. + d * .045); vec2 des = vec2(n.x * .05, n.y * .16) * cerca;
            vec2 uv = q.xy / q.w; vec3 c = vec3(0.);
            // los reflejos se alargan hacia quien mira
            for (int i = 0; i < 5; i++) { float k = float(i) - 2.; c += texture2D(tDiffuse, uv + des + vec2(0., k * .0075 * (1. + n.y))).rgb * (i == 2 ? .32 : .17); }
            vec3 mira = normalize(cameraPosition - w); float fr = pow(1. - max(0., mira.y), 3.);
            vec3 hondo = mix(vec3(.004, .008, .028), vec3(.022, .010, .040), uLuz);
            c = hondo * (1. + a) + c * mix(.34, .80, fr) * vec3(.86, .86, 1.);
            c += vec3(1., .62, .3) * (cresta * (.10 + .30 * uLuz)) + vec3(.35, .42, .8) * smoothstep(.62, .95, a) * .035;
            c = mix(uNiebla, c, exp(-pow(d * uDensidad, 2.)));
            gl_FragColor = vec4(c, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      },
    });
    this.malla.rotation.x = -Math.PI / 2; this.u = this.malla.material.uniforms; this.u.uAnillos.value = this.anillos; this.malla.frustumCulled = false;
  }
  anillo(x, z, fuerza = 1) { this.anillos[this.sig = (this.sig + 1) % NA].set(x, z, 0, fuerza); }
  paso(dt, t) { this.u.uT.value = t; for (const a of this.anillos) a.z += dt; }
  medir(w, h) { this.malla.getRenderTarget().setSize(Math.max(64, w | 0), Math.max(64, h | 0)); }
  soltar() { this.malla.geometry.dispose(); this.malla.dispose(); }
}

export class Cielo {
  constructor() {
    this.u = { uT: { value: 0 }, uLuz: { value: 1 }, uFiesta: { value: 0 }, uFogonazo: { value: new Color(0) }, uLuna: { value: null } };
    this.malla = new Mesh(new SphereGeometry(150, 40, 24), new ShaderMaterial({
      side: BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: "varying vec3 v; void main() { v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `uniform float uT, uLuz, uFiesta; uniform vec3 uFogonazo; varying vec3 v; ${RUIDO}
        float nube(vec2 p) { return ru(p) * .5 + ru(p * 2.1 + 3.) * .27 + ru(p * 4.3 + 9.) * .15 + ru(p * 9.) * .08; }
        void main() {
          vec3 d = normalize(v); float y = d.y, an = atan(d.x, -d.z);
          vec3 alto = mix(vec3(.006, .010, .034), vec3(.010, .006, .036), uLuz), medio = mix(vec3(.018, .032, .090), vec3(.052, .018, .092), uLuz), bajo = mix(vec3(.030, .044, .105), vec3(.200, .058, .092), uLuz);
          vec3 c = mix(bajo, medio, smoothstep(-.02, .20, y)); c = mix(c, alto, smoothstep(.12, .62, y));
          // estrellas
          vec2 e = vec2(an * 95., y * 120.), ei = floor(e); float s = h(ei + 7.), br = smoothstep(.965, 1., s) * smoothstep(.30, .02, length(fract(e) - .5)); c += vec3(.8, .85, 1.) * br * (.55 + .45 * sin(uT * (1. + s * 3.) + s * 90.)) * smoothstep(.10, .4, y);
          // luna llena con mares
          vec3 L = normalize(vec3(-.235, .272, -1.)); vec3 X = normalize(cross(L, vec3(0., 1., 0.))), Y = cross(X, L); vec2 m = vec2(dot(d, X), dot(d, Y)) / .062; float r = length(m), disco = smoothstep(1.02, .985, r) * step(0., dot(d, L));
          float mar = nube(m * 1.7 + 4.); vec3 luna = mix(vec3(1., .90, .70), vec3(.70, .58, .52), smoothstep(.42, .66, mar)) * (1.02 - .22 * r * r) * 1.05;
          float halo = exp(-max(0., r - 1.) * .55) * .16 + exp(-max(0., r - 1.) * .16) * .06; c += vec3(1., .74, .55) * halo * step(0., dot(d, L));
          // nubes que cruzan, encendidas por la luna
          float nu = smoothstep(.46, .80, nube(vec2(an * 3.2 + uT * .006, y * 13. - uT * .002))) * smoothstep(.02, .16, y) * smoothstep(.75, .3, y);
          c = mix(c, luna, disco); vec3 cn = mix(medio * 1.25, vec3(.42, .24, .30), exp(-r * .28) * .8); c = mix(c, cn, nu * (.62 - .35 * disco));
          // montes en tres distancias
          for (int i = 0; i < 3; i++) { float k = float(i), f = .155 - k * .045, pico = f * (.35 + .95 * nube(vec2(an * (2.6 + k * 1.7) + k * 11., 1.5))); float dentro = smoothstep(pico + .004, pico - .002, y); c = mix(c, mix(bajo * (.62 - k * .17), medio * .5, .35 + k * .2) + bajo * .25 * smoothstep(pico, pico - .07, y), dentro); }
          c += vec3(1., .5, .2) * uFiesta * .13 * exp(-abs(y) * 5.) + uFogonazo * exp(-abs(y - .3) * 2.4);
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.malla.renderOrder = -10; this.malla.frustumCulled = false;
  }
  soltar() { this.malla.geometry.dispose(); this.malla.material.dispose(); }
}
