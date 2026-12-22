// Publica el contenido del día en Instagram (Graph API). Orden:
//  1. El Reel de la cola diaria (instagram/queue, uno por día a las 19:00 de Madrid).
//  2. Si no hay cola o falla: el Reel del tema si está listo y, si no, el carrusel (instagram/posts) o el del calendario.
// Cualquier fallo, la cola vacía o un día sin publicar manda un email a hola@hybridracehub.com (lib/alertas.mjs).
// GitHub Actions lo ejecuta cada día; en local: DRY_RUN=true node scripts/instagram/publish.mjs
// Modo manual: node scripts/instagram/publish.mjs --id=<id de la cola>  → publica ese Reel ya (nota ≥ 8), lo registra
// con la fecha de hoy y se niega si ese id ya está publicado. No mira la hora ni la regla de uno al día.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { env, supabaseKey, mask, STORAGE_BUCKET } from "./lib/config.mjs";
import { graph } from "./lib/graph.mjs";
import { loadPosts, buildCalendarPost, fullCaption } from "./lib/posts.mjs";
import { loadReels, reelReady, calendarReady } from "./lib/reels.mjs";
import { renderPost } from "./render.mjs";
import { sendReserveEmail } from "./lib/reserve.mjs";
import { enviarAlerta } from "./lib/alertas.mjs";
import { reelDeHoy, loadQueue, diasDeCola } from "./lib/cola.mjs";
import { publicable, notaReel, NOTA_MINIMA } from "./qa-visual.mjs";
import { tokenVigente } from "./token.mjs";
import { planPublicacion } from "./lib/horario.mjs";

const VIDEO_DAYS_KEPT = 7;
const REEL_TIMEOUT_MIN = 15;

const DRY_RUN = String(process.env.DRY_RUN || "").toLowerCase() === "true";
const ID_MANUAL = process.argv.find((a) => a.startsWith("--id="))?.slice(5) || null;
const SUPABASE_URL = process.env.SUPABASE_URL || "https://ssyljhtganuaanczxeep.supabase.co";
const RESERVE_MIN = 10;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Fechas en Europe/Madrid ----------
const madridISO = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(d);
const addDays = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const weekday = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 = domingo

// IG_DATE simula otro día, solo en pruebas (DRY_RUN): en real siempre manda la fecha de hoy.
// Ejecuciones programadas (lib/horario.mjs): el cron de GitHub llega 3-6 h tarde, así que el workflow arranca varias
// veces al día; cada ejecución renderiza y ESPERA hasta las 19:00 de Madrid si la espera le cabe (timeout del trabajo
// menos un margen), publica ya si son más de las 19:00 y, de 0:00 a 5:59, publica el hueco del día anterior.
const PROGRAMADA = !DRY_RUN && !ID_MANUAL && process.env.GITHUB_EVENT_NAME === "schedule";
const INICIO_JOB = process.env.HRH_INICIO_JOB ? new Date(Number(process.env.HRH_INICIO_JOB) * 1000) : new Date();
const PLAN = PROGRAMADA ? planPublicacion(new Date(), { inicioJob: INICIO_JOB, timeoutMin: Number(process.env.HRH_TIMEOUT_MIN || 355) }) : null;
const TODAY = (DRY_RUN && process.env.IG_DATE) || PLAN?.dia || madridISO();
let YA_PUBLICADO_POR_OTRA = false;

/**
 * Justo antes de llamar a la API para publicar: espera hasta las 19:00 si toca y vuelve a mirar que nadie haya
 * publicado ya el día mientras tanto. Devuelve false si ya hay publicación (no se publica otra).
 */
async function antesDePublicar() {
  if (PLAN?.modo === "esperar") {
    const ms = PLAN.objetivo.getTime() - Date.now();
    if (ms > 0) {
      console.log(`Listo para publicar. Espera de ${Math.ceil(ms / 60000)} min hasta las 19:00 de Madrid…`);
      await sleep(ms);
    }
  }
  const ya = (await publishedIds()).some((r) => r.fecha === TODAY && !/^x\d/.test(r.post_id));
  if (ya) {
    console.log(`Mientras esperaba, otra ejecución ya publicó el ${TODAY}. No se publica otra.`);
    YA_PUBLICADO_POR_OTRA = true;
  }
  return !ya;
}
const DOW = weekday(TODAY);
const FIRST_SATURDAY = DOW === 6 && Number(TODAY.slice(8, 10)) <= 7;
const PILAR_DEL_DIA = FIRST_SATURDAY ? "producto" : ["comunidad", "calendario", "estaciones", "entrenamiento", "errores", "ocr", "nutricion"][DOW];

// Estados de carrera que no se anuncian: canceladas, terminadas o sin fecha confirmada
const ESTADO_EXCLUIDO = /cancel|suspend|aplaz|finaliz|celebrad|pendiente|verificar|por confirmar/i;

const supabaseKeyValue = supabaseKey();
if (!supabaseKeyValue) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
const db = createClient(SUPABASE_URL, supabaseKeyValue, { auth: { persistSession: false } });

async function logRun(post_id, status, extra = {}) {
  const { error } = await db.from("ig_posts_log").insert({ post_id, fecha: TODAY, status, tipo: "carrusel", ...extra });
  if (error) console.error(`No se pudo registrar en ig_posts_log: ${error.message}`);
}

async function publishedIds() {
  const { data, error } = await db.from("ig_posts_log").select("post_id,fecha").eq("status", "published");
  if (error) throw new Error(`ig_posts_log: ${error.message}`);
  return data;
}

async function upcomingRaces() {
  const { data, error } = await db
    .from("races")
    .select("nombre,fecha_iso,municipio,provincia,ubicacion,modalidad,modalidad_parent,estado")
    .gte("fecha_iso", TODAY)
    .lte("fecha_iso", addDays(TODAY, 21))
    .in("modalidad_parent", ["ocr", "funcional"])
    .order("fecha_iso", { ascending: true })
    .limit(100);
  if (error) throw new Error(`races: ${error.message}`);
  return data.filter((r) => !ESTADO_EXCLUIDO.test(r.estado || "")).slice(0, 7);
}

function pickStatic(posts, done, pilar) {
  const pending = posts.filter((p) => !done.has(p.id));
  // Si no quedan posts de material el primer sábado, sale el de nutrición/recuperación que tocaba
  const alt = pilar === "producto" ? "nutricion" : null;
  return pending.find((p) => p.pilar === pilar) || (alt && pending.find((p) => p.pilar === alt)) || pending[0] || null;
}

async function uploadImages(post, images) {
  const urls = [];
  for (let i = 0; i < images.length; i++) {
    const key = `${TODAY}/${post.id}/${i + 1}.jpg`;
    const { error } = await db.storage.from(STORAGE_BUCKET).upload(key, images[i], { contentType: "image/jpeg", upsert: true, cacheControl: "3600" });
    if (error) throw new Error(`Storage (${key}): ${error.message}`);
    urls.push(db.storage.from(STORAGE_BUCKET).getPublicUrl(key).data.publicUrl);
  }
  // Instagram descarga las imágenes por URL: tienen que responder 200 sin autenticación
  for (const url of urls) {
    let ok = false;
    for (let a = 0; a < 3 && !ok; a++) {
      const r = await fetch(url, { method: "GET" }).catch(() => null);
      ok = r?.status === 200 && (r.headers.get("content-type") || "").includes("image/jpeg");
      if (!ok) await sleep(3000 * (a + 1));
    }
    if (!ok) throw new Error(`La imagen no es pública o no responde 200: ${url}`);
  }
  return urls;
}

async function waitFinished(containerId, token, label, { minutes = 3, every = 5000 } = {}) {
  const deadline = Date.now() + minutes * 60 * 1000;
  for (;;) {
    const { status_code, status } = await graph("GET", `/${containerId}`, { fields: "status_code,status" }, token);
    if (status_code === "FINISHED") return;
    if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`Contenedor ${label} en estado ${status_code}: ${status || ""}`);
    if (Date.now() > deadline) throw new Error(`Contenedor ${label} sin terminar tras ${minutes} minutos (${status_code})`);
    await sleep(every);
  }
}

// ---------- Reels ----------

/** Sube un archivo al bucket y comprueba que la URL pública responde 200 con el tipo correcto */
async function uploadPublic(key, buffer, contentType) {
  const { error } = await db.storage.from(STORAGE_BUCKET).upload(key, buffer, { contentType, upsert: true, cacheControl: "3600" });
  if (error) throw new Error(`Storage (${key}): ${error.message}`);
  const url = db.storage.from(STORAGE_BUCKET).getPublicUrl(key).data.publicUrl;
  let ok = false;
  for (let a = 0; a < 3 && !ok; a++) {
    const r = await fetch(url, { method: "HEAD" }).catch(() => null);
    ok = r?.status === 200 && (r.headers.get("content-type") || "").includes(contentType.split("/")[1]);
    if (!ok) await sleep(3000 * (a + 1));
  }
  if (!ok) throw new Error(`El archivo no es público o no responde 200: ${url}`);
  return url;
}

/** Renderiza el Reel del tema (o el del calendario) con Remotion. Solo usa clips revisados. */
async function renderReelFor(reel, { exigirClips }) {
  // Import dinámico: si las dependencias de video/ no están instaladas, falla aquí y salta el respaldo
  const video = await import("../../video/scripts/render.mjs");
  const outDir = fileURLToPath(new URL("../../video/out/publish/", import.meta.url));
  if (reel.calendario) return video.renderCalendar({ id: reel.id, carreras: reel.carreras, rango: reel.rango, outDir, fecha: TODAY, soloRevisados: true, exigirClips });
  return video.renderReel(reel, { outDir, fecha: TODAY, soloRevisados: true, exigirClips, conVoz: vozActiva() });
}

/** Configuración de la voz (instagram/reels/voz.json). En pruebas se usa siempre para poder revisarla. */
function vozConfig() {
  try {
    return JSON.parse(readFileSync(new URL("../../instagram/reels/voz.json", import.meta.url), "utf8"));
  } catch {
    return {};
  }
}
const vozActiva = () => DRY_RUN || vozConfig().activa === true;

/**
 * Caption del reel: el del guion + atribución de la música si es CC BY ("Música: Título – Autor (CC BY)")
 * + "Voz generada con IA." (y la atribución de la voz si su licencia la pide) cuando lleva narración.
 */
function reelCaption(reel) {
  const m = reel.__musica;
  const lineas = [];
  if (m?.atribucion) lineas.push(`Música: ${m.atribucion}`);
  if (reel.__conVoz) {
    lineas.push("Voz generada con IA.");
    const at = vozConfig().atribucion;
    if (at) lineas.push(at);
  }
  return fullCaption({ ...reel, caption: [reel.caption.trim(), ...lineas].join("\n") });
}

async function publishReel(reel, videoUrl, coverUrl) {
  const token = env("IG_ACCESS_TOKEN");
  const igUser = env("IG_USER_ID");
  const c = await graph("POST", `/${igUser}/media`, { media_type: "REELS", video_url: videoUrl, cover_url: coverUrl, caption: reelCaption(reel), share_to_feed: true }, token);
  console.log(`  contenedor del reel: ${c.id}`);
  await waitFinished(c.id, token, "reel", { minutes: REEL_TIMEOUT_MIN, every: 10000 });
  const published = await graph("POST", `/${igUser}/media_publish`, { creation_id: c.id }, token);
  return published.id;
}

/**
 * Intenta el Reel del día. Devuelve true si queda hecho (publicado, o subido en DRY_RUN).
 * Si falla, registra el fallo con tipo 'reel' y devuelve false para que salga el carrusel.
 */
async function tryReel(topicId, reel, listo, { alertar = false } = {}) {
  const t0 = Date.now();
  try {
    const r = await renderReelFor(reel, { exigirClips: !DRY_RUN });
    console.log(`  render: ${r.duracion.toFixed(1)} s de vídeo, ${r.mb.toFixed(1)} MB, ${Math.round((Date.now() - t0) / 1000)} s${r.musica ? ` · música: ${r.musica}` : ""}`);
    reel.__musica = r.pista;
    reel.__conVoz = Boolean(r.conVoz);
    if (reel.narracion && !r.conVoz) console.warn("  AVISO: el reel sale sin voz (narración desactivada, ausente o desactualizada).");
    console.log(`  caption (final, últimas líneas):\n${reelCaption(reel).split("\n").slice(-3).join("\n")}`);
    const base = `reels/${TODAY}/${reel.id}`;
    const videoUrl = await uploadPublic(`${base}.mp4`, readFileSync(r.mp4), "video/mp4");
    const coverUrl = await uploadPublic(`${base}.jpg`, readFileSync(r.jpg), "image/jpeg");
    console.log(`  ${videoUrl}\n  ${coverUrl}`);
    if (DRY_RUN) {
      console.log(`DRY_RUN: reel renderizado y subido. No se publica.${listo ? "" : " (En real hoy saldría el carrusel: el reel aún no está listo.)"}`);
      await logRun(topicId, "dry_run", { tipo: "reel" });
      return true;
    }
    if (!ID_MANUAL && !(await antesDePublicar())) return true;
    const mediaId = await publishReel(reel, videoUrl, coverUrl);
    console.log(`Reel publicado: ${mediaId}`);
    await logRun(topicId, "published", { ig_media_id: mediaId, tipo: "reel" });
    return true;
  } catch (e) {
    console.warn(`AVISO: el reel ha fallado (${e.message}). Se publica el carrusel del mismo tema.`);
    await logRun(topicId, "failed", { tipo: "reel", error: String(e.message).slice(0, 2000) });
    if (alertar) await enviarAlerta(`falló el Reel ${reel.id}`, `El Reel programado para ${TODAY} (${reel.id}) ha fallado:

${e.message}

Se intenta publicar un carrusel en su lugar.`, { dryRun: DRY_RUN });
    return false;
  }
}

/** Borra del bucket los vídeos de reels/{fecha}/ con más de 7 días */
async function cleanupOldVideos() {
  const limite = addDays(TODAY, -VIDEO_DAYS_KEPT);
  const { data: dias, error } = await db.storage.from(STORAGE_BUCKET).list("reels", { limit: 1000 });
  if (error) return console.warn(`  Limpieza: ${error.message}`);
  for (const d of dias || []) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.name) || d.name >= limite) continue;
    const { data: files } = await db.storage.from(STORAGE_BUCKET).list(`reels/${d.name}`, { limit: 1000 });
    const paths = (files || []).map((f) => `reels/${d.name}/${f.name}`);
    if (!paths.length) continue;
    const { error: e2 } = await db.storage.from(STORAGE_BUCKET).remove(paths);
    console.log(e2 ? `  Limpieza reels/${d.name}: ${e2.message}` : `  Limpieza: borrados ${paths.length} archivos de reels/${d.name}`);
  }
}

async function createImageContainer(igUser, token, params) {
  try {
    return await graph("POST", `/${igUser}/media`, params, token);
  } catch (e) {
    // Si la API no acepta alt_text en esta cuenta o versión, se publica sin él antes que fallar
    if (params.alt_text && /alt_text/i.test(e.message)) {
      console.warn("  alt_text no aceptado; se reintenta sin él");
      const { alt_text, ...rest } = params;
      return graph("POST", `/${igUser}/media`, rest, token);
    }
    throw e;
  }
}

async function publishToInstagram(post, urls) {
  const token = env("IG_ACCESS_TOKEN");
  const igUser = env("IG_USER_ID");
  const caption = fullCaption(post);
  let creationId;

  if (urls.length === 1) {
    const c = await createImageContainer(igUser, token, { image_url: urls[0], caption, alt_text: post.alt_text?.[0] });
    await waitFinished(c.id, token, "imagen");
    creationId = c.id;
  } else {
    const children = [];
    for (let i = 0; i < urls.length; i++) {
      const c = await createImageContainer(igUser, token, { image_url: urls[i], is_carousel_item: true, alt_text: post.alt_text?.[i] });
      children.push(c.id);
      console.log(`  hijo ${i + 1}/${urls.length}: ${c.id}`);
    }
    for (const [i, id] of children.entries()) await waitFinished(id, token, `hijo ${i + 1}`);
    const carousel = await graph("POST", `/${igUser}/media`, { media_type: "CAROUSEL", children: children.join(","), caption }, token);
    console.log(`  carrusel: ${carousel.id}`);
    await waitFinished(carousel.id, token, "carrusel");
    creationId = carousel.id;
  }
  const published = await graph("POST", `/${igUser}/media_publish`, { creation_id: creationId }, token);
  return published.id;
}

async function checkReserve(posts, done) {
  if (DOW !== 0) return;
  const left = posts.filter((p) => !done.has(p.id)).length;
  console.log(`Reserva: ${left} posts estáticos sin publicar`);
  if (left >= RESERVE_MIN) return;
  const key = process.env.RESEND_API_KEY;
  if (DRY_RUN) return console.log(`  (DRY_RUN) se enviaría el aviso "Instagram: quedan ${left} publicaciones"`);
  if (!key) return console.warn("  Falta RESEND_API_KEY: no se envía el aviso");
  try {
    await sendReserveEmail(left, key);
    console.log("  Aviso enviado a hola@hybridracehub.com");
  } catch (e) {
    console.warn(`  No se pudo enviar el aviso: ${e.message}`);
  }
}

// ---------- Main ----------
/** Modo manual (--id): publica un Reel concreto de la cola */
async function publicarManual(id) {
  const reel = loadQueue().find((r) => r.id === id);
  if (!reel) throw new Error(`no hay ningún Reel ${id} en instagram/queue`);
  const published = await publishedIds();
  if (published.some((r) => r.post_id === id)) {
    console.log(`${id} ya está publicado: no se repite.`);
    process.exitCode = 1;
    return;
  }
  if (!publicable(reel)) {
    const n = notaReel(reel);
    console.log(`${id} tiene nota ${n.nota} (${n.fuente}), por debajo de ${NOTA_MINIMA}: no se publica.`);
    process.exitCode = 1;
    return;
  }
  console.log(`Publicación manual: ${id} (nota ${notaReel(reel).nota}), registrada con fecha ${TODAY}`);
  if (!(await tryReel(id, reel, true))) process.exitCode = 1;
}

async function main() {
  if (ID_MANUAL) {
    try {
      const t = await tokenVigente();
      if (t) process.env.IG_ACCESS_TOKEN = t;
    } catch (e) {
      console.warn(`No se pudo leer app_secrets (${e.message}); se usa IG_ACCESS_TOKEN`);
    }
    return publicarManual(ID_MANUAL);
  }
  console.log(`Fecha (Madrid): ${TODAY} · pilar del día: ${PILAR_DEL_DIA}${DRY_RUN ? " · DRY_RUN" : ""}`);
  if (!DRY_RUN) console.log(`Token ${mask(process.env.IG_ACCESS_TOKEN)} · cuenta ${process.env.IG_USER_ID || "(sin IG_USER_ID)"}`);

  if (PLAN) {
    console.log(`Horario: ${PLAN.motivo} (día ${PLAN.dia}).`);
    if (PLAN.modo === "salir") return;
  }
  // El token vigente está en Supabase (app_secrets, lo renueva instagram-token.yml); si no, el secreto de GitHub
  try {
    const t = await tokenVigente();
    if (t) process.env.IG_ACCESS_TOKEN = t;
  } catch (e) {
    console.warn(`No se pudo leer app_secrets (${e.message}); se usa IG_ACCESS_TOKEN`);
  }
  const published = await publishedIds();
  // Los reels especiales (ids "x…", scripts/instagram/publish-extra.mjs) no cuentan como publicación del día
  if (published.some((r) => r.fecha === TODAY && !/^x\d/.test(r.post_id))) {
    console.log("Ya hay una publicación registrada hoy. Nada que hacer.");
    return;
  }
  const done = new Set(published.map((r) => r.post_id));
  const posts = loadPosts();

  // ---- 1. Cola diaria de Reels ----
  // v2: un Reel con nota < 8 (scripts/instagram/qa-visual.mjs) no se publica. Sale el siguiente de la cola que sí
  // la tenga (de los próximos 7 días), y el apartado vuelve a su sitio cuando se arregle. Ningún día sin publicar.
  let qreel = reelDeHoy(TODAY, done);
  if (qreel && !publicable(qreel)) {
    const n = notaReel(qreel);
    console.log(`Reel ${qreel.id} con nota ${n.nota} (${n.fuente}): no se publica en la versión nueva`);
    await enviarAlerta(`${qreel.id} no llega a ${NOTA_MINIMA}`, `El Reel programado para ${qreel.fecha} tiene nota ${n.nota} (${n.fuente}): ${n.auto.problemas.join("; ") || n.comentario || "revisión a ojo"}. Hoy sale el siguiente que esté bien.`, { dryRun: DRY_RUN });
    qreel = loadQueue().find((r) => !done.has(r.id) && r.fecha > TODAY && r.fecha <= addDays(TODAY, 7) && publicable(r)) || null;
  }
  const quedan = diasDeCola(TODAY, done);
  if (quedan <= 5 && DOW === 0) await enviarAlerta(`quedan ${quedan} días de Reels en la cola`, `La cola de instagram/queue se acaba en ${quedan} días. Genera la siguiente tanda con scripts/instagram/build-queue.mjs.`, { dryRun: DRY_RUN });
  if (qreel) {
    console.log(`Reel de la cola: ${qreel.id} (${qreel.tipo}, programado para ${qreel.fecha})`);
    if (await tryReel(qreel.id, qreel, true, { alertar: true })) {
      await cleanupOldVideos();
      return;
    }
  }

  let post = null;
  if (PILAR_DEL_DIA === "calendario") {
    const races = await upcomingRaces();
    console.log(`Carreras en los próximos 21 días: ${races.length}`);
    if (races.length >= 2) post = buildCalendarPost(races, TODAY, addDays(TODAY, 21));
  }
  if (!post) post = pickStatic(posts, done, PILAR_DEL_DIA === "calendario" ? null : PILAR_DEL_DIA);
  if (!post) {
    console.log("No quedan posts sin publicar.");
    process.exitCode = 1; // un día sin publicar no es un éxito: el workflow sale en rojo
    await enviarAlerta(`hoy (${TODAY}) no se ha publicado nada`, "No hay Reel en la cola para hoy ni carruseles pendientes. Genera más contenido (scripts/instagram/build-queue.mjs) para que la cuenta no se pare.", { dryRun: DRY_RUN });
    await checkReserve(posts, done);
    return;
  }
  console.log(`Tema: ${post.id} (${post.pilar})`);

  // ---- Reel del mismo tema ----
  let reel = null;
  let estado = { listo: false, motivos: ["no hay guion de Reel para este tema"] };
  if (post.pilar === "calendario") {
    const cal = post.slides[1];
    reel = { id: post.id, calendario: true, carreras: cal.carreras, rango: cal.subtitulo, caption: `${post.caption}\n\nVídeo: Pixabay`, hashtags: post.hashtags };
    estado = calendarReady();
  } else {
    reel = loadReels().find((r) => r.post_carrusel_id === post.id) || null;
    if (reel) estado = reelReady(reel);
  }
  if (reel && (estado.listo || DRY_RUN)) {
    console.log(`Reel: ${reel.id}${estado.listo ? "" : ` (prueba: ${estado.motivos.join("; ")})`}`);
    if (await tryReel(post.id, reel, estado.listo)) {
      if (!DRY_RUN) done.add(post.id);
      await cleanupOldVideos();
      await checkReserve(posts, done);
      return;
    }
  } else if (reel) {
    console.log(`Reel ${reel.id} sin publicar todavía: ${estado.motivos.join("; ")}. Sale el carrusel.`);
  }

  console.log(`Carrusel: ${post.id} (${post.slides.length} slides)`);
  try {
    const images = await renderPost(post);
    const urls = await uploadImages(post, images);
    urls.forEach((u) => console.log(`  ${u}`));

    if (DRY_RUN) {
      console.log("DRY_RUN: imágenes subidas y comprobadas. No se crean contenedores ni se publica.");
      await logRun(post.id, "dry_run");
    } else {
      if (!(await antesDePublicar())) return;
      const mediaId = await publishToInstagram(post, urls);
      console.log(`Publicado: ${mediaId}`);
      await logRun(post.id, "published", { ig_media_id: mediaId });
      done.add(post.id);
    }
  } catch (e) {
    console.error(`ERROR: ${e.message}`);
    await logRun(post.id, "failed", { error: String(e.message).slice(0, 2000) });
    await enviarAlerta(`falló la publicación del ${TODAY}`, `No se pudo publicar ${post.id}:

${e.message}`, { dryRun: DRY_RUN });
    process.exitCode = 1;
    return;
  }
  await cleanupOldVideos();
  await checkReserve(posts, done);
}

main().catch(async (e) => {
  console.error(`ERROR: ${e.message}`);
  await enviarAlerta(`error al publicar (${TODAY})`, `El script de publicación ha fallado:

${e.stack || e.message}`, { dryRun: DRY_RUN });
  process.exit(1);
});
