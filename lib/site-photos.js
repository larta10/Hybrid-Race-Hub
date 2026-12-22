/**
 * Fotos de las plantillas (home, accesos, fichas por modalidad). Solo fotografía real de competición con licencia libre:
 * autor, licencia y enlace en lib/blog-photos.js (PHOTOS) y en /creditos-fotos.
 * `m` = recorte vertical para móvil, `d` = horizontal para escritorio (los genera scripts/fotos-web.mjs).
 */
import { PHOTOS } from "./blog-photos";

const pick = (key, alt) => ({ key, alt, m: PHOTOS[key]?.srcM || PHOTOS[key]?.src, d: PHOTOS[key]?.srcD || PHOTOS[key]?.src, credit: PHOTOS[key]?.credit, href: PHOTOS[key]?.href });

export const SITE_PHOTOS = {
  hero: pick("hyrox-meta-estambul-2026", "Un atleta entra en la meta de una competición HYROX con el pabellón lleno detrás"),
  calendario: pick("hyrox-meta-estambul-2026", "Atleta en plena carrera durante una competición HYROX"),
  centros: pick("hyrox-remo-campeonato", "Una atleta rema en la estación de remo de un campeonato HYROX"),
  plan: pick("hyrox-zancadas-saco", "Una atleta hace zancadas con el saco sobre los hombros en una carrera HYROX"),
};

/** Foto de cabecera de la ficha según la modalidad (modalityLabel). Si una modalidad no tiene foto propia, usa la neutra. */
export const MODALITY_PHOTOS = {
  HYROX: SITE_PHOTOS.centros,
  default: SITE_PHOTOS.hero,
};
export const photoForModality = label => MODALITY_PHOTOS[label] || MODALITY_PHOTOS.default;
