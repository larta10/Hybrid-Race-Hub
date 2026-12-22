// Control de calidad visual de los Reels v2 (instagram/style-guide.md).
//
// Pregunta de la revisión: «¿parece grabado por un profesional en una competición?». Nota de 0 a 10.
// Un Reel v2 solo se publica con nota ≥ 8 (publish.mjs). La nota que manda es la de la revisión a ojo
// (instagram/clips/qa-visual.json, ligada al hash del guion: si el guion cambia, hay que revisarlo otra vez);
// sin revisión, la nota automática, que mira lo que se puede medir:
//   - cobertura de imagen real (escenas con foto o vídeo real),
//   - duración de la narración (20-30 s; calendario hasta 31),
//   - narración presente, estación sin metraje (requiere_metraje),
//   - con --video: fotogramas negros o planos (sin imagen) en el render.
//
//   node scripts/instagram/qa-visual.mjs [ids…] [--proximos=3] [--video=dir] [--hoja] [--alerta]
//   node scripts/instagram/qa-visual.mjs q02-… --nota=8 --comentario="…"     (guarda la revisión a ojo)
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { loadQueue } from "./lib/cola.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REGISTRO = path.join(ROOT, "instagram/clips/qa-visual.json");
const AUDIO = path.join(ROOT, "instagram/reels/audio");
export const NOTA_MINIMA = 8;

/** Hash de lo que se ve y se oye: escenas, planos, narración y textos (no el caption) */
export function hashReel(r) {
  const visto = { escenas: r.escenas, foto_final: r.foto_final, narracion: r.narracion, gancho: r.gancho, conclusion: r.conclusion, aplicacion: r.aplicacion, tarjeta_final: r.tarjeta_final };
  return createHash("sha1").update(JSON.stringify(visto)).digest("hex").slice(0, 12);
}

const leerRegistro = () => (existsSync(REGISTRO) ? JSON.parse(readFileSync(REGISTRO, "utf8")) : { revisiones: {} });

/** Nota automática a partir del guion (y del render si se pasa analisisVideo) */
export function evaluarGuion(r, analisisVideo = null) {
  const problemas = [];
  const escenas = r.escenas || [];
  // Una escena de gráfica cuenta como cubierta: la gráfica es el contenido
  const conImagen = escenas.filter((e) => e.foto?.plano || e.clip?.id || e.grafica).length;
  const cobertura = escenas.length ? conImagen / escenas.length : 0;
  let nota = 10;
  if (cobertura < 1) {
    nota -= (1 - cobertura) * 6;
    problemas.push(`${escenas.length - conImagen} de ${escenas.length} escenas sin imagen real ni gráfica`);
  }
  const words = path.join(AUDIO, `${r.id}.words.json`);
  const dur = existsSync(words) ? JSON.parse(readFileSync(words, "utf8")).duracion : null;
  const max = r.tipo === "calendario" ? 31 : 30.5;
  if (dur == null) { nota -= 2; problemas.push("sin narración generada"); }
  else if (dur < 18 || dur > max) { nota -= 2; problemas.push(`dura ${dur.toFixed(1)} s (objetivo 20-30)`); }
  if (r.requiere_metraje) { nota = Math.min(nota, 6); problemas.push("estación sin foto ni vídeo real: hace falta metraje propio"); }
  if (analisisVideo) {
    if (analisisVideo.negro > 1) { nota -= 3; problemas.push(`${analisisVideo.negro.toFixed(1)} s en negro`); }
    if (analisisVideo.plano > 0.35) { nota -= 1; problemas.push(`${Math.round(analisisVideo.plano * 100)} % de fotogramas sin textura (fondo liso)`); }
  }
  return { nota: Math.max(0, Math.round(nota * 10) / 10), cobertura, duracion: dur, problemas };
}

/** Nota que decide la publicación: la revisión a ojo si es de este guion; si no, la automática */
export function notaReel(r) {
  const rev = leerRegistro().revisiones[r.id];
  const auto = evaluarGuion(r);
  if (rev && rev.hash === hashReel(r)) return { nota: rev.nota, fuente: "revisión", comentario: rev.comentario, auto };
  return { nota: auto.nota, fuente: "automática", auto };
}

export const publicable = (r) => r.version !== 2 || notaReel(r).nota >= NOTA_MINIMA;

// ---------- análisis del render ----------
function ffmpegBin() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  try { return createRequire(path.join(ROOT, "video", "package.json"))("ffmpeg-static"); } catch { return "ffmpeg"; }
}

async function analizarVideo(mp4, hoja) {
  const sharp = (await import("sharp")).default;
  const dir = path.join(path.dirname(mp4), `.qa-${path.basename(mp4, ".mp4")}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const ff = ffmpegBin();
  spawnSync(ff, ["-hide_banner", "-loglevel", "error", "-i", mp4, "-vf", "fps=2,scale=135:240", path.join(dir, "f%04d.png")]);
  const frames = readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
  let negro = 0, plano = 0;
  for (const f of frames) {
    const { channels } = await sharp(path.join(dir, f)).stats();
    const media = (channels[0].mean + channels[1].mean + channels[2].mean) / 3;
    const desv = (channels[0].stdev + channels[1].stdev + channels[2].stdev) / 3;
    if (media < 6) negro += 0.5;
    if (desv < 12) plano += 1;
  }
  if (hoja) spawnSync(ff, ["-hide_banner", "-loglevel", "error", "-y", "-i", mp4, "-vf", "fps=1/2,scale=216:384,tile=9x2:padding=4", "-frames:v", "1", hoja]);
  rmSync(dir, { recursive: true, force: true });
  return { negro, plano: frames.length ? plano / frames.length : 0, fotogramas: frames.length };
}

// ---------- CLI ----------
async function main() {
  const args = process.argv.slice(2);
  const opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=");
  const cola = loadQueue();
  let ids = args.filter((a) => !a.startsWith("--"));
  if (opt("proximos")) {
    const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
    ids = cola.filter((r) => r.fecha >= hoy && r.version === 2).sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).slice(0, Number(opt("proximos"))).map((r) => r.id);
  }
  if (!ids.length) ids = cola.filter((r) => r.version === 2).map((r) => r.id);

  // Guardar una revisión a ojo
  if (opt("nota")) {
    const reg = leerRegistro();
    for (const id of ids) {
      const r = cola.find((x) => x.id === id);
      if (!r) throw new Error(`no está en la cola: ${id}`);
      reg.revisiones[id] = { nota: Number(opt("nota")), hash: hashReel(r), fecha: new Date().toISOString().slice(0, 10), comentario: opt("comentario") || "" };
      console.log(`✓ ${id}: nota ${opt("nota")} guardada`);
    }
    writeFileSync(REGISTRO, JSON.stringify(reg, null, 2) + "\n");
    return;
  }

  const filas = [];
  for (const id of ids) {
    const r = cola.find((x) => x.id === id);
    if (!r) { filas.push({ id, nota: 0, problemas: ["no está en la cola"] }); continue; }
    const mp4 = opt("video") ? path.join(opt("video"), `${id}.mp4`) : null;
    const video = mp4 && existsSync(mp4) ? await analizarVideo(mp4, args.includes("--hoja") ? mp4.replace(/\.mp4$/, "-hoja.jpg") : null) : null;
    const auto = evaluarGuion(r, video);
    const n = notaReel(r);
    const nota = n.fuente === "revisión" ? n.nota : auto.nota;
    filas.push({ id, fecha: r.fecha, nota, fuente: n.fuente, problemas: auto.problemas, duracion: auto.duracion });
    console.log(`${nota >= NOTA_MINIMA ? "✓" : "✗"} ${id} (${r.fecha}) nota ${nota} [${n.fuente}]${auto.duracion ? ` · ${auto.duracion.toFixed(1)} s` : ""}${auto.problemas.length ? ` · ${auto.problemas.join("; ")}` : ""}`);
  }
  const malos = filas.filter((f) => f.nota < NOTA_MINIMA);
  if (args.includes("--alerta") && malos.length) {
    const { enviarAlerta } = await import("./lib/alertas.mjs");
    await enviarAlerta(
      `${malos.length} Reel(s) de los próximos días por debajo de ${NOTA_MINIMA}`,
      `Estos Reels no se publicarán con la versión nueva hasta que se arreglen (si no, sale el siguiente que esté bien o un carrusel):\n\n${malos.map((f) => `- ${f.id} (${f.fecha}): nota ${f.nota}. ${f.problemas.join("; ")}`).join("\n")}\n\nRevisión: node scripts/instagram/qa-visual.mjs <id> --video=<carpeta> --hoja`,
    );
  }
  if (malos.length && args.includes("--estricto")) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
