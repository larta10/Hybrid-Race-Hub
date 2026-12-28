/* Dónde entrenar (rediseño 22-12-2026): buscador y "Cerca de mí" arriba, después los training clubs oficiales de HYROX,
   luego chips de ciudades y de comunidades. Las tarjetas del resto de centros solo salen al buscar o filtrar. */
import { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import SiteHeader from "../components/SiteHeader";
import { Breadcrumbs } from "../components/PageShell";
import CentroCard from "../components/CentroCard";
import { CENTER_CITIES } from "../lib/center-cities";
import { trackSearch } from "../lib/track";
import { SiteFooter } from "../lib/shared";
import { haversine } from "../lib/distance";
import centrosJson from "../lib/centros-entrenamiento.json";
import { SITE_URL, breadcrumbLd, ROBOTS_INDEX } from "../lib/site";

const TOTAL = centrosJson.length;
const HYROX_CLUBS = centrosJson.filter(c => c.tipo === "HYROX").sort((a, b) => a.ciudad.localeCompare(b.ciudad, "es"));
const CCAA = Object.entries(centrosJson.reduce((m, c) => { if (c.ccaa) m[c.ccaa] = (m[c.ccaa] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]);
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const MAX = 30;

export default function CentrosEntrenamiento() {
  const [q, setQ] = useState("");
  const [ccaa, setCcaa] = useState("");
  const [geo, setGeo] = useState(null);
  const [geoMsg, setGeoMsg] = useState("");

  function nearMe() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) { setGeoMsg("Tu navegador no da la ubicación."); return; }
    setGeoMsg("Buscando…");
    navigator.geolocation.getCurrentPosition(
      p => { setGeo({ lat: p.coords.latitude, lng: p.coords.longitude }); setGeoMsg(""); setCcaa(""); setQ(""); },
      () => setGeoMsg("No hemos podido leer tu ubicación. Busca por ciudad o código postal."),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  }

  const results = useMemo(() => {
    const words = norm(q.trim()).split(/\s+/).filter(w => w.length > 1);
    if (!words.length && !ccaa && !geo) return null;
    let list = centrosJson.filter(c => (!ccaa || c.ccaa === ccaa) &&
      words.every(w => norm(`${c.nombre} ${c.ciudad} ${c.codigo_postal} ${c.direccion} ${c.ccaa} ${c.tipo === "HYROX" ? "hyrox oficial" : c.tipo}`).includes(w)));
    // Código postal sin coincidencia exacta: misma provincia (dos primeros dígitos)
    if (!list.length && /^\d{4,5}$/.test(q.trim())) list = centrosJson.filter(c => (c.codigo_postal || "").startsWith(q.trim().padStart(5, "0").slice(0, 2)));
    if (geo) list = list.map(c => ({ ...c, distKm: c.lat != null ? haversine(geo.lat, geo.lng, c.lat, c.lng) : null }))
      .filter(c => c.distKm != null).sort((a, b) => a.distKm - b.distKm);
    else list = [...list].sort((a, b) => (b.tipo === "HYROX") - (a.tipo === "HYROX"));
    return list;
  }, [q, ccaa, geo]);

  const schema = {
    "@context": "https://schema.org", "@type": "ItemList",
    name: "Training clubs oficiales de HYROX en España", numberOfItems: HYROX_CLUBS.length,
    itemListElement: HYROX_CLUBS.map((c, i) => ({
      "@type": "ListItem", position: i + 1,
      item: {
        "@type": "SportsActivityLocation", name: c.nombre,
        address: { "@type": "PostalAddress", streetAddress: c.direccion, addressLocality: c.ciudad, postalCode: c.codigo_postal, addressRegion: c.ccaa, addressCountry: "ES" },
        ...(c.web ? { url: c.web } : {}), ...(c.telefono ? { telephone: c.telefono } : {}),
        ...(c.lat ? { geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng } } : {}),
      },
    })),
  };

  return (
    <>
      <Head>
        <title>{`Gimnasios para entrenar HYROX en España: ${TOTAL} centros`}</title>
        <meta name="description" content={`${TOTAL} gimnasios y boxes para entrenar HYROX en España, ${HYROX_CLUBS.length} de ellos training clubs oficiales. Con trineo, SkiErg y remo. Busca el tuyo por ciudad.`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={`${SITE_URL}/centros-entrenamiento`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/centros-entrenamiento`} />
        <meta property="og:title" content="Gimnasios y centros HYROX en España" />
        <meta property="og:description" content={`Directorio de ${TOTAL}+ centros de entrenamiento funcional, HYROX, OCR y CrossFit en España.`} />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd([{ name: "Inicio", href: "/" }, { name: "Centros de entrenamiento" }], `${SITE_URL}/centros-entrenamiento`)) }} />
      </Head>

      <SiteHeader activePath="/centros-entrenamiento" />

      <main className="ctr" id="contenido">
        <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Centros de entrenamiento" }]} />
        <h1 className="ctr-h1">Gimnasios y centros HYROX en España</h1>
        <p className="ctr-sub">{TOTAL} centros con trineo, SkiErg o remo. {HYROX_CLUBS.length} son training clubs oficiales de HYROX.</p>

        <div className="ctr-search" role="search">
          <label className="cal-search">
            <span className="sr-only">Ciudad, código postal o nombre del centro</span>
            <input type="search" inputMode="search" enterKeyHint="search" autoComplete="off" placeholder="Ciudad o código postal"
              value={q} onChange={e => { setQ(e.target.value); setGeo(null); if (e.target.value.trim().length >= 3) trackSearch(e.target.value, "centros"); }} />
          </label>
          <button type="button" className="btn-line ctr-near" onClick={nearMe}>Cerca de mí</button>
        </div>
        {geoMsg && <p className="ctr-msg" role="status">{geoMsg}</p>}

        {results ? (
          <section aria-live="polite" aria-labelledby="res">
            <div className="ctr-res-head">
              <h2 id="res">{results.length} {results.length === 1 ? "centro" : "centros"}{ccaa ? ` en ${ccaa}` : ""}{geo ? " cerca de ti" : ""}</h2>
              <button type="button" className="cal-clear" onClick={() => { setQ(""); setCcaa(""); setGeo(null); }}>Limpiar</button>
            </div>
            {results.length
              ? <ul className="cc-list">{results.slice(0, MAX).map(c => <CentroCard key={c.id} centro={c} />)}</ul>
              : <p>Ningún centro con esa búsqueda. Prueba con la ciudad o el código postal.</p>}
            {results.length > MAX && <p className="ctr-msg">Se muestran los {MAX} primeros. Afina con la ciudad o el código postal.</p>}
          </section>
        ) : (
          <section aria-labelledby="oficiales">
            <h2 id="oficiales" className="ctr-h2">Training clubs oficiales de HYROX</h2>
            <p className="ctr-msg">Gimnasios con acuerdo con HYROX: material de las 8 estaciones y clases con el formato de la carrera.</p>
            <ul className="cc-list">{HYROX_CLUBS.map(c => <CentroCard key={c.id} centro={c} />)}</ul>
          </section>
        )}

        <nav className="chip-nav" aria-label="Centros por ciudad y comunidad">
          <h2 id="por-ciudad">Por ciudad</h2>
          <ul>{CENTER_CITIES.map(c => <li key={c.slug}><Link href={`/centros-entrenamiento/${c.slug}`}>{c.name}<span>{c.count}</span></Link></li>)}</ul>
          <h2>Por comunidad</h2>
          <ul>{CCAA.map(([k, n]) => (
            <li key={k}><button type="button" className={ccaa === k ? "is-on" : undefined} aria-pressed={ccaa === k}
              onClick={() => { setCcaa(ccaa === k ? "" : k); setGeo(null); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); }}>{k}<span>{n}</span></button></li>
          ))}</ul>
        </nav>
        <section className="cal-more seo-text" aria-labelledby="elegir-gimnasio">
          <h2 id="elegir-gimnasio">Cómo elegir gimnasio para entrenar HYROX</h2>
          <ul>
            <li><strong>Material:</strong> pregunta por el trineo y el SkiErg, que son lo más difícil de encontrar. El remo y los wall balls los tiene casi cualquier box.</li>
            <li><strong>Espacio:</strong> hacen falta unos metros libres para empujar el trineo y hacer zancadas con saco.</li>
            <li><strong>Clases:</strong> mejor si alguna sesión mezcla carrera y estaciones, como el día de la prueba.</li>
            <li><strong>Acceso suelto:</strong> si ya tienes gimnasio, pregunta si venden clases sueltas para ensayar solo el trineo.</li>
          </ul>
          <h2>Preguntas frecuentes</h2>
          <h3>¿Qué es un training club oficial de HYROX?</h3>
          <p>Un gimnasio con acuerdo con HYROX, con el material de las ocho estaciones y clases con el formato de la carrera. No hace falta entrenar en uno para competir.</p>
          <h3>¿Dónde hay más centros?</h3>
          <p>{CCAA.slice(0, 4).map(([k, n]) => `${k} (${n})`).join(", ")}, de los {TOTAL} que tenemos en el directorio.</p>
          <h3>¿Necesito un gimnasio especial para preparar una carrera híbrida?</h3>
          <p>No. Puedes correr en la calle y hacer la fuerza en cualquier gimnasio, y reservar algún día para un box con trineo antes de la prueba. El <Link href="/plan-entrenamiento-hyrox">plan gratis</Link> te organiza las semanas y en el <Link href="/calendario">calendario</Link> tienes las carreras.</p>
        </section>
        <p className="ctr-msg">¿Falta tu centro? <Link href="/contacto-organizadores">Añádelo gratis</Link>.</p>
      </main>

      <SiteFooter />
    </>
  );
}
