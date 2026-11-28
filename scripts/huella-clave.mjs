// Genera la huella PBKDF2 de una contraseña nueva para src/lib/claveDescargas.js (sin guardarla en ningún sitio).
// Uso: CLAVE='tu-contraseña' node scripts/huella-clave.mjs
import crypto from "node:crypto";
const clave = process.env.CLAVE;
if (!clave) {
  console.error("Indica la contraseña en la variable CLAVE");
  process.exit(1);
}
const sal = crypto.randomBytes(16).toString("hex");
const huella = crypto.pbkdf2Sync(clave, Buffer.from(sal, "hex"), 600000, 32, "sha256").toString("hex");
console.log(`const SAL = "${sal}";\nconst HUELLA = "${huella}";`);
