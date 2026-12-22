/* Hub de fechas por modalidad: /calendario/deka, /calendario/spartan, /calendario/ocr…
   Solo existe si la modalidad tiene 3 o más carreras futuras. HYROX no tiene hub aquí: el suyo es
   el artículo /blog/calendario-hyrox-espana-2027. */
import Head from "next/head";
import PageShell, { Breadcrumbs } from "../../../components/PageShell";
import RaceList from "../../../components/RaceList";
import { SITE_URL, pageTitle, fitDesc, breadcrumbLd, ROBOTS_INDEX } from "../../../lib/site";
import { fetchUpcomingRaces, fetchAllRaces, todayISO, seasonLabel, raceEventSchema } from "../../../lib/races-server";
import { MODALITY_BY_SLUG, hubModalities } from "../../../lib/modalities";
import { monthsWithCounts } from "../../../lib/calendar-months";
import { HYBRID_CITIES, raceMatchesCity } from "../../../lib/hybrid-cities";
import { fechaLarga } from "../../../lib/dates";

import Link from "next/link";
import RACE_REDIRECTS from "../../../lib/race-redirects.json";
const hubSlugs = races => hubModalities(races).filter(m => !m.fixedHub).map(m => m.slug);

export async function getStaticPaths() {
  const races = await fetchUpcomingRaces();
  return { paths: hubSlugs(races).map(slug => ({ params: { slug } })), fallback: "blocking" };
}

export async function getStaticProps({ params }) {
  const all = await fetchUpcomingRaces();
  const m = MODALITY_BY_SLUG[params.slug];
  if (!m || !hubSlugs(all).includes(params.slug)) return { notFound: true, revalidate: 3600 };
  const races = all.filter(r => m.test(r));
  const regions = HYBRID_CITIES.map(c => ({ slug: c.slug, name: c.name, en: c.en || `en ${c.name}`, n: races.filter(r => raceMatchesCity(r, c)).length }))
    .filter(c => c.n > 0).sort((a, b) => b.n - a.n);
  const today = todayISO();
  // Ediciones ya celebradas de la modalidad (sus fichas siguen indexadas): las 8 más recientes
  const past = (await fetchAllRaces()).filter(r => r.fecha_iso && r.fecha_iso < today && m.test(r) && !RACE_REDIRECTS[r.slug])
    .sort((a, b) => b.fecha_iso.localeCompare(a.fecha_iso)).slice(0, 8).map(r => ({ slug: r.slug, nombre: r.nombre }));
  return {
    props: {
      mod: { slug: m.slug, name: m.name, about: m.about, guide: m.guide, ranking: m.ranking },
      races, regions, past, season: seasonLabel(),
      months: monthsWithCounts(races, today).filter(x => x.count > 0).map(x => ({ key: x.key, href: x.href, label: x.label, n: x.count })),
      others: hubModalities(all).filter(x => x.slug !== m.slug).map(x => ({ href: x.hub, label: x.fixedHub ? x.hubLabel : `Carreras ${x.name} en España`, n: x.count })),
      generated: today,
    },
    revalidate: 3600,
  };
}

export default function Hub({ mod, races, regions, past = [], season, months, others, generated }) {
  const path = `/calendario/${mod.slug}`;
  const url = `${SITE_URL}${path}`;
  const n = races.length;
  const h1 = `Carreras ${mod.name} en España ${season}: fechas y sedes`;
  const cities = [...new Set(races.map(r => r.municipio).filter(Boolean))];
  const desc = fitDesc([
    `${n} carreras ${mod.name} con fecha en España en ${season}: ${cities.slice(0, 4).join(", ")}. Fechas, sedes, precios e inscripción oficial de cada una.`,
    `${n} carreras ${mod.name} con fecha en España en ${season}. Fechas, ciudades, precios, estado de la inscripción y enlace oficial de cada prueba.`,
    `Calendario de ${mod.name} en España ${season}: fechas, sedes, precios e inscripción oficial.`,
  ]);
  const crumbs = [{ name: "Inicio", href: "/" }, { name: "Calendario", href: "/calendario" }, { name: mod.name }];
  const events = races.map(r => raceEventSchema(r, SITE_URL)).filter(Boolean).map(e => ({ "@context": "https://schema.org", ...e }));

  return (
    <PageShell activePath="/calendario">
      <Head>
        <title>{pageTitle(`Carreras ${mod.name} en España ${season}`)}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={h1} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={`${SITE_URL}/og?title=${encodeURIComponent(`Carreras ${mod.name} en España ${season}`)}&cat=${encodeURIComponent(mod.name)}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbLd(crumbs, url), ...events]) }} />
      </Head>

      <article className="ctr">
        <Breadcrumbs items={crumbs} />
        <h1 className="ctr-h1">{h1}<span className="h1-n"> · {n}</span></h1>
        <p className="ctr-sub">{mod.about.split(/(?<=\.)\s+/)[0]} <Link href={mod.guide.href}>{mod.guide.label}</Link></p>
        <RaceList races={races} groupByMonth today={generated} showRegion />
        <nav className="chip-nav" aria-label="Por zona y otras modalidades">
          {regions.length > 0 && <><h2 id="por-zona">{mod.name} por zona</h2>
            <ul>{regions.map(r => <li key={r.slug}><Link href={`/carreras-hibridas/${r.slug}`}>{r.name || r.en}<span>{r.n}</span></Link></li>)}</ul></>}
          {past.length > 0 && <><h2 id="celebradas">Ya celebradas</h2>
            <ul>{past.map(r => <li key={r.slug}><Link href={`/carreras/${r.slug}`}>{r.nombre}</Link></li>)}</ul></>}
          <h2 id="otras">Otras modalidades</h2>
          <ul>{others.map(o => <li key={o.href}><Link href={o.href}>{o.label}<span>{o.n}</span></Link></li>)}</ul>
        </nav>
      </article>
    </PageShell>
  );
}
