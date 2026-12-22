/**
 * Fotos de las plantillas (home, accesos, fichas por modalidad). Solo fotografía real de competición con licencia libre:
 * autor, licencia y enlace en lib/blog-photos.js (PHOTOS) y en /creditos-fotos.
 * `m` = recorte vertical para móvil, `d` = horizontal para escritorio, `h` = portada de escritorio a 2400 px si existe
 * (los genera scripts/fotos-competicion.mjs).
 */
import { PHOTOS } from "./blog-photos";

const pick = (key, alt) => ({ key, alt, m: PHOTOS[key]?.srcM || PHOTOS[key]?.src, d: PHOTOS[key]?.srcD || PHOTOS[key]?.src, h: PHOTOS[key]?.srcH || PHOTOS[key]?.srcD || PHOTOS[key]?.src, credit: PHOTOS[key]?.credit, href: PHOTOS[key]?.href });

export const SITE_PHOTOS = {
  hero: pick("trineo-frontal-pabellon", "Atleta empujando el trineo en una competición híbrida en pabellón"),
  calendario: pick("burpees-pabellon", "Atleta haciendo burpees con salto en la pista de una competición"),
  centros: pick("remo-campeonato", "Una atleta rema en la estación de remo de un campeonato HYROX"),
  plan: pick("zancadas-saco-estocolmo", "Una atleta hace zancadas con el saco sobre los hombros en una carrera HYROX"),
};

/** Foto de cabecera de la ficha según la modalidad (modalityLabel). Si una modalidad no tiene foto propia, usa la neutra. */
export const MODALITY_PHOTOS = {
  HYROX: SITE_PHOTOS.hero,
  DEKA: pick("burpees-pabellon", "Un atleta hace burpees con salto en la pista de un pabellón"),
  HURBAX: pick("burpees-pabellon", "Un atleta hace burpees con salto en plena carrera híbrida"),
  ATHX: pick("zancadas-saco-competicion", "Un participante hace zancadas con el saco a hombros en una carrera híbrida"),
  "Hyatlón": pick("zancadas-saco-competicion", "Un participante hace zancadas con el saco a hombros en una carrera híbrida"),
  OCR: pick("ocr-barro-arrastre", "Una corredora sale a gatas de un foso de barro en una carrera de obstáculos"),
  Spartan: pick("ocr-barro-salida", "Una corredora atraviesa un foso de barro en una carrera de obstáculos"),
  // Neutra para el resto (carrera híbrida genérica, ligas de box…): atleta corriendo entre estaciones
  default: pick("salida-carrera-pabellon", "Una atleta corre entre estaciones en un pabellón de competición"),
};
export const photoForModality = label => MODALITY_PHOTOS[label] || MODALITY_PHOTOS.default;
