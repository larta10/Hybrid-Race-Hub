// Prueba de la lógica de horas (lib/horario.mjs) con fechas simuladas, en invierno (CET, UTC+1) y verano (CEST, UTC+2).
//   node scripts/instagram/test-horario.mjs
import assert from "node:assert/strict";
import { planPublicacion, instanteMadrid, diaVigilado } from "./lib/horario.mjs";

// Hora de Madrid → instante UTC
const madrid = (dia, hhmm, offset) => new Date(`${dia}T${hhmm}:00+0${offset}:00`);
const casos = [
  // [estación, día, hora Madrid, offset, modo esperado, día publicado esperado]
  ["invierno", "2027-01-15", "12:30", 1, "esperar", "2027-01-15"], // 390 min > 355−30: ver abajo
  ["invierno", "2027-01-15", "18:50", 1, "esperar", "2027-01-15"],
  ["invierno", "2027-01-15", "19:05", 1, "ya", "2027-01-15"],
  ["invierno", "2027-01-15", "23:30", 1, "ya", "2027-01-15"],
  ["invierno", "2027-01-16", "00:24", 1, "ya", "2027-01-15"],
  ["verano", "2027-07-15", "12:30", 2, "esperar", "2027-07-15"],
  ["verano", "2027-07-15", "18:50", 2, "esperar", "2027-07-15"],
  ["verano", "2027-07-15", "19:05", 2, "ya", "2027-07-15"],
  ["verano", "2027-07-15", "23:30", 2, "ya", "2027-07-15"],
  ["verano", "2027-07-16", "00:24", 2, "ya", "2027-07-15"],
];

let fallos = 0;
for (const [est, dia, hhmm, off, modo, diaPub] of casos) {
  const ahora = madrid(dia, hhmm, off);
  const p = planPublicacion(ahora);
  // 12:30 → 19:00 son 390 min: no caben en 355 − 30 = 325, así que esa ejecución sale y la publica la siguiente
  const esperado = hhmm === "12:30" ? "salir" : modo;
  const ok = p.modo === esperado && p.dia === diaPub;
  if (!ok) fallos++;
  console.log(`${ok ? "✓" : "✗"} ${est} ${dia} ${hhmm} (UTC ${ahora.toISOString().slice(11, 16)}) → ${p.modo} · día ${p.dia}${p.objetivo ? ` · publica a las ${p.objetivo.toISOString().slice(11, 16)} UTC` : ""} · ${p.motivo}`);
}

// 19:00 de Madrid = 18:00 UTC en invierno y 17:00 UTC en verano, también en los días de cambio de hora
assert.equal(instanteMadrid("2027-01-15").toISOString(), "2027-01-15T18:00:00.000Z");
assert.equal(instanteMadrid("2027-07-15").toISOString(), "2027-07-15T17:00:00.000Z");
assert.equal(instanteMadrid("2027-03-28").toISOString(), "2027-03-28T17:00:00.000Z"); // cambio a verano
assert.equal(instanteMadrid("2027-10-31").toISOString(), "2027-10-31T18:00:00.000Z"); // cambio a invierno

// Las cron de 13:17 y 15:17 UTC esperan hasta las 19:00 en los dos horarios; la de 11:17 sale (no le cabe la espera) y la recoge la de 13:17
for (const [hhmm, dia, modo] of [["13:17", "2027-01-15", "esperar"], ["15:17", "2027-01-15", "esperar"], ["13:17", "2027-07-15", "esperar"], ["11:17", "2027-01-15", "salir"]]) {
  const p = planPublicacion(new Date(`${dia}T${hhmm}:00Z`));
  const ok = p.modo === modo;
  if (!ok) fallos++;
  console.log(`${ok ? "✓" : "✗"} cron ${hhmm} UTC ${dia} → ${p.modo} (${p.motivo})`);
}

// Un trabajo que empezó a las 12:40 (dura hasta las 18:35 y necesita 30 min de margen): a las 17:30 ya no le da tiempo a esperar
const tarde = planPublicacion(madrid("2027-01-15", "17:30", 1), { inicioJob: madrid("2027-01-15", "12:40", 1) });
if (tarde.modo !== "salir") fallos++;
console.log(`${tarde.modo === "salir" ? "✓" : "✗"} trabajo empezado a las 12:40, a las 17:30 → ${tarde.modo}`);

// Vigilancia de las 22:00
for (const [dia, hhmm, off, d, avisar] of [["2027-01-15", "22:05", 1, "2027-01-15", true], ["2027-01-15", "21:00", 1, "2027-01-15", false], ["2027-01-16", "01:30", 1, "2027-01-15", true], ["2027-07-15", "22:05", 2, "2027-07-15", true]]) {
  const v = diaVigilado(madrid(dia, hhmm, off));
  const ok = v.dia === d && v.avisar === avisar;
  if (!ok) fallos++;
  console.log(`${ok ? "✓" : "✗"} vigilancia ${dia} ${hhmm} → día ${v.dia}, ${v.avisar ? "comprueba" : "aún no"}`);
}

if (fallos) {
  console.log(`\n${fallos} fallo(s)`);
  process.exit(1);
}
console.log("\nHorario correcto");
