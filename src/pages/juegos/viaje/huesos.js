// v39 · Viaje del Rey Mono · articulaciones de las ilustraciones. Cada figura es una malla fina que se deforma por zonas («huesos»):
// pies que pisan por turnos, cabeza, orejas y cola con inercia, brazos y parpadeo. Medidas en fracción de la imagen recortada,
// desde arriba a la izquierda: c centro de la zona, r hasta dónde llega, p punto sobre el que gira.
import { Vector2, Vector3, Vector4 } from "three";
const N = 7;
const mono = (o) => ({ paso: 0.72, gesto: 0.45, pieI: { c: [o.pi, 0.9], r: [0.14, 0.12], p: [o.pi + 0.04, 0.76] }, pieD: { c: [o.pd, 0.9], r: [0.14, 0.12], p: [o.pd - 0.04, 0.76] }, cabeza: { c: [0.5, 0.25], r: [0.62, 0.34], p: [0.5, o.cuello] }, cola: { c: o.cola, r: [0.15, 0.17], p: o.raiz }, brazo: { c: o.brazo, r: o.rb, p: o.hombro }, cara: { c: [(o.ojos[0][0] + o.ojos[1][0]) / 2, o.ojos[0][1] + 0.05], r: [0.26, 0.15] }, ojos: o.ojos, ro: [0.085, 0.092] });
// Poses de los dos héroes (public/juegos/viaje/personajes): andar, salto, triunfo, triste y de espaldas
const yu = (o) => ({ paso: 0.5, gesto: 0.7, ro: [0.05, 0.062], ...o }), mo = (o) => ({ paso: 0.5, gesto: 0.6, ro: [0.058, 0.07], cabeza: { c: [0.5, 0.25], r: [0.58, 0.32], p: [0.5, 0.54] }, ...o }), h = (c, r, p) => ({ c, r, p: p || c });
const yuPaso = (dx) => yu({ cara: h([0.69 + dx, 0.28], [0.22, 0.15]), orejaI: h([0.16, 0.17], [0.17, 0.15], [0.4, 0.07]), orejaD: h([0.93, 0.2], [0.09, 0.14], [0.87, 0.09]), cola: h([0.1, 0.71], [0.1, 0.1], [0.2, 0.73]), brazo: h([0.27, 0.55], [0.13, 0.16], [0.34, 0.43]), pieI: h([0.3, 0.93], [0.14, 0.1], [0.32, 0.82]), pieD: h([0.7, 0.92], [0.16, 0.11], [0.66, 0.8]), ojos: [[0.575 + dx, 0.245], [0.817 + dx, 0.245]] });
const moPaso = (dx) => mo({ cara: h([0.6 + dx, 0.38], [0.24, 0.13]), cola: h([0.1, 0.7], [0.15, 0.16], [0.3, 0.8]), brazo: h([0.25, 0.7], [0.12, 0.14], [0.32, 0.55]), pieI: h([0.27, 0.93], [0.14, 0.1], [0.4, 0.78]), pieD: h([0.72, 0.9], [0.17, 0.12], [0.6, 0.76]), ojos: [[0.55 + dx, 0.345], [0.69 + dx, 0.32]] });
const am = (o) => ({ paso: 0.5, gesto: 0.6, ...o });
export const HUESOS = {
  "yumimi-paso1": yuPaso(0), "yumimi-paso2": yuPaso(0.02),
  "yumimi-espalda": yu({ orejaI: h([0.12, 0.2], [0.14, 0.16], [0.3, 0.08]), orejaD: h([0.88, 0.2], [0.14, 0.16], [0.7, 0.08]), cola: h([0.47, 0.77], [0.09, 0.1], [0.47, 0.7]), pieI: h([0.35, 0.96], [0.13, 0.08], [0.36, 0.86]), pieD: h([0.63, 0.96], [0.13, 0.08], [0.62, 0.86]) }),
  "yumimi-salto": yu({ orejaI: h([0.2, 0.16], [0.14, 0.14], [0.32, 0.06]), orejaD: h([0.87, 0.16], [0.12, 0.13], [0.72, 0.06]), brazo: h([0.08, 0.3], [0.13, 0.14], [0.22, 0.46]), pieI: h([0.24, 0.9], [0.14, 0.11], [0.32, 0.8]), pieD: h([0.76, 0.87], [0.14, 0.12], [0.68, 0.78]), ojos: [[0.405, 0.23], [0.65, 0.23]] }),
  "yumimi-triunfo": yu({ orejaI: h([0.3, 0.12], [0.12, 0.13], [0.38, 0.05]), brazo: h([0.09, 0.15], [0.13, 0.17], [0.22, 0.34]), pieI: h([0.28, 0.9], [0.14, 0.1], [0.36, 0.8]), pieD: h([0.7, 0.94], [0.14, 0.1], [0.64, 0.82]), ojos: [[0.4, 0.215], [0.645, 0.215]] }),
  "yumimi-triste": yu({ orejaI: h([0.12, 0.22], [0.14, 0.16], [0.3, 0.08]), orejaD: h([0.9, 0.22], [0.14, 0.16], [0.7, 0.08]), ojos: [[0.305, 0.355], [0.595, 0.355]] }),
  "mono-paso1": moPaso(0), "mono-paso2": moPaso(0.04),
  "mono-espalda": mo({ cola: h([0.2, 0.78], [0.18, 0.14], [0.4, 0.8]), pieI: h([0.33, 0.95], [0.14, 0.09], [0.4, 0.8]), pieD: h([0.63, 0.95], [0.14, 0.09], [0.6, 0.8]) }),
  "mono-salto": mo({ cola: h([0.13, 0.77], [0.15, 0.15], [0.28, 0.86]), brazo: h([0.1, 0.33], [0.17, 0.14], [0.3, 0.5]), ojos: [[0.48, 0.317], [0.65, 0.28]] }),
  "mono-triunfo": mo({ cola: h([0.1, 0.7], [0.15, 0.13], [0.25, 0.76]), brazo: h([0.1, 0.12], [0.16, 0.16], [0.3, 0.36]), ojos: [[0.42, 0.225], [0.62, 0.225]] }),
  "mono-triste": mo({ cola: h([0.87, 0.68], [0.17, 0.15], [0.68, 0.78]) }),
  jade: { orejaI: { c: [0.13, 0.2], r: [0.13, 0.15], p: [0.27, 0.12] }, orejaD: { c: [0.88, 0.25], r: [0.16, 0.17], p: [0.72, 0.14] }, brazo: { c: [0.08, 0.5], r: [0.11, 0.14], p: [0.2, 0.57] }, pieI: { c: [0.355, 0.96], r: [0.13, 0.1], p: [0.38, 0.84] }, pieD: { c: [0.645, 0.94], r: [0.13, 0.11], p: [0.62, 0.82] }, estrella: { c: [0.56, 0.56], r: [0.17, 0.16], p: [0.62, 0.62] }, cara: { c: [0.42, 0.3], r: [0.25, 0.16] }, ojos: [[0.308, 0.245], [0.545, 0.263]], ro: [0.062, 0.088] },
  feliz: mono({ pi: 0.34, pd: 0.62, cuello: 0.54, cola: [0.85, 0.78], raiz: [0.66, 0.84], brazo: [0.08, 0.48], rb: [0.34, 0.12], hombro: [0.34, 0.56], ojos: [[0.375, 0.335], [0.59, 0.345]] }),
  poder: mono({ pi: 0.26, pd: 0.71, cuello: 0.58, cola: [0.94, 0.68], raiz: [0.8, 0.8], brazo: [0.36, 0.75], rb: [0.3, 0.13], hombro: [0.45, 0.62], ojos: [[0.335, 0.405], [0.62, 0.385]] }),
  serio: mono({ pi: 0.32, pd: 0.64, cuello: 0.58, cola: [0.83, 0.68], raiz: [0.7, 0.8], brazo: [0.13, 0.61], rb: [0.2, 0.12], hombro: [0.32, 0.6], ojos: [[0.37, 0.405], [0.61, 0.405]] }),
  trofeo: mono({ pi: 0.31, pd: 0.64, cuello: 0.55, cola: [0.82, 0.68], raiz: [0.68, 0.8], brazo: [0.08, 0.5], rb: [0.34, 0.13], hombro: [0.34, 0.57], ojos: [[0.378, 0.345], [0.59, 0.35]] }),
  "mono-frente": mo({ cabeza: h([0.478, 0.266], [0.58, 0.3], [0.478, 0.52]), cola: h([0.9, 0.69], [0.16, 0.13], [0.76, 0.78]), pieI: h([0.315, 0.956], [0.17, 0.08], [0.37, 0.84]), pieD: h([0.657, 0.956], [0.17, 0.08], [0.61, 0.84]), ojos: [[0.341, 0.334], [0.619, 0.334]] }),
  "mono-piensa": mo({ cabeza: h([0.43, 0.26], [0.52, 0.3], [0.43, 0.52]), cola: h([0.878, 0.664], [0.19, 0.16], [0.68, 0.787]), pieI: h([0.292, 0.953], [0.15, 0.08], [0.34, 0.84]), pieD: h([0.615, 0.953], [0.15, 0.08], [0.57, 0.84]), ojos: [[0.334, 0.335], [0.564, 0.307]] }),
  "mono-lanza": mo({ cabeza: h([0.56, 0.26], [0.42, 0.3], [0.56, 0.52]), brazo: h([0.125, 0.398], [0.17, 0.15], [0.32, 0.52]), cola: h([0.911, 0.668], [0.15, 0.14], [0.73, 0.754]), ojos: [[0.347, 0.313], [0.533, 0.343]] }),
  "yumimi-frente": yu({ orejaI: h([0.105, 0.26], [0.17, 0.17], [0.27, 0.13]), orejaD: h([0.907, 0.244], [0.17, 0.17], [0.742, 0.125]), pieI: h([0.365, 0.946], [0.15, 0.08], [0.38, 0.86]), pieD: h([0.635, 0.946], [0.15, 0.08], [0.62, 0.86]), ojos: [[0.374, 0.277], [0.626, 0.274]] }),
  "yumimi-piensa": yu({ orejaD: h([0.859, 0.288], [0.2, 0.2], [0.641, 0.116]), pieI: h([0.333, 0.93], [0.16, 0.08], [0.35, 0.85]), pieD: h([0.587, 0.947], [0.16, 0.08], [0.57, 0.86]), ojos: [[0.23, 0.233], [0.457, 0.257]] }),
  "yumimi-lanza": yu({ orejaI: h([0.123, 0.225], [0.17, 0.17], [0.285, 0.1]), orejaD: h([0.901, 0.323], [0.17, 0.18], [0.723, 0.143]), ojos: [[0.378, 0.268], [0.626, 0.304]] }),
  "nube-frente": am({ cabeza: h([0.501, 0.326], [0.364, 0.237], [0.501, 0.512]), orejaI: h([0.219, 0.082], [0.109, 0.086], [0.328, 0.154]), orejaD: h([0.801, 0.082], [0.109, 0.086], [0.701, 0.154]), pieI: h([0.401, 0.957], [0.106, 0.069], [0.434, 0.857]), pieD: h([0.596, 0.957], [0.106, 0.069], [0.563, 0.857]), ojos: [[0.383, 0.39], [0.647, 0.387]], ro: [0.051, 0.052] }),
  "nube-piensa": am({ orejaI: h([0.228, 0.078], [0.115, 0.085], [0.314, 0.149]), orejaD: h([0.801, 0.099], [0.115, 0.085], [0.686, 0.17]), pieI: h([0.367, 0.952], [0.111, 0.068], [0.402, 0.852]), pieD: h([0.562, 0.959], [0.111, 0.068], [0.528, 0.859]), ojos: [[0.281, 0.391], [0.543, 0.408]], ro: [0.054, 0.051] }),
  "nube-lanza": am({ orejaI: h([0.258, 0.08], [0.099, 0.087], [0.321, 0.145]), orejaD: h([0.787, 0.087], [0.108, 0.087], [0.67, 0.16]), brazo: h([0.097, 0.581], [0.108, 0.08], [0.276, 0.61]), ojos: [[0.289, 0.382], [0.53, 0.392]], ro: [0.05, 0.052] }),
  "luz-frente": am({ cabeza: h([0.499, 0.379], [0.393, 0.213], [0.499, 0.547]), orejaI: h([0.185, 0.134], [0.147, 0.123], [0.303, 0.225]), orejaD: h([0.794, 0.128], [0.147, 0.123], [0.686, 0.225]), pieI: h([0.342, 0.966], [0.114, 0.062], [0.377, 0.876]), pieD: h([0.666, 0.966], [0.114, 0.062], [0.631, 0.876]), ojos: [[0.361, 0.405], [0.642, 0.401]], ro: [0.055, 0.046] }),
  "luz-piensa": am({ orejaI: h([0.183, 0.141], [0.151, 0.122], [0.28, 0.238]), orejaD: h([0.774, 0.129], [0.151, 0.122], [0.653, 0.231]), pieI: h([0.306, 0.964], [0.117, 0.062], [0.343, 0.874]), pieD: h([0.637, 0.968], [0.117, 0.062], [0.601, 0.878]), ojos: [[0.284, 0.427], [0.562, 0.42]], ro: [0.056, 0.046] }),
  "luz-lanza": am({ orejaI: h([0.259, 0.144], [0.109, 0.119], [0.322, 0.23]), orejaD: h([0.739, 0.131], [0.136, 0.126], [0.63, 0.23]), brazo: h([0.096, 0.608], [0.109, 0.073], [0.286, 0.634]), ojos: [[0.272, 0.423], [0.498, 0.423]], ro: [0.051, 0.048] }),
  "hoja-frente": am({ cabeza: h([0.512, 0.214], [0.364, 0.268], [0.512, 0.425]), cola: h([0.093, 0.247], [0.146, 0.179], [0.257, 0.328]), pieI: h([0.357, 0.964], [0.106, 0.078], [0.39, 0.851]), pieD: h([0.603, 0.964], [0.106, 0.078], [0.57, 0.851]), ojos: [[0.412, 0.26], [0.607, 0.265]], ro: [0.051, 0.058] }),
  "hoja-piensa": am({ cola: h([0.111, 0.28], [0.159, 0.179], [0.29, 0.361]), ojos: [[0.539, 0.28], [0.732, 0.25]], ro: [0.056, 0.059] }),
  "hoja-lanza": am({ cola: h([0.827, 0.203], [0.147, 0.203], [0.631, 0.355]), brazo: h([0.077, 0.609], [0.098, 0.093], [0.24, 0.618]), ojos: [[0.179, 0.384], [0.313, 0.376]], ro: [0.046, 0.061] }),
  "luz-paso1": am({ cabeza: h([0.443, 0.358], [0.476, 0.285], [0.443, 0.582]), orejaI: h([0.193, 0.124], [0.179, 0.147], [0.312, 0.228]), orejaD: h([0.645, 0.116], [0.119, 0.138], [0.598, 0.211]), cola: h([0.121, 0.66], [0.155, 0.112], [0.252, 0.617]), pieI: h([0.305, 0.919], [0.138, 0.083], [0.348, 0.798]), pieD: h([0.581, 0.948], [0.138, 0.083], [0.538, 0.827]), ojos: [[0.483, 0.375], [0.686, 0.366]], ro: [0.067, 0.062] }),
  "luz-paso2": am({ cabeza: h([0.564, 0.365], [0.556, 0.281], [0.564, 0.586]), orejaI: h([0.267, 0.126], [0.208, 0.145], [0.411, 0.232]), orejaD: h([0.764, 0.126], [0.139, 0.136], [0.717, 0.203]), cola: h([0.133, 0.671], [0.181, 0.111], [0.286, 0.62]), pieI: h([0.322, 0.91], [0.161, 0.082], [0.372, 0.79]), pieD: h([0.731, 0.947], [0.161, 0.082], [0.681, 0.828]), ojos: [[0.608, 0.382], [0.836, 0.373]], ro: [0.078, 0.061] }),
  "luz-espalda": am({ cabeza: h([0.508, 0.36], [0.529, 0.286], [0.508, 0.586]), orejaI: h([0.235, 0.118], [0.185, 0.139], [0.354, 0.222]), orejaD: h([0.799, 0.118], [0.185, 0.139], [0.672, 0.222]), cola: h([0.209, 0.646], [0.198, 0.104], [0.368, 0.603]), brazo: h([0.831, 0.681], [0.198, 0.121], [0.646, 0.603]), pieI: h([0.455, 0.976], [0.153, 0.083], [0.503, 0.854]), pieD: h([0.593, 0.898], [0.153, 0.083], [0.545, 0.776]) }),
  "luz-salto": am({ orejaI: h([0.2, 0.172], [0.149, 0.15], [0.31, 0.275]), orejaD: h([0.603, 0.107], [0.109, 0.14], [0.548, 0.219]), brazo: h([0.111, 0.481], [0.119, 0.122], [0.3, 0.612]), pieI: h([0.29, 0.931], [0.115, 0.09], [0.325, 0.8]), pieD: h([0.736, 0.921], [0.115, 0.09], [0.7, 0.79]) }),
  "luz-triunfo": am({ orejaI: h([0.346, 0.108], [0.131, 0.128], [0.396, 0.219]), orejaD: h([0.769, 0.116], [0.151, 0.137], [0.678, 0.227]), brazo: h([0.145, 0.364], [0.121, 0.128], [0.276, 0.509]), pieI: h([0.346, 0.962], [0.117, 0.082], [0.382, 0.843]), pieD: h([0.682, 0.968], [0.117, 0.082], [0.646, 0.848]) }),
  "luz-triste": am({ orejaI: h([0.121, 0.128], [0.148, 0.138], [0.219, 0.24]), orejaD: h([0.626, 0.128], [0.172, 0.138], [0.515, 0.24]), cola: h([0.847, 0.636], [0.172, 0.121], [0.712, 0.567]) }),
  "hoja-paso1": am({ cabeza: h([0.651, 0.222], [0.44, 0.355], [0.651, 0.501]), cola: h([0.2, 0.308], [0.242, 0.258], [0.453, 0.383]), pieI: h([0.459, 0.953], [0.127, 0.103], [0.499, 0.802]), pieD: h([0.787, 0.942], [0.127, 0.103], [0.747, 0.791]), ojos: [[0.703, 0.243], [0.804, 0.239]], ro: [0.062, 0.077] }),
  "hoja-paso2": am({ cabeza: h([0.666, 0.23], [0.448, 0.362], [0.666, 0.515]), cola: h([0.217, 0.285], [0.247, 0.263], [0.464, 0.373]), pieI: h([0.352, 0.921], [0.13, 0.105], [0.392, 0.768]), pieD: h([0.702, 0.943], [0.13, 0.105], [0.661, 0.789]), ojos: [[0.738, 0.279], [0.834, 0.274]], ro: [0.063, 0.079] }),
  "hoja-espalda": am({ cabeza: h([0.509, 0.214], [0.429, 0.359], [0.509, 0.497]), cola: h([0.144, 0.301], [0.193, 0.261], [0.337, 0.388]), pieI: h([0.397, 0.954], [0.124, 0.105], [0.436, 0.802]), pieD: h([0.599, 0.965], [0.124, 0.105], [0.56, 0.813]) }),
  "hoja-salto": am({ brazo: h([0.162, 0.307], [0.114, 0.094], [0.334, 0.401]), pieI: h([0.414, 0.843], [0.133, 0.1], [0.455, 0.697]), pieD: h([0.517, 0.933], [0.133, 0.1], [0.476, 0.787]), ojos: [[0.522, 0.196], [0.686, 0.192]], ro: [0.064, 0.075] }),
  "hoja-triunfo": am({ cola: h([0.893, 0.36], [0.171, 0.188], [0.699, 0.454]), brazo: h([0.096, 0.14], [0.137, 0.136], [0.21, 0.318]), pieI: h([0.262, 0.956], [0.132, 0.1], [0.303, 0.81]), pieD: h([0.613, 0.962], [0.132, 0.1], [0.572, 0.816]) }),
  "hoja-triste": am({ cola: h([0.928, 0.68], [0.113, 0.149], [0.826, 0.616]) }),
  "nube-paso1": am({ cabeza: h([0.495, 0.293], [0.474, 0.27], [0.495, 0.507]), orejaI: h([0.282, 0.08], [0.142, 0.098], [0.441, 0.154]), orejaD: h([0.851, 0.072], [0.107, 0.09], [0.815, 0.146]), pieI: h([0.365, 0.957], [0.137, 0.079], [0.408, 0.843]), pieD: h([0.763, 0.949], [0.137, 0.079], [0.72, 0.834]), ojos: [[0.597, 0.408], [0.846, 0.395]], ro: [0.066, 0.059] }),
  "nube-paso2": am({ cabeza: h([0.5, 0.306], [0.521, 0.267], [0.5, 0.517]), orejaI: h([0.487, 0.079], [0.156, 0.097], [0.617, 0.169]), orejaD: h([0.805, 0.088], [0.104, 0.081], [0.799, 0.144]), pieI: h([0.352, 0.963], [0.151, 0.078], [0.398, 0.849]), pieD: h([0.773, 0.947], [0.151, 0.078], [0.727, 0.833]), ojos: [[0.76, 0.417]], ro: [0.073, 0.058] }),
  "nube-espalda": am({ cabeza: h([0.5, 0.315], [0.424, 0.269], [0.5, 0.527]), orejaI: h([0.239, 0.078], [0.127, 0.098], [0.314, 0.144]), orejaD: h([0.758, 0.078], [0.127, 0.098], [0.684, 0.144]), pieI: h([0.409, 0.967], [0.123, 0.078], [0.447, 0.853]), pieD: h([0.583, 0.964], [0.123, 0.078], [0.544, 0.85]) }),
  "nube-salto": am({ orejaI: h([0.208, 0.122], [0.132, 0.106], [0.296, 0.184]), orejaD: h([0.737, 0.096], [0.132, 0.106], [0.649, 0.167]), brazo: h([0.119, 0.53], [0.132, 0.098], [0.307, 0.61]), pieI: h([0.285, 0.92], [0.128, 0.085], [0.325, 0.796]), pieD: h([0.726, 0.929], [0.128, 0.085], [0.687, 0.805]), ojos: [[0.329, 0.415], [0.609, 0.392]], ro: [0.062, 0.064] }),
  "nube-triunfo": am({ orejaI: h([0.231, 0.075], [0.13, 0.1], [0.317, 0.149]), orejaD: h([0.76, 0.075], [0.13, 0.1], [0.674, 0.149]), brazo: h([0.145, 0.464], [0.13, 0.1], [0.317, 0.547]), pieI: h([0.387, 0.97], [0.125, 0.08], [0.425, 0.854]), pieD: h([0.598, 0.97], [0.125, 0.08], [0.559, 0.854]), ojos: [[0.356, 0.373], [0.626, 0.373]], ro: [0.06, 0.06] }),
  "nube-triste": am({ orejaI: h([0.081, 0.16], [0.116, 0.091], [0.139, 0.234]), orejaD: h([0.544, 0.102], [0.15, 0.107], [0.463, 0.185]) }),
};

// Andando (`<quien>-anda.webp`): las piernas ya vienen animadas; aquí solo cabeza, orejas, cola y brazo, con las medidas de paso1 pasadas a su celda (un 9 % de aire por lado)
for (const [q, as] of [["yumimi", 438 / 473], ["mono", 506 / 596], ["luz", 396 / 577], ["hoja", 455 / 465], ["nube", 422 / 610]]) {
  const a = 0.09 / as, W = 1 + 2 * a, Y = 1.18, { pieI, pieD, ojos, ro, ...o } = HUESOS[`${q}-paso1`];
  HUESOS[`${q}-anda`] = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v?.c ? { c: [(v.c[0] + a) / W, (v.c[1] + 0.09) / Y], r: [v.r[0] / W, v.r[1] / Y], p: [(v.p[0] + a) / W, (v.p[1] + 0.09) / Y] } : v]));
}

const VERT = `
  vec2 hq = vec2(position.x * hAs, position.y), hs = vec2(0.);
  for (int i = 0; i < ${N}; i++) { vec4 a = hA[i], b = hB[i]; if (a.z <= 0.) continue; float w = 1. - smoothstep(.45, 1.35, length((hq - a.xy) / a.zw)); if (w <= 0.) continue; float s = sin(b.z), c = cos(b.z); vec2 d = hq - b.xy; hs += w * (vec2(c * d.x - s * d.y, s * d.x + c * d.y) - d + hO[i]); }
  hq += hs; hq.y += hResp * smoothstep(-.42, .1, position.y) ; hq.x *= 1. + hResp * .8 * (1. - smoothstep(.0, .4, abs(position.y + .1)));
  transformed.xy = vec2(hq.x / hAs, hq.y);`;
const FRAG = `
#ifdef USE_MAP
  vec2 uvM = vMapUv;
  for (int i = 0; i < 2; i++) { vec4 o = hOjo[i]; if (o.z <= 0. || hCierra <= 0.) continue; vec2 e = (uvM - o.xy) / o.zw; if (abs(e.x) < 1. && abs(e.y) < 1.) uvM.y = o.y + o.w * sign(e.y) * pow(abs(e.y), mix(1., .13, hCierra * (1. - smoothstep(.7, 1., abs(e.x))))); }
  diffuseColor *= texture2D(map, uvM);
  // Volumen a partir de la silueta: borde encendido por el lado del sol o la luna y sombra suave por el otro
  vec2 dL = vec2(hSol.x / hAs, hSol.y) * hCel; float fino = 1. - texture2D(map, uvM + dL * .013).a, ancho = (2. - texture2D(map, uvM - dL * .045).a - texture2D(map, uvM - dL * .085).a) * .5;
  diffuseColor.rgb *= 1. - ancho * .30 * (vec3(1.) - hBorde * .35); diffuseColor.rgb += hBorde * fino * .55;
#endif`;

/** Enchufa los huesos a un material con textura. Devuelve { figura(nombre, aspecto), mover(dt, estado) }. */
export function articular(material) {
  const u = { hAs: { value: 1 }, hCel: { value: 1 }, hA: { value: Array.from({ length: N }, () => new Vector4()) }, hB: { value: Array.from({ length: N }, () => new Vector4()) }, hO: { value: Array.from({ length: N }, () => new Vector2()) }, hOjo: { value: [new Vector4(), new Vector4()] }, hCierra: { value: 0 }, hResp: { value: 0 }, hAde: { value: 0.6 }, hSol: { value: new Vector2(0.8, 0.6) }, hBorde: { value: new Vector3(1, 0.7, 0.35) } };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `uniform float hAs, hResp, hAde; uniform vec4 hA[${N}], hB[${N}]; uniform vec2 hO[${N}];\n${s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>${VERT}`).replace("#include <project_vertex>", "#include <project_vertex>\n  vec4 hP = projectionMatrix * (mvPosition + vec4(0., 0., hAde, 0.)); gl_Position.z = hP.z / hP.w * gl_Position.w;")}`;
    s.fragmentShader = `uniform vec4 hOjo[2]; uniform float hCierra, hAs, hCel; uniform vec2 hSol; uniform vec3 hBorde;\n${s.fragmentShader.replace("#include <map_fragment>", FRAG)}`;
  };
  let def = null, sitio = {}, t = Math.random() * 9, guiño = 1 + Math.random() * 3, muelle = 0, impulso = 0, saluda = 0, prox = 4;
  return {
    /** Cuánto se adelanta en profundidad: así una rama de al lado no lo tapa. En el pozo, 0: el suelo sí. */
    celda(k) { u.hCel.value = k; }, // qué parte de la textura ocupa el dibujo
    adelanta(k) { u.hAde.value = k; },
    /** Por dónde llega la luz (−1 izquierda … 1 derecha) y de qué color. */
    alumbra(x, color) { u.hSol.value.set(x, 0.6); u.hBorde.value.set(color.r, color.g, color.b); },
    figura(nombre, aspecto) {
      def = HUESOS[nombre] || null; sitio = {}; u.hAs.value = aspecto; let i = 0;
      for (const a of u.hA.value) a.set(0, 0, 0, 0); for (const o of u.hOjo.value) o.set(0, 0, 0, 0); if (!def) return;
      const X = (x) => (x - 0.5) * aspecto, Y = (y) => 0.5 - y;
      for (const k of ["cara", "cabeza", "orejaI", "orejaD", "cola", "brazo", "estrella", "pieI", "pieD"]) { const h = def[k]; if (!h || i >= N) continue; const p = h.p || h.c; u.hA.value[i].set(X(h.c[0]), Y(h.c[1]), h.r[0] * aspecto, h.r[1]); u.hB.value[i].set(X(p[0]), Y(p[1]), 0, 0); u.hO.value[i].set(0, 0); sitio[k] = i++; }
      (def.ojos || []).forEach(([a, b], k) => u.hOjo.value[k].set(a, 1 - b, def.ro[0], def.ro[1]));
    },
    /** `marcha` 0–1, `fase` del paso (rad), `vy` velocidad vertical, `alegre`: agita el brazo. */
    mover(dt, { marcha = 0, fase = 0, vy = 0, alegre = 0 }) {
      if (!def) return; t += dt;
      // Muelle: orejas, cola y cabeza llegan tarde a cada movimiento
      const d = Math.min(dt, 0.033); for (let k = 0; k < 2; k++) { impulso += (-(muelle - Math.max(-0.55, Math.min(0.55, vy * 0.17))) * 150 - impulso * 9) * (d / 2); muelle += impulso * (d / 2); }
      if ((prox -= dt) < 0) { saluda = 1.6; prox = 5 + Math.random() * 6; } saluda = Math.max(0, saluda - dt); const sal = Math.max(alegre, Math.min(1, saluda * 3) * (1 - marcha));
      const pon = (k, an, x = 0, y = 0) => { const i = sitio[k]; if (i == null) return; u.hB.value[i].z = an; u.hO.value[i].set(x, y); }, s = Math.sin(fase), c = Math.cos(fase), br = Math.sin(t * 2.1);
      const z = marcha * (def.paso || 1);
      pon("pieI", -s * 0.42 * z, c * 0.05 * z, Math.max(0, s) * 0.085 * marcha); pon("pieD", s * 0.42 * z, -c * 0.05 * z, Math.max(0, -s) * 0.085 * marcha);
      pon("cabeza", Math.sin(t * 0.9) * 0.025 - marcha * 0.05 + s * 0.045 * marcha, 0, -muelle * 0.03); pon("cara", 0, marcha * 0.028 + Math.sin(t * 0.55) * 0.006 * (1 - marcha), marcha * 0.004);
      pon("orejaI", muelle * 0.95 + Math.sin(t * 1.7) * 0.05 + s * 0.15 * marcha); pon("orejaD", -muelle * 0.95 - Math.sin(t * 1.7 + 0.7) * 0.05 + s * 0.15 * marcha);
      pon("cola", Math.sin(t * 2.3) * 0.13 - muelle * 0.45 + c * 0.22 * marcha); pon("brazo", (br * 0.04 + s * 0.34 * marcha + sal * Math.sin(t * 12) * 0.24 - muelle * 0.2) * (def.gesto || 1)); pon("estrella", br * 0.03 - s * 0.09 * marcha, 0, -muelle * 0.02);
      u.hResp.value = br * 0.007 * (1 - marcha);
      guiño -= dt; if (guiño < -0.17) guiño = 1.6 + Math.random() * 3.4; u.hCierra.value = guiño < 0 ? Math.sin((Math.PI * -guiño) / 0.17) : 0;
    },
  };
}
