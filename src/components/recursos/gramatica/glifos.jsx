// Miniatura de cada familia de esquema para la lista.
const D = {
  casas: <><path d="M3 13Q9 11 11 6H15Q17 11 22 13V15H4ZM6 15V26M19 15V26" /><path d="M19 17Q24 15 26 11H29Q31 15 36 17V19H20ZM22 19V28M34 19V28" strokeDasharray="2.5 2.5" /></>,
  tiempo: <><path d="M3 24H37M9 24v-3M16 24v-3M23 24v-3M30 24v-3" /><path className="a" d="M8 20Q18 0 27 20" /><circle className="r" cx="8" cy="18" r="3" /></>,
  salto: <><path d="M3 24H37" /><path className="a" d="M32 19Q21 1 9 17M9 9v9h9" /><circle className="r" cx="32" cy="20" r="3" /></>,
  ensamble: <><path d="M3 10H20V14L25 12V22L20 20V24H3Z" /><path className="r" d="M29 10H37V24H29V20L31 22V12L29 14Z" /></>,
  concordancia: <><path d="M2 11H12V14H15V20H12V23H2ZM18 11H25V14H28V20H25V23H18V20H20V14H18Z" /><path className="r" d="M31 11H38V23H31V20H33V14H31Z" /></>,
  orden: <><path d="M3 5H15V11H3ZM24 5H37V11H24ZM3 23H15V29H3ZM24 23H37V29H24Z" /><path className="a" d="M9 12C9 18 31 16 31 22M31 12C31 18 9 16 9 22" /></>,
  reves: <><path d="M4 9H34M29 5L35 9L29 13" /><path className="a" d="M36 24H6M11 20L5 24L11 28" /></>,
  viaje: <><path d="M20 18H37V28H20Z" /><path className="r" d="M3 18H13V28H3Z" strokeDasharray="none" /><path className="a" d="M30 13Q19 2 9 13M9 6v8h8" /></>,
  clausulas: <><path d="M2 12H13V23H2ZM27 12H38V23H27Z" /><path className="r" d="M13 15L17 13V22L13 20ZM27 15L23 13V22L27 20Z" /><path d="M17 17.5H23" className="a" /></>,
  boca: <><path d="M4 14Q12 6 20 10Q28 6 36 14Q28 27 20 27Q12 27 4 14Z" /><path className="r" d="M12 20Q20 13 28 20Q24 26 20 26Q16 26 12 20Z" /></>,
  mascaras: <><path d="M20 3C10 3 6 9 6 16C6 25 13 30 20 30S34 25 34 16C34 9 30 3 20 3Z" /><path className="r" d="M11 14Q15 11 18 16Q14 18 11 14ZM29 14Q25 11 22 16Q26 18 29 14Z" /><path d="M15 24Q20 27 25 24" /></>,
  escalera: <><path d="M4 29V22H15V15H26V7H37V29Z" /><path className="a" d="M7 14L20 5M14 4L21 4L19 11" /></>,
  mapa: <><path d="M20 9Q27 8 29 3H34Q36 8 40 9V26H22V9" /><path className="a" d="M2 22Q9 13 19 18M14 13L20 18L13 22" /></>,
  puentes: <><path d="M2 20H9V29H2ZM31 20H38V29H31Z" /><path className="a" d="M8 20Q20 3 32 20" strokeWidth="4" /></>,
  rueda: <><circle cx="20" cy="16" r="13" /><circle className="r" cx="20" cy="16" r="5" /><path d="M20 3V9M20 23V29M7 16H13M27 16H33M11 7L16 12M24 20L29 25M29 7L24 12M16 20L11 25" /></>,
};
export const Glifo = ({ familia }) => <svg className="gglifo" viewBox="0 0 40 32" aria-hidden="true">{D[familia]}</svg>;
