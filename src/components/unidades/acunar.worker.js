import { acunar, tallarCara } from "./acunar.js";

self.onmessage = ({ data }) => {
  if (data.cara) {
    const c = tallarCara(data);
    return self.postMessage(c, [c.alt.buffer, c.mapa.buffer, c.orm.buffer, c.nor.buffer]);
  }
  const imagen = acunar(data).transferToImageBitmap();
  self.postMessage(imagen, [imagen]);
};
