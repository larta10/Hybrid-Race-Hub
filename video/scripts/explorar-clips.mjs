// Exploración de vídeo real para la biblioteca de clips (Fase 5, 22-12-2026).
// Busca en Pixabay (y en Pexels si hay PEXELS_API_KEY) por escena, baja la versión pequeña de cada resultado,
// saca 4 fotogramas (10, 35, 60 y 85 %) y monta una hoja por escena: una fila por clip.
// La revisión es a ojo: el ejercicio tiene que ser EXACTAMENTE el que nombra la voz, con buena técnica,
// plano cercano, esfuerzo real y luz con contraste. Lo aprobado se apunta en instagram/clips/biblioteca.json.
//
//   node video/scripts/explorar-clips.mjs <escena|--todas> [--n=8]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const FFMPEG = process.env.FFMPEG_PATH || require("ffmpeg-static");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..", "..");
const CACHE = process.env.HRH_SCOUT_DIR || "D:/hrh-video/cache/scout";
const OUT = path.join(CACHE, "hojas");

function env(k) {
  if (process.env[k]) return process.env[k];
  for (const f of [".env.local", ".env"]) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    const m = fs.readFileSync(p, "utf8").match(new RegExp(`^${k}=(.*)$`, "m"));
    if (m) return m[1].trim().replace(/^"|"$/g, "");
  }
  return null;
}

// Búsquedas por escena: lo que se VE, en inglés
export const ESCENAS = {
  "sled-push": ["sled push gym", "pushing weighted sled", "sled workout", "prowler"],
  "sled-pull": ["sled pull", "rope pull sled", "pulling rope workout", "battle rope"],
  "skierg": ["ski ergometer", "skierg", "ski erg machine", "concept2 ski"],
  "remo": ["rowing machine gym", "rowing ergometer", "concept2 rower", "indoor rower man"],
  "wall-ball": ["wall ball crossfit", "medicine ball wall throw", "wall ball shot", "medicine ball squat throw"],
  "burpee-broad-jump": ["burpee workout", "burpees crossfit", "broad jump athlete", "burpee gym"],
  "farmers-carry": ["farmers walk kettlebell", "farmer carry dumbbells", "carrying kettlebells walking", "strongman carry"],
  "sandbag-lunges": ["sandbag lunges", "sandbag workout", "walking lunge gym", "lunges barbell"],
  "sentadilla": ["barbell back squat", "squat rack gym", "heavy squat athlete", "front squat"],
  "carrera-pabellon": ["athlete running indoor", "treadmill running gym", "sprint indoor", "running man gym"],
  "rodaje-calle": ["runner street city", "man running city", "woman running street", "jogging urban"],
  "salida": ["marathon runners", "race start", "running race", "half marathon"],
  "box-gym": ["crossfit workout", "crossfit gym", "functional training", "kettlebell swing"],
  "calentamiento": ["athlete warm up", "stretching before run", "warm up exercise", "runner stretching"],
  "ocr-barro": ["obstacle race", "mud run race", "obstacle course race", "spartan race"],
  "parejas": ["partner workout", "workout together gym", "high five gym", "crossfit team"],
  "descanso": ["tired athlete", "exhausted after workout", "athlete breathing heavy", "athlete rest gym"],
  "pabellon-publico": ["crowd cheering sport", "fitness competition", "crossfit competition", "audience arena"],
};

function ff(args) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr.split("\n").slice(-3).join(" "));
}

async function pixabay(q, n) {
  const key = env("PIXABAY_API_KEY");
  if (!key) return [];
  const r = await fetch(`https://pixabay.com/api/videos/?key=${key}&q=${encodeURIComponent(q)}&per_page=${Math.max(3, n)}&safesearch=true&category=sports`);
  if (!r.ok) return [];
  const j = await r.json();
  return (j.hits || []).map(h => ({
    fuente: "pixabay", id: `pixabay-${h.id}`, url_pagina: h.pageURL, autor: h.user, autor_url: `https://pixabay.com/users/${h.user}-${h.user_id}/`,
    duracion: h.duration, ancho: h.videos.large?.width || h.videos.medium.width, alto: h.videos.large?.height || h.videos.medium.height,
    preview: (h.videos.small?.url || h.videos.tiny?.url), consulta: q,
  }));
}

async function pexels(q, n) {
  const key = env("PEXELS_API_KEY");
  if (!key) return [];
  const r = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&per_page=${n}`, { headers: { Authorization: key } });
  if (!r.ok) return [];
  const j = await r.json();
  return (j.videos || []).map(v => {
    const f = v.video_files.filter(x => x.width && x.width <= 960).sort((a, b) => b.width - a.width)[0] || v.video_files[0];
    return { fuente: "pexels", id: `pexels-${v.id}`, url_pagina: v.url, autor: v.user?.name, autor_url: v.user?.url, duracion: v.duration, ancho: v.width, alto: v.height, preview: f.link, consulta: q };
  });
}

async function explorar(escena, n) {
  const qs = ESCENAS[escena];
  if (!qs) throw new Error(`escena desconocida: ${escena}`);
  const vistos = new Set(); const lista = [];
  for (const q of qs) for (const c of [...await pixabay(q, n), ...await pexels(q, n)]) {
    if (vistos.has(c.id) || lista.length >= n * 2) continue;
    vistos.add(c.id); lista.push(c);
  }
  const dir = path.join(CACHE, escena); fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  const filas = [];
  for (const [i, c] of lista.entries()) {
    const mp4 = path.join(dir, `${c.id}.mp4`);
    try {
      if (!fs.existsSync(mp4)) { const r = await fetch(c.preview); fs.writeFileSync(mp4, Buffer.from(await r.arrayBuffer())); }
      const frames = [0.1, 0.35, 0.6, 0.85].map((p, k) => {
        const jpg = path.join(dir, `${c.id}-${k}.jpg`);
        ff(["-ss", String((c.duracion || 10) * p), "-i", mp4, "-frames:v", "1", "-vf", "scale=320:180:force_original_aspect_ratio=decrease,pad=320:180:(ow-iw)/2:(oh-ih)/2", jpg]);
        return jpg;
      });
      const fila = path.join(dir, `fila-${String(i).padStart(2, "0")}.jpg`);
      ff([...frames.flatMap(f => ["-i", f]), "-filter_complex", `hstack=inputs=4,drawtext=text='${i}':x=8:y=8:fontsize=34:fontcolor=yellow:box=1:boxcolor=black`, fila]);
      filas.push(fila); c.n = i;
    } catch (e) { console.log("  ✗", c.id, e.message.slice(0, 80)); }
  }
  if (filas.length) ff([...filas.flatMap(f => ["-i", f]), "-filter_complex", `vstack=inputs=${filas.length}`, path.join(OUT, `${escena}.jpg`)]);
  fs.writeFileSync(path.join(OUT, `${escena}.json`), JSON.stringify(lista.filter(c => c.n !== undefined), null, 1));
  console.log(escena, filas.length, "clips →", path.join(OUT, `${escena}.jpg`));
}

const [obj, ...rest] = process.argv.slice(2);
const n = Number((rest.find(a => a.startsWith("--n=")) || "--n=6").split("=")[1]);
for (const e of obj === "--todas" ? Object.keys(ESCENAS) : [obj]) await explorar(e, n);
