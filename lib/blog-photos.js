/**
 * Fotografía real de competición (rediseño 22-12-2026). Solo fotos con nota 8 o más frente a la referencia
 * (atleta de cerca en plena prueba, esfuerzo visible, fondo de pabellón o público desenfocado, luz con contraste).
 * Las genera scripts/fotos-competicion.mjs en public/fotos/: <key>-m.webp (800 × 1000, móvil) y <key>-d.webp (1600 × 840),
 * con el mismo tratamiento de color. Fuera: dibujos, IA, poses de catálogo, gimnasios vacíos y fotos militares.
 *
 * Licencias (comprobadas en la página de cada foto el 22-12-2026):
 *   - Licencia de Unsplash y licencia de Pexels: uso libre sin atribución obligatoria; se cita igual.
 *   - CC BY 4.0 (Wikimedia Commons): obliga a citar autor y licencia y a indicar que se ha recortado.
 *   - CC0: dominio público; se cita igual.
 * Si añades una foto, apunta aquí autor, licencia y enlace: sin eso no se publica. Aparecen todas en /creditos-fotos.
 */
const HYBRIDFITTY = (file, href) => ({
  credit: "Foto: HybridFitty, CC BY 4.0, vía Wikimedia Commons (recortada y con ajuste de color).",
  href, source: { commons: file },
});
const UNSPLASH = (author, id) => ({ credit: `Foto: ${author}, licencia de Unsplash (recortada).`, href: `https://unsplash.com/photos/${id}` });
const PEXELS = (author, id) => ({ credit: `Foto: ${author}, licencia de Pexels (recortada).`, href: `https://www.pexels.com/photo/${id}/` });

export const PHOTOS = {
  "trineo-frontal-pabellon": UNSPLASH("Alexandre Ricart", "v1pRzleDk2M"),
  "burpees-pabellon": UNSPLASH("Alexandre Ricart", "tbjIlLVmamQ"),
  "zancadas-saco-competicion": UNSPLASH("Grace Anne Bobadilla", "S2u10SEGh_Y"),
  "zancadas-saco-estocolmo": HYBRIDFITTY("File:Stockholm HYROX lunges.jpg", "https://commons.wikimedia.org/wiki/File:Stockholm_HYROX_lunges.jpg"),
  "remo-campeonato": HYBRIDFITTY("File:Lauren Rowing 2021 World Championships.jpg", "https://commons.wikimedia.org/wiki/File:Lauren_Rowing_2021_World_Championships.jpg"),
  "salida-carrera-pabellon": HYBRIDFITTY("File:Stockholm HYROX run out.jpg", "https://commons.wikimedia.org/wiki/File:Stockholm_HYROX_run_out.jpg"),
  "meta-estambul": {
    credit: "Foto: Amenallah tayarii, CC0, vía Wikimedia Commons (recortada).",
    href: "https://commons.wikimedia.org/wiki/File:HYROX_Istanbul_2026_Pro_Men_Division.jpg%E2%81%A0.jpg",
    source: { commons: "File:HYROX Istanbul 2026 Pro Men Division.jpg\u2060.jpg" },
  },
  "ocr-barro-arrastre": PEXELS("Fernando Lucas", "woman-competing-in-extreme-mud-obstacle-race-37926868"),
  "ocr-barro-salida": PEXELS("Fernando Lucas", "mud-run-challenge-intense-outdoor-race-action-37926830"),
};
for (const [key, p] of Object.entries(PHOTOS)) {
  p.srcM = `/fotos/${key}-m.webp`;
  p.srcD = `/fotos/${key}-d.webp`;
  p.src = p.srcD;
}

/** Portada de cada artículo: { photo, alt } (el alt describe lo que se ve, sin nombres propios). */
export const COVERS = {
  "que-es-hyrox": { photo: "remo-campeonato", alt: "Una atleta rema en la estación de remo de un campeonato HYROX, con público y jueces detrás de las vallas" },
  "plan-entrenamiento-hyrox-12-semanas": { photo: "zancadas-saco-estocolmo", alt: "Una atleta hace zancadas con el saco sobre los hombros en una carrera HYROX en pabellón" },
  "mejores-eventos-ocr-hyrox-espana-2026": { photo: "meta-estambul", alt: "Un atleta entra en la meta de HYROX Estambul 2026 con una bandera en alto" },
  "diferencia-ocr-carreras-hibridas-crosstraining": { photo: "ocr-barro-arrastre", alt: "Una corredora sale a gatas de un foso de barro en una carrera de obstáculos" },
  "que-carrera-se-adapta-a-mi-perfil": { photo: "salida-carrera-pabellon", alt: "Una atleta sale corriendo de una estación en un pabellón de competición" },
  "gadgets-tecnologia-atleta-hibrido-2026": { photo: "burpees-pabellon", alt: "Un atleta hace burpees con salto en la pista de un pabellón a oscuras" },
  "carreras-hibridas-principiantes-primera-prueba": { photo: "zancadas-saco-competicion", alt: "Un participante hace zancadas con el saco a hombros entre otros competidores" },
  "material-hyrox-carreras-obstaculos": { photo: "trineo-frontal-pabellon", alt: "Un atleta empuja el trineo de frente a la cámara en un pabellón a oscuras" },
  "mejores-podcasts-hyrox-deporte-hibrido": { photo: "salida-carrera-pabellon", alt: "Una atleta corre por el pabellón entre estación y estación" },
  "que-es-el-hyatlon": { photo: "zancadas-saco-competicion", alt: "Un participante hace zancadas con el saco a hombros en una carrera híbrida en pabellón" },
  "que-es-hurbax": { photo: "burpees-pabellon", alt: "Un atleta hace burpees con salto en plena carrera híbrida" },
  "equipamiento-ocr-guia-compra-2026": { photo: "ocr-barro-salida", alt: "Una corredora atraviesa un foso de barro salpicando en una carrera de obstáculos" },
  "que-es-ser-un-atleta-hibrido": { photo: "trineo-frontal-pabellon", alt: "Un atleta empuja el trineo de frente en una competición en pabellón" },
  "donde-como-entrenar-prueba-hibrida": { photo: "remo-campeonato", alt: "Una atleta rema en plena competición con el público detrás" },
  "calendario-hyrox-espana-2027": { photo: "meta-estambul", alt: "Un atleta cruza la meta de una competición HYROX con el pabellón lleno" },
  "hyrox-vs-carrera-hibrida-diferencias": { photo: "trineo-frontal-pabellon", alt: "Un atleta empuja el trineo en una carrera HYROX" },
};

/** Añade la portada a los artículos que no tienen una propia. */
export function withCovers(posts) {
  for (const p of posts) {
    const c = COVERS[p.slug];
    if (!c || p.cover) continue;
    const photo = PHOTOS[c.photo];
    p.cover = photo.src;
    p.imageAlt = c.alt;
    p.coverCredit = { text: photo.credit, href: photo.href };
  }
  return posts;
}
