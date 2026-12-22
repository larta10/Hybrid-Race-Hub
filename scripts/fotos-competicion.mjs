/**
 * Fotos reales de competición (rediseño 22-12-2026). Descarga el original de cada foto elegida (nota ≥ 8 frente a la
 * referencia: atleta de cerca, esfuerzo visible, fondo de pabellón o público desenfocado) y genera dos recortes con el
 * mismo tratamiento: un poco más de contraste, algo menos de saturación, negros profundos y viñeta suave.
 *
 *   public/fotos/<key>-m.webp  800 × 1000 (vertical, móvil)
 *   public/fotos/<key>-d.webp  1600 × 840 (horizontal, escritorio y portadas)
 *   public/fotos/<key>-h.webp  2400 × 1000 (solo las que llevan `h`: portada de la home en escritorio, máx. 300 KB).
 *                              La foto real (1920 × 1000, mismo tratamiento) va a la derecha sobre fondo #0A0B0C, fundida
 *                              en su borde izquierdo: deja sitio al texto sin tapar al atleta ni las barras del trineo.
 *
 * Uso: node scripts/fotos-competicion.mjs [key ...]   (sin argumentos, todas)
 * Fuentes permitidas: Unsplash (licencia Unsplash, nada de Unsplash+), Pexels (licencia Pexels) y Wikimedia Commons.
 * Autor, licencia y enlace de cada una están en lib/blog-photos.js y se publican en /creditos-fotos.
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const UA = "HybridRaceHub-photos/1.0";
const commons = file => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}`;

export const FOTOS = [
  // m / d: centro del encuadre (fx, fy de 0 a 1 sobre el original) y zoom (1 = el máximo recorte que cabe)
  { key: "trineo-frontal-pabellon", url: "https://images.unsplash.com/photo-1739283180408-e64cfd394c5e?w=2400&q=90", m: { fx: 0.5, fy: 0.55, z: 1 }, d: { fx: 0.5, fy: 0.5, z: 1 }, h: { fx: 0.5, fy: 0.55, z: 1 } },
  { key: "zancadas-saco-estocolmo", url: commons("Stockholm HYROX lunges.jpg"), m: { fx: 0.6, fy: 0.5, z: 1 }, d: { fx: 0.6, fy: 0.45, z: 1.2 } },
  { key: "zancadas-saco-competicion", url: "https://images.unsplash.com/photo-1780398633323-6a110a014fd0?w=2400&q=90", m: { fx: 0.5, fy: 0.45, z: 1 }, d: { fx: 0.5, fy: 0.3, z: 1 } },
  { key: "burpees-pabellon", url: "https://images.unsplash.com/photo-1739283180407-21e27d5c0735?w=2400&q=90", m: { fx: 0.56, fy: 0.6, z: 1.4 }, d: { fx: 0.47, fy: 0.6, z: 1.5 } },
  { key: "remo-campeonato", url: commons("Lauren Rowing 2021 World Championships.jpg"), m: { fx: 0.62, fy: 0.55, z: 1.2 }, d: { fx: 0.58, fy: 0.55, z: 1.3 } },
  { key: "salida-carrera-pabellon", url: commons("Stockholm HYROX run out.jpg"), m: { fx: 0.5, fy: 0.45, z: 1.1 }, d: { fx: 0.5, fy: 0.3, z: 1 } },
  { key: "ocr-barro-arrastre", url: "https://images.pexels.com/photos/37926868/pexels-photo-37926868.jpeg?auto=compress&w=2400", m: { fx: 0.55, fy: 0.55, z: 1 }, d: { fx: 0.55, fy: 0.5, z: 1 } },
  { key: "ocr-barro-salida", url: "https://images.pexels.com/photos/37926830/pexels-photo-37926830.jpeg?auto=compress&w=2400", m: { fx: 0.5, fy: 0.5, z: 1 }, d: { fx: 0.5, fy: 0.45, z: 1 } },
];

const OUT = path.join(process.cwd(), "public", "fotos");

// Viñeta suave: radial de transparente a negro al 45 % en las esquinas, en modo multiplicar
const vignette = (w, h) => Buffer.from(
  `<svg width="${w}" height="${h}"><defs><radialGradient id="v" cx="50%" cy="50%" r="75%">` +
  `<stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.45"/>` +
  `</radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/></svg>`);

async function grade(input, w, h, { fx = 0.5, fy = 0.5, z = 1 } = {}) {
  const src = await sharp(input).rotate().toBuffer();
  const { width: W, height: H } = await sharp(src).metadata();
  // Mayor recorte con la proporción de salida que cabe en el original, reducido por el zoom y centrado en (fx, fy)
  const r = w / h;
  let cw = Math.min(W, H * r), ch = cw / r;
  cw = Math.round(cw / z); ch = Math.round(ch / z);
  const left = Math.max(0, Math.min(W - cw, Math.round(fx * W - cw / 2)));
  const top = Math.max(0, Math.min(H - ch, Math.round(fy * H - ch / 2)));
  const base = await sharp(src).extract({ left, top, width: cw, height: ch }).resize(w, h)
    .modulate({ saturation: 0.86 })
    .linear(1.1, -10)           // más contraste y negros más profundos
    .gamma(1.05)
    .toBuffer();
  return sharp(base).composite([{ input: vignette(w, h), blend: "multiply" }]);
}

/** Portada de escritorio: foto de 1920 × 1000 a la derecha de un lienzo de 2400 × 1000, fundida con el fondo */
async function portada(input, encuadre) {
  const W = 2400, H = 1000, w = 1920, fundido = 360;
  const foto = await (await grade(input, w, H, encuadre)).toBuffer();
  const borde = Buffer.from(`<svg width="${w}" height="${H}"><defs><linearGradient id="f" x1="0" x2="1"><stop offset="0" stop-color="#0A0B0C"/>` +
    `<stop offset="${fundido / w}" stop-color="#0A0B0C" stop-opacity="0"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#f)"/></svg>`);
  const fundida = await sharp(foto).composite([{ input: borde }]).toBuffer();
  return sharp({ create: { width: W, height: H, channels: 3, background: "#0A0B0C" } }).composite([{ input: fundida, left: W - w, top: 0 }]);
}

async function save(pipe, file, maxKB) {
  for (const q of [72, 64, 56, 48]) {
    const buf = await pipe.clone().webp({ quality: q, effort: 5 }).toBuffer();
    if (buf.length / 1024 <= maxKB || q === 48) { await fs.writeFile(file, buf); return Math.round(buf.length / 1024); }
  }
}

const only = process.argv.slice(2);
await fs.mkdir(OUT, { recursive: true });
for (const f of FOTOS.filter(f => !only.length || only.includes(f.key))) {
  const r = await fetch(f.url, { headers: { "User-Agent": UA } });
  if (!r.ok) { console.log("✗", f.key, r.status); continue; }
  const src = Buffer.from(await r.arrayBuffer());
  const meta = await sharp(src).metadata();
  const m = await save(await grade(src, 800, 1000, f.m), path.join(OUT, `${f.key}-m.webp`), 180);
  const d = await save(await grade(src, 1600, 840, f.d), path.join(OUT, `${f.key}-d.webp`), 260);
  const h = f.h ? await save(await portada(src, f.h), path.join(OUT, `${f.key}-h.webp`), 300) : null;
  console.log("✓", f.key, `${meta.width}×${meta.height}`, `m ${m} KB`, `d ${d} KB`, h ? `h ${h} KB` : "");
}
