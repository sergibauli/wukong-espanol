// v40 · Lo que hay detrás del telón: la isla de la feria flotando en la noche (public/juegos/kahoot/feria.webp + mapa: arriba profundidad,
// abajo luces). La noria queda centrada detrás del gong. Se descubre con la racha (`Escenario.apertura`).
import { ClampToEdgeWrapping, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2 } from "three";

const EJE = [0.677, 0.418], RADIO = 0.093, ASP = 2048 / 1048; // centro y radio de la noria en la lámina (de ancho = 1)
const carga = (url, color) => new Promise((ok, mal) => new TextureLoader().load(url, (t) => { if (color) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = ClampToEdgeWrapping; ok(t); }, undefined, mal));

export async function crearFeria(camara) {
  const [im, ma] = await Promise.all([carga("./juegos/kahoot/feria.webp", true), carga("./juegos/kahoot/feria-mapa.webp")]);
  const u = { im: { value: im }, ma: { value: ma }, t: { value: 0 }, mira: { value: new Vector2() }, luz: { value: 0.8 }, fiesta: { value: 0 }, golpe: { value: 9 } };
  const m = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    depthWrite: false, uniforms: u, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 v; uniform sampler2D im, ma; uniform float t, luz, fiesta, golpe; uniform vec2 mira;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec2 dobla(vec2 p){ p.x = 1. - abs(1. - abs(p.x)); return vec2(p.x, clamp(p.y, .002, .998)); }
      float hondo(vec2 p){ p = dobla(p); return texture2D(ma, vec2(p.x, .5 + p.y * .5)).r; }
      void main(){
        // v: 0–2 de ancho (la lámina y su reflejo) → la parte de la derecha, detrás de las respuestas, repite la isla en espejo
        vec2 p = vec2(v.x * 2. - .3, v.y); float d = hondo(p); p -= mira * d; d = hondo(p); vec2 q = dobla(p);
        vec2 r = (q - vec2(${EJE[0]}, 1. - ${EJE[1]})) * vec2(1., 1. / ${ASP.toFixed(4)}); float l = length(r), an = atan(r.y, r.x);
        // el golpe del gong riza el aire
        float on = exp(-pow((l - golpe * .42) * 26., 2.)) * exp(-golpe * 2.2); q += normalize(r + 1e-5) * on * .006;
        vec3 c = texture2D(im, q).rgb; { float g = dot(c, vec3(.3, .55, .15)); c = max(vec3(0.), mix(vec3(g), c, 1.55)) * mix(.5, 1.3, smoothstep(.02, .45, g)) * vec3(.92, .86, 1.12); } // noche más honda, luces igual de vivas
        float li = texture2D(ma, vec2(q.x, q.y * .5)).r;
        float corre = .5 + .5 * sin(an * 4. - t * (1.6 + fiesta * 5.)), rueda = smoothstep(.115, .1, l);
        c += li * mix(vec3(1., .62, .22), vec3(1., .5 + .4 * sin(an * 2. + t * 2.), .5 + .4 * cos(an * 3. - t * 3.)), fiesta * .6) * (.25 + rueda * corre * (.7 + fiesta));
        c += vec3(1., .66, .3) * exp(-l * 15.) * (.06 + .16 * fiesta); // resplandor de la noria sobre la bruma
        if (d < .03) { vec2 e = q * vec2(150., 78.), g = floor(e); float k = h(g); vec2 o = fract(e) - .5 - (vec2(h(g + 3.), h(g + 7.)) - .5) * .6; c += step(.9, k) * smoothstep(.13, .0, length(o)) * (.55 + .45 * sin(t * (1. + k * 3.) + k * 90.)) * smoothstep(.45, .8, q.y); }
        c += vec3(.9, .75, 1.) * on * .5; gl_FragColor = vec4(c * luz, 1.);
        #include <colorspace_fragment>
      }`,
  })); m.renderOrder = -3; m.frustumCulled = false; camara.add(m);
  return {
    m,
    /** gx, gy: el gong a esa distancia, en metros de la cámara; `metro`: lo que mide allí 1 m del escenario */
    paso(dt, { d, gx, gy, metro, luz, fiesta, mx, my }) {
      u.t.value += dt; u.golpe.value += dt; u.luz.value += (luz - u.luz.value) * Math.min(1, dt * 4); u.fiesta.value += (fiesta - u.fiesta.value) * Math.min(1, dt * 3); u.mira.value.set(mx, my);
      const an = (2.75 * metro) / RADIO, al = an / ASP; m.scale.set(an * 2, al, 1); m.position.set(gx + (0.7 - EJE[0]) * an, gy + (EJE[1] - 0.5) * al, -d); // el centro del plano es p = 0,7
    },
    golpe() { u.golpe.value = 0; },
    fuera() { im.dispose(); ma.dispose(); },
  };
}
