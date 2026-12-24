// v36 · Viaje del Rey Mono · la figurita del Rey Mono, tallada como la del caminante: una malla por parte móvil.
import { CapsuleGeometry, ConeGeometry, CatmullRomCurve3, CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { TAU, juntar, pieza } from "./montanaForma.js";

const PELO = "#c9692a", PELO2 = "#a94f1c", CARA = "#ffe3bd", ROJO = "#c2182f", ORO = "#f2bd48", TIGRE = "#f0a12e", NEGRO = "#2a140c", BOTA = "#3a2230";
const bola = (r, n = 20) => new SphereGeometry(r, n, Math.round(n * 0.7));
const torno = (p, n = 32) => new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)).reverse(), n);
const tubo = (p, r, n = 26) => new TubeGeometry(new CatmullRomCurve3(p.map((q) => new Vector3(...q))), n, r, 9);

/** Devuelve { g, pose(nombre) }: feliz · serio · poder · trofeo · guino. Mide 1,65 y mira a +z. */
export function reyMono() {
  const g = new Group(), mate = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, envMapIntensity: 0.65 }), metal = new MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.3 });
  const parte = (padre, l, m = mate) => { const o = new Mesh(juntar(l), m); o.castShadow = true; padre.add(o); return o; };
  const grupo = (x, y, z, padre = g) => { const o = new Group(); o.position.set(x, y, z); padre.add(o); return o; };

  // Cuerpo: botas, faldón de tigre, casaca roja y cola
  const rayas = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU; return pieza(new ConeGeometry(0.026, 0.17, 5), NEGRO, [Math.sin(a) * 0.262, 0.335 - (i % 2) * 0.035, Math.cos(a) * 0.262], [0, a, 0], [1, 1, 0.5]); });
  parte(g, [
    ...[-0.115, 0.115].flatMap((x) => [pieza(new CylinderGeometry(0.075, 0.085, 0.2, 14), BOTA, [x, 0.19, 0]), pieza(bola(0.1), BOTA, [x, 0.14, 0.045], [0, 0, 0], [0.95, 0.6, 1.3])]),
    pieza(torno([[0.19, 0.5], [0.25, 0.38], [0.285, 0.25], [0.26, 0.24], [0, 0.28]]), TIGRE), ...rayas,
    pieza(torno([[0, 0.86], [0.12, 0.84], [0.19, 0.76], [0.215, 0.62], [0.2, 0.48], [0, 0.46]]), ROJO),
    pieza(tubo([[0, 0.36, -0.2], [0.12, 0.3, -0.36], [0.36, 0.4, -0.36], [0.44, 0.62, -0.28], [0.34, 0.74, -0.24], [0.27, 0.64, -0.25]], 0.04), PELO), pieza(bola(0.048, 12), PELO2, [0.27, 0.64, -0.25]),
  ]);
  parte(g, [
    pieza(new TorusGeometry(0.2, 0.034, 8, 30), ORO, [0, 0.49, 0], [Math.PI / 2, 0, 0]), pieza(new CylinderGeometry(0.062, 0.062, 0.03, 18), ORO, [0, 0.49, 0.215], [Math.PI / 2, 0, 0]),
    pieza(torno([[0.14, 0.85], [0.225, 0.8], [0.23, 0.765], [0.15, 0.79]]), ORO), ...[-0.09, 0.09].map((x) => pieza(bola(0.07, 16), ORO, [x, 0.67, 0.165], [0, 0, 0], [1, 1, 0.4])),
    pieza(torno([[0.272, 0.27], [0.296, 0.262], [0.296, 0.235], [0.27, 0.235]]), ORO),
  ], metal);
  // Capa corta al viento
  parte(g, [pieza(torno([[0.13, 0.82], [0.25, 0.6], [0.33, 0.3], [0.32, 0.29], [0.235, 0.6], [0.11, 0.81]], 24), ROJO, [0, 0, -0.07], [0.12, 0, 0], [1, 1, 0.62])]);

  // Cabeza grande: pelo, cara de corazón, diadema de oro (紧箍) y plumas de faisán
  const cab = grupo(0, 0.86, 0), mechas = Array.from({ length: 13 }, (_, i) => { const a = -1.9 + (i / 12) * 3.8, R = 0.315; return pieza(new ConeGeometry(0.075, 0.2, 7), i % 2 ? PELO : PELO2, [Math.sin(a) * R, 0.29 + Math.cos(a) * R * 0.93, -0.03], [0, 0, -a], [1, 1, 0.8]); });
  parte(cab, [
    pieza(bola(0.325, 30), PELO, [0, 0.27, -0.02], [0, 0, 0], [1.04, 0.95, 0.92]), ...mechas,
    ...[-1, 1].flatMap((s) => [pieza(bola(0.105), PELO, [s * 0.345, 0.25, -0.01], [0, 0, 0], [0.9, 1.1, 0.5]), pieza(bola(0.07), "#f2a77c", [s * 0.35, 0.25, 0.035], [0, 0, 0], [0.9, 1.1, 0.35]),
      pieza(bola(0.15, 24), CARA, [s * 0.098, 0.285, 0.2], [0, 0, 0], [1, 1.02, 0.62]), pieza(bola(0.036, 12), "#f58f78", [s * 0.205, 0.175, 0.232], [0, s * 0.5, 0], [1.15, 0.75, 0.35])]),
    pieza(bola(0.165, 24), CARA, [0, 0.165, 0.185], [0, 0, 0], [1.22, 0.78, 0.8]), pieza(bola(0.026, 10), "#a9532f", [0, 0.212, 0.318], [0, 0, 0], [1.25, 0.75, 0.6]),
  ]);
  parte(cab, [pieza(new TorusGeometry(0.318, 0.026, 10, 44), ORO, [0, 0.405, -0.01], [Math.PI / 2 - 0.12, 0, 0], [1, 0.92, 1]), pieza(bola(0.045, 14), ORO, [0, 0.45, 0.29], [0, 0, 0], [1, 1.3, 0.6]),
    ...[-1, 1].map((s) => pieza(new TorusGeometry(0.045, 0.015, 8, 18, 4.6), ORO, [s * 0.075, 0.46, 0.283], [0, 0, s > 0 ? -0.6 : 0.6 + 1.7])), ...[-1, 1].map((s) => pieza(bola(0.03, 10), ORO, [s * 0.13, 0.56, -0.06]))], metal);
  parte(cab, [-1, 1].map((s) => pieza(tubo([[s * 0.13, 0.54, -0.06], [s * 0.2, 0.74, -0.1], [s * 0.36, 0.86, -0.2], [s * 0.52, 0.8, -0.3]], 0.017, 18), "#d9263c")));
  const mOjo = new MeshStandardMaterial({ vertexColors: true, roughness: 0.18, envMapIntensity: 1 }), ojos = grupo(0, 0.292, 0.268, cab);
  parte(ojos, [-1, 1].flatMap((s) => [pieza(bola(0.062, 18), NEGRO, [s * 0.1, 0, 0], [0, 0, 0], [0.92, 1.16, 0.62]), pieza(bola(0.036, 14), "#c06a1c", [s * 0.1, -0.02, 0.02], [0, 0, 0], [1, 1, 0.55]), pieza(bola(0.017, 10), "#ffffff", [s * 0.1 + 0.018, 0.028, 0.034], [0, 0, 0], [1, 1, 0.5])]), mOjo);
  const cejas = [-1, 1].map((s) => { const o = grupo(s * 0.1, 0.392, 0.29, cab); parte(o, [pieza(new CapsuleGeometry(0.014, 0.075, 4, 8), PELO2, [0, 0, 0], [0, 0, Math.PI / 2])]); return o; });
  const bocas = { risa: [pieza(new CylinderGeometry(0.078, 0.078, 0.03, 24, 1, false, -Math.PI / 2, Math.PI), "#7a1f1c", [0, 0.165, 0.306], [Math.PI / 2, 0, 0], [1, 1, 0.95]), pieza(bola(0.036, 12), "#f0776f", [0, 0.112, 0.315], [0, 0, 0], [1.1, 0.5, 0.35])], seria: [pieza(new CapsuleGeometry(0.0095, 0.07, 4, 8), "#7a2a1c", [0, 0.128, 0.314], [0, 0, Math.PI / 2 + 0.12])] };
  for (const k of Object.keys(bocas)) bocas[k] = parte(cab, bocas[k]);

  // Brazos desde el hombro; el derecho lleva el bastón 金箍棒
  const brazo = (s) => { const b = grupo(s * 0.2, 0.76, 0); parte(b, [pieza(new CapsuleGeometry(0.062, 0.15, 5, 12), ROJO, [s * 0.03, -0.09, 0.01], [0, 0, s * 0.3]), pieza(new CapsuleGeometry(0.047, 0.09, 5, 12), PELO, [s * 0.075, -0.23, 0.045], [-0.5, 0, s * 0.15]), pieza(bola(0.062, 14), CARA, [s * 0.085, -0.3, 0.1])]); parte(b, [pieza(bola(0.088, 16), ORO, [s * 0.012, 0, 0], [0, 0, 0], [1, 0.75, 1]), pieza(new CylinderGeometry(0.06, 0.056, 0.05, 14), ORO, [s * 0.077, -0.245, 0.06], [-0.5, 0, s * 0.15])], metal); return b; };
  const der = brazo(1), izq = brazo(-1), palo = grupo(0.085, -0.3, 0.12, der);
  parte(palo, [pieza(new CylinderGeometry(0.026, 0.026, 1.02, 12), "#b3182c")]); parte(palo, [-1, 1].map((s) => pieza(new CylinderGeometry(0.036, 0.036, 0.17, 14), ORO, [0, s * 0.48, 0])), metal);

  const POSES = { // [giro x/z brazo derecho, brazo izquierdo, inclinación de la cabeza (x, z), cejas, boca, palo z]
    feliz: [-0.25, 0.28, -0.1, -0.25, 0, 0.07, 0.12, "risa", -0.12], guino: [-0.25, 0.28, -0.1, -0.25, 0, -0.14, 0.2, "risa", -0.12],
    serio: [-0.2, 0.15, -1.2, 0.5, 0.06, -0.12, 0.36, "seria", 0], poder: [-0.4, 1.9, -0.3, -0.7, -0.08, 0.05, -0.2, "risa", -1.65], trofeo: [-0.3, 2.35, -0.3, -2.35, -0.12, 0, 0.25, "risa", -2.15],
  };
  const pose = (n) => {
    const [ax, az, bx, bz, cx, cz, ceja, boca, pz] = POSES[n] || POSES.feliz;
    der.rotation.set(ax, 0, az); izq.rotation.set(bx, 0, bz); cab.rotation.set(cx, 0, cz); palo.rotation.set(-ax, 0, pz);
    cejas[0].rotation.z = -ceja; cejas[1].rotation.z = ceja; for (const k of Object.keys(bocas)) bocas[k].visible = k === boca;
  };
  pose("feliz");
  return { g, pose };
}
