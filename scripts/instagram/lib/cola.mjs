// Cola diaria de Reels (instagram/queue/qNN-*.json, generada con scripts/instagram/build-queue.mjs).
// Cada Reel tiene su "fecha" (YYYY-MM-DD, hora de Madrid) y se publica ese día a las 19:00.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const QUEUE_DIR = path.join(ROOT, "instagram/queue");

export function loadQueue() {
  if (!existsSync(QUEUE_DIR)) return [];
  return readdirSync(QUEUE_DIR)
    .filter((f) => /^q\d{2}-[a-z0-9-]+\.json$/.test(f))
    .map((f) => JSON.parse(readFileSync(path.join(QUEUE_DIR, f), "utf8")))
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id));
}

/**
 * Reel que toca hoy: el de la fecha de hoy o, si alguno de días anteriores se quedó sin publicar
 * (fallo o parón), el más antiguo pendiente de los últimos 7 días, para no perderlo.
 */
export function reelDeHoy(today, publicados) {
  const pendientes = loadQueue().filter((r) => !publicados.has(r.id) && r.fecha <= today);
  const hoy = pendientes.find((r) => r.fecha === today);
  if (hoy) return hoy;
  const limite = new Date(`${today}T12:00:00Z`);
  limite.setUTCDate(limite.getUTCDate() - 7);
  return pendientes.find((r) => r.fecha >= limite.toISOString().slice(0, 10)) || null;
}

/** Días de cola que quedan desde hoy (para avisar antes de que se acabe) */
export const diasDeCola = (today, publicados) => loadQueue().filter((r) => r.fecha >= today && !publicados.has(r.id)).length;

/** Errores del guion de la cola (lista vacía si es válido) */
export function validarReelCola(r) {
  const e = [];
  const req = (c, m) => !c && e.push(`${r.id}: ${m}`);
  req(/^q\d{2}-[a-z0-9-]+$/.test(r.id || ""), "id inválido");
  req(/^\d{4}-\d{2}-\d{2}$/.test(r.fecha || ""), "fecha inválida");
  req(["ciencia", "tecnica", "calendario"].includes(r.tipo), "tipo inválido");
  req(Array.isArray(r.escenas) && r.escenas.length >= 4 && r.escenas.length <= 7, "entre 4 y 7 escenas");
  req(r.narracion && r.narracion.escenas?.length === r.escenas?.length, "una frase de narración por escena");
  req(Array.isArray(r.conclusion) && r.conclusion.length === 2, "conclusión: 2 líneas");
  req(Array.isArray(r.aplicacion) && r.aplicacion.length === 3, "aplicación: 3 puntos");
  req(typeof r.caption === "string" && r.caption.includes("hybridracehub.com/"), "el caption debe llevar la ruta de la web");
  req(Array.isArray(r.hashtags) && r.hashtags.length >= 3 && r.hashtags.length <= 5, "3-5 hashtags");
  if (r.tipo === "ciencia") {
    req((r.referencias || []).length > 0, "ciencia sin referencia");
    req(r.escenas.some((x) => x.grafica?.fuente || x.fuente), "ciencia sin fuente corta en pantalla");
  }
  const palabras = [...(r.narracion?.escenas || []), r.narracion?.conclusion, r.narracion?.aplicacion, r.narracion?.cierre].join(" ").split(/\s+/).filter(Boolean).length;
  // ~2,6 palabras por segundo con edge-tts al -3 %: 30-45 s son unas 75-120 palabras (más pausas y tarjetas)
  req(palabras >= 60 && palabras <= 125, `narración de ${palabras} palabras (objetivo 30-45 s)`);
  return e;
}
