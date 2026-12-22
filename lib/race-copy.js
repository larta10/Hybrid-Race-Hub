/**
 * Texto propio de cada ficha de carrera (22-12-2026), escrito a partir de sus datos reales:
 * fecha, sede, precio, formato, estado de la inscripción, lo que hay alrededor en el calendario y
 * los centros de su provincia. Nada inventado: si falta un dato, la frase no sale.
 */
import { fechaLarga } from "./dates";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const weekday = iso => DIAS[new Date(`${iso}T12:00:00Z`).getUTCDay()];

/** Cierre o apertura de inscripción si las notas del organizador lo dicen ("Inscripción hasta el 7 de marzo") */
export function registrationWindow(notas) {
  const t = String(notas || "");
  const close = t.match(/inscripci[oó]n(?:es)? hasta el (\d{1,2} de [a-záéíóú]+(?: de \d{4})?)/i);
  if (close) return { kind: "cierre", text: `Inscripción hasta el ${close[1]}` };
  const open = t.match(/inscripci[oó]n(?:es)? (?:abre|abren) el (\d{1,2} de [a-záéíóú]+(?: de \d{4})?(?: a las \d{1,2}:\d{2})?)/i);
  if (open) return { kind: "apertura", text: `Abre el ${open[1]}` };
  if (/a[uú]n no est[aá] abierta/i.test(t)) return { kind: "apertura", text: "Aún sin fecha de apertura" };
  return null;
}

/** Ambiente de la sede según la modalidad, para "Cómo llegar" */
function venueKind(modSlug) {
  if (modSlug === "hyrox" || modSlug === "deka" || modSlug === "hyatlon" || modSlug === "hybrid-day") return "indoor";
  if (modSlug === "ocr" || modSlug === "spartan") return "outdoor";
  if (modSlug === "hurbax") return "street";
  return null;
}

/**
 * Párrafos de la sección "Sobre esta prueba".
 * ctx: { modName, modSlug, weeksLeft, monthCount, ccaaYearCount, nextSameMod, prevSameMod, price, statusKey, window }
 */
export function raceAbout(race, ctx) {
  const out = [];
  const when = race.fecha_iso;
  if (!when) return out;
  const mes = MESES[Number(when.slice(5, 7)) - 1];
  const year = when.slice(0, 4);
  const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // Si la sede ya nombra la ciudad ("Centro de Santander", "IFEMA Madrid"), se usa la sede sola
  const sedeHasCity = race.ubicacion && race.municipio && norm(race.ubicacion).includes(norm(race.municipio));
  const prov = race.provincia && race.provincia !== race.municipio ? ` (${race.provincia})` : "";
  const where = sedeHasCity ? `${race.ubicacion}${prov}` : race.municipio ? `${race.municipio}${prov}` : "";
  const sede = !sedeHasCity && race.ubicacion && race.ubicacion !== race.municipio ? `, en ${race.ubicacion}` : "";
  const multi = race.fecha_fin_iso && race.fecha_fin_iso !== when;

  // 1. Qué, cuándo y dónde
  out.push(
    `${race.nombre} es una prueba de ${ctx.modName === "Carrera híbrida" ? "fitness híbrido" : ctx.modName} que ${multi ? `empieza el ${weekday(when)} ${fechaLarga(when)} y dura hasta el ${weekday(race.fecha_fin_iso)} ${fechaLarga(race.fecha_fin_iso)}` : `se celebra el ${weekday(when)} ${fechaLarga(when)}`}` +
    `${where ? ` en ${where}` : ""}${sede}.` +
    (race.formato ? ` Se compite en ${race.formato.toLowerCase().replace(/, ([^,]*)$/, " y $1")}.` : "") +
    (race.distancia ? ` Distancia o formato: ${race.distancia}.` : "") +
    (multi ? " En las pruebas de varios días cada categoría compite en una tanda concreta: tu día y tu hora salen en el horario que publica el organizador." : "")
  );

  // 2. Precio, inscripción y tiempo para prepararla
  const bits = [];
  if (ctx.price) bits.push(`El precio que publica el organizador es ${ctx.price.toLowerCase()}${/desde/i.test(ctx.price) ? " (sube según se acerca la fecha en la mayoría de pruebas de este tipo)" : ""}.`);
  else bits.push("El organizador no publica el precio fuera del proceso de inscripción: lo verás en su web antes de pagar.");
  if (ctx.window) bits.push(`${ctx.window.text}.`);
  else if (ctx.statusKey === "abierta") bits.push("Cuando lo comprobamos, la inscripción estaba abierta.");
  else if (ctx.statusKey === "proximamente") bits.push("La inscripción todavía no estaba abierta cuando lo comprobamos.");
  else if (ctx.statusKey === "agotada") bits.push("Las plazas estaban agotadas cuando lo comprobamos; algunas pruebas abren lista de espera o reventa oficial.");
  if (ctx.weeksLeft != null && ctx.weeksLeft >= 0) {
    if (ctx.weeksLeft >= 12) bits.push(`Quedan ${ctx.weeksLeft} semanas: tiempo de sobra para un bloque completo de preparación.`);
    else if (ctx.weeksLeft >= 6) bits.push(`Quedan ${ctx.weeksLeft} semanas: suficiente si ya corres y entrenas fuerza; justo si partes de cero.`);
    else if (ctx.weeksLeft >= 2) bits.push(`Quedan ${ctx.weeksLeft} semanas: más que mejorar la forma, toca ensayar las estaciones y llegar descansado.`);
    else bits.push("Es inminente: esta semana solo toca soltar piernas y revisar el material.");
  }
  out.push(bits.join(" "));

  // 3. Contexto en el calendario
  const ctxBits = [];
  if (ctx.monthCount > 0) ctxBits.push(`En ${mes} de ${year} hay ${ctx.monthCount} ${ctx.monthCount === 1 ? "prueba más" : "pruebas más"} con fecha en España`);
  if (race.comunidad && ctx.ccaaYearCount > 1) ctxBits.push(`${ctxBits.length ? "y en" : "En"} ${race.comunidad} hay ${ctx.ccaaYearCount} en todo ${year}, contando esta`);
  let p3 = ctxBits.length ? `${ctxBits.join(" ")}.` : "";
  if (ctx.nextSameMod) p3 += ` La siguiente de ${ctx.modName} es ${ctx.nextSameMod.nombre}, el ${fechaLarga(ctx.nextSameMod.fecha_iso)}${ctx.nextSameMod.municipio ? ` en ${ctx.nextSameMod.municipio}` : ""}.`;
  else if (ctx.prevSameMod) p3 += ` Es la última de ${ctx.modName} con fecha publicada; la anterior es ${ctx.prevSameMod.nombre}, el ${fechaLarga(ctx.prevSameMod.fecha_iso)}.`;
  if (p3.trim()) out.push(p3.trim());
  return out;
}

/** Párrafo de "Cómo llegar" */
export function raceGettingThere(race, ctx) {
  const city = race.municipio || race.ubicacion;
  if (!city) return null;
  const kind = venueKind(ctx.modSlug);
  const region = [race.provincia && race.provincia !== city && race.provincia !== race.comunidad ? `provincia de ${race.provincia}` : null, race.comunidad !== city ? race.comunidad : null].filter(Boolean).join(", ");
  let t = `La prueba es en ${city}${region ? ` (${region})` : ""}${race.ubicacion && race.ubicacion !== city ? `, en ${race.ubicacion}` : ""}.`;
  if (kind === "indoor") t += " Es en recinto cubierto: el calentamiento suele hacerse en una zona aparte y conviene llegar una hora antes de tu tanda para recoger el dorsal y dejar la bolsa.";
  if (kind === "outdoor") t += " Es al aire libre: mira el parte del tiempo, lleva ropa de cambio y una bolsa para el calzado mojado, y cuenta con que el aparcamiento cerca de la salida se llena pronto.";
  if (kind === "street") t += " Se corre por el centro de la ciudad, con calles cortadas durante la prueba: mejor llegar en transporte público o aparcar fuera del recorrido.";
  if (ctx.centersCount > 0) t += ` Si vienes de fuera y quieres hacer una última sesión, en la provincia tenemos ${ctx.centersCount} centros donde entrenar.`;
  return t;
}

/** Enlace de mapa (búsqueda de la sede en Google Maps, sin coordenadas inventadas) */
export function mapsHref(race) {
  const q = [race.ubicacion, race.municipio, race.provincia, "España"].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
