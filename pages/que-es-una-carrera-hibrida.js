import Head from "next/head";
import PageShell, { Breadcrumbs } from "../components/PageShell";
import RaceList from "../components/RaceList";
import { SITE_URL, SITE_NAME, ROBOTS_INDEX } from "../lib/site";
import { fetchUpcomingRaces, seasonLabel, modalityLabel, priceNumber, dateParts, raceEventSchema } from "../lib/races-server";
import { CITY_BY_SLUG, raceMatchesCity } from "../lib/hybrid-cities";

// Fecha de la última revisión del texto (no del calendario, que se actualiza a diario)
const CONTENT_UPDATED = "2026-12-22";
import { hubModalities } from "../lib/modalities";

import Link from "next/link";
const PATH = "/que-es-una-carrera-hibrida";

export async function getStaticProps() {
  const races = await fetchUpcomingRaces();
  const madrid = races.filter(r => raceMatchesCity(r, CITY_BY_SLUG.madrid)).slice(0, 5);
  const counts = {};
  races.forEach(r => { const k = modalityLabel(r); counts[k] = (counts[k] || 0) + 1; });
  const priced = races
    .map(r => ({ nombre: r.nombre, precio: r.precio, n: priceNumber(r.precio), mod: modalityLabel(r) }))
    .filter(r => r.n != null);
  // Tabla por modalidad (22-12-2026): cuántas hay, desde cuánto y cuál es la próxima, con datos del calendario
  const byMod = {};
  races.forEach(r => { const k = modalityLabel(r); (byMod[k] ||= []).push(r); });
  const modTable = Object.entries(byMod).sort((a, b) => b[1].length - a[1].length).map(([mod, list]) => {
    const ps = list.map(r => priceNumber(r.precio)).filter(n => n != null && n > 0);
    const next = list[0];
    return { mod, n: list.length, from: ps.length ? Math.min(...ps) : null, next: { slug: next.slug, nombre: next.nombre, fecha_iso: next.fecha_iso } };
  });
  return {
    props: {
      modTable,
      upcoming: races.slice(0, 8),
      total: races.length,
      madrid,
      counts,
      priced,
      season: seasonLabel(),
      // Hubs de fechas publicados (DEKA, Spartan, OCR… con 3 o más carreras futuras)
      hubs: Object.fromEntries(hubModalities(races).map(m => [m.slug, { href: m.hub, count: m.count }])),
    },
    revalidate: 3600,
  };
}

function faqData({ madrid, priced, total }) {
  const faqs = [
    {
      q: "¿Qué significa carrera híbrida?",
      a: "Que la prueba mezcla dos tipos de esfuerzo: correr y hacer fuerza (o superar obstáculos). Es la traducción de hybrid race. No es una distancia ni una marca concreta, sino una familia de competiciones: HYROX, DEKA, Hyatlón, HURBAX, Hybrid Day o las carreras de obstáculos.",
    },
    {
      q: "¿Es lo mismo hybrid race que HYROX?",
      a: "No. HYROX es una marca concreta de carrera híbrida, la más conocida: 8 km de carrera y 8 estaciones siempre en el mismo orden. Hybrid race es el término general. DEKA, Hyatlón, HURBAX y Hybrid Day también son carreras híbridas, cada una con su formato y sus reglas.",
    },
    {
      q: "¿Qué es una carrera híbrida?",
      a: "Una carrera híbrida es una competición que mezcla carrera a pie con trabajo de fuerza o con obstáculos. Las más conocidas en España son HYROX (8 km de carrera alternados con 8 estaciones de ejercicio funcional), las carreras de obstáculos u OCR como Spartan Race, y formatos como DEKA. En inglés se llaman hybrid races.",
    },
    {
      q: "¿Qué diferencia hay entre HYROX y una carrera OCR?",
      a: "HYROX se corre en un recinto cubierto y siempre tiene el mismo formato, así que los tiempos se pueden comparar entre ciudades. Una OCR se corre al aire libre, cada recorrido es distinto y los obstáculos (muros, cuerdas, barro, cargas) cambian de una prueba a otra.",
    },
    {
      q: "¿Hay carreras híbridas para principiantes?",
      a: "Sí. En HYROX la categoría Open y el formato por parejas (Doubles) están pensados para gente que entrena con regularidad pero no compite a alto nivel. En OCR, las distancias cortas como la Spartan Sprint (unos 5 km) son la puerta de entrada habitual. Con 8-12 semanas de preparación específica es suficiente para terminar con buenas sensaciones.",
    },
    {
      q: "¿Dónde hay carreras híbridas en Madrid?",
      a: madrid.length
        ? `Ahora mismo tenemos ${madrid.length === 1 ? "esta carrera" : `estas ${madrid.length} carreras`} en Madrid en el calendario: ${madrid.map(r => `${r.nombre} (${dateParts(r.fecha_iso)?.long})`).join("; ")}. La lista completa y actualizada está en la página de carreras híbridas en Madrid.`
        : "En este momento no hay carreras futuras en Madrid en nuestro calendario. Las nuevas fechas aparecen en la página de carreras híbridas en Madrid en cuanto los organizadores las publican.",
    },
  ];
  if (priced.length) {
    const min = Math.min(...priced.map(p => p.n));
    const max = Math.max(...priced.map(p => p.n));
    faqs.push({
      q: "¿Cuánto cuesta inscribirse en una carrera híbrida?",
      a: `Depende de la prueba y de cuándo te inscribas. En las carreras de nuestro calendario con precio publicado, la inscripción va desde ${min} € hasta ${max === min ? `${max} €` : `${max} €`} (${priced.slice(0, 4).map(p => `${p.nombre}: ${p.precio}`).join("; ")}). Los precios suelen subir por tramos a medida que se acerca la fecha, así que compensa apuntarse pronto.`,
    });
  }
  faqs.push(
    {
      q: "¿Cuánto se tarda en terminar una HYROX?",
      a: "Como referencia, un atleta popular que entrena con regularidad termina la categoría Open entre 1 h 15 min y 1 h 45 min, y en la primera es normal pasar de las 2 horas; por debajo de 1 hora ya es un tiempo de élite. Con nuestra calculadora HYROX puedes estimar tu tiempo según tu ritmo por kilómetro y por estación.",
    },
    {
      q: "¿Se puede hacer HYROX por parejas o en equipo?",
      a: "Sí. En Doubles corréis los 8 km juntos y os repartís el trabajo de las estaciones como queráis. En Relay sois cuatro y cada uno hace dos kilómetros y dos estaciones. Muchas OCR también tienen formato por parejas o equipos.",
    },
    {
      q: "¿Qué zapatillas uso para una carrera híbrida?",
      a: "Para HYROX, una zapatilla estable con algo de amortiguación, que agarre bien en moqueta y no se hunda en el sled push. Para OCR, zapatilla de trail con tacos profundos que drene el agua. Tienes qué mirar en nuestras guías de zapatillas para HYROX y de zapatillas de trail para OCR.",
    },
  );
  return faqs.slice(0, 10);
}

// "Fechas: …" bajo cada modalidad, solo si su hub existe
function Dates({ hubs, slug, label }) {
  return hubs[slug]
    ? <p className="guide-dates"><a href={hubs[slug].href}>{label} ({hubs[slug].count} con fecha)</a></p>
    : null;
}

export default function Guia({ modTable = [], upcoming, total, madrid, counts, priced, season, hubs = {} }) {
  const url = `${SITE_URL}${PATH}`;
  const faqs = faqData({ madrid, priced, total });
  // Auditoría 12/2026 (6.660 impresiones, CTR 1 %): title más corto con el año y meta con beneficio concreto
  // 22-12-2026: title con la pregunta literal y meta con lo que la página tiene y las demás no (precios y fechas del año)
  const title = `Qué es una carrera híbrida: tipos, precios y pruebas ${season}`;
  const desc = `Una carrera híbrida alterna correr con estaciones de fuerza u obstáculos. HYROX, DEKA, Hyatlón, HURBAX y OCR comparadas, con precios y fechas de ${season}.`;
  const updated = dateParts(CONTENT_UPDATED);
  const otherMods = Object.entries(counts).filter(([k]) => !["HYROX", "OCR", "Spartan", "DEKA", "DEKA FIT", "Hyatlón", "HURBAX"].includes(k));

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": title,
      "description": desc,
      "datePublished": "2026-10-14",
      "dateModified": CONTENT_UPDATED,
      "inLanguage": "es-ES",
      "mainEntityOfPage": { "@type": "WebPage", "@id": url },
      "image": `${SITE_URL}/og-image.png`,
      "author": { "@type": "Organization", "name": SITE_NAME, "url": `${SITE_URL}/sobre-nosotros` },
      "publisher": { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Inicio", "item": `${SITE_URL}/` },
        { "@type": "ListItem", "position": 2, "name": "Qué es una carrera híbrida", "item": url },
      ],
    },
    ...(upcoming.length ? [{
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Próximas carreras híbridas en España",
      "itemListElement": upcoming.map((r, i) => ({ "@type": "ListItem", "position": i + 1, "item": raceEventSchema(r, SITE_URL) })).filter(x => x.item),
    }] : []),
  ];

  return (
    <PageShell activePath={PATH}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="article:modified_time" content={CONTENT_UPDATED} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </Head>

      <article className="guide">
        <div className="guide-head">
          <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Qué es una carrera híbrida" }]} />
          <p className="section-label">Guía · Carreras híbridas</p>
          <h1 className="guide-title">Qué es una carrera híbrida: formato, estaciones y cómo empezar</h1>
          {/* Definición directa bajo el H1 (40-60 palabras): es la respuesta que Google puede citar */}
          <p className="guide-lead guide-def">
            <strong>Una carrera híbrida (<em>hybrid race</em>) es una competición que alterna tramos de carrera a pie con estaciones de fuerza u obstáculos dentro de la misma prueba.</strong>{" "}
            El formato más conocido es HYROX: 8 km en tramos de 1 km y, tras cada uno, una estación (SkiErg, trineos, remo, wall balls). También lo son DEKA, Hyatlón, HURBAX y las carreras de obstáculos.
          </p>
          <p className="guide-start">
            Para empezar: <Link href="/calendario">calendario con las {total} carreras con fecha</Link> · <Link href="/plan-entrenamiento-hyrox">plan de entrenamiento gratis</Link> · carreras en{" "}
            <Link href="/carreras-hibridas/madrid">Madrid</Link>, <Link href="/carreras-hibridas/cataluna">Cataluña</Link>, <Link href="/carreras-hibridas/andalucia">Andalucía</Link>,{" "}
            <Link href="/carreras-hibridas/comunidad-valenciana">Comunidad Valenciana</Link>, <Link href="/carreras-hibridas/galicia">Galicia</Link> y <Link href="/carreras-hibridas/canarias">Canarias</Link>.
          </p>
          <p className="guide-updated">Última actualización: <time dateTime={CONTENT_UPDATED}>{updated.long}</time> · El calendario de abajo se actualiza cada día</p>
        </div>

        <div className="guide-body">
          <p>
            Gana quien mejor aguanta las dos cosas a la vez. La clave está en seguir corriendo con las piernas cargadas después de un trineo o de cien wall balls, no en ser el más rápido ni el más fuerte.
          </p>
          <p>
            Hace unos años era un nicho de gente que venía del CrossFit o del trail. Hoy en nuestro calendario hay {total} carreras de este tipo programadas en España
            y casi cada fin de semana hay alguna. Esta guía explica los formatos, cómo es una HYROX por dentro, qué categoría elegir y cómo prepararla sin lesionarte.
          </p>

          {modTable.length > 0 && (
            <>
              <h2 id="en-cifras">Las carreras híbridas de {season} en una tabla</h2>
              <p>Lo que hay ahora mismo en el calendario, por modalidad: cuántas pruebas quedan, desde qué precio y cuál es la siguiente.</p>
              <div className="table-wrap">
                <table className="guide-table">
                  <thead><tr><th>Modalidad</th><th>Pruebas</th><th>Precio desde</th><th>La próxima</th></tr></thead>
                  <tbody>
                    {modTable.map(m => (
                      <tr key={m.mod}>
                        <td>{m.mod}</td>
                        <td>{m.n}</td>
                        <td>{m.from != null ? `${m.from} €` : "No publicado"}</td>
                        <td><a href={`/carreras/${m.next.slug}`}>{m.next.nombre}</a> ({dateParts(m.next.fecha_iso)?.long})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <nav className="guide-toc" aria-label="Contenido de la guía">
            <p className="section-label">En esta guía</p>
            <ol>
              <li><a href="#tipos">Tipos de carreras híbridas</a></li>
              <li><a href="#primera">Tu primera carrera híbrida</a></li>
              <li><a href="#hyrox">Cómo es una prueba HYROX</a></li>
              <li><a href="#comparativa">HYROX vs OCR vs Spartan</a></li>
              <li><a href="#categorias">Categorías</a></li>
              <li><a href="#preparacion">Cómo prepararte</a></li>
              <li><a href="#material">Material recomendado</a></li>
              <li><a href="#proximas">Próximas carreras en España</a></li>
              <li><a href="#faq">Preguntas frecuentes</a></li>
            </ol>
          </nav>

          <h2 id="tipos">Tipos de carreras híbridas</h2>
          <p>Todas mezclan carrera y trabajo de fuerza, pero se parecen poco entre sí. Estas son las que vas a encontrar en España:</p>

          <h3>HYROX</h3>
          <p>
            El formato más estandarizado: 8 kilómetros de carrera divididos en tramos de 1 km, y después de cada uno, una estación de trabajo funcional.
            Se corre en pabellones o recintos feriales, con el mismo recorrido y los mismos pesos en todo el mundo. Por eso tu tiempo en Valencia vale lo mismo que en Londres.
          </p>
          <p className="guide-dates">
            Guía completa: <Link href="/blog/que-es-hyrox">qué es HYROX, estaciones y pesos</Link> · Fechas: <Link href="/blog/calendario-hyrox-espana-2027">calendario HYROX España 2027</Link>
          </p>

          <h3>OCR (carreras de obstáculos)</h3>
          <p>
            OCR viene de <em>Obstacle Course Racing</em>. Son carreras al aire libre, normalmente con desnivel, barro y agua, en las que hay que superar muros, cuerdas,
            arrastres, cargas y pasos de equilibrio. Cada recorrido es distinto, así que aquí importa más adaptarse al terreno que el ritmo por kilómetro.
          </p>
          <p className="guide-dates">Guía: <Link href="/blog/primera-carrera-obstaculos-guia">cómo preparar tu primera carrera de obstáculos</Link></p>
          <Dates hubs={hubs} slug="ocr" label="Carreras de obstáculos con fecha en España" />

          <h3>Spartan Race</h3>
          <p>
            Es la marca de OCR más extendida. Organiza tres distancias principales: Sprint (unos 5 km), Super (unos 10 km) y Beast (unos 21 km), con más obstáculos cuanto más larga.
            Si fallas un obstáculo, la penalización habitual son 30 burpees. Es la entrada típica al mundo OCR.
          </p>
          <Dates hubs={hubs} slug="spartan" label="Fechas de Spartan Race en España" />

          <h3>DEKA</h3>
          <p>
            Formato de la organización Spartan con 10 zonas de trabajo funcional. En DEKA FIT se corren 500 metros entre zona y zona; DEKA MILE es más corto e intenso
            y DEKA STRONG elimina la carrera. Es una buena alternativa si te gusta HYROX y quieres algo más corto.
          </p>
          <Dates hubs={hubs} slug="deka" label="Fechas de DEKA en España" />

          <h3>Hyatlón</h3>
          <p>
            La carrera híbrida oficial de la Federación Española de Triatlón, aprobada en 2026 y desarrollada junto a World Triathlon. Alterna tramos de 1 km con estaciones
            en recinto cerrado, en dos formatos: H6 (6 estaciones) y H8 (las mismas 8 que HYROX), más un H4 de iniciación en algunas sedes. Tiene modalidad individual, dobles, relevos y ParaHyatlón,
            y en 2027 seis sedes, de Sevilla en febrero a Zaragoza en noviembre, con el individual desde 69 €.
            Te lo explicamos en <Link href="/blog/que-es-el-hyatlon">qué es el Hyatlón</Link>.
          </p>

          <h3>HURBAX</h3>
          <p>
            Circuito español que se corre al aire libre, por el centro de la ciudad: 6 km de carrera y 6 estaciones en 2027 (5 y 5 en 2026), en individual, parejas o equipos de cuatro.
            Funciona como una liga por puntos con ranking nacional y clasificación de clubes; en 2027 tiene cinco sedes, de Santander en marzo a Oviedo en junio, desde 50 €. Más detalles en <Link href="/blog/que-es-hurbax">qué es HURBAX</Link>.
          </p>

          <h3>Hybrid Day</h3>
          <p>
            Circuito de competiciones híbridas de una organización portuguesa que se celebra en Portugal y España, con el mismo esquema que HYROX:
            8 tramos de 1 km de carrera y 8 estaciones (SkiErg, sled push y pull, burpee broad jumps, remo, farmers carry, sandbag lunges y wall balls),
            en individual, parejas y relevos. En 2026 pasó por Valencia, Torremolinos y Vigo. Para 2027 su web solo anuncia sedes en Portugal (Aveiro, Santa Maria da Feira y Oporto).
          </p>

          {otherMods.length > 0 && (
            <>
              <h3>Otras modalidades en el calendario</h3>
              <p>
                Además de las anteriores, ahora mismo hay en nuestro calendario pruebas de{" "}
                {otherMods.map(([k, n], i) => <span key={k}>{i > 0 && (i === otherMods.length - 1 ? " y " : ", ")}{k.toLowerCase()} ({n})</span>)}:
                ligas y competiciones de box que mezclan carrera, fuerza y gimnásticos con formatos propios.
              </p>
            </>
          )}

          <h2 id="primera">Tu primera carrera híbrida</h2>
          <p>
            Si nunca has competido, no empieces por la más dura. Para la primera funcionan bien una OCR corta de 5 a 6 km, una HYROX en parejas (Doubles),
            un DEKA FIT o un H6 de Hyatlón: son pruebas de una hora o menos donde puedes parar si lo necesitas. Con 8 a 12 semanas de entrenamiento y tres o cuatro
            sesiones a la semana se llega bien.
          </p>
          <ul>
            <li>Cómo elegirla según tu perfil: <Link href="/blog/carreras-hibridas-principiantes-primera-prueba">carreras híbridas para principiantes</Link>.</li>
            <li>Qué comprar primero, sin gastar de más: <Link href="/blog/material-hyrox-carreras-obstaculos">material para HYROX y OCR</Link> y, si vas a pista o pabellón, la <Link href="/productos/zapatillas-hyrox">guía de zapatillas para HYROX</Link>.</li>
            <li>Si te tira el monte: las <Link href="/productos/zapatillas-trail">zapatillas de trail con tacos para OCR</Link> que elegiríamos.</li>
            <li>Elegir fecha: el <Link href="/calendario">calendario completo</Link> o las de <Link href="/carreras-hibridas/madrid">Madrid</Link>, <Link href="/carreras-hibridas/cataluna">Cataluña</Link> y <Link href="/carreras-hibridas/andalucia">Andalucía</Link>.</li>
          </ul>

          <h2 id="hyrox">Cómo es una prueba HYROX</h2>
          <p>
            Una HYROX son <strong>8 km de carrera y 8 estaciones</strong>. Corres 1 km, haces una estación, corres otro kilómetro y así hasta el final. El orden es siempre el mismo:
          </p>
          <div className="table-wrap">
            <table className="guide-table">
              <thead><tr><th>#</th><th>Estación</th><th>Distancia o repeticiones</th><th>Qué castiga</th></tr></thead>
              <tbody>
                <tr><td>1</td><td>SkiErg</td><td>1.000 m</td><td>Hombros, dorsales y pulmones</td></tr>
                <tr><td>2</td><td>Sled Push</td><td>50 m</td><td>Cuádriceps y gemelos</td></tr>
                <tr><td>3</td><td>Sled Pull</td><td>50 m</td><td>Espalda, agarre y piernas</td></tr>
                <tr><td>4</td><td>Burpee Broad Jumps</td><td>80 m</td><td>Todo el cuerpo, ritmo cardiaco</td></tr>
                <tr><td>5</td><td>Remo</td><td>1.000 m</td><td>Piernas y espalda</td></tr>
                <tr><td>6</td><td>Farmers Carry</td><td>200 m</td><td>Agarre y core</td></tr>
                <tr><td>7</td><td>Sandbag Lunges</td><td>100 m</td><td>Glúteos y cuádriceps ya fatigados</td></tr>
                <tr><td>8</td><td>Wall Balls</td><td>100 repeticiones</td><td>Piernas, hombros y cabeza</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            Entre estación y carrera atraviesas una zona llamada Roxzone, y ese tiempo también cuenta. Un error típico de la primera HYROX: salir a ritmo de 10K en el primer kilómetro
            y llegar a las sandbag lunges sin piernas. La carrera se gana en la segunda mitad.
          </p>
          <p>
            Para saber qué tiempo puedes hacer, mete tus parciales en la <Link href="/calculadora-hyrox">calculadora HYROX</Link>: te da el total y en qué rango de categoría estarías.
            Tienes el formato completo, con los pesos oficiales de cada categoría y las sedes en España, en <Link href="/blog/que-es-hyrox">qué es HYROX</Link>.
          </p>

          <h2 id="comparativa">HYROX vs OCR vs Spartan vs Hyatlón vs HURBAX: ¿en qué se diferencian?</h2>
          <div className="table-wrap">
            <table className="guide-table">
              <thead><tr><th></th><th>HYROX</th><th>OCR</th><th>Spartan Race</th><th>Hyatlón</th><th>HURBAX</th></tr></thead>
              <tbody>
                <tr><td>Dónde</td><td>Recinto cubierto</td><td>Al aire libre</td><td>Al aire libre, montaña o circuito</td><td>Recinto cerrado</td><td>Al aire libre</td></tr>
                <tr><td>Recorrido</td><td>Siempre igual</td><td>Cambia en cada prueba</td><td>Cambia, con obstáculos de la marca</td><td>Fijo según formato (H6 u H8)</td><td>6 tramos de 1 km + 6 estaciones (2027)</td></tr>
                <tr><td>Distancia</td><td>8 km + 8 estaciones</td><td>De 3 a más de 20 km</td><td>Sprint ~5 km, Super ~10 km, Beast ~21 km</td><td>6 u 8 tramos de 1 km + tramo final</td><td>6 km + 6 estaciones</td></tr>
                <tr><td>Clave</td><td>Ritmo y fuerza resistencia</td><td>Agarre, técnica y terreno</td><td>Agarre, trepa y gestión de burpees</td><td>Ritmo y fuerza resistencia</td><td>Intensidad y regularidad en la liga</td></tr>
                <tr><td>Penalización</td><td>Repeticiones no válidas</td><td>Según organizador</td><td>30 burpees por obstáculo fallado</td><td>Según reglamento FETRI</td><td>Según reglamento HURBAX</td></tr>
                <tr><td>Zapatilla</td><td>Estable, de asfalto o gym</td><td>Trail con tacos</td><td>Trail con tacos y buen drenaje</td><td>Estable, de asfalto o gym</td><td>Estable, con algo de agarre</td></tr>
                <tr><td>Comparar tiempos</td><td>Sí, entre sedes</td><td>No</td><td>Solo dentro de la misma prueba</td><td>Sí, dentro del mismo formato</td><td>Ranking acumulado por puntos</td></tr>
              </tbody>
            </table>
          </div>
          <p>Si quieres leer la comparación con más detalle, tienes el artículo <Link href="/blog/hyrox-vs-ocr-diferencias">HYROX vs OCR: diferencias y cuál encaja contigo</Link>.</p>

          <h2 id="categorias">¿Qué categoría elijo?</h2>
          <ul>
            <li><strong>Open:</strong> la categoría de la mayoría. Pesos más ligeros en sled y wall balls. Es donde empezar.</li>
            <li><strong>Pro:</strong> mismos kilómetros, más carga en las estaciones. Para quien ya ha hecho varias y busca marca.</li>
            <li><strong>Doubles:</strong> dos personas corren juntas los 8 km y se reparten las estaciones. Muy buena opción para la primera vez.</li>
            <li><strong>Relay:</strong> equipo de cuatro, cada uno hace 2 km y 2 estaciones. Ideal para un grupo de box.</li>
          </ul>
          <p>
            En OCR la división habitual es entre categoría de grupos de edad (Age Group), Open y Élite. En Élite los obstáculos no se pueden saltar y las penalizaciones son estrictas;
            en Open puedes pedir ayuda y nadie te mira mal. Si dudas entre formatos individuales y por equipos, lee <Link href="/blog">nuestras guías en el blog</Link>.
          </p>

          <h2 id="preparacion">¿Cómo me preparo para una carrera híbrida?</h2>
          <p>Con tres o cuatro sesiones a la semana y entre 8 y 12 semanas por delante, se llega bien a una primera prueba. Lo que más funciona:</p>
          <ol>
            <li><strong>Corre cansado.</strong> Haz series de 1 km justo después de un bloque de fuerza o de remo. Es lo que vas a vivir el día de la carrera.</li>
            <li><strong>Entrena las estaciones con peso real</strong> al menos una vez cada dos semanas: sled, wall balls y lunges son donde más tiempo se pierde.</li>
            <li><strong>Trabaja el agarre</strong> si vas a una OCR: colgarte de una barra, farmers carry y trepa. Muchos burpees de penalización vienen de unas manos que ya no aguantan.</li>
            <li><strong>Base aeróbica</strong>: un rodaje largo y suave a la semana. La fuerza sin motor no sirve en una prueba de más de una hora.</li>
            <li><strong>Descarga la última semana</strong>: menos volumen, algo de intensidad corta y dormir bien.</li>
          </ol>
          <p>
            Si no quieres pensar la planificación, el <Link href="/plan-entrenamiento-hyrox">plan de entrenamiento gratis</Link> te prepara las semanas que faltan hasta tu carrera, con cargas y descargas,
            y lo puedes bajar en Excel o PDF. Si prefieres una tabla fija, sigue nuestro <Link href="/blog/plan-entrenamiento-hyrox-12-semanas">plan HYROX de 12 semanas</Link>.
            Para encontrar dónde entrenar con sled y SkiErg, mira el <Link href="/centros-entrenamiento">directorio de centros</Link>.
          </p>

          <h2 id="material">Material recomendado</h2>
          <p>No hace falta gastar mucho para la primera. Por orden de importancia:</p>
          <ul>
            <li><strong>Zapatillas</strong>: estables para HYROX (<Link href="/productos/zapatillas-hyrox">guía de zapatillas HYROX</Link>) o de trail con tacos para OCR (<Link href="/productos/zapatillas-trail">guía de zapatillas trail para OCR</Link>).</li>
            <li><strong>Reloj GPS</strong> para controlar ritmos y la carga semanal (<Link href="/productos/relojes">guía de relojes</Link>).</li>
            <li><strong>Pulsómetro de pecho</strong> si quieres datos fiables en las estaciones (<Link href="/productos/pulsometros">guía de pulsómetros</Link>).</li>
            <li><strong>Ropa</strong> que no roce con barro ni sudor (<Link href="/productos/ropa">guía de ropa técnica</Link>).</li>
          </ul>
          <p>Lo tienes todo ordenado por necesidad, con pros y contras, en la guía de <Link href="/blog/material-hyrox-carreras-obstaculos">material para HYROX y carreras de obstáculos</Link>. Y si todavía dudas qué carrera hacer, lee cómo <Link href="/blog/carreras-hibridas-principiantes-primera-prueba">elegir tu primera prueba</Link>.</p>

          <h2 id="proximas">Próximas carreras híbridas en España</h2>
          {upcoming.length ? (
            <>
              <p>Estas son las siguientes {upcoming.length} pruebas de nuestro calendario, ordenadas por fecha. Fechas y precios los publica cada organizador: confirma siempre en su web.</p>
              <RaceList races={upcoming} pageUrl={url} compact />
              <p><Link href="/calendario" className="step-link">Ver las {total} carreras del calendario →</Link></p>
            </>
          ) : (
            <p>No hemos podido cargar el calendario ahora mismo. Lo tienes completo en <Link href="/calendario">el calendario de carreras</Link>.</p>
          )}
          <p className="guide-cities">
            Por zona: <Link href="/carreras-hibridas/madrid">Madrid</Link> · <Link href="/carreras-hibridas/cataluna">Cataluña</Link> · <Link href="/carreras-hibridas/andalucia">Andalucía</Link> · <Link href="/carreras-hibridas/comunidad-valenciana">Comunidad Valenciana</Link> · <Link href="/carreras-hibridas/canarias">Canarias</Link> · <Link href="/carreras-hibridas/galicia">Galicia</Link> · <Link href="/carreras-hibridas/bilbao">Bilbao</Link> · <Link href="/carreras-hibridas/zaragoza">Zaragoza</Link>
          </p>

          <h2 id="faq">Preguntas frecuentes</h2>
          <div className="faq-plain">
            {faqs.map((f, i) => (
              <details key={i} className="faq-d" open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </article>
    </PageShell>
  );
}
