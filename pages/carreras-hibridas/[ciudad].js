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
import { HYBRID_CITIES, CITY_BY_SLUG, raceMatchesCity } from "../../lib/hybrid-cities";
import { CENTER_CITIES } from "../../lib/center-cities";

import Link from "next/link";
export async function getStaticPaths() {
  return { paths: HYBRID_CITIES.map(c => ({ params: { ciudad: c.slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const city = CITY_BY_SLUG[params.ciudad];
  if (!city) return { notFound: true };
  const all = await fetchUpcomingRaces();
  const races = all.filter(r => raceMatchesCity(r, city));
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
  return {
    props: {
      city: { slug: city.slug, name: city.name, en: city.en || `en ${city.name}`, kind: city.kind, ccaa: city.ccaa, intro: city.intro, titleExtra: city.titleExtra || null },
      races,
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
    },
    revalidate: 3600,
  };
}

/** Un párrafo de 40 palabras como mucho: la primera frase de la intro de la zona */
function shortIntro(intro = []) {
  const first = String(intro[0] || "").split(/(?<=\.)\s+/)[0];
  const w = first.split(/\s+/);
  return w.length <= 40 ? first : `${w.slice(0, 38).join(" ").replace(/[,;:]$/, "")}…`;
}

export default function CiudadPage(props) {
  const { city, races, nearby, nearbyRaces, season, totalSpain, generated, centerCities = [], pastRaces = [] } = props;
  const path = `/carreras-hibridas/${city.slug}`;
  const url = `${SITE_URL}${path}`;
  const indexable = races.length > 0;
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

      <article className="ctr city2">
        <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Carreras híbridas", href: "/que-es-una-carrera-hibrida" }, { name: city.name }]} />
        <h1 className="ctr-h1">Carreras híbridas {city.en} {season}{races.length ? <span className="h1-n"> · {races.length}</span> : null}</h1>
        <p className="ctr-sub">{shortIntro(city.intro)}</p>

        {races.length ? (
          <RaceList races={races} groupByMonth today={generated} showRegion={city.kind === "comunidad"} />
        ) : (
          <>
            <p>Ahora mismo no hay ninguna carrera con fecha {city.en}. Estas son las más cercanas:</p>
            {nearbyRaces.length
              ? <RaceList races={nearbyRaces} today={generated} showRegion />
              : <p>Tienes todas las de España ({totalSpain}) en el <Link href="/calendario">calendario</Link>.</p>}
          </>
        )}

        <nav className="chip-nav" aria-label="Dónde entrenar y zonas cercanas">
          {centerCities.length > 0 && <>
            <h2 id="entrenar">Dónde entrenar {city.en}</h2>
            <ul>{centerCities.map(cc => <li key={cc.slug}><Link href={`/centros-entrenamiento/${cc.slug}`}>{cc.name}<span>{cc.count}</span></Link></li>)}</ul>
          </>}
          <h2 id="cerca">Cerca de {city.name}</h2>
          <ul>{nearby.map(n => <li key={n.slug}><Link href={`/carreras-hibridas/${n.slug}`}>{n.name}<span>{n.count}</span></Link></li>)}</ul>
          {pastRaces.length > 0 && <>
            <h2 id="celebradas">Ya celebradas</h2>
            <ul>{pastRaces.map(r => <li key={r.slug}><Link href={`/carreras/${r.slug}`}>{r.nombre}</Link></li>)}</ul>
          </>}
        </nav>
        <p className="ctr-msg">¿Organizas una carrera {city.en}? <Link href="/contacto-organizadores">Publícala gratis</Link>.</p>
      </article>
    </PageShell>
  );
}
