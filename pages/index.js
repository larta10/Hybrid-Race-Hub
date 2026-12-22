/* Home (rediseño 22-12-2026): solo lo que lleva a encontrar carrera, dónde entrenar o el plan.
   Hero con buscador → 6 próximas → 3 accesos → chips de zonas y modalidades → organizadores y Buscar Pareja → pie. */
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import RaceList from "../components/RaceList";
import { SITE_URL, SITE_EMAIL, SITE_INSTAGRAM, ROBOTS_INDEX } from "../lib/site";
import { fetchUpcomingRaces, seasonLabel, raceEventSchema, modalityLabel, todayISO } from "../lib/races-server";
import { hubModalities } from "../lib/modalities";
import { monthsWithCounts } from "../lib/calendar-months";
import { HYBRID_CITIES, raceMatchesCity } from "../lib/hybrid-cities";
import { SITE_PHOTOS } from "../lib/site-photos";
import { BUSCAR_PAREJA, trackPartnerClick } from "../lib/partners";
import { SiteFooter } from "../lib/shared";

const count = (list, fn) => Object.entries(list.reduce((m, r) => { const k = fn(r); if (k) m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);

export async function getStaticProps() {
  const races = await fetchUpcomingRaces();
  const today = todayISO();
  return {
    props: {
      nextRaces: races.slice(0, 6), upcomingCount: races.length, season: seasonLabel(), today,
      // Opciones del buscador: los mismos valores que entiende /calendario (?region=&mes=&modalidad=)
      ccaaOpts: count(races, r => r.comunidad).map(([k, n]) => ({ k, n })),
      modOpts: count(races, r => modalityLabel(r)).map(([k, n]) => ({ k, n })),
      monthOpts: monthsWithCounts(races, today).filter(m => m.count > 0).map(m => ({ k: m.key, label: m.label, n: m.count })),
      regions: HYBRID_CITIES.filter(c => c.kind === "comunidad" || c.slug === "madrid")
        .map(c => ({ slug: c.slug, name: c.name, n: races.filter(r => raceMatchesCity(r, c)).length })).filter(c => c.n > 0).sort((a, b) => b.n - a.n),
      modalities: hubModalities(races).map(m => ({ href: m.hub, name: m.name, n: m.count })),
    },
    revalidate: 3600,
  };
}

const ACCESOS = [
  { href: "/calendario", title: "Calendario", text: "Todas las carreras con fecha", photo: SITE_PHOTOS.calendario },
  { href: "/centros-entrenamiento", title: "Dónde entrenar", text: "Centros HYROX y boxes por ciudad", photo: SITE_PHOTOS.centros },
  { href: "/plan-entrenamiento-hyrox", title: "Plan gratis", text: "Semana a semana hasta tu carrera", photo: SITE_PHOTOS.plan },
];

export default function Home({ nextRaces = [], upcomingCount = 0, season, today, ccaaOpts = [], modOpts = [], monthOpts = [], regions = [], modalities = [] }) {
  const hero = SITE_PHOTOS.hero;
  return (
    <>
      <Head>
        <title>{`Carreras híbridas en España ${season} | Hybrid Race Hub`}</title>
        <meta name="description" content={`Calendario de carreras híbridas en España ${season}: HYROX, DEKA, Hyatlón, OCR y Spartan con fecha, precio e inscripción oficial y plan de entrenamiento gratis.`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:title" content={`Carreras híbridas en España ${season}: calendario HYROX y OCR`} />
        <meta property="og:description" content="Todas las carreras híbridas de España en un calendario: HYROX, OCR, Spartan y DEKA. Fechas, precios, inscripción y dónde entrenar." />
        <meta property="og:site_name" content="Hybrid Race Hub" />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`Carreras híbridas en España ${season}`} />
        <meta name="twitter:description" content="Calendario de carreras híbridas en España: HYROX, OCR, Spartan y DEKA." />
        <meta name="twitter:image" content={`${SITE_URL}/og-image.png`} />
        {nextRaces.length > 0 && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(
            nextRaces.map(r => raceEventSchema(r, SITE_URL)).filter(Boolean).map(e => ({ "@context": "https://schema.org", ...e }))
          ) }} />
        )}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization", "@id": `${SITE_URL}/#organization`, "name": "Hybrid Race Hub", "url": `${SITE_URL}/`,
              "logo": { "@type": "ImageObject", "url": `${SITE_URL}/icon-512.png`, "width": 512, "height": 512 },
              "description": "Calendario y guías de carreras híbridas en España: HYROX, OCR, Spartan y DEKA.",
              "email": SITE_EMAIL,
              "contactPoint": { "@type": "ContactPoint", "email": SITE_EMAIL, "contactType": "customer support", "availableLanguage": ["es"] },
              "sameAs": [SITE_INSTAGRAM],
            },
            {
              "@type": "WebSite", "@id": `${SITE_URL}/#website`, "url": `${SITE_URL}/`, "name": "Hybrid Race Hub",
              "description": "Calendario de carreras híbridas en España", "inLanguage": "es-ES", "publisher": { "@id": `${SITE_URL}/#organization` },
              "potentialAction": {
                "@type": "SearchAction",
                "target": { "@type": "EntryPoint", "urlTemplate": `${SITE_URL}/calendario?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }) }} />
      </Head>

      <SiteHeader activePath="/" />

      <main id="contenido">
        <section className="hh" aria-labelledby="hh-title">
          <div className="hh-photo">
            <Image src={hero.h} alt={hero.alt} fill priority fetchPriority="high" quality={60} sizes="(max-width: 1279px) 1px, 100vw" className="hh-img hh-img--d" />
            <Image src={hero.m} alt="" fill priority quality={60} sizes="(max-width: 1279px) 100vw, 1px" className="hh-img hh-img--m" />
          </div>
          <div className="hh-body">
            <h1 id="hh-title" className="hh-title">Carreras híbridas en España {season}</h1>
            <p className="hh-sub">HYROX, DEKA, Hyatlón, HURBAX y OCR: {upcomingCount} carreras con fecha.</p>
            {/* Formulario GET: funciona sin JS y deja los filtros en la URL del calendario */}
            <form className="hh-search" action="/calendario" method="get" role="search" aria-label="Buscar carreras">
              <label><span>Dónde</span>
                <select name="region" defaultValue="">
                  <option value="">Toda España</option>
                  {ccaaOpts.map(o => <option key={o.k} value={o.k}>{o.k} ({o.n})</option>)}
                </select>
              </label>
              <label><span>Cuándo</span>
                <select name="mes" defaultValue="">
                  <option value="">Cualquier mes</option>
                  {monthOpts.map(o => <option key={o.k} value={o.k}>{o.label} ({o.n})</option>)}
                </select>
              </label>
              <label><span>Modalidad</span>
                <select name="modalidad" defaultValue="">
                  <option value="">Todas</option>
                  {modOpts.map(o => <option key={o.k} value={o.k}>{o.k} ({o.n})</option>)}
                </select>
              </label>
              <button type="submit" className="btn-solid">Buscar carreras</button>
            </form>
          </div>
        </section>

        <section className="home-block" aria-labelledby="proximas">
          <h2 id="proximas" className="home-h2">Próximas carreras</h2>
          {nextRaces.length
            ? <RaceList races={nextRaces} today={today} showRegion />
            : <p>Ahora mismo no podemos cargar las fechas. Las tienes en el <Link href="/calendario">calendario</Link>.</p>}
          <Link href="/calendario" className="btn-line home-all">Ver las {upcomingCount} carreras</Link>
        </section>

        <nav className="home-block home-accesos" aria-label="Accesos principales">
          {ACCESOS.map(a => (
            <Link key={a.href} href={a.href} className="acc">
              <Image src={a.photo.d} alt="" fill sizes="(max-width: 720px) 100vw, 400px" quality={55} className="acc-img" />
              <span className="acc-text"><strong>{a.title}</strong><span>{a.text}</span></span>
            </Link>
          ))}
        </nav>

        <nav className="home-block chip-nav" aria-label="Carreras por comunidad y modalidad">
          <h2>Por comunidad</h2>
          <ul>{regions.map(r => <li key={r.slug}><Link href={`/carreras-hibridas/${r.slug}`}>{r.name}<span>{r.n}</span></Link></li>)}</ul>
          <h2>Por modalidad</h2>
          <ul>{modalities.map(m => <li key={m.href}><Link href={m.href}>{m.name}<span>{m.n}</span></Link></li>)}</ul>
        </nav>

        <section className="home-block home-lines" aria-label="Organizadores y colaboraciones">
          <p>¿Organizas una carrera? <Link href="/contacto-organizadores">Publícala gratis</Link></p>
          <p>¿Te falta pareja para dobles o relevos? <a href={BUSCAR_PAREJA.url} target="_blank" rel="noopener" data-partner={BUSCAR_PAREJA.id} onClick={() => trackPartnerClick("home")}>Buscar Pareja Híbrida</a></p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
