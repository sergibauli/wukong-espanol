module.exports = {
  prueba: { ruta: '/modulos', async accion({ marcos, clic, p }) { await marcos(3); await clic('button[aria-label*="iguiente"]'); await marcos(9); } },
};
