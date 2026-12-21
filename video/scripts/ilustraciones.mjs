// Ilustraciones de escena para los Reels de la cola (instagram/queue/*.json), con el estilo de instagram/style-guide.md.
//
//   node video/scripts/ilustraciones.mjs                 -> todas las escenas con "ilustracion" de la cola
//   node video/scripts/ilustraciones.mjs q01-athx-hypro  -> solo ese Reel
//
// Generación gratuita: Pollinations (FLUX, sin clave) y, si falla, Hugging Face Inference (FLUX.1-schnell, con
// HF_TOKEN). Último recurso: foto real de Unsplash (con UNSPLASH_ACCESS_KEY). Posprocesado propio con sharp
// (desaturación, tinte, cuantización de paleta, grano y viñeta) y caché en instagram/assets/ilustraciones/.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(ROOT, "package.json"));
const sharp = require("sharp");

export const QUEUE_DIR = path.join(ROOT, "instagram/queue");
export const CACHE_DIR = path.join(ROOT, "instagram/assets/ilustraciones");
const ESTILO_VERSION = "v1";
const W = 1152, H = 2048; // margen para el Ken Burns sobre 1080 x 1920

export const PROMPT_BASE =
  "editorial graphic novel illustration, ink drawing with crosshatching and paper grain, dark limited palette of black and greys with a single muted steel-blue accent, realistic athletic proportions, dynamic but believable movement, indoor industrial arena with dramatic side light, medium-wide shot, three-quarter view";
export const NEGATIVO =
  "no text, no letters, no logos, no watermark, no close-up of hands or faces, no extra limbs, no deformed body, no 3d render, no glossy plastic look, no cartoon, no anime";
// Semilla base por serie: misma serie, mismo "pulso" visual
export const SEMILLAS = { ciencia: 41027, tecnica: 52219, calendario: 63311, comunidad: 74403 };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (s) => createHash("sha1").update(s).digest("hex").slice(0, 16);

export function promptCompleto(escena) {
  return `${escena.prompt}, ${PROMPT_BASE}. ${NEGATIVO}`;
}

/** Clave de caché: mismo prompt + semilla + versión de estilo -> mismo archivo */
export function claveCache(prompt, seed) {
  return hash(`${ESTILO_VERSION}|${seed}|${prompt}`);
}

async function fetchImagen(url, opts = {}, timeoutMs = 120000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { ...opts, signal: ctl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const tipo = r.headers.get("content-type") || "";
    if (!/^image\//.test(tipo)) throw new Error(`no es una imagen (${tipo})`);
    return Buffer.from(await r.arrayBuffer());
  } finally {
    clearTimeout(t);
  }
}

/** Control de calidad: tamaño, dimensiones y que no sea casi plana */
export async function imagenValida(buf) {
  if (!buf || buf.length < 40 * 1024) return { ok: false, motivo: `pesa ${Math.round((buf?.length || 0) / 1024)} KB` };
  try {
    const meta = await sharp(buf).metadata();
    // El plan gratuito de Pollinations devuelve como mucho ~576 px de ancho: se acepta desde 512 y se reescala
    if (!meta.width || meta.width < 512) return { ok: false, motivo: `ancho ${meta.width}` };
    const st = await sharp(buf).greyscale().stats();
    const sd = st.channels[0].stdev;
    if (sd < 18) return { ok: false, motivo: `casi plana (desviación ${sd.toFixed(1)})` };
    return { ok: true };
  } catch (e) {
    return { ok: false, motivo: `no se puede leer: ${e.message}` };
  }
}

// Plan gratuito: 1 imagen cada 45 s por red. Con POLLINATIONS_TOKEN no hay espera.
let ultimaPollinations = 0;
async function pollinations(prompt, seed) {
  const espera = process.env.POLLINATIONS_TOKEN ? 0 : 46000 - (Date.now() - ultimaPollinations);
  if (espera > 0) await sleep(espera);
  ultimaPollinations = Date.now();
  const tok = process.env.POLLINATIONS_TOKEN ? `&token=${process.env.POLLINATIONS_TOKEN}` : "";
  return fetchImagen(`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${W}&height=${H}&seed=${seed}&model=flux&nologo=true&enhance=false&safe=true${tok}`);
}

async function huggingface(prompt, seed) {
  if (!process.env.HF_TOKEN) throw new Error("sin HF_TOKEN");
  return fetchImagen("https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.HF_TOKEN}`, "Content-Type": "application/json", Accept: "image/jpeg" },
    body: JSON.stringify({ inputs: prompt, parameters: { width: 768, height: 1344, seed, num_inference_steps: 4 } }),
  });
}

async function unsplash(consulta) {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) throw new Error("sin UNSPLASH_ACCESS_KEY");
  const r = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(consulta)}&orientation=portrait&per_page=5&content_filter=high`, { headers: { Authorization: `Client-ID ${key}` } });
  if (!r.ok) throw new Error(`Unsplash HTTP ${r.status}`);
  const foto = (await r.json()).results?.[0];
  if (!foto) throw new Error("Unsplash sin resultados");
  const buf = await fetchImagen(`${foto.urls.raw}&w=${W}&h=${H}&fit=crop&fm=jpg&q=85`);
  return { buf, credito: `Foto: ${foto.user?.name} en Unsplash`, url: foto.links?.html };
}

/**
 * Posprocesado propio (estilo de instagram/style-guide.md):
 *  1. recorta el 7 % inferior (ahí pone Pollinations su marca de agua en el plan gratuito);
 *  2. grises normalizados al tamaño final;
 *  3. trazo de tinta: bordes (laplaciano) umbralizados en negro;
 *  4. tonos planos: cuantización a 5 grises (efecto impresión, sin degradados "perfectos");
 *  5. tinte frío hacia el acento, grano de papel y viñeta.
 */
export async function posprocesar(buf) {
  // Sharp aplica las operaciones en su propio orden: cada paso va en su propia llamada
  const paso = (img) => img.png().toBuffer();
  const m = await sharp(buf).metadata();
  const recortada = await sharp(buf).extract({ left: 0, top: 0, width: m.width, height: Math.round(m.height * 0.93) }).toBuffer();
  const gris = await paso(sharp(recortada).resize(W, H, { fit: "cover", position: "attention", kernel: "lanczos3" }).greyscale().normalise());
  const lap = await paso(sharp(await paso(sharp(gris).blur(1.0))).convolve({ width: 3, height: 3, kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1] }));
  const bordes = await paso(sharp(await paso(sharp(await paso(sharp(lap).linear(7, 0))).negate({ alpha: false }))).threshold(120).blur(0.6));
  const planos = await paso(sharp(await paso(sharp(gris).png({ palette: true, colours: 8, dither: 0.3 }))).removeAlpha());
  const tinta = await paso(sharp(planos).composite([{ input: await paso(sharp(gris).ensureAlpha(0.45)), blend: "over" }, { input: bordes, blend: "multiply" }]));
  // Grano: ruido RGBA con alfa bajo
  const ruido = Buffer.alloc(W * H * 4);
  let s = 1234567;
  for (let i = 0; i < W * H; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const v = 128 + ((s >> 16) % 96) - 48;
    ruido[i * 4] = ruido[i * 4 + 1] = ruido[i * 4 + 2] = v;
    ruido[i * 4 + 3] = 30;
  }
  const grano = await paso(sharp(ruido, { raw: { width: W, height: H, channels: 4 } }));
  const vineta = Buffer.from(`<svg width="${W}" height="${H}"><defs><radialGradient id="v" cx="50%" cy="46%" r="72%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.72"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/></svg>`);
  const tenida = await paso(sharp(tinta).toColourspace("srgb").tint({ r: 169, g: 196, b: 224 }).linear(0.9, 0));
  return sharp(tenida).composite([{ input: grano, blend: "overlay" }, { input: vineta }]).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

export const RAW_DIR = path.join(CACHE_DIR, "raw");

/**
 * Imagen de una escena: de la caché o generada. Devuelve { archivo (relativo a ROOT), fuente, credito? }.
 * escena.ilustracion = { prompt, serie, consulta_foto? }
 */
export async function ilustracionDeEscena(il, indice, log = console.log) {
  const prompt = promptCompleto(il);
  const base = SEMILLAS[il.serie] ?? 90001;
  mkdirSync(CACHE_DIR, { recursive: true });
  const seeds = [base + indice, base + indice + 1000, base + indice + 2000];
  // Caché: cualquiera de las semillas ya generada sirve
  for (const seed of seeds) {
    const f = path.join(CACHE_DIR, `${claveCache(prompt, seed)}.jpg`);
    if (existsSync(f)) return { archivo: path.relative(ROOT, f).replace(/\\/g, "/"), fuente: "cache", seed };
  }
  const intentos = [
    ...seeds.map((seed) => ({ nombre: `pollinations seed ${seed}`, seed, fn: () => pollinations(prompt, seed) })),
    { nombre: "huggingface FLUX.1-schnell", seed: seeds[0], fn: () => huggingface(prompt, seeds[0]) },
  ];
  for (const it of intentos) {
    try {
      const buf = await it.fn();
      const qc = await imagenValida(buf);
      if (!qc.ok) {
        log(`    ${it.nombre}: descartada (${qc.motivo})`);
        continue;
      }
      const out = await posprocesar(buf);
      const f = path.join(CACHE_DIR, `${claveCache(prompt, it.seed)}.jpg`);
      mkdirSync(RAW_DIR, { recursive: true });
      writeFileSync(path.join(RAW_DIR, path.basename(f)), buf); // original, para reestilar sin regenerar
      writeFileSync(f, out);
      log(`    ${it.nombre}: ok -> ${path.basename(f)}`);
      return { archivo: path.relative(ROOT, f).replace(/\\/g, "/"), fuente: it.nombre, seed: it.seed };
    } catch (e) {
      log(`    ${it.nombre}: ${e.message}`);
      await sleep(3000);
    }
  }
  try {
    const { buf, credito, url } = await unsplash(il.consulta_foto || il.prompt.split(",")[0]);
    const out = await posprocesar(buf);
    const f = path.join(CACHE_DIR, `unsplash-${hash(url || il.prompt)}.jpg`);
    writeFileSync(f, out);
    log(`    unsplash: ok (${credito})`);
    return { archivo: path.relative(ROOT, f).replace(/\\/g, "/"), fuente: "unsplash", credito, url };
  } catch (e) {
    log(`    unsplash: ${e.message}`);
  }
  return null;
}

export const BIBLIOTECA = path.join(CACHE_DIR, "biblioteca.json");
export const revision = () => {
  try {
    return JSON.parse(readFileSync(path.join(CACHE_DIR, "revision.json"), "utf8"));
  } catch {
    return {};
  }
};
export const cargarBiblioteca = () => JSON.parse(readFileSync(BIBLIOTECA, "utf8"));

/** Genera (o recupera de la caché) todas las ilustraciones de la biblioteca. Devuelve cuántas faltan. */
export async function prepararBiblioteca({ claves = null, log = console.log } = {}) {
  const bib = cargarBiblioteca();
  const todas = Object.keys(bib).filter((k) => !k.startsWith("_"));
  // Orden: el de "claves" si se pasa (prioridad); la semilla depende siempre de la posición en la biblioteca completa
  const lista = claves ? claves.filter((k) => todas.includes(k)) : todas;
  let faltan = 0;
  for (const k of lista) {
    const i = todas.indexOf(k);
    const e = bib[k];
    if (e.archivo && existsSync(path.join(ROOT, e.archivo))) continue;
    log(`  ${k}`);
    const r = await ilustracionDeEscena(e, i, log);
    if (r) {
      // Se relee el archivo antes de guardar para no pisar cambios hechos a mano mientras tanto (p. ej. "revisada")
      const actual = cargarBiblioteca();
      actual[k] = { ...actual[k], archivo: r.archivo, ...(r.credito ? { credito: r.credito } : {}) };
      writeFileSync(BIBLIOTECA, JSON.stringify(actual, null, 2) + "\n");
    } else faltan++;
  }
  return faltan;
}

/** Archivo de la ilustración de una escena (por clave de la biblioteca o propia), o null */
export function archivoIlustracion(il, bib = null) {
  if (!il) return null;
  if (il.archivo && existsSync(path.join(ROOT, il.archivo))) return il.archivo;
  const b = (bib || cargarBiblioteca())[il.clave];
  // Revisión a ojo (revision.json): una imagen rechazada (movimiento poco creíble, deformaciones, texto) no se usa
  const rev = revision()[il.clave];
  if (b?.revisada === false || rev === false || rev?.ok === false) return null;
  // Las de técnica (estaciones) solo se usan aprobadas a ojo: ahí es donde más se nota un movimiento falso
  if (b?.serie === "tecnica" && !(rev === true || rev?.ok === true)) return null;
  return b?.archivo && existsSync(path.join(ROOT, b.archivo)) ? b.archivo : null;
}

/** Rellena escena.ilustracion.archivo en cada escena del Reel (y lo guarda en el JSON) */
export async function prepararIlustraciones(reel, { guardar = true, log = console.log } = {}) {
  let cambios = 0;
  for (const [i, e] of (reel.escenas || []).entries()) {
    if (!e.ilustracion || e.ilustracion.clave) continue; // las de la biblioteca se preparan aparte
    if (e.ilustracion.archivo && existsSync(path.join(ROOT, e.ilustracion.archivo))) continue;
    log(`  escena ${i + 1}: ${e.ilustracion.prompt.slice(0, 70)}…`);
    const r = await ilustracionDeEscena(e.ilustracion, i, log);
    if (r) {
      e.ilustracion.archivo = r.archivo;
      if (r.credito) e.ilustracion.credito = r.credito;
      cambios++;
    }
  }
  if (guardar && cambios) writeFileSync(path.join(QUEUE_DIR, `${reel.id}.json`), JSON.stringify(reel, null, 2) + "\n");
  return cambios;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ids = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  if (process.argv.includes("--reestilar")) {
    for (const f of readdirSync(RAW_DIR)) writeFileSync(path.join(CACHE_DIR, f), await posprocesar(readFileSync(path.join(RAW_DIR, f))));
    console.log("Reestiladas");
    process.exit(0);
  }
  if (process.argv.includes("--biblioteca")) {
    const faltan = await prepararBiblioteca({ claves: ids.length ? ids : null });
    console.log(faltan ? `Faltan ${faltan} ilustraciones` : "Biblioteca completa");
    process.exit(0);
  }
  const files = readdirSync(QUEUE_DIR).filter((f) => /^q\d{2}-.+\.json$/.test(f)).filter((f) => !ids.length || ids.includes(f.replace(/\.json$/, "")));
  for (const f of files) {
    const reel = JSON.parse(readFileSync(path.join(QUEUE_DIR, f), "utf8"));
    console.log(reel.id);
    await prepararIlustraciones(reel);
  }
}
