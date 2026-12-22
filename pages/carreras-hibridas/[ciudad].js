import Head from "next/head";
import { trackRegionView } from "../../lib/track";
import { useEffect } from "react";
import PageShell, { Breadcrumbs } from "../../components/PageShell";
import RaceList from "../../components/RaceList";
import { SITE_URL, SITE_NAME, pageTitle, fitDesc, ROBOTS_INDEX, ROBOTS_NOINDEX } from "../../lib/site";
import { fechaLarga } from "../../lib/dates";
import { track } from "../../lib/shared";
import { fetchUpcomingRaces, fetchAllRaces, raceEndDate, seasonLabel, dateParts, raceEventSchema, todayISO, modalityLabel } from "../../lib/races-server";
import RACE_REDIRECTS from "../../lib/race-redirects.json";

const d365 = () => new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
import { HYBRID_CITIES, CITY_BY_SLUG, raceMatchesCity, centerMatchesCity } from "../../lib/hybrid-cities";
import CENTROS from "../../lib/centros-entrenamiento.json";
import { CENTER_CITIES } from "../../lib/center-cities";
import { monthsWithCounts } from "../../lib/calendar-months";

import Link from "next/link";
export async function getStaticPaths() {
  return { paths: HYBRID_CITIES.map(c => ({ params: { ciudad: c.slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const city = CITY_BY_SLUG[params.ciudad];
  if (!city) return { notFound: true };
  const all = await fetchUpcomingRaces();
  const races = all.filter(r => raceMatchesCity(r, city));
  const centers = CENTROS.filter(c => centerMatchesCity(c, city))
    .map(c => ({ nombre: c.nombre, tipo: c.tipo || null, ciudad: c.ciudad || null, direccion: c.direccion || null, web: c.web || null }));
  const nearby = city.nearby.map(slug => {
    const n = CITY_BY_SLUG[slug];
    const nr = all.filter(r => raceMatchesCity(r, n));
    return { slug, name: n.name, count: nr.length, next: nr[0] ? { nombre: nr[0].nombre, fecha_iso: nr[0].fecha_iso } : null };
  });
  // Si no hay carreras aquí, enseñamos las más próximas de las zonas cercanas
  let nearbyRaces = [];
  if (!races.length) {
    const seen = new Set();
    city.nearby.forEach(slug => all.filter(r => raceMatchesCity(r, CITY_BY_SLUG[slug])).forEach(r => {
      if (!seen.has(r.id)) { seen.add(r.id); nearbyRaces.push(r); }
    }));
    nearbyRaces.sort((a, b) => a.fecha_iso.localeCompare(b.fecha_iso));
    nearbyRaces = nearbyRaces.slice(0, 6);
  }
  // Párrafo propio de la zona (22-12-2026): dónde se concentran las pruebas y cuál es su época fuerte,
  // con las celebradas en el último año más las que quedan (un año completo de calendario)
  const allRaces = await fetchAllRaces();
  const year = allRaces.filter(r => raceMatchesCity(r, city) && r.fecha_iso && (raceEndDate(r) || "") >= d365());
  const tally = fn => Object.entries(year.reduce((m, r) => { const k = fn(r); if (k) m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const pattern = year.length >= 3 ? {
    total: year.length,
    places: tally(r => r.municipio).slice(0, 3),
    months: tally(r => MESES[Number(r.fecha_iso.slice(5, 7)) - 1]).slice(0, 3),
    mods: tally(r => modalityLabel(r)).slice(0, 3),
  } : null;
  return {
    props: {
      pattern,
      city: { slug: city.slug, name: city.name, en: city.en || `en ${city.name}`, kind: city.kind, ccaa: city.ccaa, intro: city.intro, titleExtra: city.titleExtra || null },
      races,
      centers: centers.slice(0, 18),
      centersTotal: centers.length,
      nearby,
      nearbyRaces,
      // Celebradas en el último año en la zona (plegadas; las que tienen nueva edición redirigen y no salen)
      pastRaces: (await fetchAllRaces()).filter(r => {
        const e = raceEndDate(r) || "";
        return e < todayISO() && e >= d365() && !RACE_REDIRECTS[r.slug] && raceMatchesCity(r, city);
      }).sort((a, b) => b.fecha_iso.localeCompare(a.fecha_iso)).map(r => ({ slug: r.slug, nombre: r.nombre, fecha_iso: r.fecha_iso, municipio: r.municipio || null })),
      season: seasonLabel(),
      totalSpain: all.length,
      generated: todayISO(),
      centerCities: CENTER_CITIES.filter(cc => city.cp.some(p => cc.cp.startsWith(p))).map(cc => ({ slug: cc.slug, name: cc.name, count: cc.count })),
      // Este mes y el siguiente: nº de carreras de la zona y enlace al calendario del mes
      months: monthsWithCounts(all, todayISO()).slice(0, 2).map(m => ({ key: m.key, href: m.href, label: m.label, n: races.filter(r => r.fecha_iso.startsWith(m.key)).length, names: races.filter(r => r.fecha_iso.startsWith(m.key)).slice(0, 3).map(r => r.nombre) })),
    },
    revalidate: 3600,
  };
}

/** "Dónde y cuándo" de la zona a partir de un año de calendario */
function patternText(city, p) {
  if (!p) return null;
  const list = arr => arr.map(([k, n]) => `${k} (${n})`).join(arr.length > 2 ? ", " : " y ").replace(/, ([^,]*)$/, " y $1");
  const months = p.months.map(([k]) => k);
  const strong = p.months[0][1] + (p.months[1]?.[1] || 0);
  return `En el último año y lo que queda de calendario suman ${p.total} pruebas ${city.en}.` +
    (p.places.length > 1 ? ` Se concentran en ${list(p.places)}.` : p.places.length ? ` Casi todas son en ${p.places[0][0]}.` : "") +
    ` La época fuerte es ${months.slice(0, 2).join(" y ")}: entre los dos meses reúnen ${strong} de las ${p.total}.` +
    (p.mods.length ? ` Por modalidad, lo que más hay es ${list(p.mods)}.` : "");
}

function buildFaqs({ city, races, centers, centersTotal, nearby, months = [], centerCities = [], pattern = null }) {
  const where = city.kind === "comunidad" ? `en ${city.name}` : `en ${city.name}`;
  const faqs = [];
  faqs.push({
    q: `¿Cuántas carreras híbridas hay ${where}?`,
    a: races.length
      ? `Ahora mismo hay ${races.length} ${races.length === 1 ? "carrera híbrida programada" : "carreras híbridas programadas"} ${where} en nuestro calendario${races.length ? `, la primera el ${dateParts(races[0].fecha_iso).long}` : ""}. La lista se actualiza cada día con los datos que publican los organizadores.`
      : `En este momento no hay carreras híbridas futuras ${where} en nuestro calendario. En cuanto un organizador publique una fecha aparecerá en esta página; mientras tanto, abajo tienes las más cercanas.`,
  });
  if (races.length) {
    const r = races[0];
    faqs.push({
      q: `¿Cuál es la próxima carrera híbrida ${where}?`,
      a: `${r.nombre}, el ${dateParts(r.fecha_iso).long}${r.ubicacion ? ` en ${r.ubicacion}` : ""}.${r.precio ? ` Precio publicado: ${r.precio}.` : ""} Confirma fecha y precio en la web oficial antes de inscribirte.`,
    });
  }
  if (months[0]) {
    const [m0, m1] = months;
    faqs.push({
      q: `¿Qué carreras híbridas hay ${where} este mes?`,
      a: m0.n
        ? `En ${m0.label} hay ${m0.n} ${m0.n === 1 ? "carrera" : "carreras"} ${where}: ${m0.names.join(", ")}${m0.n > m0.names.length ? " y alguna más" : ""}.`
        : `En ${m0.label} no hay carreras híbridas con fecha ${where}.${m1 && m1.n ? ` En ${m1.label} hay ${m1.n}: ${m1.names.join(", ")}.` : " Mira los meses siguientes en el calendario."}`,
      link: { href: m0.n ? m0.href : (m1 ? m1.href : "/calendario"), label: `Carreras híbridas en ${m0.n || !m1 ? m0.label : m1.label} en España` },
    });
  }
  const mainCenter = centerCities[0];
  faqs.push({
    q: `¿Dónde entrenar HYROX ${where}?`,
    a: centersTotal
      ? `Tenemos ${centersTotal} ${centersTotal === 1 ? "centro registrado" : "centros registrados"} ${where} en el directorio${centers.length ? `, por ejemplo ${centers.slice(0, 3).map(c => c.nombre).join(", ")}` : ""}. Antes de ir, llama para confirmar si tienen sled, SkiErg y remo, que son lo más difícil de encontrar.`
      : `Todavía no tenemos centros registrados ${where}. Busca boxes de CrossFit o gimnasios funcionales con sled y remo, o consulta el directorio de centros de entrenamiento por código postal.`,
    link: mainCenter ? { href: `/centros-entrenamiento/${mainCenter.slug}`, label: `Dónde entrenar HYROX en ${mainCenter.name}` } : { href: "/centros-entrenamiento", label: "Directorio de centros" },
  });
  if (pattern) {
    faqs.push({
      q: `¿Cuál es la mejor época para correr una carrera híbrida ${where}?`,
      a: `Por número de pruebas, ${pattern.months.slice(0, 2).map(([m]) => m).join(" y ")}. En el último año y lo que queda de calendario hay ${pattern.total} ${where}, y en esos dos meses se juntan ${pattern.months[0][1] + (pattern.months[1]?.[1] || 0)}. Las de pabellón (HYROX, DEKA, Hyatlón) se reparten por todo el año; las OCR al aire libre se concentran en primavera y otoño.`,
    });
  }
  const withRaces = nearby.filter(n => n.count > 0);
  faqs.push({
    q: `¿Qué carreras híbridas hay cerca de ${city.name}?`,
    a: withRaces.length
      ? `Cerca tienes ${withRaces.map(n => `${n.name} (${n.count} ${n.count === 1 ? "carrera" : "carreras"})`).join(", ")}. Cada una tiene su página con fechas y enlaces de inscripción.`
      : `Las zonas cercanas (${nearby.map(n => n.name).join(", ")}) tampoco tienen fechas publicadas ahora mismo. Revisa el calendario completo de España para ver todas las opciones.`,
  });
  return faqs;
}

export default function CiudadPage(props) {
  const { city, races, centers, centersTotal, nearby, nearbyRaces, season, totalSpain, generated, centerCities = [], months = [], pastRaces = [], pattern = null } = props;
  const zoneText = patternText(city, pattern);
  const path = `/carreras-hibridas/${city.slug}`;
  const url = `${SITE_URL}${path}`;
  const indexable = races.length > 0;
  const faqs = buildFaqs(props);
  const title = pageTitle(`Carreras híbridas ${city.en} ${season}${city.titleExtra ? `: ${city.titleExtra}` : ""}`);
  const n = races.length;
  const desc = n
    ? fitDesc([
        `${n} ${n === 1 ? "carrera híbrida" : "carreras híbridas"} ${city.en} en ${season}: HYROX, OCR, Spartan y DEKA con fechas, precios e inscripción. Próxima: ${races[0].nombre}.`,
        `${n} ${n === 1 ? "carrera híbrida" : "carreras híbridas"} ${city.en} en ${season}: HYROX, OCR, Spartan y DEKA con fechas, precios e inscripción, y dónde entrenar cerca.`,
        `Calendario de carreras híbridas ${city.en} ${season}: HYROX, OCR, Spartan y DEKA con fechas, precios, enlace de inscripción y centros donde entrenar.`,
        `${n} ${n === 1 ? "carrera híbrida" : "carreras híbridas"} ${city.en}: HYROX, OCR y Spartan con fechas, precios e inscripción.`,
      ])
    : fitDesc([
        `Carreras híbridas ${city.en}: HYROX, OCR y Spartan. Centros donde entrenar y las carreras más cercanas con fecha publicada en el calendario de ${season}.`,
        `Carreras híbridas ${city.en}: HYROX, OCR y Spartan. Centros donde entrenar y las carreras más cercanas con fecha publicada.`,
      ]);

  useEffect(() => {
    track("city_page_view", { city_name: city.name, city_slug: city.slug, races_count: races.length });
    trackRegionView(city.slug);
  }, [city.slug]); // eslint-disable-line react-hooks/exhaustive-deps -- una vista por página, no por cambio de datos

  const events = races.map(r => raceEventSchema(r, SITE_URL)).filter(Boolean).map(e => ({ "@context": "https://schema.org", ...e }));
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Inicio", "item": `${SITE_URL}/` },
        { "@type": "ListItem", "position": 2, "name": "Carreras híbridas", "item": `${SITE_URL}/que-es-una-carrera-hibrida` },
        { "@type": "ListItem", "position": 3, "name": city.name, "item": url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
    },
    ...events,
  ];

  return (
    <PageShell activePath="/calendario">
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={indexable ? ROBOTS_INDEX : ROBOTS_NOINDEX} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={`Carreras híbridas ${city.en} ${season}`} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </Head>

      <article className="guide city-page">
        <div className="guide-head">
          <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Carreras híbridas", href: "/que-es-una-carrera-hibrida" }, { name: city.name }]} />
          <p className="section-label">{city.kind === "comunidad" ? "Comunidad" : "Ciudad"} · {city.ccaa}</p>
          <h1 className="guide-title">Carreras híbridas {city.en} {season}</h1>
          <p className="guide-updated">
            {races.length
              ? `${races.length} ${races.length === 1 ? "carrera programada" : "carreras programadas"}`
              : "Sin carreras programadas ahora mismo"}
            {" · "}Actualizado: <time dateTime={generated}>{fechaLarga(generated)}</time>
          </p>
          {months.length > 0 && (
            <nav className="month-nav" aria-label="Carreras por mes">
              {months.map((m, i) => <a key={m.key} href={m.href}>{i === 0 ? "Este mes" : "Próximo mes"}: {m.label}{m.n ? ` (${m.n} aquí)` : ""}</a>)}
            </nav>
          )}
        </div>

        <div className="guide-body">
          {city.intro.map((p, i) => <p key={i} className={i === 0 ? "guide-lead" : undefined}>{p}</p>)}
          {zoneText && <p>{zoneText}</p>}
          {centerCities.length > 0 && (
            <p>
              Ciudades con centros para entrenar {city.en}:{" "}
              {centerCities.map((cc, i) => <span key={cc.slug}>{i > 0 && " · "}<a href={`/centros-entrenamiento/${cc.slug}`}>{cc.name}</a> ({cc.count})</span>)}.
              Y si ya tienes carrera, el <Link href="/plan-entrenamiento-hyrox">plan de entrenamiento gratis</Link> te da las semanas que faltan.
            </p>
          )}

          <h2 id="proximas">{races.length ? `Próximas carreras en ${city.name}` : `¿Hay carreras híbridas en ${city.name} ahora?`}</h2>
          {races.length ? (
            <>
              <p>Ordenadas por fecha. Precio y formato son los que publica cada organizador; confirma siempre en su web antes de inscribirte.</p>
              <RaceList races={races} pageUrl={url} showRegion={city.kind === "comunidad"} />
            </>
          ) : (
            <>
              <p>
                Ahora mismo no hay ninguna carrera híbrida con fecha publicada en {city.name}. Las organizaciones suelen anunciar la temporada con pocos meses de margen,
                así que vuelve a mirar o guarda la página. Mientras tanto, estas son las más cercanas:
              </p>
              {nearbyRaces.length
                ? <RaceList races={nearbyRaces} pageUrl={url} showRegion />
                : <p>Tampoco hay fechas en las zonas de alrededor. Tienes todas las de España ({totalSpain}) en el <Link href="/calendario">calendario completo</Link>.</p>}
              <p>¿Organizas una carrera {city.en}? <Link href="/contacto-organizadores">Envíanos la fecha</Link> y la publicamos gratis.</p>
            </>
          )}
          {pastRaces.length > 0 && (
            <details className="cal-past">
              <summary>Ver pruebas ya celebradas ({pastRaces.length})</summary>
              <ul className="plain-list">
                {pastRaces.map(r => <li key={r.slug}><a href={`/carreras/${r.slug}`}>{r.nombre}</a> · {fechaLarga(r.fecha_iso)}{r.municipio ? ` · ${r.municipio}` : ""}</li>)}
              </ul>
            </details>
          )}

          <h2 id="entrenar">Dónde entrenar en {city.name}</h2>
          {centers.length ? (
            <>
              <p>
                {centersTotal} {centersTotal === 1 ? "centro" : "centros"} de nuestro directorio con material de CrossFit, HYROX u OCR.
                Llama antes de ir: no todos tienen sled o SkiErg.
              </p>
              <ul className="center-list">
                {centers.map((c, i) => (
                  <li key={i}>
                    <span className="center-name">{c.nombre}</span>
                    <span className="center-meta">{[c.tipo, c.ciudad, c.direccion].filter(Boolean).join(" · ")}</span>
                    {c.web && <a href={c.web.startsWith("http") ? c.web : `https://${c.web}`} target="_blank" rel="nofollow noopener noreferrer">Web</a>}
                  </li>
                ))}
              </ul>
              {centersTotal > centers.length && <p><Link href="/centros-entrenamiento">Ver los {centersTotal} centros en el directorio →</Link></p>}
              {centerCities.length > 0 && (
                <p>
                  Por ciudad:{" "}
                  {centerCities.map((cc, i) => (
                    <span key={cc.slug}>{i > 0 && " · "}<a href={`/centros-entrenamiento/${cc.slug}`}>dónde entrenar HYROX en {cc.name}</a></span>
                  ))}
                </p>
              )}
            </>
          ) : (
            <p>Aún no tenemos centros registrados aquí. Busca por código postal en el <Link href="/centros-entrenamiento">directorio de centros</Link> o escríbenos si quieres que añadamos el tuyo.</p>
          )}

          <h2 id="cerca">Carreras híbridas cerca de {city.name}</h2>
          <ul className="city-links city-links--inline">
            {nearby.map(n => (
              <li key={n.slug}>
                <a href={`/carreras-hibridas/${n.slug}`}>{n.name}<span className="city-count">{n.count ? `${n.count} ${n.count === 1 ? "carrera" : "carreras"}` : "sin fechas"}</span></a>
              </li>
            ))}
          </ul>
          <p>
            Tienes todas las fechas de España en el <Link href="/">calendario de carreras híbridas</Link>.
            Si es tu primera, empieza por la guía <Link href="/que-es-una-carrera-hibrida">qué es una carrera híbrida</Link>: formatos, las 8 estaciones de HYROX y cómo prepararla.
            Y para el material, las guías de <Link href="/productos/zapatillas-hyrox">zapatillas HYROX</Link> y <Link href="/productos/zapatillas-trail">zapatillas de trail para OCR</Link>.
          </p>
          <p>
            Para preparar tu carrera: <Link href="/blog/carreras-hibridas-principiantes-primera-prueba">cómo elegir tu primera prueba</Link>,{" "}
            <Link href="/blog/que-es-hyrox">qué es HYROX y cómo inscribirte</Link> y el <Link href="/blog/plan-entrenamiento-hyrox-12-semanas">plan de entrenamiento de 12 semanas</Link>.
          </p>

          <h2 id="faq">Preguntas frecuentes sobre carreras híbridas en {city.name}</h2>
          <div className="faq-plain">
            {faqs.map((f, i) => (
              <details key={i} className="faq-d" open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}{f.link && <> <a href={f.link.href}>{f.link.label} →</a></>}</p>
              </details>
            ))}
          </div>
        </div>
      </article>
    </PageShell>
  );
}
