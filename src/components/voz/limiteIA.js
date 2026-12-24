// v34 · ¿La corrección ha fallado por el límite semanal de IA? correctText solo devuelve el mensaje, no el código:
// se reconoce la frase que comparten deepseekClient (MENSAJE_LIMITE) y el Worker.
export const esLimite = (correccion) => !!correccion?.fallo && /consultas de IA de esta semana/.test(correccion.mensaje || "");
