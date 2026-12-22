// Horario de publicación: un post al día a las 19:00 de Madrid, a prueba de los retrasos del cron de GitHub (3-6 h).
//
// El workflow arranca varias veces al día (instagram-daily.yml). Cada ejecución:
//   - de 0:00 a 5:59 de Madrid: llega tarde al hueco del día anterior → publica ya ese día (si no salió);
//   - de 6:00 a 18:59: renderiza y ESPERA hasta las 19:00, si la espera cabe en el tiempo del trabajo
//     (timeout-minutes menos un margen para publicar); si no cabe, sale sin hacer nada y lo hace la siguiente;
//   - de 19:00 a 23:59: publica ya.
// La regla de uno al día la aplica publish.mjs con ig_posts_log antes de publicar.
const TZ = "Europe/Madrid";
export const HORA_PUBLICACION = 19;

const partes = (d) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) % 24, min: Number(p.minute) };
};
const sumarDias = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Instante UTC de las HH:00 de Madrid de un día (con su horario de invierno o de verano) */
export function instanteMadrid(diaISO, hora = HORA_PUBLICACION) {
  // Se prueba con +1 h (invierno) y +2 h (verano): vale el que, visto en Madrid, da esa hora ese día
  for (const off of [1, 2]) {
    const t = new Date(`${diaISO}T${String(hora - off).padStart(2, "0")}:00:00Z`);
    const p = partes(t);
    if (p.dia === diaISO && p.hora === hora && p.min === 0) return t;
  }
  throw new Error(`no se pudo calcular las ${hora}:00 de Madrid del ${diaISO}`);
}

/**
 * Qué hace una ejecución que empieza ahora.
 * @param {Date} ahora
 * @param {{ inicioJob?: Date, timeoutMin?: number, margenMin?: number }} [o] tiempo del trabajo: la espera tiene que
 *   acabar antes de inicioJob + timeoutMin − margenMin (margen para renderizar, subir y publicar)
 * @returns {{ dia: string, modo: "ya" | "esperar" | "salir", objetivo: Date | null, esperaMin: number, motivo: string }}
 */
export function planPublicacion(ahora, { inicioJob = ahora, timeoutMin = 355, margenMin = 30 } = {}) {
  const { dia, hora } = partes(ahora);
  if (hora < 6) return { dia: sumarDias(dia, -1), modo: "ya", objetivo: null, esperaMin: 0, motivo: `madrugada (${hora}:xx): cuenta como el ${sumarDias(dia, -1)}` };
  if (hora >= HORA_PUBLICACION) return { dia, modo: "ya", objetivo: null, esperaMin: 0, motivo: `ya son las ${hora}:xx` };
  const objetivo = instanteMadrid(dia);
  const esperaMin = Math.ceil((objetivo - ahora) / 60000);
  const limite = new Date(inicioJob.getTime() + (timeoutMin - margenMin) * 60000);
  if (objetivo <= limite) return { dia, modo: "esperar", objetivo, esperaMin, motivo: `espera ${esperaMin} min hasta las ${HORA_PUBLICACION}:00` };
  return { dia, modo: "salir", objetivo, esperaMin, motivo: `faltan ${esperaMin} min y no caben en el trabajo: lo hace la siguiente ejecución` };
}

/** Día cuya publicación se vigila a las 22:00 (de 0:00 a 5:59, el anterior) y si ya toca avisar */
export function diaVigilado(ahora, horaAviso = 22) {
  const { dia, hora } = partes(ahora);
  if (hora < 6) return { dia: sumarDias(dia, -1), avisar: true };
  return { dia, avisar: hora >= horaAviso };
}
