/* Calendario de un mes: /calendario/<año>/<mes>. Se publican el mes actual y los 11 siguientes;
   los meses ya pasados siguen respondiendo (desde noviembre de 2026) pero con noindex. */
import Head from "next/head";
import PageShell, { Breadcrumbs } from "../../../components/PageShell";
import RaceList from "../../../components/RaceList";
import { SITE_URL, pageTitle, fitDesc, breadcrumbLd, ROBOTS_INDEX, ROBOTS_NOINDEX } from "../../../lib/site";
import { fetchUpcomingRaces, todayISO, raceEventSchema, modalityLabel } from "../../../lib/races-server";
import { MONTH_SLUGS, MIN_MONTH_RACES, nextMonths } from "../../../lib/calendar-months";
import { HYBRID_CITIES, raceMatchesCity } from "../../../lib/hybrid-cities";
import { fechaLarga } from "../../../lib/dates";

import Link from "next/link";
const FIRST_MONTH = "2026-11"; // primer mes publicado

export async function getStaticPaths() {
  return { paths: nextMonths(todayISO()).map(m => ({ params: { slug: String(m.year), mes: m.slug } })), fallback: "blocking" };
}

export async function getStaticProps({ params }) {
  const year = Number(params.slug), mi = MONTH_SLUGS.indexOf(params.mes);
  if (!/^20\d\d$/.test(params.slug) || mi < 0) return { notFound: true };
  const key = `${year}-${String(mi + 1).padStart(2, "0")}`;
  const today = todayISO();
  const months = nextMonths(today);
  const last = months[months.length - 1].key;
  // Mes ya pasado: 301 al mismo mes del año siguiente (p. ej. diciembre de 2026 -> diciembre de 2027 desde el 1 de enero)
  if (key < today.slice(0, 7) && key >= FIRST_MONTH) {
    const nextKey = `${year + 1}-${key.slice(5)}`;
    if (nextKey <= last) return { redirect: { destination: `/calendario/${year + 1}/${params.mes}`, statusCode: 301 }, revalidate: 3600 };
  }
  if (key < FIRST_MONTH || key > last) return { notFound: true, revalidate: 3600 };
  const all = await fetchUpcomingRaces();
  const races = all.filter(r => r.fecha_iso.startsWith(key));
  const regions = HYBRID_CITIES.map(c => ({ slug: c.slug, name: c.name, en: c.en || `en ${c.name}`, kind: c.kind, n: races.filter(r => raceMatchesCity(r, c)).length }))
    .filter(c => c.n > 0).sort((a, b) => b.n - a.n);
  const mods = {};
  races.forEach(r => { const k = modalityLabel(r); mods[k] = (mods[k] || 0) + 1; });
  const idx = months.findIndex(m => m.key === key);
  return {
    props: {
      year, mes: params.mes, key, races, regions,
      mods: Object.entries(mods).sort((a, b) => b[1] - a[1]),
      past: key < today.slice(0, 7),
      months: months.map(m => ({ key: m.key, href: m.href, label: m.label, n: all.filter(r => r.fecha_iso.startsWith(m.key)).length })),
      prev: idx > 0 ? months[idx - 1] : null,
      next: idx >= 0 && idx < months.length - 1 ? months[idx + 1] : null,
      generated: today,
    },
    revalidate: 3600,
  };
}

const joinEs = a => (a.length > 1 ? `${a.slice(0, -1).join(", ")} y ${a[a.length - 1]}` : a.join(""));

export default function Mes({ year, mes, key, races, regions, mods, past, months, prev, next, generated }) {
  const path = `/calendario/${year}/${mes}`;
  const url = `${SITE_URL}${path}`;
  const label = `${mes} ${year}`;
  const n = races.length;
  const indexable = !past && n >= MIN_MONTH_RACES;
  const h1 = `Carreras híbridas en ${label} en España`;
  const desc = fitDesc([
    `${n} ${n === 1 ? "carrera híbrida" : "carreras híbridas"} en ${label} en España: ${joinEs(mods.slice(0, 3).map(([k]) => k))}. Fechas, ciudades, precios e inscripción oficial de cada una.`,
    `${n} ${n === 1 ? "carrera híbrida" : "carreras híbridas"} en ${label} en España: HYROX, DEKA, OCR y Spartan con fecha, ciudad, precio e inscripción oficial.`,
    `Carreras híbridas en ${label} en España: HYROX, DEKA, OCR y Spartan con fecha, ciudad, precio y enlace a la inscripción oficial de cada prueba.`,
  ]);
  const crumbs = [{ name: "Inicio", href: "/" }, { name: "Calendario", href: "/calendario" }, { name: label.charAt(0).toUpperCase() + label.slice(1) }];
  const events = races.map(r => raceEventSchema(r, SITE_URL)).filter(Boolean).map(e => ({ "@context": "https://schema.org", ...e }));
  const ld = [breadcrumbLd(crumbs, url), ...events];

  return (
    <PageShell activePath="/calendario">
      <Head>
        <title>{pageTitle(h1)}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={indexable ? ROBOTS_INDEX : ROBOTS_NOINDEX} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={h1} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={`${SITE_URL}/og?title=${encodeURIComponent(h1)}&cat=Calendario`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </Head>

      <article className="ctr">
        <Breadcrumbs items={crumbs} />
        <h1 className="ctr-h1">{h1}{n ? <span className="h1-n"> · {n}</span> : null}</h1>
        {past
          ? <p className="ctr-sub">Este mes ya ha pasado. Las próximas carreras están en el <Link href="/calendario">calendario</Link>.</p>
          : !n && <p className="ctr-sub">Todavía no hay carreras con fecha en {label}.</p>}
        {n > 0 && <RaceList races={races} today={generated} showRegion />}
        <nav className="month-nav month-pn" aria-label="Mes anterior y siguiente">
          {prev && <Link href={prev.href}>← {prev.label}</Link>}
          {next && <Link href={next.href}>{next.label} →</Link>}
        </nav>
        <nav className="chip-nav" aria-label="Por mes y por zona">
          {regions.length > 0 && <><h2 id="por-zona">Este mes, por zona</h2>
            <ul>{regions.map(r => <li key={r.slug}><Link href={`/carreras-hibridas/${r.slug}`}>{r.name || r.en}<span>{r.n}</span></Link></li>)}</ul></>}
          <h2 id="meses">Otros meses</h2>
          <ul>{months.filter(m => m.key !== key && m.n > 0).map(m => <li key={m.key}><Link href={m.href}>{m.label}<span>{m.n}</span></Link></li>)}</ul>
        </nav>
      </article>
    </PageShell>
  );
}
