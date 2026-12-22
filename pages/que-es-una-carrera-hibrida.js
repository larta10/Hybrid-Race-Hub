import Head from "next/head";
import PageShell, { Breadcrumbs } from "../components/PageShell";
import RaceList from "../components/RaceList";
import { SITE_URL, SITE_NAME, ROBOTS_INDEX } from "../lib/site";
import { fetchUpcomingRaces, seasonLabel, modalityLabel, priceNumber, dateParts, raceEventSchema } from "../lib/races-server";

// Fecha de la última revisión del texto (no del calendario, que se actualiza a diario)
const CONTENT_UPDATED = "2026-12-22";

import Link from "next/link";
const PATH = "/que-es-una-carrera-hibrida";

export async function getStaticProps() {
  const races = await fetchUpcomingRaces();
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
      upcoming: races.slice(0, 6),
      total: races.length,
      priced,
      season: seasonLabel(),
    },
    revalidate: 3600,
  };
}

function faqData({ priced }) {
  const faqs = [
    {
      q: "¿Es lo mismo hybrid race que HYROX?",
      a: "No. HYROX es una marca concreta de carrera híbrida, la más conocida: 8 km de carrera y 8 estaciones siempre en el mismo orden. Hybrid race es el término general. DEKA, Hyatlón, HURBAX y Hybrid Day también son carreras híbridas, cada una con su formato y sus reglas.",
    },
    {
      q: "¿Hay carreras híbridas para principiantes?",
      a: "Sí. En HYROX la categoría Open y el formato por parejas (Doubles) están pensados para gente que entrena con regularidad pero no compite a alto nivel. En OCR, las distancias cortas como la Spartan Sprint (unos 5 km) son la puerta de entrada habitual. Con 8-12 semanas de preparación específica es suficiente para terminar con buenas sensaciones.",
    },
  ];
  if (priced.length) {
    const min = Math.min(...priced.map(x => x.n));
    const max = Math.max(...priced.map(x => x.n));
    faqs.push({
      q: "¿Cuánto cuesta inscribirse en una carrera híbrida?",
      a: `Depende de la prueba y de cuándo te inscribas. En las carreras de nuestro calendario con precio publicado, la inscripción va desde ${min} € hasta ${max} €. Los precios suelen subir por tramos a medida que se acerca la fecha, así que compensa apuntarse pronto.`,
    });
  }
  return faqs;
}

export default function Guia({ modTable = [], upcoming, total, priced, season }) {
  const url = `${SITE_URL}${PATH}`;
  const faqs = faqData({ priced });
  // Auditoría 12/2026: title con la pregunta literal y meta con lo que la página tiene y las demás no (precios y fechas del año)
  const title = `Qué es una carrera híbrida: tipos, precios y pruebas ${season}`;
  const desc = `Una carrera híbrida alterna correr con estaciones de fuerza u obstáculos. HYROX, DEKA, Hyatlón, HURBAX y OCR comparadas, con precios y fechas de ${season}.`;
  const updated = dateParts(CONTENT_UPDATED);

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
          <h1 className="guide-title">Qué es una carrera híbrida: formato, estaciones y cómo empezar</h1>
          <p className="guide-lead guide-def">
            <strong>Una carrera híbrida (<em>hybrid race</em>) es una competición que alterna tramos de carrera a pie con estaciones de fuerza u obstáculos dentro de la misma prueba.</strong>{" "}
            La más conocida es HYROX: 8 km en tramos de 1 km y una estación tras cada uno. También lo son DEKA, Hyatlón, HURBAX y las carreras de obstáculos.
          </p>
          <p className="guide-updated">Actualizado el <time dateTime={CONTENT_UPDATED}>{updated.long}</time></p>
        </div>

        <div className="guide-body">
          {modTable.length > 0 && (
            <>
              <h2 id="en-cifras">Las carreras híbridas de {season} en una tabla</h2>
              <div className="table-wrap">
                <table className="guide-table">
                  <thead><tr><th>Modalidad</th><th>Pruebas</th><th>Desde</th><th>La próxima</th></tr></thead>
                  <tbody>
                    {modTable.map(m => (
                      <tr key={m.mod}>
                        <td>{m.mod}</td>
                        <td>{m.n}</td>
                        <td>{m.from != null ? `${m.from} €` : "—"}</td>
                        <td><Link href={`/carreras/${m.next.slug}`}>{m.next.nombre}</Link> ({dateParts(m.next.fecha_iso)?.long})</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <h2 id="comparativa">HYROX vs OCR vs Spartan vs Hyatlón vs HURBAX: ¿en qué se diferencian?</h2>
          <div className="table-wrap">
            <table className="guide-table">
              <thead><tr><th>Comparativa</th><th>Dónde</th><th>Formato</th><th>Recorrido</th><th>Clave</th></tr></thead>
              <tbody>
                <tr><td><Link href="/blog/que-es-hyrox">HYROX</Link></td><td>Pabellón</td><td>8 × (1 km + estación)</td><td>Siempre igual</td><td>Correr cargado</td></tr>
                <tr><td>DEKA</td><td>Recinto</td><td>10 zonas; FIT con 500 m entre ellas</td><td>Fijo</td><td>Intensidad corta</td></tr>
                <tr><td><Link href="/blog/que-es-el-hyatlon">Hyatlón</Link></td><td>Recinto cerrado</td><td>H6 u H8 (y H4 de iniciación)</td><td>Fijo por formato</td><td>Federación de Triatlón</td></tr>
                <tr><td><Link href="/blog/que-es-hurbax">HURBAX</Link></td><td>Calle</td><td>6 × (1 km + estación) en 2027</td><td>Según sede</td><td>Liga por puntos</td></tr>
                <tr><td>Hybrid Day</td><td>Pabellón</td><td>8 × (1 km + estación)</td><td>Fijo</td><td>2027: solo Portugal</td></tr>
                <tr><td>Spartan</td><td>Montaña</td><td>Sprint ~5, Super ~10, Beast ~21 km</td><td>Cambia</td><td>30 burpees si fallas</td></tr>
                <tr><td>OCR</td><td>Aire libre</td><td>3 a más de 20 km</td><td>Cambia</td><td>Agarre y terreno</td></tr>
              </tbody>
            </table>
          </div>
          <p>Más detalle en <Link href="/blog/hyrox-vs-carrera-hibrida-diferencias">HYROX frente a las demás carreras híbridas</Link>.</p>

          <h2 id="hyrox">Cómo es una prueba HYROX</h2>
          <p>1 km corriendo, una estación, ocho veces: SkiErg 1.000 m, sled push 50 m, sled pull 50 m, burpee broad jumps 80 m, remo 1.000 m, farmers carry 200 m, zancadas con saco 100 m y 100 wall balls. El tiempo en la zona de transición (Roxzone) también cuenta. Pesos y sedes en <Link href="/blog/que-es-hyrox">qué es HYROX</Link>.</p>

          <h2 id="primera">Tu primera carrera híbrida</h2>
          <ul>
            <li><strong>Elige corta:</strong> OCR de 5-6 km, HYROX en parejas, DEKA FIT o un H6 de Hyatlón.</li>
            <li><strong>Categoría:</strong> Open o Doubles en HYROX; popular en OCR.</li>
            <li><strong>Plazo:</strong> de 8 a 12 semanas con tres o cuatro sesiones semanales.</li>
            <li><strong>Entrena</strong> corriendo cansado, las estaciones con peso real, el agarre si es OCR y un rodaje largo suave.</li>
          </ul>
          <p>Cómo elegirla: <Link href="/blog/carreras-hibridas-principiantes-primera-prueba">carreras híbridas para principiantes</Link>. Plan: <Link href="/plan-entrenamiento-hyrox">plan gratis hasta tu fecha</Link>. Calzado: <Link href="/blog/material-hyrox-carreras-obstaculos">guía de material</Link>.</p>

          <h2 id="proximas">Próximas carreras híbridas en España</h2>
          {upcoming.length ? (
            <>
              <RaceList races={upcoming} showRegion />
              <p><Link href="/calendario" className="btn-line">Ver las {total} carreras</Link></p>
            </>
          ) : (
            <p>Todas las fechas, en el <Link href="/calendario">calendario de carreras</Link>.</p>
          )}
          <nav className="chip-nav" aria-label="Por zona">
            <ul>
              {[["madrid", "Madrid"], ["cataluna", "Cataluña"], ["andalucia", "Andalucía"], ["comunidad-valenciana", "Comunidad Valenciana"], ["canarias", "Canarias"], ["galicia", "Galicia"], ["bilbao", "Bilbao"], ["zaragoza", "Zaragoza"]]
                .map(([slug, name]) => <li key={slug}><Link href={`/carreras-hibridas/${slug}`}>{name}</Link></li>)}
            </ul>
          </nav>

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
