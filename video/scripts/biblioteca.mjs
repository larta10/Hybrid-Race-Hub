// Biblioteca visual de los Reels (v2, 22-12-2026): solo fotografía y vídeo REAL de competición.
//
// Pixabay y Pexels no tienen metraje de las estaciones de HYROX con nota ≥ 8 (revisión del 22-12-2026 en
// scripts/informes/instagram-v2-2026-12-22.md), así que, como pide el encargo, cada estación sin clip bueno usa
// fotografía real de competición con movimiento de cámara (Remotion: video/src/components/FotoReal.jsx).
//
// De cada foto salen uno o más PLANOS verticales 1080 × 1920 (encuadre abierto, medio o cerrado) con el mismo
// tratamiento cinematográfico: contraste, negros profundos, saturación contenida, tono algo frío en las sombras
// y viñeta. Los planos se suben a Supabase Storage (bucket instagram, carpeta biblioteca/): nunca al repo.
// El registro con autor, licencia y enlace queda en instagram/clips/biblioteca.json.
//
//   node video/scripts/biblioteca.mjs            prepara y sube lo que falte
//   node video/scripts/biblioteca.mjs --hoja     además, hoja de contactos en D:/hrh-video/out/biblioteca.jpg
//   node video/scripts/biblioteca.mjs --forzar   rehace todo
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..", "..");
const CACHE = process.env.HRH_BIBLIOTECA_DIR || (fs.existsSync("D:/hrh-video") ? "D:/hrh-video/cache/biblioteca" : path.join(ROOT, "video", "cache", "biblioteca"));
const REGISTRO = path.join(ROOT, "instagram", "clips", "biblioteca.json");
const SUPABASE_URL = process.env.SUPABASE_URL || "https://ssyljhtganuaanczxeep.supabase.co";
const BUCKET = "instagram";
const W = 1080, H = 1920;
const VERSION = 1; // cambia si cambia el tratamiento

const commons = (f) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}`;
const unsplash = (cdn) => `${cdn}?q=90&w=4800`;
const HF = { autor: "HybridFitty", licencia: "CC BY 4.0", licencia_url: "https://creativecommons.org/licenses/by/4.0/" };
const UNS = { licencia: "Licencia Unsplash", licencia_url: "https://unsplash.com/license" };
const PEX = { licencia: "Licencia Pexels", licencia_url: "https://www.pexels.com/license/" };

// nota: puntuación a ojo frente a la referencia ("¿parece hecha por un profesional en una competición?"). Solo ≥ 8.
// planos: fx/fy = centro del encuadre (0-1 sobre el original), z = zoom sobre el mayor recorte 9:16 que cabe.
export const FOTOS = [
  { foto: "trineo-frontal-pabellon", nota: 10, ...UNS, autor: "Alexandre Ricart", pagina: "https://unsplash.com/photos/v1pRzleDk2M",
    url: unsplash("https://images.unsplash.com/photo-1739283180408-e64cfd394c5e"), que: "Sled push de frente en pabellón, esfuerzo, fondo oscuro",
    planos: { abierto: { fx: 0.5, fy: 0.55, z: 1 }, cerrado: { fx: 0.5, fy: 0.45, z: 1.5 } }, escenas: ["sled-push"] },
  { foto: "burpees-pabellon", nota: 8, ...UNS, autor: "Alexandre Ricart", pagina: "https://unsplash.com/photos/tbjIlLVmamQ",
    url: unsplash("https://images.unsplash.com/photo-1739283180407-21e27d5c0735"), que: "Burpee en competición, pabellón oscuro",
    planos: { medio: { fx: 0.56, fy: 0.6, z: 1.3 }, cerrado: { fx: 0.6, fy: 0.62, z: 1.9 } }, escenas: ["burpee-broad-jump"] },
  { foto: "zancadas-saco-estocolmo", nota: 9, ...HF, pagina: "https://commons.wikimedia.org/wiki/File:Stockholm_HYROX_lunges.jpg",
    url: commons("Stockholm HYROX lunges.jpg"), que: "Zancadas con saco, HYROX Estocolmo",
    planos: { medio: { fx: 0.55, fy: 0.5, z: 1 }, cerrado: { fx: 0.55, fy: 0.42, z: 1.45 } }, escenas: ["sandbag-lunges"] },
  { foto: "zancadas-saco-competicion", nota: 8.5, ...UNS, autor: "Grace Anne Bobadilla", pagina: "https://unsplash.com/photos/S2u10SEGh_Y",
    url: unsplash("https://images.unsplash.com/photo-1780398633323-6a110a014fd0"), que: "Zancadas con saco en competición",
    planos: { medio: { fx: 0.5, fy: 0.45, z: 1 }, cerrado: { fx: 0.5, fy: 0.33, z: 1.6 } }, escenas: ["sandbag-lunges"] },
  { foto: "saco-hombros-pabellon", nota: 8.5, ...UNS, autor: "Daan Sonneveld", pagina: "https://unsplash.com/photos/NinlX2lM5mw",
    url: unsplash("https://images.unsplash.com/photo-1779126751423-e47215ec02e6"), que: "Atleta con el saco sobre los hombros, esfuerzo, pabellón",
    planos: { medio: { fx: 0.5, fy: 0.4, z: 1 }, cerrado: { fx: 0.5, fy: 0.3, z: 1.5 } }, escenas: ["sandbag-lunges"] },
  { foto: "remo-campeonato", nota: 8, ...HF, pagina: "https://commons.wikimedia.org/wiki/File:Lauren_Rowing_2021_World_Championships.jpg",
    url: commons("Lauren Rowing 2021 World Championships.jpg"), que: "Remo en el Campeonato del Mundo 2021, público detrás",
    planos: { medio: { fx: 0.6, fy: 0.55, z: 1 }, cerrado: { fx: 0.6, fy: 0.5, z: 1.35 } }, escenas: ["remo"] },
  { foto: "remo-pabellon-hyrox", nota: 8.5, ...UNS, autor: "Grace Anne Bobadilla", pagina: "https://unsplash.com/photos/ggIv3nJXx78",
    url: unsplash("https://images.unsplash.com/photo-1780398585038-d77d3817c3c6"), que: "Remo en HYROX, atleta cerca, pabellón oscuro",
    planos: { medio: { fx: 0.55, fy: 0.45, z: 1 }, cerrado: { fx: 0.5, fy: 0.38, z: 1.4 } }, escenas: ["remo"] },
  { foto: "salida-carrera-pabellon", nota: 8, ...HF, pagina: "https://commons.wikimedia.org/wiki/File:Stockholm_HYROX_run_out.jpg",
    url: commons("Stockholm HYROX run out.jpg"), que: "Atleta saliendo a correr, HYROX Estocolmo",
    planos: { abierto: { fx: 0.5, fy: 0.5, z: 1 }, cerrado: { fx: 0.5, fy: 0.4, z: 1.4 } }, escenas: ["carrera-pabellon", "salida"] },
  { foto: "pareja-carrera-pabellon", nota: 8, ...UNS, autor: "Daan Sonneveld", pagina: "https://unsplash.com/photos/zrtTvAAANTM",
    url: unsplash("https://images.unsplash.com/photo-1779126751404-54acffdb307d"), que: "Pareja corriendo hacia el pabellón en competición",
    planos: { medio: { fx: 0.5, fy: 0.62, z: 1.15 } }, escenas: ["parejas", "carrera-pabellon"] },
  { foto: "bici-aire-competicion", nota: 8.5, ...HF, pagina: "https://commons.wikimedia.org/wiki/File:Assault_Bike_Spartan_Games_2.jpg",
    url: commons("Assault Bike Spartan Games 2.jpg"), que: "Bici de aire en competición (Spartan Games), esfuerzo máximo",
    planos: { medio: { fx: 0.66, fy: 0.45, z: 1 }, cerrado: { fx: 0.5, fy: 0.3, z: 1.35 } }, escenas: ["motor"] },
  { foto: "sendero-competicion", nota: 8.5, ...HF, pagina: "https://commons.wikimedia.org/wiki/File:Spartan_Games_2_Trail_Run_Lauren_Weeks.jpg",
    url: commons("Spartan Games 2 Trail Run Lauren Weeks.jpg"), que: "Carrera por sendero en competición (Spartan Games)",
    planos: { medio: { fx: 0.58, fy: 0.5, z: 1 }, cerrado: { fx: 0.6, fy: 0.42, z: 1.4 } }, escenas: ["rodaje", "ocr-barro"] },
  { foto: "ocr-barro-arrastre", nota: 8.5, ...PEX, autor: "Fernando Lucas", pagina: "https://www.pexels.com/photo/37926868/",
    url: "https://images.pexels.com/photos/37926868/pexels-photo-37926868.jpeg?auto=compress&w=4000", que: "Arrastre por el barro en carrera de obstáculos",
    planos: { medio: { fx: 0.55, fy: 0.55, z: 1 }, cerrado: { fx: 0.55, fy: 0.5, z: 1.5 } }, escenas: ["ocr-barro"] },
  { foto: "ocr-barro-salida", nota: 8, ...PEX, autor: "Fernando Lucas", pagina: "https://www.pexels.com/photo/37926830/",
    url: "https://images.pexels.com/photos/37926830/pexels-photo-37926830.jpeg?auto=compress&w=4000", que: "Salida en el barro, carrera de obstáculos",
    planos: { medio: { fx: 0.5, fy: 0.5, z: 1 }, cerrado: { fx: 0.5, fy: 0.45, z: 1.5 } }, escenas: ["ocr-barro"] },
];

// Tono: sombras algo frías y altas luces neutras (matriz de color suave), contraste y viñeta
const vineta = Buffer.from(
  `<svg width="${W}" height="${H}"><defs><radialGradient id="v" cx="50%" cy="45%" r="78%">` +
  `<stop offset="50%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.55"/>` +
  `</radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/></svg>`);

async function plano(src, { fx, fy, z }) {
  const { width: SW, height: SH } = await sharp(src).metadata();
  const r = W / H;
  let cw = Math.min(SW, SH * r), ch = cw / r;
  cw = Math.round(cw / z); ch = Math.round(ch / z);
  const left = Math.max(0, Math.min(SW - cw, Math.round(fx * SW - cw / 2)));
  const top = Math.max(0, Math.min(SH - ch, Math.round(fy * SH - ch / 2)));
  const base = await sharp(src).extract({ left, top, width: cw, height: ch })
    .resize(W, H, { kernel: "lanczos3" })
    .modulate({ saturation: 0.82 })
    .recomb([[1.0, 0.02, -0.02], [0.0, 1.0, 0.0], [-0.01, 0.03, 1.02]])
    .linear(1.12, -12)
    .gamma(1.06)
    .sharpen({ sigma: 0.6 })
    .toBuffer();
  return { buf: await sharp(base).composite([{ input: vineta, blend: "multiply" }]).jpeg({ quality: 86, mozjpeg: true }).toBuffer(), escala: W / cw };
}

function clave() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return process.env.SUPABASE_SERVICE_ROLE_KEY;
  const f = path.join(ROOT, ".env.local");
  const m = fs.existsSync(f) && fs.readFileSync(f, "utf8").match(/^SUPABASE_SERVICE_ROLE_KEY=(.*)$/m);
  return m ? m[1].trim() : null;
}

async function subir(buf, archivo) {
  const key = clave();
  if (!key) throw new Error("Falta SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${archivo}`, {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "image/jpeg", "x-upsert": "true", "Cache-Control": "31536000" }, body: buf,
  });
  if (!r.ok) throw new Error(`subida ${archivo}: ${r.status} ${await r.text()}`);
}

export const urlPublica = (archivo) => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${archivo}`;

/** Ruta local de un plano (lo baja de nuestro bucket si falta). Nunca descarga de la fuente original en el render. */
export async function planoLocal(p) {
  const dest = path.join(CACHE, path.basename(p.archivo));
  if (fs.existsSync(dest)) return dest;
  fs.mkdirSync(CACHE, { recursive: true });
  const r = await fetch(urlPublica(p.archivo));
  if (!r.ok) throw new Error(`no se pudo bajar ${p.archivo}: ${r.status}`);
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return dest;
}

export function cargarBiblioteca() {
  return JSON.parse(fs.readFileSync(REGISTRO, "utf8"));
}

async function main() {
  const forzar = process.argv.includes("--forzar");
  fs.mkdirSync(path.join(CACHE, "orig"), { recursive: true });
  const prev = fs.existsSync(REGISTRO) ? JSON.parse(fs.readFileSync(REGISTRO, "utf8")) : { planos: [] };
  const hechos = new Map(prev.planos.map((p) => [p.id, p]));
  const planos = [];
  for (const f of FOTOS) {
    const orig = path.join(CACHE, "orig", `${f.foto}.jpg`);
    for (const [encuadre, cfg] of Object.entries(f.planos)) {
      const id = `${f.foto}-${encuadre}`;
      const archivo = `biblioteca/v${VERSION}/${id}.jpg`;
      const firma = JSON.stringify([cfg, VERSION]);
      const ya = hechos.get(id);
      if (!forzar && ya && ya.firma === firma && fs.existsSync(path.join(CACHE, `${id}.jpg`))) { planos.push(ya); continue; }
      if (!fs.existsSync(orig)) {
        const r = await fetch(f.url, { headers: { "User-Agent": "HybridRaceHub-reels/1.0" }, redirect: "follow" });
        if (!r.ok) { console.log("✗", f.foto, r.status); break; }
        fs.writeFileSync(orig, Buffer.from(await r.arrayBuffer()));
      }
      const { buf, escala } = await plano(fs.readFileSync(orig), cfg);
      fs.writeFileSync(path.join(CACHE, `${id}.jpg`), buf);
      await subir(buf, archivo);
      planos.push({
        id, tipo: "foto", foto: f.foto, encuadre, escenas: f.escenas, nota: f.nota, que: f.que,
        archivo, autor: f.autor, licencia: f.licencia, licencia_url: f.licencia_url, pagina: f.pagina,
        ampliacion: Math.round(escala * 100) / 100, firma,
      });
      console.log("✓", id, `×${escala.toFixed(2)}`, `${Math.round(buf.length / 1024)} KB`);
    }
  }
  const out = {
    actualizado: new Date().toISOString().slice(0, 10),
    nota: "Planos verticales 1080×1920 de fotografía real de competición (nota ≥ 8). Archivos en Supabase Storage (bucket instagram), nunca en el repo. Generado por video/scripts/biblioteca.mjs.",
    planos,
  };
  fs.mkdirSync(path.dirname(REGISTRO), { recursive: true });
  fs.writeFileSync(REGISTRO, JSON.stringify(out, null, 2) + "\n");
  console.log(planos.length, "planos en", REGISTRO);
  if (process.argv.includes("--hoja")) {
    const cw = 270, chh = 480, cols = 7, rows = Math.ceil(planos.length / cols);
    const comp = [];
    for (const [i, p] of planos.entries()) {
      const b = await sharp(path.join(CACHE, `${p.id}.jpg`)).resize(cw, chh).composite([{ input: Buffer.from(`<svg width="${cw}" height="34"><rect width="${cw}" height="34" fill="black" opacity="0.7"/><text x="6" y="24" font-size="17" fill="yellow">${i} ${p.id.slice(0, 26)}</text></svg>`), top: 0, left: 0 }]).jpeg().toBuffer();
      comp.push({ input: b, left: (i % cols) * cw, top: Math.floor(i / cols) * chh });
    }
    const dest = fs.existsSync("D:/hrh-video") ? "D:/hrh-video/out/biblioteca.jpg" : path.join(CACHE, "hoja.jpg");
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    await sharp({ create: { width: cw * cols, height: chh * rows, channels: 3, background: "#000" } }).composite(comp).jpeg({ quality: 82 }).toFile(dest);
    console.log("hoja:", dest);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"))) await main();
