// Genera la cola de 30 Reels diarios (instagram/queue/qNN-*.json) del 22-12-2026 al 20-01-2027, a las 19:00 de Madrid.
// Mezcla: 12 de ciencia aplicada (40 %), 9 de técnica por estaciones (30 %) y 9 de calendario y web (30 %).
// Cada dato de ciencia sale de un estudio comprobado en PubMed (E-utilities) o en la web de la revista el 21-12-2026;
// la referencia corta va en pantalla (grafica.fuente / escena.fuente) y la completa en el caption.
//
//   node scripts/instagram/build-queue.mjs            -> escribe los JSON (no pisa "qa_ok" ni "publicado" si ya existen)
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = path.join(ROOT, "instagram/queue");
const INICIO = "2026-12-23"; // q01 y q02 salieron el 22-12-2026; el resto, uno al día desde aquí
const SITE = "hybridracehub.com";

const addDays = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const E = (clave, texto = [], extra = {}) => ({ duracion: extra.duracion || 4, clip: { sin_clip: true }, ilustracion: { clave }, texto, ...extra });

// ---------- Referencias (comprobadas el 21-12-2026) ----------
const REF = {
  brandt: { corta: "Brandt et al., 2025, Front Physiol", larga: "Brandt T, Ebel C, Lebahn C, Schmidt A. (2025). Acute physiological responses and performance determinants in Hyrox. Frontiers in Physiology, 16:1519240. doi:10.3389/fphys.2025.1519240" },
  seiler: { corta: "Seiler, 2010, Int J Sports Physiol Perform", larga: "Seiler S. (2010). What is best practice for training intensity and duration distribution in endurance athletes? Int J Sports Physiol Perform, 5(3):276-291. PMID 20861519" },
  blagrove: { corta: "Blagrove et al., 2018, Sports Med", larga: "Blagrove RC, Howatson G, Hayes PR. (2018). Effects of strength training on the physiological determinants of middle- and long-distance running performance. Sports Medicine, 48(5):1117-1149. PMID 29249083" },
  bosquet: { corta: "Bosquet et al., 2007, Med Sci Sports Exerc", larga: "Bosquet L, Montpetit J, Arvisais D, Mujika I. (2007). Effects of tapering on performance: a meta-analysis. Med Sci Sports Exerc, 39(8):1358-1365. PMID 17762369" },
  morton: { corta: "Morton et al., 2018, Br J Sports Med", larga: "Morton RW, et al. (2018). A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength. Br J Sports Med, 52(6):376-384. PMID 28698222" },
  guest: { corta: "Guest et al., 2021, J Int Soc Sports Nutr", larga: "Guest NS, et al. (2021). International Society of Sports Nutrition position stand: caffeine and exercise performance. J Int Soc Sports Nutr, 18(1):1. PMID 33388079" },
  jeukendrup: { corta: "Jeukendrup, 2014, Sports Med", larga: "Jeukendrup A. (2014). A step towards personalized sports nutrition: carbohydrate intake during exercise. Sports Medicine, 44(Suppl 1):S25-S33. PMID 24791914" },
  mah: { corta: "Mah et al., 2011, Sleep", larga: "Mah CD, Mah KE, Kezirian EJ, Dement WC. (2011). The effects of sleep extension on the athletic performance of collegiate basketball players. Sleep, 34(7):943-950. PMID 21731144" },
  lauersen: { corta: "Lauersen et al., 2014, Br J Sports Med", larga: "Lauersen JB, Bertelsen DM, Andersen LB. (2014). The effectiveness of exercise interventions to prevent sports injuries: a systematic review and meta-analysis of randomised controlled trials. Br J Sports Med, 48(11):871-877. PMID 24100287" },
  fradkin: { corta: "Fradkin et al., 2010, J Strength Cond Res", larga: "Fradkin AJ, Zazryn TR, Smoliga JM. (2010). Effects of warming-up on physical performance: a systematic review with meta-analysis. J Strength Cond Res, 24(1):140-148. PMID 19996770" },
  schumann: { corta: "Schumann et al., 2022, Sports Med", larga: "Schumann M, et al. (2022). Compatibility of concurrent aerobic and strength training for skeletal muscle size and function: an updated systematic review and meta-analysis. Sports Medicine, 52(3):601-612. PMID 34757594" },
  stoggl: { corta: "Stöggl y Sperlich, 2014, Front Physiol", larga: "Stöggl T, Sperlich B. (2014). Polarized training has greater impact on key endurance variables than threshold, high intensity, or high volume training. Frontiers in Physiology, 5:33. PMID 24550842" },
};

const caption = ({ texto, ruta, cta, refs = [], pregunta }) =>
  [texto, pregunta, `${cta} ${SITE}${ruta} (enlace en la bio).`, refs.length ? `Fuente${refs.length > 1 ? "s" : ""}:\n${refs.map((r) => REF[r].larga).join("\n")}` : null]
    .filter(Boolean).join("\n\n");

// ---------- Guiones ----------
// tipo: ciencia | tecnica | calendario. narracion.escenas[i] es lo que se dice en la escena i (frases cortas, cifras en letra).
const G = [];

// 1 · Calendario: ATHX by HYPRO (primer Reel)
G.push({
  slug: "athx-by-hypro-mostoles", tipo: "calendario", pilar: "comunidad", ruta: "/carreras/athx-by-hypro-mostoles-2027",
  gancho: "La *primera* prueba de 2027", final: "parejas",
  escenas: [
    E("salida"),
    E("box-gym", ["ATHX by HYPRO", "9 de enero · Móstoles"]),
    E("skierg", ["Fuerza · Resistencia · Metcon"], { grafica: { tipo: "contador", titulo: "Por pareja", etiqueta: "dato", fuente: "hypro.es/athx2027", valor: 60, unidad: "€", texto: "Parejas masculinas, femeninas y mixtas. Categorías ATHX y ATHX PRO." } }),
    E("calendario-mesa", ["Inscripción hasta el 3 de enero", "a las 23:59"]),
  ],
  conclusion: ["Abre la temporada", "en *parejas*"],
  aplicacion: ["Busca pareja esta semana", "Elige ATHX o ATHX PRO", "Inscríbete antes del 3 de enero"],
  narracion: {
    escenas: [
      "La primera prueba híbrida de dos mil veintisiete ya tiene fecha.",
      "ATHX by HYPRO. Nueve de enero, en Móstoles, en el HYPRO Hybrid Club.",
      "Se compite en parejas. Tres bloques: fuerza, resistencia con tres kilómetros y esquí, y un metcon final. Sesenta euros por pareja.",
      "Ojo, que la inscripción cierra el tres de enero a medianoche.",
    ],
    conclusion: "Es la forma de abrir la temporada.",
    aplicacion: "Busca pareja esta semana, elige categoría y apúntate antes del tres de enero.",
    cierre: "Todos los detalles, en la web.",
  },
  texto: "La primera prueba híbrida de 2027 es en Móstoles: ATHX by HYPRO, el sábado 9 de enero en el HYPRO Hybrid Club.\n\nSe compite en parejas (M/M, F/F y mixtas), en categoría ATHX o ATHX PRO: un bloque de fuerza, otro de resistencia con 3 km y SkiErg, y un metcon final. Cada pareja tiene su franja de 2 horas. 60 € por pareja.\n\nLa inscripción cierra el 3 de enero a las 23:59.",
  pregunta: "¿Con quién irías?", cta: "Horarios, formato y enlace a la inscripción:",
  hashtags: ["#athx", "#carrerashibridas", "#entrenamientohibrido", "#mostoles", "#competicionfitness"],
});

// 2 · Ciencia: dónde se va el tiempo en HYROX (Brandt 2025)
G.push({
  slug: "hyrox-donde-se-va-el-tiempo", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["brandt"],
  gancho: "En HYROX *gana* quien corre", final: "carrera-pabellon",
  escenas: [
    E("carrera-pabellon"),
    E("sled-push", ["¿Fuerza o motor?"]),
    E("carrera-pabellon", [], { grafica: { tipo: "comparativa", titulo: "Dónde se va el tiempo", subtitulo: "11 atletas recreativos, simulación Individual Open", etiqueta: "estudio", fuente: REF.brandt.corta, a: { etiqueta: "Corriendo", valor: 51.2, unidad: "min" }, b: { etiqueta: "Estaciones", valor: 32.8, unidad: "min" }, destacar: "a" } }),
    E("rodaje-calle", ["El VO2máx fue lo que", "más se asoció al tiempo final"], { fuente: REF.brandt.corta }),
  ],
  conclusion: ["Más motor,", "*mejor* HYROX"],
  aplicacion: ["Tres días de carrera por semana", "Un día de series de un kilómetro", "Estaciones sin descuidar el fondo"],
  narracion: {
    escenas: [
      "En HYROX, el que gana no es el más fuerte.",
      "Un estudio cronometró a once atletas en una simulación completa.",
      "Pasaron unos cincuenta y un minutos corriendo y unos treinta y tres en las estaciones.",
      "Y lo que más se relacionó con el tiempo final fue el consumo máximo de oxígeno, el motor.",
    ],
    conclusion: "Más motor, mejor carrera.",
    aplicacion: "Corre tres días por semana, mete series de un kilómetro y no abandones el fondo por las estaciones.",
    cierre: "Guárdalo para tu próximo bloque.",
  },
  texto: "En HYROX el tiempo se va corriendo. En un estudio de 2025 con 11 atletas recreativos que hicieron una simulación completa, pasaron una mediana de 51 minutos en los tramos de carrera y 33 en las estaciones.\n\nLo que más se asoció al tiempo final fue el VO2máx, seguido del volumen de entrenamiento de resistencia. La fuerza de agarre y la masa muscular no se asociaron.\n\nLimitaciones: son solo 11 personas y es una simulación, no una carrera oficial.",
  pregunta: "¿Cuántos días corres a la semana?", cta: "Plan de entrenamiento gratis, con carrera y estaciones hasta tu fecha:",
  hashtags: ["#hyrox", "#entrenamientohibrido", "#hyroxespaña", "#cienciadeldeporte"],
});

// 3 · Técnica: sled push
G.push({
  slug: "sled-push-postura", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "El trineo no se *empuja* con los brazos", final: "sled-push",
  escenas: [
    E("sled-push"),
    E("sled-push", ["Brazos largos, cuerpo bajo"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Tronco a unos 45°", "Pasos cortos y rápidos"], tecnica: { pose: "sled_push", comparar: true, marcas: [{ tipo: "angulo", articulacion: "tronco" }] } },
    E("sled-push", ["No pares a mitad de carril"]),
  ],
  conclusion: ["Empuja con las *piernas*,", "no con los brazos"],
  aplicacion: ["Brazos casi estirados", "Tronco inclinado unos 45 grados", "Pasos cortos sin pararte"],
  narracion: {
    escenas: [
      "El trineo no se empuja con los brazos.",
      "Brazos largos, casi estirados, y el cuerpo bajo, como si fueras a placar.",
      "El tronco, inclinado unos cuarenta y cinco grados. Pasos cortos y rápidos, apoyando la parte delantera del pie.",
      "Y no pares a mitad de carril: arrancarlo otra vez cuesta mucho más.",
    ],
    conclusion: "Empuja con las piernas.",
    aplicacion: "Brazos casi estirados, tronco inclinado y pasos cortos sin pararte.",
    cierre: "Pruébalo en tu próxima sesión.",
  },
  texto: "El sled push se gana con las piernas. Brazos largos (casi estirados), tronco inclinado unos 45 grados y pasos cortos y rápidos apoyando la parte delantera del pie.\n\nEl error típico: brazos doblados y cuerpo erguido. Empujas con hombros y tríceps, que se cansan antes, y llegas al primer kilómetro siguiente con los brazos cargados.\n\nY no pares a mitad de carril: volver a arrancar el trineo cuesta más que seguir despacio.",
  pregunta: "¿Te cuesta más el push o el pull?", cta: "Las 8 estaciones de HYROX, con pesos por categoría:",
  hashtags: ["#hyrox", "#sledpush", "#tecnicahyrox", "#entrenamientohibrido"],
});

// 4 · Calendario: HYROX España 2027
G.push({
  slug: "hyrox-espana-2027", tipo: "calendario", pilar: "comunidad", ruta: "/blog/calendario-hyrox-espana-2027",
  gancho: "HYROX en España en *2027*", final: "pabellon-publico",
  escenas: [
    E("pabellon-publico"),
    E("salida", ["Bilbao · 5-7 febrero", "Madrid · 17-21 marzo", "Málaga · 15-18 abril"]),
    E("carrera-pabellon", ["¿Barcelona y Valencia?", "Aún sin fecha"]),
    E("calendario-mesa", ["Bilbao ya tiene lista de espera"]),
  ],
  conclusion: ["Tres sedes", "con *fecha*"],
  aplicacion: ["Elige sede según tus semanas", "Doce semanas si empiezas de cero", "Compra solo en la web oficial"],
  narracion: {
    escenas: [
      "Estas son las HYROX con fecha en España en dos mil veintisiete.",
      "Bilbao, del cinco al siete de febrero. Madrid, del diecisiete al veintiuno de marzo. Y Málaga, del quince al dieciocho de abril.",
      "¿Barcelona y Valencia? Todavía no tienen fecha para el año que viene.",
      "Y date prisa: en Bilbao ya hay lista de espera en varias categorías.",
    ],
    conclusion: "Tres sedes con fecha.",
    aplicacion: "Elige la sede según las semanas que te quedan. Si empiezas de cero, cuenta doce. Y compra solo en la web oficial.",
    cierre: "La tabla completa, en la web.",
  },
  texto: "HYROX en España en 2027, según la web oficial:\n\nBilbao (BEC, Barakaldo): 5-7 de febrero.\nMadrid (IFEMA): 17-21 de marzo.\nMálaga (FYCMA): 15-18 de abril.\n\nBarcelona y Valencia aún no han publicado fecha para 2027. En cuanto salgan, las añadimos.\n\nSi empiezas de cero, cuenta unas 12 semanas de preparación.",
  pregunta: "¿Cuál es la tuya?", cta: "Fechas, recintos, categorías y alternativas con el mismo formato:",
  hashtags: ["#hyrox", "#hyroxespaña", "#hyroxmadrid", "#hyroxbilbao", "#hyroxmalaga"],
});

// 5 · Ciencia: 80/20 (Seiler 2010)
G.push({
  slug: "regla-80-20", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["seiler"],
  gancho: "Entrenas *demasiado* fuerte", final: "rodaje-calle",
  escenas: [
    E("rodaje-calle"),
    E("descanso", ["Todo a tope, todos los días"]),
    E("carrera-pabellon", [], { grafica: { tipo: "barras", titulo: "Cómo entrenan los mejores", subtitulo: "Atletas de resistencia de nivel nacional e internacional", etiqueta: "estudio", fuente: REF.seiler.corta, max: 100, sufijo: " %", barras: [{ etiqueta: "Sesiones suaves", valor: 80, destacar: true }, { etiqueta: "Sesiones intensas", valor: 20 }] } }),
    E("rodaje-calle", ["Suave de verdad:", "puedes hablar mientras corres"]),
  ],
  conclusion: ["Suave lo suave,", "*duro* lo duro"],
  aplicacion: ["Cuatro de cada cinco sesiones, suaves", "Una o dos sesiones duras", "Si puedes hablar, vas bien"],
  narracion: {
    escenas: [
      "Si todas tus sesiones te dejan muerto, estás entrenando demasiado fuerte.",
      "Es el error más común en el entrenamiento híbrido.",
      "Los atletas de resistencia de élite hacen unas ocho de cada diez sesiones a baja intensidad. Solo dos, duras.",
      "Suave de verdad: que puedas hablar mientras corres.",
    ],
    conclusion: "Suave lo suave, duro lo duro.",
    aplicacion: "Haz suaves cuatro de cada cinco sesiones y guarda una o dos para apretar.",
    cierre: "Guárdalo y revisa tu semana.",
  },
  texto: "La mayoría entrena todo a la misma intensidad: medio fuerte. Y así ni descansas ni apuras de verdad.\n\nUna revisión de 2010 sobre atletas de resistencia de nivel nacional e internacional encontró un patrón muy repetido: alrededor del 80 % de las sesiones a baja intensidad y el 20 % restante con trabajo intenso, como series cerca del VO2máx.\n\nLimitaciones: son atletas de élite que entrenan 10-13 veces por semana. Con 4-5 sesiones, la proporción exacta importa menos que no hacerlo todo a tope.",
  pregunta: "¿Cuántas sesiones suaves hiciste esta semana?", cta: "Plan gratis con los ritmos de cada sesión:",
  hashtags: ["#entrenamientopolarizado", "#running", "#hyrox", "#entrenamientohibrido"],
});

// 6 · Técnica: wall balls
G.push({
  slug: "wall-balls-respiracion", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "100 wall balls sin *morir*", final: "wall-ball",
  escenas: [
    E("wall-ball"),
    E("wall-ball", ["Balón pegado al pecho"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Sentadilla completa", "y el balón sale con las piernas"], tecnica: { pose: "wall_ball", comparar: true, marcas: [{ tipo: "trayectoria" }] } },
    E("wall-ball", ["Series cortas desde el principio"]),
  ],
  conclusion: ["Piernas y", "*ritmo*"],
  aplicacion: ["Bloques de diez a quince", "Pausa corta, siempre igual", "Suelta aire al lanzar"],
  narracion: {
    escenas: [
      "Cien wall balls al final de una HYROX. Así se hacen sin morir.",
      "El balón, pegado al pecho, con los codos debajo.",
      "Baja a sentadilla completa y sube rápido: el balón sale con las piernas, no con los brazos.",
      "Y parte en series cortas desde el principio, no cuando ya no puedas más.",
    ],
    conclusion: "Piernas y ritmo.",
    aplicacion: "Bloques de diez a quince, pausas cortas e iguales, y suelta el aire al lanzar.",
    cierre: "Pruébalo esta semana.",
  },
  texto: "Las wall balls son la última estación de HYROX: 100 repeticiones con las piernas ya cansadas (en Open, 6 kg a 3 m ellos y 4 kg a 2,7 m ellas).\n\nTres claves:\n1. Balón pegado al pecho, codos debajo.\n2. Sentadilla completa y extensión rápida: el balón sale con las piernas.\n3. Bloques cortos desde el principio (10-15) con pausas breves y siempre iguales. Partir cuando ya no puedes es tarde.",
  pregunta: "¿En cuántos bloques las haces?", cta: "Todas las estaciones de HYROX, con pesos por categoría:",
  hashtags: ["#wallballs", "#hyrox", "#tecnicahyrox", "#entrenamientohibrido"],
});

// 7 · Ciencia: fuerza y economía de carrera (Blagrove 2018)
G.push({
  slug: "fuerza-economia-carrera", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["blagrove"],
  gancho: "La fuerza te hace correr *mejor*", final: "sentadilla",
  escenas: [
    E("sentadilla"),
    E("rodaje-calle", ["¿Pesas o kilómetros?"]),
    E("sentadilla", [], { grafica: { tipo: "contador", titulo: "Mejora de la economía de carrera", subtitulo: "Revisión de 24 estudios con corredores de medio fondo y fondo", etiqueta: "estudio", fuente: REF.blagrove.corta, texto_cifra: "2-8 %", texto: "Gastas menos energía para ir al mismo ritmo." } }),
    E("sentadilla", ["Dos o tres sesiones por semana"], { fuente: REF.blagrove.corta }),
  ],
  conclusion: ["Fuerza y carrera", "*suman*"],
  aplicacion: ["Dos o tres días de fuerza", "Pesado, explosivo y saltos", "Lejos de tus series clave"],
  narracion: {
    escenas: [
      "Hacer fuerza no te hace más lento. Te hace correr mejor.",
      "La duda de siempre: ¿pesas o kilómetros?",
      "Una revisión de veinticuatro estudios con corredores encontró que la fuerza mejora la economía de carrera entre un dos y un ocho por ciento.",
      "Con dos o tres sesiones por semana, mezclando cargas pesadas, ejercicios explosivos y saltos.",
    ],
    conclusion: "Fuerza y carrera suman.",
    aplicacion: "Haz dos o tres días de fuerza y sepáralos de tus series más importantes.",
    cierre: "Guárdalo para tu plan.",
  },
  texto: "Hacer fuerza no te quita velocidad. Una revisión sistemática de 2018 reunió 24 estudios con corredores de medio fondo y fondo que añadieron fuerza a su entrenamiento durante al menos 4 semanas.\n\nLa economía de carrera (la energía que gastas a un ritmo dado) mejoró entre un 2 y un 8 % frente a quienes solo corrían, y el tiempo en pruebas de 1,5 a 10 km también tendió a mejorar. El peso y la composición corporal no empeoraron.\n\nLimitaciones: no en todos los estudios mejoró y ninguno es en pruebas híbridas.",
  pregunta: "¿Cuántos días de fuerza metes?", cta: "Plan gratis que reparte carrera, fuerza y estaciones:",
  hashtags: ["#entrenamientodefuerza", "#running", "#hyrox", "#entrenamientohibrido"],
});

// 8 · Calendario: carreras de enero 2027
G.push({
  slug: "carreras-enero-2027", tipo: "calendario", pilar: "comunidad", ruta: "/calendario/2027/enero",
  gancho: "Carreras híbridas en *enero*", final: "salida",
  escenas: [
    E("salida"),
    E("rodaje-calle", ["2 ene · HURBAX Avilés", "9 ene · ATHX by HYPRO, Móstoles"]),
    E("pabellon-publico", ["16 ene · Heart Fit, Sevilla", "17 ene · Hybrid Manchego, Toledo"]),
    E("box-gym", ["23 ene · Liga Híbrida Andalucía, Sevilla", "23 ene · KGM Elda · HZ Zamudio"]),
  ],
  conclusion: ["Enero también", "se *compite*"],
  aplicacion: ["Mira cuál te pilla cerca", "Comprueba la fecha de cierre", "Prepárala con el plan gratis"],
  narracion: {
    escenas: [
      "¿Quieres competir en enero? Estas son las fechas.",
      "El dos, HURBAX de Navidad en Avilés. El nueve, ATHX by HYPRO en Móstoles.",
      "El dieciséis, Heart Fit Challenge en Sevilla. Y el veintitrés, KGM Hybrid Race en Elda.",
      "Ese mismo día, una prueba de la serie Hybrid Zone en Zamudio.",
    ],
    conclusion: "Enero también se compite.",
    aplicacion: "Mira cuál te pilla cerca, comprueba cuándo cierra la inscripción y prepárala con el plan gratis.",
    cierre: "Todo el mes, en la web.",
  },
  texto: "Carreras híbridas en enero de 2027:\n\n2 ene · HURBAX Christmas Night, Avilés\n9 ene · ATHX by HYPRO, Móstoles\n16 ene · Heart Fit Challenge Hybrid Race, Sevilla\n17 ene · Road to Hybrid Manchego, Toledo\n23 ene · Liga Híbrida Andalucía, Sevilla\n23 ene · KGM Hybrid Race, Elda\n23 ene · HZ Series Hera CrossFit, Zamudio\n\nFechas sacadas de la web de cada organizador. Confírmalas allí antes de pagar.",
  pregunta: "¿Te apuntas a alguna?", cta: "El calendario de enero, con precios e inscripción:",
  hashtags: ["#carrerashibridas", "#calendariohibrido", "#hyrox", "#competicionfitness"],
});

// 9 · Ciencia: tapering (Bosquet 2007)
G.push({
  slug: "tapering-dos-semanas", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["bosquet"],
  gancho: "Las dos semanas que *más* cuentan", final: "descanso",
  escenas: [
    E("descanso"),
    E("calendario-mesa", ["¿Entrenar más antes de la carrera?"]),
    E("descanso", [], { grafica: { tipo: "barras", titulo: "La receta que mejor funcionó", subtitulo: "Tamaño del efecto en 27 estudios: más alto, más mejora", etiqueta: "estudio", fuente: REF.bosquet.corta, max: 0.8, barras: [{ etiqueta: "Bajar el volumen un 41-60 %", valor: 0.72, destacar: true }, { etiqueta: "Unas 2 semanas", valor: 0.59 }, { etiqueta: "Mantener la frecuencia", valor: 0.35 }, { etiqueta: "Mantener la intensidad", valor: 0.33 }] } }),
    E("carrera-pabellon", ["Menos volumen,", "misma intensidad"]),
  ],
  conclusion: ["Llega *fresco*,", "no a medias"],
  aplicacion: ["Dos semanas de descarga", "Baja el volumen a la mitad", "Mantén algo de intensidad"],
  narracion: {
    escenas: [
      "Las dos últimas semanas antes de tu carrera son las que más cuentan.",
      "Y no, no es momento de entrenar más.",
      "Un metaanálisis de veintisiete estudios vio que lo que mejor funciona es bajar el volumen entre un cuarenta y un sesenta por ciento durante unas dos semanas.",
      "Sin quitar intensidad ni días de entrenamiento.",
    ],
    conclusion: "Llega fresco.",
    aplicacion: "Dos semanas de descarga, la mitad de volumen y mantén algo de intensidad.",
    cierre: "Guárdalo para tu próxima carrera.",
  },
  texto: "El tapering es la bajada de carga antes de competir. Un metaanálisis de 2007 con 27 estudios en deportistas de competición encontró que lo que más mejoró el rendimiento fue una descarga de unas 2 semanas, reduciendo el volumen de forma progresiva un 41-60 %, sin bajar la intensidad ni la frecuencia de entrenamiento.\n\nLimitaciones: son sobre todo nadadores, corredores y ciclistas. En HYROX nadie lo ha medido todavía.",
  pregunta: "¿Cuánto bajas antes de competir?", cta: "El plan gratis incluye la descarga final, calculada desde tu fecha:",
  hashtags: ["#tapering", "#hyrox", "#entrenamientohibrido", "#running"],
});

// 10 · Técnica: remo
G.push({
  slug: "remo-1000-metros", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "Reman con los *brazos* (y se nota)", final: "remo",
  escenas: [
    E("remo"),
    E("remo", ["Piernas, cuerpo, brazos"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Empuja con las piernas", "y luego tira"], tecnica: { pose: "remo", comparar: true, marcas: [{ tipo: "angulo", articulacion: "rodilla" }] } },
    E("remo", ["Vuelta lenta:", "brazos, cuerpo, piernas"]),
  ],
  conclusion: ["La potencia sale", "de las *piernas*"],
  aplicacion: ["Piernas, cuerpo y brazos", "Vuelta el doble de lenta", "Ritmo constante, no a tirones"],
  narracion: {
    escenas: [
      "En el remo, casi todo el mundo tira con los brazos. Y se nota en el siguiente kilómetro.",
      "El orden es piernas, cuerpo y brazos.",
      "Primero empujas fuerte con las piernas, y cuando están casi estiradas, abres el cuerpo y tiras.",
      "La vuelta, al revés y más lenta: brazos, cuerpo y piernas.",
    ],
    conclusion: "La potencia sale de las piernas.",
    aplicacion: "Respeta el orden, vuelve el doble de lento y mantén un ritmo constante.",
    cierre: "Pruébalo en tu próximo remo.",
  },
  texto: "En HYROX son 1.000 m de remo. Si tiras con los brazos, llegas al siguiente kilómetro con los antebrazos cargados.\n\nOrden en la palada: piernas, cuerpo y brazos. Empuja con las piernas y, cuando están casi estiradas, abre el tronco y tira hacia el esternón. La vuelta, al revés (brazos, cuerpo, piernas) y más lenta que la ida.\n\nMejor un ritmo constante que tirones: te deja recuperar algo antes de correr.",
  pregunta: "¿Cuánto tardas en 1.000 m?", cta: "Las 8 estaciones de HYROX, explicadas:",
  hashtags: ["#remo", "#hyrox", "#tecnicahyrox", "#rowing"],
});

// 11 · Ciencia: proteína (Morton 2018)
G.push({
  slug: "proteina-1-6", tipo: "ciencia", pilar: "nutricion", ruta: "/plan-entrenamiento-hyrox", refs: ["morton"],
  gancho: "¿Cuánta proteína *de verdad*?", final: "nutricion",
  escenas: [
    E("nutricion"),
    E("sentadilla", ["Más proteína, ¿más músculo?"]),
    E("nutricion", [], { grafica: { tipo: "contador", titulo: "A partir de aquí, nada extra", subtitulo: "49 ensayos, 1.863 personas que entrenaban fuerza", etiqueta: "estudio", fuente: REF.morton.corta, valor: 1.6, unidad: "g/kg/día", texto: "Más allá de unos 1,6 g por kilo y día, las ganancias de músculo dejaron de crecer." } }),
    E("nutricion", ["Repartida en tres o cuatro comidas"]),
  ],
  conclusion: ["Llega a la cifra,", "no hace falta *más*"],
  aplicacion: ["Unos 1,6 g por kilo al día", "Reparte en tres o cuatro tomas", "Comida antes que batidos"],
  narracion: {
    escenas: [
      "¿Cuánta proteína necesitas de verdad si entrenas fuerza?",
      "Más proteína no siempre es más músculo.",
      "Un metaanálisis de cuarenta y nueve ensayos vio que, por encima de uno coma seis gramos por kilo al día, las ganancias dejaban de crecer.",
      "Para una persona de setenta kilos, unos ciento diez gramos al día, repartidos en varias comidas.",
    ],
    conclusion: "Llega a la cifra. No hace falta más.",
    aplicacion: "Unos uno coma seis gramos por kilo al día, repartidos en tres o cuatro tomas, mejor con comida.",
    cierre: "Guárdalo para tu próxima compra.",
  },
  texto: "Un metaanálisis de 2018 con 49 ensayos y 1.863 personas que entrenaban fuerza encontró que añadir proteína mejora algo las ganancias de músculo y fuerza, pero con un techo: por encima de unos 1,6 g por kilo de peso y día, las ganancias de masa muscular dejaron de aumentar.\n\nPara 70 kg, unos 110-115 g al día, sumando comida y suplementos.\n\nLimitaciones: el intervalo de confianza llega hasta unos 2,2 g/kg en algunos casos y el efecto en rendimiento híbrido no se ha medido.",
  pregunta: "¿Llegas a esa cifra?", cta: "Plan de entrenamiento gratis para tu próxima carrera:",
  hashtags: ["#proteina", "#nutriciondeportiva", "#hyrox", "#entrenamientodefuerza"],
});

// 12 · Calendario: plan de entrenamiento gratis
G.push({
  slug: "plan-gratis", tipo: "calendario", pilar: "comunidad", ruta: "/plan-entrenamiento-hyrox",
  gancho: "Tu plan HYROX, *gratis*", final: "box-gym",
  escenas: [
    E("box-gym"),
    E("calendario-mesa", ["Pon la fecha de tu carrera"]),
    E("carrera-pabellon", ["Semana a semana", "hasta el día de la prueba"]),
    E("parejas", ["Individual o Doubles", "Sin registro"]),
  ],
  conclusion: ["Una fecha,", "un *plan*"],
  aplicacion: ["Elige tu carrera", "Pon tu nivel y tus días", "Descárgalo en PDF o Excel"],
  narracion: {
    escenas: [
      "¿Tienes carrera y no sabes cómo prepararla?",
      "Pon la fecha de tu prueba.",
      "Te damos las semanas que faltan, sesión a sesión: carrera, estaciones, fuerza y la descarga final.",
      "Para individual o para parejas. Y sin registrarte.",
    ],
    conclusion: "Una fecha, un plan.",
    aplicacion: "Elige tu carrera, pon tu nivel y los días que puedes entrenar, y descárgalo.",
    cierre: "Está en la web. Es gratis.",
  },
  texto: "Hemos hecho un plan de entrenamiento HYROX gratis que se adapta a tu fecha: eliges la carrera (o pones la fecha), tu nivel y los días que puedes entrenar, y te da las semanas que faltan sesión a sesión, con carrera, estaciones, fuerza y la descarga de las dos últimas semanas.\n\nSirve para Individual y Doubles, y se descarga en PDF o Excel. Sin registro.",
  pregunta: "¿Para qué carrera lo usarías?", cta: "Hazte el tuyo en",
  hashtags: ["#hyrox", "#planentrenamiento", "#entrenamientohibrido", "#hyroxespaña"],
});

// 13 · Técnica: SkiErg
G.push({
  slug: "skierg-cadera", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "El SkiErg no es de *brazos*", final: "skierg",
  escenas: [
    E("skierg"),
    E("skierg", ["Brazos largos arriba"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Bisagra de cadera", "y el peso cae"], tecnica: { pose: "ski_erg", comparar: true, marcas: [{ tipo: "angulo", articulacion: "cadera" }] } },
    E("skierg", ["Rodillas suaves, no sentadilla"]),
  ],
  conclusion: ["Cae con el *cuerpo*,", "no con los brazos"],
  aplicacion: ["Arriba con brazos largos", "Dobla la cadera al tirar", "Ritmo que puedas sostener"],
  narracion: {
    escenas: [
      "El SkiErg es la primera estación de HYROX. Y no se hace con los brazos.",
      "Empiezas arriba, con los brazos largos.",
      "El tirón sale de doblar la cadera y dejar caer el peso del cuerpo, con los brazos casi estirados.",
      "Rodillas un poco flexionadas, pero sin hacer una sentadilla.",
    ],
    conclusion: "Cae con el cuerpo.",
    aplicacion: "Brazos largos arriba, dobla la cadera al tirar y busca un ritmo que puedas sostener.",
    cierre: "Pruébalo en tu próxima sesión.",
  },
  texto: "El SkiErg (1.000 m) abre las estaciones de HYROX. Si lo haces solo con brazos, los quemas para el resto de la carrera.\n\nEl gesto: brazos largos arriba, y el tirón sale de doblar la cadera y dejar caer el peso del cuerpo, con los brazos casi estirados hasta pasar las caderas. Rodillas algo flexionadas, sin convertirlo en sentadilla.\n\nEs la primera estación: sal a un ritmo que puedas mantener.",
  pregunta: "¿Lo tienes en tu box?", cta: "Las 8 estaciones de HYROX, explicadas:",
  hashtags: ["#skierg", "#hyrox", "#tecnicahyrox", "#entrenamientohibrido"],
});

// 14 · Ciencia: cafeína (Guest 2021)
G.push({
  slug: "cafeina-dosis", tipo: "ciencia", pilar: "nutricion", ruta: "/plan-entrenamiento-hyrox", refs: ["guest"],
  gancho: "Café antes de *competir*: cuánto", final: "cafe",
  escenas: [
    E("cafe"),
    E("cafe", ["¿Un café o tres?"]),
    E("cafe", [], { grafica: { tipo: "contador", titulo: "La dosis que funciona", subtitulo: "Postura de la Sociedad Internacional de Nutrición Deportiva", etiqueta: "estudio", fuente: REF.guest.corta, texto_cifra: "3-6 mg/kg", texto: "Unos 60 minutos antes del ejercicio. Dosis muy altas solo suman efectos secundarios." } }),
    E("sueno", ["Pruébalo en un entreno,", "nunca el día de la carrera"]),
  ],
  conclusion: ["Funciona,", "con *cabeza*"],
  aplicacion: ["Entre tres y seis mg por kilo", "Una hora antes", "Pruébalo antes en un entreno"],
  narracion: {
    escenas: [
      "Café antes de competir. ¿Cuánto?",
      "No es lo mismo un café que tres.",
      "La Sociedad Internacional de Nutrición Deportiva recomienda entre tres y seis miligramos por kilo, unos sesenta minutos antes.",
      "Y pruébalo antes en un entreno. Nunca por primera vez el día de la carrera.",
    ],
    conclusion: "Funciona, con cabeza.",
    aplicacion: "Entre tres y seis miligramos por kilo, una hora antes, y probado antes en un entreno.",
    cierre: "Guárdalo para tu próxima carrera.",
  },
  texto: "La cafeína es de los pocos suplementos con evidencia sólida. La postura de 2021 de la International Society of Sports Nutrition: mejora el rendimiento de resistencia y otros tipos de ejercicio con dosis de 3-6 mg por kilo de peso, tomadas unos 60 minutos antes. Dosis muy altas (9 mg/kg) traen más efectos secundarios y no más beneficio.\n\nPara 70 kg: 210-420 mg en total.\n\nLa respuesta cambia de una persona a otra: pruébalo en un entreno, nunca el día de la carrera.",
  pregunta: "¿Tomas cafeína antes de competir?", cta: "Plan de entrenamiento gratis hasta tu fecha:",
  hashtags: ["#cafeina", "#nutriciondeportiva", "#hyrox", "#running"],
});

// 15 · Técnica: burpee broad jump
G.push({
  slug: "burpee-broad-jump", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "80 metros de burpees: el *truco*", final: "burpee-broad-jump",
  escenas: [
    E("burpee-broad-jump"),
    E("burpee-broad-jump", ["Saltos medianos, no largos"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Cae y baja en el mismo gesto"], tecnica: { pose: "burpee_broad_jump", comparar: false, marcas: [{ tipo: "trayectoria" }] } },
    E("burpee-broad-jump", ["Ritmo de metrónomo"]),
  ],
  conclusion: ["Ritmo,", "no *distancia*"],
  aplicacion: ["Saltos medianos y repetibles", "Aterriza y baja sin pausa", "Respira en cada subida"],
  narracion: {
    escenas: [
      "Ochenta metros de burpees con salto. El truco no es saltar lejos.",
      "Saltos medianos, que puedas repetir igual de principio a fin.",
      "Cae del salto y baja al suelo en el mismo gesto, sin quedarte de pie.",
      "Y busca un ritmo de metrónomo: respira en cada subida.",
    ],
    conclusion: "Ritmo, no distancia.",
    aplicacion: "Saltos medianos, aterriza y baja sin pausa, y respira en cada subida.",
    cierre: "Pruébalo esta semana.",
  },
  texto: "Los burpee broad jumps de HYROX son 80 m. Saltar al máximo en los primeros metros es la forma más rápida de pararte a mitad.\n\nSaltos medianos y repetibles, aterrizaje con las rodillas suaves y bajada al suelo en el mismo gesto. Busca un ritmo constante y respira en cada subida.",
  pregunta: "¿Cuánto tardas en los 80 m?", cta: "Las 8 estaciones de HYROX, explicadas:",
  hashtags: ["#burpees", "#hyrox", "#tecnicahyrox", "#entrenamientohibrido"],
});

// 16 · Calendario: carreras de febrero 2027
G.push({
  slug: "carreras-febrero-2027", tipo: "calendario", pilar: "comunidad", ruta: "/calendario/2027/febrero",
  gancho: "Febrero viene *cargado*", final: "pabellon-publico",
  escenas: [
    E("pabellon-publico"),
    E("salida", ["5-7 · HYROX Bilbao", "12-14 · Hyatlón Sevilla"]),
    E("box-gym", ["20 · ATHX Valencia", "21 · Hybrid League, Pinto"]),
    E("ocr-barro", ["27 · DEKA Torremolinos · ACRON10", "13 y 27-28 · 9 pruebas más"]),
  ],
  conclusion: ["Un mes", "para *elegir*"],
  aplicacion: ["Mira cuál te pilla cerca", "Cuenta las semanas que quedan", "Prepárala con el plan gratis"],
  narracion: {
    escenas: [
      "Febrero viene cargado de carreras híbridas.",
      "Del cinco al siete, HYROX Bilbao. Del doce al catorce, el Hyatlón de Sevilla.",
      "El veinte, ATHX en Valencia. Y el veintiuno, la Hybrid League en Pinto.",
      "El veintisiete, DEKA en Torremolinos y ACRON10 en Murcia.",
    ],
    conclusion: "Un mes para elegir.",
    aplicacion: "Mira cuál te pilla cerca, cuenta las semanas que quedan y prepárala con el plan gratis.",
    cierre: "Todo el mes, en la web.",
  },
  texto: "Carreras híbridas en febrero de 2027 (entre otras):\n\n5-7 · HYROX Bilbao (Barakaldo)\n12-14 · Hyatlón H8 Sevilla\n20 · ATHX Valencia\n21 · Hybrid League, Pinto\n27 · DEKA Torremolinos\n27 · ACRON10, Murcia\n13 y 27-28 · Nueve pruebas locales más (Huelma, Onda, Telde, Vegadeo, Alboraia…)\n\nHay más en el calendario del mes. Fechas de la web de cada organizador: confírmalas antes de pagar.",
  pregunta: "¿Cuál te pilla más cerca?", cta: "Todas las de febrero, con precio e inscripción:",
  hashtags: ["#carrerashibridas", "#calendariohibrido", "#hyrox", "#deka", "#hyatlon"],
});

// 17 · Ciencia: dormir más (Mah 2011)
G.push({
  slug: "dormir-mas-rendir-mas", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["mah"],
  gancho: "El entreno que *no* haces", final: "sueno",
  escenas: [
    E("sueno"),
    E("descanso", ["Duermes menos de lo que crees"]),
    E("carrera-pabellon", [], { grafica: { tipo: "comparativa", titulo: "Dormir más", subtitulo: "11 jugadores de baloncesto, unos 111 min más de sueño por noche", etiqueta: "estudio", fuente: REF.mah.corta, a: { etiqueta: "Sprint antes", valor: 16.2, unidad: "s" }, b: { etiqueta: "Sprint después", valor: 15.5, unidad: "s" }, destacar: "b", diferencia: "−0,7 s" } }),
    E("sueno", ["Horario fijo, pantalla fuera"]),
  ],
  conclusion: ["Dormir también", "es *entrenar*"],
  aplicacion: ["Apunta a siete u ocho horas", "Misma hora de acostarte", "Pantallas fuera de la cama"],
  narracion: {
    escenas: [
      "Hay un entreno que no haces y que te haría más rápido: dormir.",
      "Casi todos dormimos menos de lo que creemos.",
      "En un estudio, once jugadores de baloncesto durmieron casi dos horas más cada noche. Su sprint bajó de dieciséis coma dos a quince coma cinco segundos.",
      "Lo más útil: un horario fijo y el móvil fuera de la cama.",
    ],
    conclusion: "Dormir también es entrenar.",
    aplicacion: "Apunta a siete u ocho horas, acuéstate a la misma hora y deja las pantallas fuera.",
    cierre: "Guárdalo y pruébalo esta semana.",
  },
  texto: "Un estudio de 2011 pidió a 11 jugadores de baloncesto universitarios que alargaran su sueño durante varias semanas. Durmieron de media unos 111 minutos más por noche.\n\nResultado: el sprint cronometrado bajó de 16,2 a 15,5 segundos y el acierto en tiros libres y triples subió un 9 %.\n\nLimitaciones: son 11 deportistas, sin grupo control, y no es una prueba híbrida. Pero dormir más rara vez sobra.",
  pregunta: "¿Cuántas horas duermes de verdad?", cta: "Plan de entrenamiento gratis, con descanso incluido:",
  hashtags: ["#sueño", "#recuperacion", "#hyrox", "#entrenamientohibrido"],
});

// 18 · Técnica: farmers carry
G.push({
  slug: "farmers-carry-agarre", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "El farmers carry se pierde en el *agarre*", final: "farmers-carry",
  escenas: [
    E("farmers-carry"),
    E("farmers-carry", ["Hombros abajo, pecho arriba"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Tronco recto", "pasos cortos y rápidos"], tecnica: { pose: "farmers_carry", comparar: true, marcas: [{ tipo: "espalda" }] } },
    E("farmers-carry", ["Si sueltas, suelta a la vez"]),
  ],
  conclusion: ["Camina rápido,", "*agarra* fuerte"],
  aplicacion: ["Hombros abajo y atrás", "Pasos cortos y rápidos", "Entrena el agarre dos días"],
  narracion: {
    escenas: [
      "El farmers carry casi nunca se pierde por las piernas. Se pierde por el agarre.",
      "Hombros abajo y atrás, pecho arriba.",
      "Tronco recto, sin inclinarte a un lado, y pasos cortos y rápidos, casi corriendo.",
      "Y si tienes que soltar, suelta las dos pesas a la vez y vuelve a cogerlas rápido.",
    ],
    conclusion: "Camina rápido, agarra fuerte.",
    aplicacion: "Hombros abajo, pasos cortos y entrena el agarre dos días por semana.",
    cierre: "Pruébalo en tu próxima sesión.",
  },
  texto: "En el farmers carry de HYROX (200 m con dos kettlebells) lo que suele fallar es el agarre.\n\nHombros abajo y atrás, pecho arriba, tronco recto y pasos cortos y rápidos. Cuanto antes termines, menos tiempo colgando del peso.\n\nPara entrenarlo: cargas pesadas en distancias cortas y colgarte de una barra dos días por semana.",
  pregunta: "¿Te falla el agarre?", cta: "Las 8 estaciones de HYROX, explicadas:",
  hashtags: ["#farmerscarry", "#hyrox", "#agarre", "#tecnicahyrox"],
});

// 19 · Ciencia: lesiones, fuerza vs estiramientos (Lauersen 2014)
G.push({
  slug: "lesiones-fuerza-estiramientos", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["lauersen"],
  gancho: "Estirar no te *protege*", final: "sentadilla",
  escenas: [
    E("calentamiento"),
    E("descanso", ["¿Qué previene lesiones?"]),
    E("sentadilla", [], { grafica: { tipo: "barras", titulo: "Lesiones frente a no hacer nada", subtitulo: "25 ensayos, 26.610 participantes. Más bajo, mejor", etiqueta: "estudio", fuente: REF.lauersen.corta, max: 100, sufijo: " %", barras: [{ etiqueta: "Estiramientos", valor: 96 }, { etiqueta: "Propiocepción", valor: 55 }, { etiqueta: "Fuerza", valor: 32, destacar: true }] } }),
    E("sentadilla", ["Fuerza: lesiones a menos de un tercio"], { fuente: REF.lauersen.corta }),
  ],
  conclusion: ["Fuerza", "*protege*"],
  aplicacion: ["Dos días de fuerza por semana", "Equilibrio y apoyos a una pierna", "Estira si te gusta, no por miedo"],
  narracion: {
    escenas: [
      "Estirar no te protege de las lesiones. Lo que sí funciona es otra cosa.",
      "¿Qué previene lesiones de verdad?",
      "Un metaanálisis de veinticinco ensayos con más de veintiséis mil personas no vio efecto de los estiramientos.",
      "El entrenamiento de fuerza redujo las lesiones a menos de un tercio.",
    ],
    conclusion: "La fuerza protege.",
    aplicacion: "Dos días de fuerza por semana, ejercicios de equilibrio, y estira si te gusta, no por miedo.",
    cierre: "Guárdalo para tu plan.",
  },
  texto: "Un metaanálisis de 2014 reunió 25 ensayos aleatorizados con 26.610 participantes y 3.464 lesiones.\n\nLos estiramientos no redujeron las lesiones (riesgo relativo 0,96). El trabajo de propiocepción sí (0,55) y el de fuerza fue el que más (0,32): las lesiones bajaron a menos de un tercio.\n\nLimitaciones: hay pocos estudios de fuerza y son de deportes variados, no de carreras híbridas.",
  pregunta: "¿Cuántos días de fuerza haces?", cta: "Plan de entrenamiento gratis con días de fuerza incluidos:",
  hashtags: ["#prevenciondelesiones", "#entrenamientodefuerza", "#hyrox", "#running"],
});

// 20 · Calendario: directorio de centros
G.push({
  slug: "donde-entrenar-hyrox", tipo: "calendario", pilar: "comunidad", ruta: "/centros-entrenamiento",
  gancho: "¿Dónde entrenas el *trineo*?", final: "box-gym",
  escenas: [
    E("box-gym"),
    E("sled-push", ["No todos los gimnasios", "tienen trineo"]),
    E("box-gym", ["Centros por ciudad", "con dirección y web"]),
    E("parejas", ["Y las carreras cerca de ti"]),
  ],
  conclusion: ["Encuentra", "tu *box*"],
  aplicacion: ["Busca tu ciudad", "Llama y pregunta por el trineo", "Mira las carreras de tu zona"],
  narracion: {
    escenas: [
      "¿Dónde entrenas el trineo si tu gimnasio no tiene?",
      "No todos los gimnasios tienen trineo, SkiErg y remo.",
      "Tenemos un directorio de centros por ciudad, con dirección y web.",
      "Y en cada ciudad, las carreras que tienes cerca.",
    ],
    conclusion: "Encuentra tu box.",
    aplicacion: "Busca tu ciudad, llama para preguntar por el trineo y mira las carreras de tu zona.",
    cierre: "Está en la web.",
  },
  texto: "Si preparas HYROX, tarde o temprano necesitas un trineo, un SkiErg y un remo. No todos los gimnasios los tienen.\n\nEn la web hay un directorio de centros de entrenamiento HYROX e híbrido por ciudad, con dirección y web, y en cada ciudad las próximas carreras de la zona.\n\nAntes de ir, llama: pregunta por el trineo con pista larga y si te dejan usarlo fuera de clase.",
  pregunta: "¿Falta tu box? Dínoslo.", cta: "Busca el tuyo en",
  hashtags: ["#hyrox", "#crossfit", "#entrenamientohibrido", "#gimnasio"],
});

// 21 · Ciencia: carbohidratos en carrera (Jeukendrup 2014)
G.push({
  slug: "carbohidratos-en-carrera", tipo: "ciencia", pilar: "nutricion", ruta: "/plan-entrenamiento-hyrox", refs: ["jeukendrup"],
  gancho: "¿Geles en una HYROX?", final: "nutricion",
  escenas: [
    E("nutricion"),
    E("carrera-pabellon", ["Una hora y media de carrera"]),
    E("nutricion", [], { grafica: { tipo: "barras", titulo: "Hidratos por hora", subtitulo: "Alrededor de 1 h: basta con poca cantidad o un enjuague", etiqueta: "estudio", fuente: REF.jeukendrup.corta, max: 100, sufijo: " g/h", barras: [{ etiqueta: "Ultra (más de 2,5-3 h)", valor: 90 }, { etiqueta: "2-3 horas", valor: 60, destacar: true }] } }),
    E("cafe", ["Lo importante: llegar con el depósito lleno"]),
  ],
  conclusion: ["Come *antes*,", "no durante"],
  aplicacion: ["Comida rica en hidratos antes", "Durante, poca cantidad o enjuague", "Prueba todo en un entreno"],
  narracion: {
    escenas: [
      "¿Hacen falta geles en una HYROX?",
      "Para la mayoría, la carrera dura entre una hora y una hora y media.",
      "Según la revisión de Jeukendrup, en esfuerzos de alrededor de una hora basta con poca cantidad, o incluso enjuagarse la boca. Los sesenta gramos por hora son para dos o tres horas.",
      "Lo importante es llegar con el depósito lleno.",
    ],
    conclusion: "Come antes, no durante.",
    aplicacion: "Una comida rica en hidratos antes, poca cantidad durante, y pruébalo todo en un entreno.",
    cierre: "Guárdalo para tu próxima carrera.",
  },
  texto: "La revisión de Jeukendrup (2014) ordena las recomendaciones de hidratos durante el ejercicio según la duración:\n\nAlrededor de 1 hora: pequeñas cantidades o incluso enjuagarse la boca con una bebida con hidratos ya mejoran el rendimiento.\n2-3 horas: unos 60 g por hora.\nMás de 2,5-3 horas: hasta unos 90 g por hora.\n\nUna HYROX dura para la mayoría 60-90 minutos: lo más importante es llegar con buena comida previa.",
  pregunta: "¿Tomas algo durante la carrera?", cta: "Plan de entrenamiento gratis hasta tu fecha:",
  hashtags: ["#nutriciondeportiva", "#hidratos", "#hyrox", "#running"],
});

// 22 · Técnica: sandbag lunges
G.push({
  slug: "sandbag-lunges", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "Las zancadas que *matan* tus piernas", final: "sandbag-lunges",
  escenas: [
    E("sandbag-lunges"),
    E("sandbag-lunges", ["Saco alto y pegado"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Rodilla de atrás", "casi al suelo"], tecnica: { pose: "sandbag_lunge", comparar: true, marcas: [{ tipo: "angulo", articulacion: "rodilla" }] } },
    E("sandbag-lunges", ["Paso medio, ritmo constante"]),
  ],
  conclusion: ["Paso a paso,", "*sin* parar"],
  aplicacion: ["Saco alto en los hombros", "Rodilla trasera casi al suelo", "Pasos medios y constantes"],
  narracion: {
    escenas: [
      "Las zancadas con saco son las que más castigan tus piernas antes de las wall balls.",
      "El saco, alto y pegado a los hombros, para no ir tirando del cuello.",
      "Baja hasta que la rodilla de atrás casi toque el suelo, con el tronco recto.",
      "Pasos medianos y un ritmo constante. Parar y arrancar cuesta más.",
    ],
    conclusion: "Paso a paso, sin parar.",
    aplicacion: "Saco alto, rodilla trasera casi al suelo y pasos medianos y constantes.",
    cierre: "Pruébalo esta semana.",
  },
  texto: "Las sandbag lunges de HYROX (100 m) llegan justo antes de las wall balls: si las haces mal, llegas a la última estación sin piernas.\n\nSaco alto y pegado a los hombros, tronco recto y rodilla trasera casi al suelo en cada paso. Pasos medianos, ni muy cortos ni muy largos, y un ritmo que no te obligue a parar.",
  pregunta: "¿Cuántas veces paras en las zancadas?", cta: "Las 8 estaciones de HYROX, explicadas:",
  hashtags: ["#sandbaglunges", "#hyrox", "#tecnicahyrox", "#entrenamientohibrido"],
});

// 23 · Ciencia: calentar (Fradkin 2010)
G.push({
  slug: "calentar-sirve", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["fradkin"],
  gancho: "¿Calentar sirve de *algo*?", final: "calentamiento",
  escenas: [
    E("calentamiento"),
    E("salida", ["Llegas, te pones el dorsal y sales"]),
    E("calentamiento", [], { grafica: { tipo: "donut", titulo: "Mejoró el rendimiento", subtitulo: "Revisión de 32 estudios de calidad alta", etiqueta: "estudio", fuente: REF.fradkin.corta, valor: 79, etiqueta_centro: "de los criterios medidos" } }),
    E("calentamiento", ["Suave, movilidad y unos cambios de ritmo"]),
  ],
  conclusion: ["Diez minutos", "que *cuentan*"],
  aplicacion: ["Cinco minutos de trote suave", "Movilidad de cadera y hombros", "Dos o tres cambios de ritmo"],
  narracion: {
    escenas: [
      "¿Calentar sirve de algo o es perder el tiempo?",
      "Muchos llegan, se ponen el dorsal y salen en frío.",
      "En una revisión de treinta y dos estudios, calentar mejoró el rendimiento en casi ocho de cada diez medidas.",
      "Un trote suave, algo de movilidad y unos cambios de ritmo.",
    ],
    conclusion: "Diez minutos que cuentan.",
    aplicacion: "Trota cinco minutos, mueve cadera y hombros y haz dos o tres cambios de ritmo.",
    cierre: "Guárdalo para tu próxima carrera.",
  },
  texto: "Una revisión sistemática con metaanálisis de 2010 reunió 32 estudios de calidad alta sobre calentar antes del ejercicio. El calentamiento mejoró el rendimiento en el 79 % de los criterios medidos.\n\nPara una carrera híbrida: 5 minutos de trote suave, movilidad de cadera y hombros, y 2-3 cambios de ritmo cortos. Termina 5-10 minutos antes de tu salida.\n\nLimitaciones: pocos ensayos aleatorizados y muchos tipos distintos de calentamiento y de prueba.",
  pregunta: "¿Cuánto calientas antes de competir?", cta: "Plan de entrenamiento gratis hasta tu fecha:",
  hashtags: ["#calentamiento", "#hyrox", "#running", "#entrenamientohibrido"],
});

// 24 · Calendario: Hyatlón 2027
G.push({
  slug: "hyatlon-2027", tipo: "calendario", pilar: "comunidad", ruta: "/blog/que-es-el-hyatlon",
  gancho: "El Hyatlón vuelve en *2027*", final: "carrera-pabellon",
  escenas: [
    E("carrera-pabellon"),
    E("sled-pull", ["La carrera híbrida", "de la Federación de Triatlón"]),
    E("pabellon-publico", ["Sevilla · Badajoz · Logroño", "Tenerife · Madrid · Zaragoza"]),
    E("parejas", ["Individual, dobles y relevos"]),
  ],
  conclusion: ["Seis sedes,", "*dos* formatos"],
  aplicacion: ["H6 si es tu primera", "H8 si vienes de HYROX", "Primera cita: Sevilla, 12 de febrero"],
  narracion: {
    escenas: [
      "El Hyatlón vuelve en dos mil veintisiete.",
      "Es la carrera híbrida de la Federación Española de Triatlón.",
      "Seis sedes: Sevilla, Badajoz, Logroño, Tenerife, Madrid y Zaragoza.",
      "Con formato de seis u ocho estaciones, en individual, dobles y relevos.",
    ],
    conclusion: "Seis sedes y dos formatos.",
    aplicacion: "El de seis estaciones si es tu primera, el de ocho si vienes de HYROX. La primera cita, Sevilla, en febrero.",
    cierre: "Fechas y formatos, en la web.",
  },
  texto: "El Hyatlón, la carrera híbrida de la Federación Española de Triatlón, tiene en 2027 seis sedes:\n\nSevilla (H8) · 12-14 febrero\nBadajoz (H6) · 23-25 abril\nLogroño (H6) · 30 abril-2 mayo\nTenerife (H8) · 8-10 octubre\nMadrid (H6) · 22-24 octubre\nZaragoza (H8) · 12-14 noviembre\n\nH6 y H8 son el número de estaciones. Hay individual, dobles y relevos, y en Sevilla un H4 de iniciación.",
  pregunta: "¿H6 o H8?", cta: "Qué es el Hyatlón y fechas de cada sede:",
  hashtags: ["#hyatlon", "#carrerashibridas", "#triatlon", "#entrenamientohibrido"],
});

// 25 · Ciencia: fuerza y carrera en la misma semana (Schumann 2022)
G.push({
  slug: "interferencia-fuerza-carrera", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["schumann"],
  gancho: "¿Correr te quita *músculo*?", final: "sentadilla",
  escenas: [
    E("rodaje-calle"),
    E("sentadilla", ["El miedo de siempre"]),
    E("sentadilla", [], { grafica: { tipo: "barras", titulo: "Fuerza y carrera juntas", subtitulo: "43 estudios. Diferencia frente a solo fuerza (0 = igual)", etiqueta: "estudio", fuente: REF.schumann.corta, max: 0.3, barras: [{ etiqueta: "Fuerza máxima", valor: 0.06 }, { etiqueta: "Masa muscular", valor: 0.01 }, { etiqueta: "Fuerza explosiva", valor: 0.28, destacar: true }] } }),
    E("calendario-mesa", ["Mejor en sesiones separadas"]),
  ],
  conclusion: ["Sí", "*suman*"],
  aplicacion: ["Separa fuerza y carrera", "Al menos tres horas entre ambas", "Lo importante del día, primero"],
  narracion: {
    escenas: [
      "¿Correr te quita músculo? Vamos a los datos.",
      "Es el miedo de siempre al mezclar fuerza y carrera.",
      "Un metaanálisis de cuarenta y tres estudios no vio diferencias en fuerza máxima ni en músculo. Solo la explosiva mejoró algo menos.",
      "Sobre todo al hacer las dos cosas en la misma sesión.",
    ],
    conclusion: "Fuerza y carrera sí suman.",
    aplicacion: "Sepáralas al menos tres horas y haz primero lo más importante de ese día.",
    cierre: "Guárdalo para tu plan.",
  },
  texto: "Un metaanálisis de 2022 con 43 estudios comparó entrenar fuerza sola con fuerza más resistencia (carrera o bici).\n\nNo hubo diferencias en fuerza máxima ni en tamaño muscular. La fuerza explosiva sí mejoró algo menos (diferencia estandarizada de −0,28), y solo cuando las dos cosas se hacían en la misma sesión; con al menos 3 horas entre ambas, no.\n\nEn el gráfico, las barras muestran el tamaño de la diferencia (sin signo).",
  pregunta: "¿Haces fuerza y carrera el mismo día?", cta: "Plan gratis que reparte fuerza y carrera por ti:",
  hashtags: ["#entrenamientoconcurrente", "#entrenamientodefuerza", "#hyrox", "#running"],
});

// 26 · Técnica: sled pull
G.push({
  slug: "sled-pull-cuerda", tipo: "tecnica", pilar: "estaciones", ruta: "/blog/que-es-hyrox",
  gancho: "Sled pull: deja de tirar con *brazos*", final: "sled-pull",
  escenas: [
    E("sled-pull"),
    E("sled-pull", ["Siéntate y tira con la cadera"]),
    { duracion: 4, clip: { sin_clip: true }, texto: ["Brazos largos,", "la fuerza sale de atrás"], tecnica: { pose: "sled_pull", comparar: true, marcas: [{ tipo: "angulo", articulacion: "cadera" }] } },
    E("sled-pull", ["Recoge la cuerda a tu lado"]),
  ],
  conclusion: ["Tira con el", "*cuerpo*"],
  aplicacion: ["Cadera baja y atrás", "Brazos largos, mano sobre mano", "Recoge la cuerda a un lado"],
  narracion: {
    escenas: [
      "En el arrastre de trineo, deja de tirar solo con los brazos.",
      "Siéntate un poco, con la cadera baja y atrás.",
      "Los brazos largos, y la fuerza sale de echar el cuerpo hacia atrás, mano sobre mano.",
      "Y deja la cuerda a un lado, para no pisarla al retroceder.",
    ],
    conclusion: "Tira con el cuerpo.",
    aplicacion: "Cadera baja y atrás, brazos largos, mano sobre mano, y la cuerda siempre a un lado.",
    cierre: "Pruébalo en tu próxima sesión.",
  },
  texto: "El sled pull de HYROX (50 m) se hace tirando de una cuerda. Si solo usas los brazos, se apagan en la mitad.\n\nCadera baja y atrás, brazos largos y la fuerza sale de echar el peso del cuerpo hacia atrás, mano sobre mano. Retrocede con pasos cortos y deja la cuerda a un lado para no pisarla ni enredarte.",
  pregunta: "¿Push o pull: cuál te cuesta más?", cta: "Las 8 estaciones de HYROX, explicadas:",
  hashtags: ["#sledpull", "#hyrox", "#tecnicahyrox", "#entrenamientohibrido"],
});

// 27 · Calendario: HURBAX 2027
G.push({
  slug: "hurbax-2027", tipo: "calendario", pilar: "comunidad", ruta: "/blog/que-es-hurbax",
  gancho: "HURBAX sale a la *calle*", final: "rodaje-calle",
  escenas: [
    E("rodaje-calle"),
    E("farmers-carry", ["Carrera híbrida al aire libre"]),
    E("rodaje-calle", ["13 mar · Santander", "10 abr · Salamanca", "24 abr · Pontevedra"]),
    E("salida", ["15 may · Valladolid", "12 jun · Oviedo"]),
  ],
  conclusion: ["La híbrida", "*en la calle*"],
  aplicacion: ["Individual, parejas o equipos", "Inscripciones desde el 7 de enero", "Santander ya está abierta"],
  narracion: {
    escenas: [
      "HURBAX vuelve a salir a la calle en dos mil veintisiete.",
      "Es una carrera híbrida al aire libre, por el centro de la ciudad.",
      "El trece de marzo, Santander. El diez de abril, Salamanca. Y el veinticuatro, Pontevedra.",
      "Después, Valladolid en mayo y Oviedo en junio.",
    ],
    conclusion: "La híbrida, en la calle.",
    aplicacion: "Puedes ir solo, en pareja o en equipo. Santander ya está abierta y el resto abre el siete de enero.",
    cierre: "Fechas y formato, en la web.",
  },
  texto: "HURBAX, la carrera híbrida que se corre al aire libre por el centro de la ciudad, ya tiene sedes para 2027:\n\n13 mar · Santander (6 km + 6 estaciones)\n10 abr · Salamanca\n24 abr · Pontevedra\n15 may · Valladolid\n12 jun · Oviedo\n\nGijón y Madrid, en septiembre y octubre, aún sin día. Santander ya tiene la inscripción abierta; el resto abre el 7 de enero a las 20:00.",
  pregunta: "¿Cuál te queda cerca?", cta: "Qué es HURBAX y sus fechas:",
  hashtags: ["#hurbax", "#carrerashibridas", "#entrenamientohibrido", "#running"],
});

// 28 · Ciencia: entrenamiento polarizado (Stöggl 2014)
G.push({
  slug: "entrenamiento-polarizado", tipo: "ciencia", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox", refs: ["stoggl"],
  gancho: "Cuatro formas de entrenar, una *gana*", final: "carrera-pabellon",
  escenas: [
    E("rodaje-calle"),
    E("carrera-pabellon", ["Volumen, umbral, series o polarizado"]),
    E("carrera-pabellon", [], { grafica: { tipo: "contador", titulo: "Mejora del VO2pico", subtitulo: "Entrenamiento polarizado, 9 semanas, atletas de resistencia", etiqueta: "estudio", fuente: REF.stoggl.corta, valor: 11.7, sufijo: " %", texto: "El grupo polarizado fue el que más mejoró en casi todas las variables clave." } }),
    E("rodaje-calle", ["Mucho suave, algo muy duro,", "poco en medio"]),
  ],
  conclusion: ["Polariza", "tu *semana*"],
  aplicacion: ["La mayoría de sesiones, suaves", "Una o dos de series duras", "Evita el medio fuerte de siempre"],
  narracion: {
    escenas: [
      "Cuatro formas de entrenar la resistencia. Una ganó.",
      "Mucho volumen, umbral, solo series, o polarizado.",
      "En nueve semanas, el grupo polarizado mejoró su VO2pico un once coma siete por ciento, más que los demás.",
      "Polarizado es mucho suave, algo muy duro y poco en el medio.",
    ],
    conclusion: "Polariza tu semana.",
    aplicacion: "Haz suaves la mayoría de sesiones, una o dos de series duras, y evita el medio fuerte de siempre.",
    cierre: "Guárdalo para tu plan.",
  },
  texto: "Un estudio de 2014 comparó durante 9 semanas cuatro formas de entrenar en atletas de resistencia bien entrenados: alto volumen, umbral, series de alta intensidad y polarizado (mucho suave, algo muy intenso y poco en medio).\n\nEl grupo polarizado fue el que más mejoró: +11,7 % de VO2pico, +17,4 % de tiempo hasta el agotamiento y +5,1 % de velocidad o potencia pico.\n\nLimitaciones: grupos pequeños, 9 semanas y deportistas de resistencia, no de pruebas híbridas.",
  pregunta: "¿Tu semana está polarizada?", cta: "Plan gratis con sesiones suaves y duras repartidas:",
  hashtags: ["#entrenamientopolarizado", "#running", "#hyrox", "#entrenamientohibrido"],
});

// 29 · Técnica: correr después de las estaciones (Roxzone/transiciones)
G.push({
  slug: "transiciones-roxzone", tipo: "tecnica", pilar: "estaciones", ruta: "/plan-entrenamiento-hyrox",
  gancho: "Los minutos que regalas *sin* entrenar", final: "carrera-pabellon",
  escenas: [
    E("carrera-pabellon"),
    E("descanso", ["Pararte a respirar en la transición"]),
    E("carrera-pabellon", ["Sal trotando,", "acelera al minuto"]),
    E("parejas", ["Entrénalo: carrera justo después de cada estación"]),
  ],
  conclusion: ["La transición", "también *cuenta*"],
  aplicacion: ["Sal de la estación trotando", "Acelera cuando recuperes", "Entrena series tras estaciones"],
  narracion: {
    escenas: [
      "Hay minutos que regalas en HYROX sin darte cuenta.",
      "Los que pasas parado respirando entre una estación y la carrera.",
      "Sal trotando, aunque sea despacio, y acelera cuando recuperes el aire.",
      "Y entrénalo: series de carrera justo después de cada estación.",
    ],
    conclusion: "La transición también cuenta.",
    aplicacion: "Sal trotando de cada estación, acelera cuando recuperes y entrena series después de estaciones.",
    cierre: "Pruébalo esta semana.",
  },
  texto: "En HYROX el cronómetro no para entre estación y carrera. Quedarte quieto recuperando el aire al salir de cada estación suma minutos al final.\n\nSal trotando aunque sea despacio y acelera cuando recuperes. Para entrenarlo, mete en tu semana series de 1 km justo después de remo, trineo o wall balls: es lo que vas a vivir el día de la carrera.",
  pregunta: "¿Te paras al salir de las estaciones?", cta: "Plan gratis con sesiones de carrera tras estaciones:",
  hashtags: ["#hyrox", "#roxzone", "#entrenamientohibrido", "#tecnicahyrox"],
});

// 30 · Calendario: DEKA 2027
G.push({
  slug: "deka-2027", tipo: "calendario", pilar: "comunidad", ruta: "/calendario/deka",
  gancho: "DEKA: más *corto* que HYROX", final: "box-gym",
  escenas: [
    E("box-gym"),
    E("remo", ["10 zonas de trabajo", "500 m de carrera entre cada una"]),
    E("pabellon-publico", ["Torremolinos · Toledo · Barcelona", "Valencia · Ibiza · Sevilla"]),
    E("salida", ["Vigo · Madrid · Guadalajara", "Alicante · Tenerife"]),
  ],
  conclusion: ["Corto,", "*intenso*"],
  aplicacion: ["Buena primera prueba", "Hay equipos y relevos", "Primera cita: 27 de febrero"],
  narracion: {
    escenas: [
      "Si una HYROX te parece mucho, prueba un DEKA.",
      "Diez zonas de trabajo con quinientos metros de carrera entre una y otra.",
      "En dos mil veintisiete hay DEKA en Torremolinos, Toledo, Barcelona, Valencia, Ibiza y Sevilla.",
      "Y en Vigo, Madrid, Guadalajara, Alicante y Tenerife.",
    ],
    conclusion: "Corto e intenso.",
    aplicacion: "Es una buena primera prueba, hay formato por equipos y la primera cita es el veintisiete de febrero.",
    cierre: "Todas las fechas, en la web.",
  },
  texto: "DEKA es el formato de estaciones de Spartan: en DEKA FIT haces 10 zonas de trabajo con 500 m de carrera entre una y otra. Es más corto que una HYROX y una buena primera prueba.\n\nDEKA en España en 2027: Torremolinos (27-28 feb), Toledo (6-7 mar), Barcelona (20-21 mar y 25-26 sep), Valencia (3-4 abr), Ibiza (17-18 abr), Sevilla (22-23 may), Vigo (26-27 jun), Madrid (10-11 jul), Guadalajara (23-24 oct), Alicante (30-31 oct) y Tenerife (20-21 nov).",
  pregunta: "¿Has probado un DEKA?", cta: "Todas las fechas de DEKA, con precio e inscripción:",
  hashtags: ["#deka", "#dekafit", "#carrerashibridas", "#entrenamientohibrido"],
});

// ---------- Tanda del 22-12-2026: sustituyen a los Reels de estaciones sin metraje (SkiErg, wall balls, farmers carry,
// sled pull, sled push y burpee broad jump), que salen de la cola hasta que haya vídeo propio. Se hacen solo con las
// fotos reales de la biblioteca. La narración y los planos los pone V2.
const NARR = { escenas: [], conclusion: "", aplicacion: "", cierre: "" };
G.push({
  slug: "primera-hyrox-errores", tipo: "tecnica", pilar: "errores", ruta: "/blog/carreras-hibridas-principiantes-primera-prueba",
  gancho: "Tres errores de tu *primera* HYROX", final: "carrera-pabellon",
  escenas: [E("salida"), E("carrera-pabellon", ["1 · Salir a tope"]), E("box-gym", ["2 · Estrenar material"]), E("sandbag-lunges", ["3 · Parar en las estaciones"])],
  conclusion: ["Empieza lento,", "acaba *fuerte*"],
  aplicacion: ["Primer km a ritmo cómodo", "Nada nuevo el día de la carrera", "Despacio, pero sin parar"],
  narracion: NARR,
  texto: "Tres errores que se repiten en la primera HYROX:\n\n1. Salir a tope en el primer kilómetro. Quedan siete y ocho estaciones: el primero, a un ritmo que podrías mantener toda la carrera.\n2. Estrenar zapatillas, ropa o desayuno el día de la prueba. Todo, probado antes en un entreno.\n3. Pararte a mitad de estación. Mejor despacio pero sin parar que a tope y con pausas largas.",
  pregunta: "¿Cuál fue tu error en la primera?", cta: "Guía para tu primera carrera híbrida:",
  hashtags: ["#hyrox", "#primerahyrox", "#carrerashibridas", "#entrenamientohibrido"],
});
G.push({
  slug: "doubles-como-repartir", tipo: "tecnica", pilar: "estaciones", ruta: "/plan-entrenamiento-hyrox/dobles",
  gancho: "En Doubles, *reparte* con cabeza", final: "parejas",
  escenas: [E("parejas"), E("carrera-pabellon", ["Los 8 km, juntos"]), E("sandbag-lunges", ["Las estaciones, repartidas"]), E("remo", ["Cambios cortos y frecuentes"])],
  conclusion: ["Reparte el trabajo,", "corred *juntos*"],
  aplicacion: ["Corred juntos los 8 km", "Cambios cortos en cada estación", "Pactad los relevos antes"],
  narracion: NARR,
  texto: "En HYROX Doubles corréis juntos los 8 km y os repartís como queráis el trabajo de las 8 estaciones: mientras uno trabaja, el otro descansa.\n\nLo que mejor suele funcionar: cambios cortos y frecuentes (por ejemplo, cada 10-15 repeticiones o cada largo de trineo), para que el que descansa recupere de verdad, y pactar los relevos antes de la salida. Si uno va mejor en una estación, que haga más ahí.",
  pregunta: "¿Con quién harías Doubles?", cta: "Plan gratis para preparar HYROX Doubles:",
  hashtags: ["#hyroxdoubles", "#hyrox", "#entrenamientohibrido", "#hyroxespaña"],
});
G.push({
  slug: "categorias-hyrox", tipo: "tecnica", pilar: "entrenamiento", ruta: "/blog/que-es-hyrox",
  gancho: "¿Open, Pro, Doubles o *Relay*?", final: "pabellon-publico",
  escenas: [E("salida"), E("sled-push", ["Open y Pro: individual"]), E("parejas", ["Doubles: en pareja"]), E("pabellon-publico", ["Relay: equipos de cuatro"])],
  conclusion: ["Cuatro formas,", "una *carrera*"],
  aplicacion: ["Primera vez: Open o Doubles", "Pro, con experiencia", "Relay, para ir con tu equipo"],
  narracion: NARR,
  texto: "Las categorías de HYROX:\n\n• Open: individual, con los pesos estándar.\n• Pro: individual, con más peso en las estaciones.\n• Doubles: en pareja (hombres, mujeres o mixta). Corréis juntos los 8 km y os repartís las estaciones.\n• Relay: equipos de cuatro; cada persona hace 2 km y 2 estaciones.\n\nSi es tu primera HYROX, Open o Doubles.",
  pregunta: "¿En cuál vas a competir?", cta: "Qué es HYROX, con las estaciones y los pesos por categoría:",
  hashtags: ["#hyrox", "#hyroxespaña", "#hyroxdoubles", "#entrenamientohibrido"],
});
G.push({
  slug: "ocr-vs-hibrida", tipo: "tecnica", pilar: "ocr", ruta: "/blog/diferencia-ocr-carreras-hibridas-crosstraining",
  gancho: "OCR o híbrida: ¿*cuál* es la tuya?", final: "carrera-pabellon",
  escenas: [E("ocr-barro"), E("ocr-barro", ["OCR: monte, barro y obstáculos"]), E("carrera-pabellon", ["Híbrida: pabellón y estaciones"]), E("remo", ["Misma base: correr y fuerza"])],
  conclusion: ["Misma base,", "distinto *terreno*"],
  aplicacion: ["Corre tres días por semana", "Agarre para la OCR", "Estaciones para la híbrida"],
  narracion: NARR,
  texto: "OCR o carrera híbrida. Una OCR (Spartan, Survivor, Desafío de Guerreros…) es al aire libre: monte, barro y obstáculos como muros, cuerdas o arrastres. Una híbrida como HYROX se corre en pabellón, con tramos de carrera y estaciones fijas, iguales en todas las sedes.\n\nLas dos piden lo mismo de base: correr bien y tener fuerza. La OCR añade agarre y técnica de obstáculos; la híbrida, ritmo constante y transiciones.",
  pregunta: "¿Barro o pabellón?", cta: "Diferencias entre OCR, carreras híbridas y crosstraining:",
  hashtags: ["#ocr", "#carrerasdeobstaculos", "#hyrox", "#carrerashibridas"],
});
G.push({
  slug: "semana-tipo-hyrox", tipo: "tecnica", pilar: "entrenamiento", ruta: "/plan-entrenamiento-hyrox",
  gancho: "Tu semana para *HYROX*", final: "carrera-pabellon",
  escenas: [E("carrera-pabellon"), E("carrera-pabellon", ["3 días de carrera"]), E("sandbag-lunges", ["2 de fuerza"]), E("remo", ["1 de estaciones"])],
  conclusion: ["Constancia antes", "que *volumen*"],
  aplicacion: ["Tres de carrera, uno de series", "Dos de fuerza", "Uno de estaciones con carrera"],
  narracion: NARR,
  texto: "Una semana tipo para preparar HYROX (ajústala a tu nivel):\n\n• 3 días de carrera: 2 suaves y 1 de series.\n• 2 días de fuerza, lejos del día de series.\n• 1 día de estaciones encadenadas con tramos de carrera.\n• Al menos un día de descanso de verdad.\n\nSi empiezas de cero, mejor 3-4 días bien hechos que 6 a medias. El plan gratis te lo ajusta a tu fecha y a los días que tienes.",
  pregunta: "¿Cuántos días entrenas?", cta: "Plan de entrenamiento gratis hasta tu fecha:",
  hashtags: ["#hyrox", "#entrenamientohibrido", "#planhyrox", "#hyroxespaña"],
});
G.push({
  slug: "ocr-primavera-2027", tipo: "calendario", pilar: "ocr", ruta: "/calendario/ocr",
  gancho: "OCR en *primavera*", final: "ocr-barro",
  escenas: [E("ocr-barro"), E("ocr-barro", ["21 feb · Medieval Xtreme, Polop", "3 abr · Skull, Tabernas"]), E("ocr-barro", ["10 abr · Survivor, Alicante", "18 abr · Desafío de Guerreros, Valencia"]), E("ocr-barro", ["23-25 abr · Cto. de España AOCO, Cortes de Pallás", "8-9 may · Spartan, Madrid"])],
  conclusion: ["Toca", "*mancharse*"],
  aplicacion: ["Elige tu prueba", "Entrena agarre y monte", "Mira el precio anticipado"],
  narracion: NARR,
  texto: "Carreras de obstáculos de 2027 con fecha:\n\n21 de febrero: Medieval Xtreme Race, Polop.\n3 de abril: Skull MiniHollywood, Tabernas.\n10 de abril: Survivor Race Alicante.\n18 de abril: Desafío de Guerreros Valencia.\n23-25 de abril: Pirates Race, IV Campeonato de España AOCO, Cortes de Pallás.\n8 y 9 de mayo: Spartan Race Madrid (San Agustín del Guadalix).\n\nY más en el calendario de OCR, con precio y enlace a la inscripción.",
  pregunta: "¿Cuál es tu primera OCR del año?", cta: "Todas las carreras de obstáculos con fecha:",
  hashtags: ["#ocr", "#carrerasdeobstaculos", "#spartanrace", "#ocrspain"],
});
G.push({
  slug: "carreras-marzo-2027", tipo: "calendario", pilar: "comunidad", ruta: "/calendario/2027/marzo",
  gancho: "Carreras híbridas en *marzo*", final: "pabellon-publico",
  escenas: [E("salida"), E("box-gym", ["6 mar · DEKA Toledo", "13 mar · HURBAX Santander"]), E("pabellon-publico", ["17-21 mar · HYROX Madrid", "20 mar · DEKA Barcelona"]), E("carrera-pabellon", ["Y 20 pruebas más en el calendario"])],
  conclusion: ["Marzo viene", "*fuerte*"],
  aplicacion: ["Elige la que te pille cerca", "Cuenta las semanas que quedan", "Mira cuándo cierra la inscripción"],
  narracion: NARR,
  texto: "Carreras híbridas en marzo de 2027:\n\n6 de marzo: DEKA Toledo.\n13 de marzo: HURBAX Santander.\n17-21 de marzo: HYROX Madrid (IFEMA).\n20 de marzo: DEKA Barcelona Primavera.\n\nY otras 20 pruebas en el calendario del mes, con fecha, precio y enlace a la inscripción.",
  pregunta: "¿A cuál vas?", cta: "Todas las carreras de marzo:",
  hashtags: ["#carrerashibridas", "#calendariohibrido", "#hyrox", "#deka"],
});

// ---------- v2 (22-12-2026): guiones de 20-30 s y solo fotografía real de competición ----------
// Cada escena usa un plano de instagram/clips/biblioteca.json (video/scripts/biblioteca.mjs) o se queda en texto y
// gráfica sobre fondo neutro. Nada de dibujo ni de personas generadas. Una estación que la voz nombra solo lleva la
// foto de ESA estación; si no hay foto real de ella con nota ≥ 8, la escena va sin imagen.
const BIB = JSON.parse(readFileSync(path.join(ROOT, "instagram/clips/biblioteca.json"), "utf8")).planos;
const deFoto = (...fotos) => BIB.filter((p) => fotos.includes(p.foto)).map((p) => p.id);
const POOL = {
  "sled-push": deFoto("trineo-frontal-pabellon"),
  "burpee-broad-jump": deFoto("burpees-pabellon"),
  "sandbag-lunges": deFoto("zancadas-saco-estocolmo", "zancadas-saco-competicion", "saco-hombros-pabellon"),
  remo: deFoto("remo-campeonato", "remo-pabellon-hyrox"),
  carrera: deFoto("salida-carrera-pabellon", "pareja-carrera-pabellon", "sendero-competicion"),
  pareja: deFoto("pareja-carrera-pabellon"),
  fuerza: deFoto("trineo-frontal-pabellon", "saco-hombros-pabellon", "zancadas-saco-estocolmo", "zancadas-saco-competicion"),
  aire: deFoto("sendero-competicion", "ocr-barro-arrastre", "ocr-barro-salida"),
  ocr: deFoto("ocr-barro-arrastre", "ocr-barro-salida", "sendero-competicion"),
  generico: BIB.filter((p) => !p.foto.startsWith("ocr-")).map((p) => p.id),
};
// Clave antigua de escena → grupo de planos. null = sin foto real (SkiErg, wall balls, farmers carry, sled pull,
// comida, café y sueño no tienen fotografía de competición con nota ≥ 8)
const GRUPO = {
  "sled-push": "sled-push", "burpee-broad-jump": "burpee-broad-jump", "sandbag-lunges": "sandbag-lunges", remo: "remo",
  "carrera-pabellon": "carrera", salida: "carrera", "rodaje-calle": "carrera", calentamiento: "carrera", descanso: "carrera",
  parejas: "pareja", "ocr-barro": "ocr", sentadilla: "fuerza", "box-gym": "generico", "pabellon-publico": "generico", "calendario-mesa": "generico",
  skierg: null, "wall-ball": null, "farmers-carry": null, "sled-pull": null, nutricion: null, cafe: null, sueno: null,
};

// Ajustes por guion. quitar: índices de escena que salen. grupos: grupo de planos por escena (si la voz no nombra la
// estación de la clave antigua). tecnica: { escena, plano, puntos, angulo, etiqueta } sobre foto congelada.
// requiere_metraje: estación sin foto real; va al final de la cola y necesita vídeo propio (ver informe).
const V2 = {
  "hyrox-donde-se-va-el-tiempo": { quitar: [1], gancho: "En HYROX el tiempo se va *corriendo*", conclusionLineas: ["El motor", "*pesa* mucho"], n: ["En HYROX, el tiempo se va sobre todo corriendo.", "Once atletas: unos cincuenta y un minutos corriendo y treinta y tres en estaciones.", "Y quienes tenían más motor tendían a acabar antes. Es una asociación, no prueba causa."], c: "El motor pesa mucho.", a: "Corre tres días por semana y no dejes el fondo.", z: "Guárdalo." },
  "sled-push-postura": { requiere_metraje: true, n: ["El trineo no se empuja con los brazos.", "Brazos largos y el cuerpo bajo, como si fueras a placar.", "Tronco inclinado y pasos cortos y rápidos.", "Y no pares a mitad de carril."], c: "Empuja con las piernas.", a: "Brazos largos, cuerpo bajo y pasos cortos sin parar.", z: "Pruébalo.",
    tecnica: { escena: 2, plano: "trineo-frontal-pabellon-abierto", puntos: [[0.42, 0.29], [0.6, 0.33], [0.74, 0.47]], etiqueta: "Cuerpo bajo, cabeza abajo" } },
  "hyrox-espana-2027": { n: ["HYROX en España en dos mil veintisiete.", "Bilbao, en febrero. Madrid, en marzo. Y Málaga, en abril.", "Barcelona y Valencia, aún sin fecha.", "Y Bilbao ya tiene lista de espera."], c: "Tres sedes con fecha.", a: "Si empiezas de cero, cuenta doce semanas.", z: "Todo, en la web." },
  "regla-80-20": { quitar: [1], n: ["Si cada sesión te deja muerto, probablemente vas demasiado fuerte.", "En atletas de resistencia de élite se repite un patrón: ocho de cada diez sesiones, suaves.", "Suave de verdad: que puedas hablar mientras corres."], c: "Suave lo suave, duro lo duro.", a: "Cuatro de cada cinco sesiones, suaves.", z: "Guárdalo." },
  "wall-balls-respiracion": { requiere_metraje: true, n: ["Cien wall balls al final de una HYROX. Así se hacen sin morir.", "Balón pegado al pecho, codos debajo.", "Sentadilla completa: el balón sale con las piernas, no con los brazos.", "Y parte en series cortas desde el principio."], c: "Piernas y ritmo.", a: "Bloques de diez a quince, pausas cortas y suelta el aire al lanzar.", z: "Pruébalo." },
  "fuerza-economia-carrera": { quitar: [1], n: ["Hacer fuerza no te hace más lento.", "En una revisión de veinticuatro estudios con corredores, añadir fuerza mejoró la economía de carrera entre un dos y un ocho por ciento.", "Con dos o tres sesiones por semana."], c: "Fuerza y carrera suman.", a: "Dos o tres días de fuerza, lejos de tus series.", z: "Guárdalo." },
  "carreras-enero-2027": { n: ["Enero: apunta.", "El dos, Avilés. El nueve, Móstoles.", "El dieciséis, Sevilla. El diecisiete, Toledo.", "Y el veintitrés, la Liga Híbrida Andalucía, Elda y Zamudio."], c: "Enero también se compite.", a: "Mira cuándo cierra cada inscripción.", z: "Todo, en la web." },
  "tapering-dos-semanas": { quitar: [1], n: ["Las dos últimas semanas antes de tu carrera cuentan mucho.", "En un metaanálisis de veintisiete estudios, lo que mejor funcionó fue bajar el volumen casi a la mitad durante unas dos semanas.", "Sin quitar intensidad ni días de entrenamiento."], c: "Llega fresco.", a: "Dos semanas, mitad de volumen, algo de intensidad.", z: "Guárdalo." },
  "remo-1000-metros": { n: ["En el remo, casi todos tiran con los brazos. Y se paga después.", "El orden: piernas, cuerpo y brazos.", "Empuja con las piernas y, casi estiradas, abre el cuerpo y tira.", "La vuelta, al revés y más lenta."], c: "La potencia sale de las piernas.", a: "Respeta el orden y mantén un ritmo constante.", z: "Pruébalo.",
    tecnica: { escena: 2, plano: "remo-campeonato-cerrado", puntos: [[0.47, 0.36], [0.52, 0.62], [0.12, 0.6]], angulo: "auto", etiqueta: "Piernas estiradas, cuerpo atrás" } },
  "proteina-1-6": { quitar: [1], grupos: { 0: "fuerza" }, n: ["¿Cuánta proteína necesitas de verdad si entrenas fuerza?", "En un metaanálisis de cuarenta y nueve ensayos, por encima de uno coma seis gramos por kilo al día el músculo dejaba de crecer más.", "Para setenta kilos, unos ciento diez gramos al día."], c: "Llega a la cifra. No hace falta más.", a: "Repártela en tres o cuatro comidas.", z: "Guárdalo." },
  "plan-gratis": { n: ["¿Tienes carrera y no sabes cómo prepararla?", "Pon la fecha de tu prueba.", "Te damos cada sesión hasta el día de la prueba.", "Para individual o parejas. Y sin registrarte."], c: "Una fecha, un plan.", a: "Elige tu carrera, tu nivel y tus días, y descárgalo.", z: "Está en la web. Es gratis." },
  "skierg-cadera": { requiere_metraje: true, n: ["El SkiErg es la primera estación de HYROX. Y no es de brazos.", "Empiezas arriba, con los brazos largos.", "El tirón sale de doblar la cadera y dejar caer el peso del cuerpo.", "Rodillas algo flexionadas, sin hacer sentadilla."], c: "Cae con el cuerpo.", a: "Brazos largos, cadera al tirar y un ritmo que puedas sostener.", z: "Pruébalo." },
  "cafeina-dosis": { quitar: [1], grupos: { 0: "carrera", 3: "carrera" }, n: ["Café antes de competir. ¿Cuánto?", "La Sociedad Internacional de Nutrición Deportiva habla de tres a seis miligramos por kilo, una hora antes.", "Y pruébalo antes en un entreno, nunca por primera vez el día de la carrera."], c: "Funciona, con cabeza.", a: "Para setenta kilos, de doscientos a cuatrocientos miligramos.", z: "Guárdalo." },
  "burpee-broad-jump": { requiere_metraje: true, n: ["Ochenta metros de burpees con salto. El truco no es saltar lejos.", "Saltos medianos, que puedas repetir de principio a fin.", "Cae y baja al suelo en el mismo gesto, sin quedarte de pie.", "Ritmo de metrónomo: respira en cada subida."], c: "Ritmo, no distancia.", a: "Saltos medianos y sin pausas.", z: "Pruébalo.",
    tecnica: { escena: 2, plano: "burpees-pabellon-medio", puntos: [[0.57, 0.77], [0.47, 0.47], [0.2, 0.6]], etiqueta: "Del salto, directo al suelo" } },
  "carreras-febrero-2027": { grupos: { 3: "generico" }, n: ["Febrero viene cargado.", "HYROX en Bilbao y Hyatlón en Sevilla.", "ATHX en Valencia y Hybrid League en Pinto.", "El veintisiete, DEKA y ACRON10. Y nueve pruebas locales más."], c: "Un mes para elegir.", a: "Cuenta las semanas que te quedan.", z: "Todo, en la web." },
  "dormir-mas-rendir-mas": { quitar: [1], grupos: { 0: "carrera" }, gancho: "Dormir más, ¿correr *más* rápido?", n: ["Dormir más podría hacerte más rápido.", "En un estudio sin grupo control, once jugadores durmieron casi dos horas más cada noche y su sprint bajó siete décimas.", "Lo más práctico: horario fijo y el móvil fuera de la cama."], c: "Dormir también es entrenar.", a: "Siete u ocho horas, a la misma hora.", z: "Guárdalo." },
  "farmers-carry-agarre": { requiere_metraje: true, n: ["El farmers carry casi nunca se pierde por las piernas. Se pierde por el agarre.", "Hombros abajo y atrás, pecho arriba.", "Tronco recto y pasos cortos y rápidos, casi corriendo.", "Si tienes que soltar, suelta las dos a la vez."], c: "Camina rápido, agarra fuerte.", a: "Entrena el agarre dos días por semana.", z: "Pruébalo." },
  "lesiones-fuerza-estiramientos": { quitar: [1], gancho: "Estirar no *parece* protegerte", n: ["Estirar no parece proteger de lesiones. La fuerza, sí.", "Un metaanálisis de veinticinco ensayos con más de veintiséis mil personas no vio efecto de los estiramientos.", "Con entrenamiento de fuerza, las lesiones bajaron a menos de un tercio."], c: "La fuerza protege.", a: "Dos días de fuerza por semana.", z: "Guárdalo." },
  "donde-entrenar-hyrox": { n: ["¿Dónde entrenas el trineo si tu gimnasio no tiene?", "No todos tienen trineo, SkiErg y remo.", "Tenemos un directorio de centros por ciudad, con dirección y web.", "Y en cada ciudad, las carreras que tienes cerca."], c: "Encuentra tu box.", a: "Busca tu ciudad y llama para preguntar por el trineo.", z: "Está en la web." },
  "carbohidratos-en-carrera": { grupos: { 0: "carrera" }, n: ["¿Hacen falta geles en una HYROX?", "Para la mayoría, dura entre una hora y hora y media.", "En esfuerzos de una hora basta con poca cantidad. Los sesenta gramos por hora son para dos o tres horas.", "Lo importante es llegar con el depósito lleno."], c: "Come antes, no durante.", a: "Come hidratos antes y prueba todo en un entreno.", z: "Guárdalo." },
  "sandbag-lunges": { n: ["Las zancadas con saco castigan tus piernas justo antes de las wall balls.", "Saco alto y pegado a los hombros.", "Baja hasta que la rodilla de atrás casi toque el suelo.", "Pasos medianos y ritmo constante. Parar y arrancar cuesta más."], c: "Paso a paso, sin parar.", a: "Saco alto, rodilla al suelo y ritmo constante.", z: "Pruébalo.",
    tecnica: { escena: 2, plano: "zancadas-saco-competicion-medio", puntos: [[0.42, 0.62], [0.33, 0.78], [0.2, 0.8]], etiqueta: "Rodilla casi al suelo" } },
  "calentar-sirve": { quitar: [1], n: ["¿Calentar sirve de algo o es perder el tiempo?", "Una revisión de treinta y dos estudios vio que calentar mejoró el rendimiento en el setenta y nueve por ciento de los criterios medidos.", "Trote suave, algo de movilidad y unos cambios de ritmo."], c: "Diez minutos que cuentan.", a: "Acaba unos minutos antes de tu salida.", z: "Guárdalo." },
  "hyatlon-2027": { grupos: { 1: "generico" }, n: ["El Hyatlón vuelve en dos mil veintisiete.", "Es la carrera híbrida de la Federación Española de Triatlón.", "Seis sedes: Sevilla, Badajoz, Logroño, Tenerife, Madrid y Zaragoza.", "Con seis u ocho estaciones, en individual, dobles y relevos."], c: "Seis sedes, dos formatos.", a: "La primera cita es Sevilla, en febrero.", z: "Todo, en la web." },
  "interferencia-fuerza-carrera": { quitar: [1], n: ["¿Correr te quita músculo? Vamos a los datos.", "Un metaanálisis de cuarenta y tres estudios no encontró diferencias en fuerza máxima ni en masa muscular. Solo la fuerza explosiva mejoró algo menos.", "Y sobre todo al hacer las dos cosas en la misma sesión."], c: "Fuerza y carrera sí suman.", a: "Sepáralas al menos tres horas.", z: "Guárdalo." },
  "sled-pull-cuerda": { requiere_metraje: true, n: ["En el arrastre de trineo, deja de tirar solo con los brazos.", "Cadera baja y atrás.", "Brazos largos y echa el cuerpo atrás, mano sobre mano.", "Y la cuerda, siempre a un lado para no pisarla."], c: "Tira con el cuerpo.", a: "Cadera baja, brazos largos y cuerda a un lado.", z: "Pruébalo." },
  "hurbax-2027": { grupos: { 0: "aire", 1: "aire", 2: "aire", 3: "aire" }, final: "aire", n: ["HURBAX vuelve a la calle en dos mil veintisiete.", "Es una carrera híbrida al aire libre, por el centro de la ciudad.", "Santander en marzo. Salamanca y Pontevedra en abril.", "Después, Valladolid en mayo y Oviedo en junio."], c: "La híbrida, en la calle.", a: "Inscripciones abiertas desde el siete de enero.", z: "Todo, en la web." },
  "entrenamiento-polarizado": { quitar: [1], gancho: "Cuatro formas de entrenar: una *salió* mejor", n: ["Cuatro formas de entrenar la resistencia. Una salió mejor.", "En nueve semanas, el grupo polarizado mejoró su consumo máximo de oxígeno casi un doce por ciento, más que los demás.", "Polarizado es mucho suave, algo muy duro y poco en medio."], c: "Polariza tu semana.", a: "Mucho suave, algo duro y evita el medio fuerte.", z: "Guárdalo." },
  "transiciones-roxzone": { n: ["Hay minutos que regalas en HYROX sin darte cuenta.", "Los que pasas parado respirando entre una estación y la carrera.", "Sal trotando, aunque sea despacio, y acelera cuando recuperes.", "Entrénalo: series de carrera justo después de cada estación."], c: "La transición también cuenta.", a: "Sal trotando de cada estación y acelera al recuperar.", z: "Pruébalo." },
  "primera-hyrox-errores": { n: ["Tres errores típicos en tu primera HYROX.", "Uno: salir a tope el primer kilómetro.", "Dos: estrenar zapatillas o desayuno ese día.", "Tres: pararte a mitad de estación. Mejor despacio, pero sin parar."], c: "Empieza lento, acaba fuerte.", a: "Prueba todo antes en un entreno.", z: "Guárdalo." },
  "doubles-como-repartir": { n: ["En HYROX Doubles no se trata de ir a medias.", "Los ocho kilómetros se corren juntos.", "Las estaciones os las repartís como queráis.", "Cambios cortos y frecuentes: el que descansa, recupera de verdad."], c: "Reparte con cabeza.", a: "Pactad los relevos antes de salir.", z: "Guárdalo." },
  "categorias-hyrox": { grupos: { 1: "fuerza" }, n: ["¿Qué categoría de HYROX elijo?", "Open y Pro son individuales. Pro, con más peso.", "En Doubles vais en pareja: corréis juntos y os repartís las estaciones.", "Y en Relay sois cuatro: cada uno hace dos kilómetros y dos estaciones."], c: "Hay una para ti.", a: "Si es tu primera, Open o Doubles.", z: "Guárdalo." },
  "ocr-vs-hibrida": { n: ["¿Carrera de obstáculos o carrera híbrida?", "Una OCR es al aire libre: monte, barro y obstáculos.", "Una híbrida como HYROX es en pabellón, con estaciones fijas.", "Las dos piden lo mismo: correr bien y tener fuerza."], c: "Elige tu terreno.", a: "Corre tres días y entrena el agarre.", z: "Guárdalo." },
  "semana-tipo-hyrox": { n: ["¿Cómo organizas la semana si preparas una HYROX?", "Tres días de carrera: dos suaves y uno de series.", "Dos días de fuerza, lejos de las series.", "Y uno de estaciones encadenadas con carrera."], c: "Constancia antes que volumen.", a: "Ajusta el volumen a tu nivel.", z: "Está en la web." },
  "ocr-primavera-2027": { n: ["Temporada de barro: apunta.", "Febrero, Polop. Abril, Tabernas.", "Después, Alicante y Valencia.", "Campeonato de España en Cortes de Pallás. Y en mayo, Spartan."], c: "Toca mancharse.", a: "Elige una y entrena el agarre.", z: "Todo, en la web." },
  "carreras-marzo-2027": { n: ["Marzo, mes de competir.", "El seis, DEKA en Toledo. El trece, HURBAX en Santander.", "Del diecisiete al veintiuno, HYROX Madrid. El veinte, DEKA Barcelona.", "Y veinte pruebas más."], c: "Marzo viene fuerte.", a: "Elige la tuya y cuenta las semanas.", z: "Todo, en la web." },
  "deka-2027": { n: ["Si una HYROX te parece mucho, prueba un DEKA.", "Diez zonas de trabajo con quinientos metros de carrera entre una y otra.", "En dos mil veintisiete hay once sedes en España, de Torremolinos a Tenerife.", "Barcelona, Valencia, Madrid, Sevilla, Vigo y más."], c: "Corto e intenso.", a: "La primera, el veintisiete de febrero.", z: "Todo, en la web." },
};

// q01 ya está programado para hoy con su versión: no se regenera
const CONGELADOS = new Set(["athx-by-hypro-mostoles", "hyrox-donde-se-va-el-tiempo"]);
// Publicados el 22-12-2026 (manual): sus JSON no se tocan

// Orden de publicación desde el 23-12-2026: uno al día, tipos intercalados, cada calendario antes de sus carreras.
// Los Reels de estaciones sin metraje (requiere_metraje) no entran hasta que haya vídeo propio.
const ORDEN = [
  "athx-by-hypro-mostoles", "hyrox-donde-se-va-el-tiempo",
  "hyrox-espana-2027", "primera-hyrox-errores", "regla-80-20", "carreras-enero-2027", "fuerza-economia-carrera",
  "doubles-como-repartir", "tapering-dos-semanas", "remo-1000-metros", "plan-gratis", "proteina-1-6", "categorias-hyrox",
  "carreras-febrero-2027", "cafeina-dosis", "ocr-vs-hibrida", "dormir-mas-rendir-mas", "hyatlon-2027",
  "lesiones-fuerza-estiramientos", "sandbag-lunges", "donde-entrenar-hyrox", "carbohidratos-en-carrera", "hurbax-2027",
  "calentar-sirve", "semana-tipo-hyrox", "interferencia-fuerza-carrera", "ocr-primavera-2027", "entrenamiento-polarizado",
  "deka-2027", "transiciones-roxzone", "carreras-marzo-2027",
];

/** Aplica el ajuste v2 a un guion: escenas, narración, técnica y grupos de planos (sin elegir aún el plano) */
function aplicarV2(g) {
  const v = V2[g.slug];
  if (!v) return g;
  const quitar = new Set(v.quitar || []);
  const escenas = [];
  g.escenas.forEach((e, i) => {
    if (quitar.has(i)) return;
    const { ilustracion, tecnica, ...resto } = e;
    const clave = ilustracion?.clave;
    const grupo = v.grupos?.[i] ?? GRUPO[clave] ?? null;
    escenas.push({ ...resto, _grupo: (v.sinImagen || []).includes(i) ? null : grupo, _tecnica: v.tecnica?.escena === i ? v.tecnica : null });
  });
  const finalGrupo = v.final ?? GRUPO[g.final] ?? "generico";
  return {
    ...g, escenas, _finalGrupo: finalGrupo, gancho: v.gancho ?? g.gancho, conclusion: v.conclusionLineas ?? g.conclusion,
    requiere_metraje: Boolean(v.requiere_metraje),
    narracion: { escenas: v.n, conclusion: v.c, aplicacion: v.a, cierre: v.z },
  };
}

/** Elige los planos de toda la cola: nada repetido dentro del reel ni entre días seguidos; reparte el uso */
function asignarPlanos(reels, ayerInicial = new Set()) {
  const usos = new Map();
  let ayer = new Set(ayerInicial);
  for (const [k, r] of reels.entries()) {
    const hoy = new Set();
    // Los planos de técnica de mañana están fijados: hoy no se usan
    const manana = new Set((reels[k + 1]?.escenas || []).filter((e) => e._tecnica).map((e) => e._tecnica.plano));
    let previo = null;
    const elegir = (grupo, siguienteTecnica = null) => {
      const pool = POOL[grupo] || [];
      let libres = pool.filter((id) => !hoy.has(id) && !ayer.has(id) && !manana.has(id));
      // Si no queda ninguno nuevo, se repite uno del propio reel (nunca el de la escena anterior), o el plano de la
      // técnica justo antes de su congelado (el movimiento y luego la pausa sobre el mismo plano)
      if (!libres.length) libres = pool.filter((id) => !ayer.has(id) && !manana.has(id) && id !== previo && (hoy.has(id) || id === siguienteTecnica));
      if (!libres.length) return null;
      libres.sort((a, b) => (usos.get(a) || 0) - (usos.get(b) || 0) || pool.indexOf(a) - pool.indexOf(b));
      const id = libres[0];
      hoy.add(id);
      usos.set(id, (usos.get(id) || 0) + 1);
      return id;
    };
    // La técnica primero: su plano está fijado
    for (const e of r.escenas) if (e._tecnica) { hoy.add(e._tecnica.plano); usos.set(e._tecnica.plano, (usos.get(e._tecnica.plano) || 0) + 1); }
    r.escenas.forEach((e, k) => {
      if (e._tecnica) {
        const { plano, escena, ...t } = e._tecnica;
        e.foto = { plano };
        e.tecnica = t;
      } else {
        // Si se agota un grupo que no es una estación concreta, vale cualquier plano genérico de competición
        const id = e._grupo ? elegir(e._grupo, r.escenas[k + 1]?._tecnica?.plano || null) || (["carrera", "fuerza", "pareja", "aire"].includes(e._grupo) ? elegir("generico") : null) : null;
        if (id) e.foto = { plano: id };
        else e.sin_imagen = true;
      }
      previo = e.foto?.plano || null;
      delete e._grupo;
      delete e._tecnica;
    });
    const fin = elegir(r._finalGrupo) || elegir("generico");
    r.foto_final = fin ? { plano: fin } : null;
    delete r._finalGrupo;
    ayer = hoy;
  }
}

// ---------- Orden de publicación: ATHX primero y luego ciencia / técnica / calendario intercalados ----------
// (el orden de G ya está intercalado: 12 ciencia, 9 técnica, 9 calendario)
const cuenta = G.reduce((m, g) => ((m[g.tipo] = (m[g.tipo] || 0) + 1), m), {});
const faltan = ORDEN.filter((s) => !G.some((g) => g.slug === s));
const sobran = G.filter((g) => !ORDEN.includes(g.slug) && !V2[g.slug]?.requiere_metraje).map((g) => g.slug);
if (faltan.length || sobran.length || new Set(ORDEN).size !== ORDEN.length) {
  console.error("ORDEN no cuadra con los guiones", { faltan, sobran });
  process.exit(1);
}

mkdirSync(DIR, { recursive: true });
// Orden v2: las estaciones sin foto real (requiere_metraje) pasan al final para dar tiempo a grabar vídeo propio
const V = G.map((g) => (CONGELADOS.has(g.slug) ? { ...g, _congelado: true } : aplicarV2(g)));
const orden = ORDEN.map((s) => V.find((g) => g.slug === s));
// Los planos de los ya publicados (el día anterior al primero que se programa) tampoco se repiten
const planosPublicados = new Set();
for (const g of orden.filter((x) => x._congelado)) {
  const f = readdirSync(DIR).find((n) => n.endsWith(`-${g.slug}.json`));
  const r = f ? JSON.parse(readFileSync(path.join(DIR, f), "utf8")) : null;
  for (const e of r?.escenas || []) if (e.foto?.plano) planosPublicados.add(e.foto.plano);
  if (r?.foto_final?.plano) planosPublicados.add(r.foto_final.plano);
}
asignarPlanos(orden.filter((g) => !g._congelado), planosPublicados);
const vivos = new Set();
orden.forEach((g, i) => {
  const id = `q${String(i + 1).padStart(2, "0")}-${g.slug}`;
  const file = path.join(DIR, `${id}.json`);
  vivos.add(`${id}.json`);
  if (g._congelado) return; // q01: se publica hoy con la versión ya programada
  const previo = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const reel = {
    id,
    version: 2,
    fecha: addDays(INICIO, i - CONGELADOS.size),
    hora: "19:00",
    tipo: g.tipo,
    pilar: g.pilar,
    duracion_objetivo: 25,
    gancho: g.gancho,
    escenas: g.escenas,
    conclusion: g.conclusion,
    aplicacion: g.aplicacion,
    narracion: g.narracion,
    foto_final: g.foto_final,
    ...(g.requiere_metraje ? { requiere_metraje: true } : {}),
    // Tarjeta final con la ruta concreta de la web (además del caption)
    tarjeta_final: { titulo: g.tipo === "calendario" ? "Toda la info" : "Guárdalo", lineas: [`${SITE}${g.ruta}`, "(enlace en la bio)"] },
    musica: "auto",
    portada_segundo: 0.8,
    caption: caption({ texto: g.texto, ruta: g.ruta, cta: g.cta, refs: g.refs || [], pregunta: g.pregunta }),
    hashtags: g.hashtags,
    url_destino: g.ruta,
    referencias: (g.refs || []).map((r) => REF[r].larga),
    qa_ok: false,
    ...(previo.publicado ? { publicado: previo.publicado } : {}),
  };
  writeFileSync(file, JSON.stringify(reel, null, 2) + "\n");
});
// Los JSON con un número que ya no les corresponde (cambió el orden) se renombran: se quitan los viejos
for (const f of readdirSync(DIR)) if (/^q\d{2}-.*\.json$/.test(f) && !vivos.has(f)) unlinkSync(path.join(DIR, f));
console.log(`${orden.length} Reels en instagram/queue: ${CONGELADOS.size} publicados y ${orden.length - CONGELADOS.size} del ${INICIO} al ${addDays(INICIO, orden.length - CONGELADOS.size - 1)} (sin metraje, fuera: ${G.length - orden.length})`);
