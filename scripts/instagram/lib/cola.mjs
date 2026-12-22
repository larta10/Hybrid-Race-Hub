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
  req(Array.isArray(r.escenas) && r.escenas.length >= (r.version === 2 ? 3 : 4) && r.escenas.length <= 7, r.version === 2 ? "entre 3 y 7 escenas" : "entre 4 y 7 escenas");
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
  if (r.version !== 2) {
    // Versión 1 (solo q01, ya programado): reglas de entonces
    req(palabras >= 60 && palabras <= 125, `narración de ${palabras} palabras (objetivo 30-45 s)`);
    return e;
  }
  // v2: 20-30 s. Con edge-tts Álvaro y sus pausas salen unas 1,9 palabras por segundo: 40-60 palabras
  req(palabras >= (r.tipo === "calendario" ? 30 : 40) && palabras <= 60, `narración de ${palabras} palabras (objetivo 20-30 s)`);
  const planos = bibliotecaIds();
  (r.escenas || []).forEach((x, i) => {
    const n = `escena ${i + 1}`;
    // Solo fotografía y vídeo real: nada de ilustraciones, monigotes ni poses dibujadas
    req(!x.ilustracion && !x.tecnica?.pose, `${n}: ilustración o monigote (prohibido: solo fotografía y vídeo real)`);
    req(x.foto?.plano || x.sin_imagen || x.clip?.id, `${n}: sin plano real ni sin_imagen`);
    if (x.foto?.plano) req(planos.has(x.foto.plano), `${n}: plano desconocido ${x.foto.plano}`);
    if (x.tecnica) req(x.foto?.plano && Array.isArray(x.tecnica.puntos) && x.tecnica.puntos.length >= 2, `${n}: la técnica va sobre un plano real con al menos 2 puntos`);
  });
  if (r.foto_final?.plano) req(planos.has(r.foto_final.plano), `plano final desconocido ${r.foto_final.plano}`);
  req(!r.ilustracion_final, "ilustración final (prohibido)");
  return e;
}

/** Planos de un reel v2 (escenas y final) */
export const planosDe = (r) => [...(r.escenas || []).map((x) => x.foto?.plano), r.foto_final?.plano].filter(Boolean);

let _bib = null;
function bibliotecaIds() {
  if (!_bib) {
    const f = path.join(ROOT, "instagram/clips/biblioteca.json");
    _bib = new Set(existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).planos.map((p) => p.id) : []);
  }
  return _bib;
}
