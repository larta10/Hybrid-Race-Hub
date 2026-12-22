import Head from "next/head";
import { useEffect } from "react";
import PageShell, { Breadcrumbs } from "../../components/PageShell";
import { SITE_URL, fitDesc, breadcrumbLd, ROBOTS_INDEX } from "../../lib/site";
import { fechaLarga } from "../../lib/dates";
import { fetchUpcomingRaces, todayISO, focusYear } from "../../lib/races-server";
import CENTROS from "../../lib/centros-entrenamiento.json";
import { HYBRID_CITIES } from "../../lib/hybrid-cities";
import { CENTER_CITIES, CENTER_CITY_BY_SLUG } from "../../lib/center-cities";
import { trackRegionView } from "../../lib/track";
import CentroCard from "../../components/CentroCard";
import RaceList from "../../components/RaceList";

import Link from "next/link";
export async function getStaticPaths() {
  return { paths: CENTER_CITIES.map(c => ({ params: { ciudad: c.slug } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const city = CENTER_CITY_BY_SLUG[params.ciudad];
  if (!city) return { notFound: true };
  const today = todayISO();
  const all = await fetchUpcomingRaces();
  const inProvince = city.province ? all.filter(r => r.provincia === city.province) : [];
  const inCcaa = city.ccaa ? all.filter(r => !inProvince.includes(r) && city.ccaa.includes(r.comunidad || "—")) : [];
  // Página de carreras de la zona: primero la ciudad, si no la comunidad
  const region =
    HYBRID_CITIES.find(h => h.kind === "ciudad" && (h.match.provincias || []).includes(city.province)) ||
    HYBRID_CITIES.find(h => h.cp.includes(city.cp)) || null;
  // Página de la comunidad (si existe): es la que enlaza el bloque de próximas carreras
  const ccaaRegion = HYBRID_CITIES.find(h => h.kind === "comunidad" && h.cp.includes(city.cp)) || region;
  const pick = r => ({ id: r.id, nombre: r.nombre, fecha_iso: r.fecha_iso, municipio: r.municipio || null, comunidad: r.comunidad || null, slug: r.slug || null,
    modalidad: r.modalidad || null, modalidad_id: r.modalidad_id || null, modalidad_parent: r.modalidad_parent || null, precio: r.precio || null, estado: r.estado || null });
  // Carreras que organiza el centro (campo "carreras" del JSON): solo las futuras, con su ficha
  const raceLinks = c => (c.carreras || []).map(s => all.find(r => r.slug === s)).filter(Boolean).map(r => ({ slug: r.slug, nombre: r.nombre, fecha_iso: r.fecha_iso }));
  const toCard = c => ({
    nombre: c.nombre, tipo: c.tipo || null, direccion: c.direccion || null, cp: c.codigo_postal || null, ciudad: c.ciudad || null,
    id: c.id, telefono: c.telefono || null, web: c.web || null, instagram: c.instagram || null, lat: c.lat ?? null, lng: c.lng ?? null,
    races: raceLinks(c),
  });
  // Los training clubs oficiales primero
  const centers = city.centers.map(toCard).sort((a, b) => (b.tipo === "HYROX") - (a.tipo === "HYROX"));
  // La ciudad con más centros de cada provincia recoge también los municipios de la provincia sin página propia
  // (en Madrid: Móstoles, Getafe, Alcorcón…)
  const pageCities = new Set(CENTER_CITIES.map(c => c.fullName));
  const isProvinceHub = CENTER_CITIES.find(c => c.cp === city.cp)?.slug === city.slug;
  const provinceCenters = !isProvinceHub || !city.cp ? [] : CENTROS
    .filter(c => String(c.codigo_postal || "").padStart(5, "0").startsWith(city.cp) && c.ciudad && !pageCities.has(c.ciudad) && c.ciudad !== city.fullName)
    .sort((a, b) => a.ciudad.localeCompare(b.ciudad, "es"))
    .map(toCard);
  const others = CENTER_CITIES.filter(c => c.slug !== city.slug && (c.cp === city.cp || (city.ccaa && c.ccaa === city.ccaa))).slice(0, 8)
    .map(c => ({ slug: c.slug, name: c.name, count: c.count }));
  return {
    props: {
      city: { slug: city.slug, name: city.name, fullName: city.fullName, province: city.province, ccaa: city.ccaa },
      centers, provinceCenters, year: focusYear(),
      // "Próximas carreras cerca de…": primero las de la provincia y luego el resto de la comunidad, 4 como mucho
      nearRaces: [...inProvince, ...inCcaa].slice(0, 4).map(pick),
      ccaaRegion: ccaaRegion ? { slug: ccaaRegion.slug, name: ccaaRegion.name } : null,
      others,
      generated: today,
    },
    revalidate: 3600,
  };
}

// Plantilla (auditoría 12/2026): "HYROX {Ciudad} {año}: dónde entrenar y próximas carreras", con recortes hasta 60 caracteres.
// Cubre las dos intenciones de "hyrox {ciudad}": entrenar y competir.
function cityTitle(name, year) {
  return [
    `HYROX ${name} ${year}: dónde entrenar y próximas carreras`,
    `HYROX ${name} ${year}: dónde entrenar y carreras`,
    `HYROX ${name} ${year}: dónde entrenar`,
    `HYROX ${name}: dónde entrenar`,
  ].find(t => t.length <= 60) || `HYROX ${name}`;
}

export default function CentrosCiudad(props) {
  const { city, centers, others, nearRaces = [], ccaaRegion = null, provinceCenters = [], year, generated } = props;
  const path = `/centros-entrenamiento/${city.slug}`;
  const url = `${SITE_URL}${path}`;
  const title = cityTitle(city.name, year);
  const h1 = `Dónde entrenar HYROX en ${city.name}`;
  const next = nearRaces[0];
  const zona = ccaaRegion?.name || city.ccaa || city.province || city.name;
  // Meta: número de centros + la próxima carrera de su comunidad (dato que cambia y da motivo para el clic)
  const n = centers.length;
  const desc = fitDesc(next ? [
    `${n} centros para entrenar HYROX en ${city.name}, con dirección, web y teléfono. Próxima carrera en ${zona}: ${next.nombre}, el ${fechaLarga(next.fecha_iso)}.`,
    `${n} centros para entrenar HYROX en ${city.name}, con dirección y teléfono. Próxima carrera en ${zona}: ${next.nombre}, el ${fechaLarga(next.fecha_iso)}.`,
    `${n} centros para entrenar HYROX en ${city.name}, con dirección y teléfono. Próxima carrera cerca: ${next.nombre}, el ${fechaLarga(next.fecha_iso)}.`,
    `${n} centros para entrenar HYROX en ${city.name}. Próxima carrera cerca: ${next.nombre}, el ${fechaLarga(next.fecha_iso)}.`,
    `${n} centros para entrenar HYROX en ${city.name}, con dirección, web y teléfono. Próxima carrera cerca: ${next.nombre}.`,
  ] : [
    `${n} centros para entrenar HYROX y carreras de obstáculos en ${city.name}, con dirección, web y teléfono, y las carreras híbridas con fecha más cercanas.`,
    `${n} centros para entrenar HYROX en ${city.name}, con dirección, web y teléfono.`,
  ]);
  const crumbs = [{ name: "Inicio", href: "/" }, { name: "Centros de entrenamiento", href: "/centros-entrenamiento" }, { name: city.name }];

  useEffect(() => { trackRegionView(`centros:${city.slug}`); }, [city.slug]);

  const schema = [
    breadcrumbLd(crumbs, url),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `Centros para entrenar HYROX y OCR en ${city.fullName}`,
      "numberOfItems": centers.length,
      "itemListElement": centers.map((c, i) => ({
        "@type": "ListItem", "position": i + 1,
        "item": {
          "@type": "SportsActivityLocation",
          "name": c.nombre,
          "address": {
            "@type": "PostalAddress",
            ...(c.direccion ? { "streetAddress": c.direccion.replace(/<[^>]+>/g, " ").trim() } : {}),
            "addressLocality": city.fullName,
            ...(c.cp ? { "postalCode": c.cp } : {}),
            ...(city.province ? { "addressRegion": city.province } : {}),
            "addressCountry": "ES",
          },
          ...(c.telefono ? { "telephone": c.telefono } : {}),
          ...(c.web ? { "url": c.web.startsWith("http") ? c.web : `https://${c.web}` } : {}),
          ...(c.lat != null && c.lng != null ? { "geo": { "@type": "GeoCoordinates", "latitude": c.lat, "longitude": c.lng } } : {}),
        },
      })),
    },
  ];

  return (
    <PageShell activePath="/centros-entrenamiento">
      <Head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={h1} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </Head>

      <article className="ctr">
        <Breadcrumbs items={crumbs} />
        <h1 className="ctr-h1">{h1}</h1>
        <p className="ctr-sub">{centers.length} centros en {city.fullName}{centers.filter(c => c.tipo === "HYROX").length ? `, ${centers.filter(c => c.tipo === "HYROX").length} training club oficial de HYROX${centers.filter(c => c.tipo === "HYROX").length > 1 ? "es" : ""}` : ""}. Llama antes de ir: no todos tienen trineo y SkiErg.</p>
        <ul className="cc-list">{centers.map(c => <CentroCard key={c.id || c.nombre} centro={c} city={city.slug} />)}</ul>
        {provinceCenters.length > 0 && (
          <section aria-labelledby="provincia">
            <h2 id="provincia" className="ctr-h2">Otros municipios de la provincia</h2>
            <ul className="cc-list">{provinceCenters.map(c => <CentroCard key={c.id || c.nombre} centro={c} city={city.slug} />)}</ul>
          </section>
        )}
        {nearRaces.length > 0 && (
          <section aria-labelledby="carreras">
            <h2 id="carreras" className="ctr-h2">Próximas carreras cerca</h2>
            <RaceList races={nearRaces} today={generated} />
          </section>
        )}
        <nav className="chip-nav" aria-label="Más zonas">
          {others.length > 0 && <><h2>Otras ciudades cerca</h2>
            <ul>{others.map(o => <li key={o.slug}><Link href={`/centros-entrenamiento/${o.slug}`}>{o.name}<span>{o.count}</span></Link></li>)}</ul></>}
          <h2>Más</h2>
          <ul>
            {ccaaRegion && <li><Link href={`/carreras-hibridas/${ccaaRegion.slug}`}>Carreras en {ccaaRegion.name}</Link></li>}
            <li><Link href="/centros-entrenamiento">Todos los centros</Link></li>
            <li><Link href="/plan-entrenamiento-hyrox">Plan gratis</Link></li>
          </ul>
        </nav>
        <p className="ctr-msg">¿Falta tu centro o hay un dato mal? <Link href="/contacto-organizadores">Escríbenos</Link>.</p>
      </article>
    </PageShell>
  );
}
