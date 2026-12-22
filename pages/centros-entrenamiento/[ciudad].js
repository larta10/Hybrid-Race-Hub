import Head from "next/head";
import { useEffect } from "react";
import PageShell, { Breadcrumbs } from "../../components/PageShell";
import { SITE_URL, fitDesc, breadcrumbLd, ROBOTS_INDEX } from "../../lib/site";
import { fechaLarga } from "../../lib/dates";
import { fetchUpcomingRaces, todayISO, dateParts, focusYear } from "../../lib/races-server";
import CENTROS from "../../lib/centros-entrenamiento.json";
import { HYBRID_CITIES } from "../../lib/hybrid-cities";
import { CENTER_CITIES, CENTER_CITY_BY_SLUG } from "../../lib/center-cities";
import { trackRegionView, trackCenterOutbound } from "../../lib/track";

import Link from "next/link";
// Frases propias de las ciudades con más búsquedas. El resto de la intro sale de los datos.
const CITY_NOTES = {
  madrid: "En Madrid casi todos los barrios tienen algún box, pero los que tienen trineo con pista larga y SkiErg son menos de los que parece: si preparas HYROX, pregunta por esas dos cosas antes de apuntarte.",
  barcelona: "Barcelona es la ciudad con más centros del directorio, y la HYROX de la temporada se corre al lado, en L'Hospitalet de Llobregat. Si vas a competir allí, entrena el trineo sobre moqueta: es el suelo que vas a encontrar.",
  valencia: "En Valencia se puede entrenar al aire libre casi todo el año; el cauce del Turia es el sitio de siempre para meter los kilómetros entre estación y estación.",
  sevilla: "En Sevilla el calor manda de junio a septiembre: si preparas una carrera de primavera u otoño, mira que el box tenga buena ventilación o turnos a primera hora.",
  "pozuelo-de-alarcon": "Pozuelo tiene pocos centros, pero a veinte minutos tienes toda la oferta de Madrid capital y de Las Rozas, que también aparecen en el directorio.",
  reus: "Reus comparte zona con Tarragona y Valls: entre las tres ciudades es más fácil encontrar trineo y remo sin tener que ir hasta Barcelona.",
  palma: "Para entrenar en montaña desde Palma, la Serra de Tramuntana queda a media hora en coche: piedra, desnivel y senderos técnicos, justo lo que pide una OCR.",
  murcia: "En Murcia el clima seco permite entrenar fuera casi todo el año. Para las estaciones con peso, busca box con trineo: no todos lo tienen.",
  alicante: "La provincia de Alicante es de las que más carreras híbridas tiene en el calendario, entre DEKA y carreras de obstáculos, así que puedes encadenar varias sin salir de casa.",
  malaga: "En la provincia de Málaga hay HYROX y DEKA en el calendario de 2027, además de competiciones de box, así que se puede competir sin salir de la Costa del Sol.",
  zaragoza: "Zaragoza cierra el circuito Hyatlón de la Federación Española de Triatlón: el H8 vuelve del 12 al 14 de noviembre de 2027.",
  bilbao: "Desde Bilbao, la HYROX de la temporada queda a un paso, en Barakaldo, y los montes de alrededor, como el Pagasarri, dan desnivel de sobra para preparar una OCR.",
  vigo: "Vigo es la ciudad gallega con más actividad híbrida: el IFEVI acogió el Hybrid Day en diciembre de 2026 y recibe el DEKA del 26 y 27 de junio de 2027.",
};

// Las cuatro ciudades que más tiran en Search Console: un texto propio más largo, sin fechas
// (las fechas salen de los datos y se actualizan solas).
const CITY_EXTRA = {
  madrid: [
    "Para los kilómetros de carrera, Madrid Río, el Retiro y la Casa de Campo son los sitios donde más grupos de box quedan a correr; la Casa de Campo, además, tiene cuestas de tierra que vienen bien para una OCR. Si vives al norte, el Monte de El Pardo y la sierra quedan a media hora para tiradas con desnivel.",
    "La Comunidad de Madrid es la que más carreras híbridas tiene en nuestro calendario: HYROX en IFEMA, DEKA, Spartan Race en la sierra y ligas de box en municipios como Pinto o Majadahonda. Abajo tienes las próximas con fecha y su ficha, y todas juntas en la página de carreras híbridas en Madrid.",
  ],
  barcelona: [
    "Para correr, el paseo marítimo y la carretera de les Aigües, en Collserola, son los dos clásicos: llano junto al mar para series de 1 km y pista de tierra con desnivel suave para el fondo. Si preparas una OCR de montaña, Collserola y el Garraf tienen bajadas técnicas que conviene conocer antes de la carrera.",
    "El área de Barcelona tiene HYROX, DEKA y carreras de obstáculos en el calendario, y muchos boxes del Baix Llobregat y el Maresme quedan a pocos minutos en Rodalies. Si no encuentras trineo en tu barrio, mira también Sabadell o Mataró en la lista de ciudades cercanas.",
  ],
  valencia: [
    "El jardín del Turia, de nueve kilómetros, permite hacer series de 1 km sin cruzar un semáforo, y la playa de la Malvarrosa sirve para trabajar fuerza de piernas sobre arena. Para desnivel, la Calderona y la sierra de Chiva quedan a menos de una hora.",
    "La provincia de Valencia tiene DEKA y carreras de obstáculos en el calendario, y Alicante y Castellón suman más. Si en tu zona no hay box con trineo, mira las otras ciudades de la provincia en la lista de abajo.",
  ],
  sevilla: [
    "Para correr, el parque del Alamillo y las orillas del Guadalquivir son llanos y tienen sombra en parte del recorrido; para cuestas hay que salir hacia el Aljarafe o la Sierra Norte. En verano, casi todos los boxes adelantan los turnos: si entrenas por la tarde, confirma que tienen climatización.",
    "Sevilla tiene competiciones de carrera híbrida propias en el calendario, y Málaga, Cádiz y Granada suman HYROX, DEKA y carreras de obstáculos a pocas horas. Si buscas una OCR cerca, mira también la página de Andalucía.",
  ],
};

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
  const pick = r => ({ nombre: r.nombre, fecha_iso: r.fecha_iso, municipio: r.municipio || null, url: r.url || null, modalidad: r.modalidad || null, slug: r.slug || null });
  // Carreras que organiza el centro (campo "carreras" del JSON): solo las futuras, con su ficha
  const raceLinks = c => (c.carreras || []).map(s => all.find(r => r.slug === s)).filter(Boolean).map(r => ({ slug: r.slug, nombre: r.nombre, fecha_iso: r.fecha_iso }));
  const toCard = c => ({
    nombre: c.nombre, tipo: c.tipo || null, direccion: c.direccion || null, cp: c.codigo_postal || null, ciudad: c.ciudad || null,
    telefono: c.telefono || null, web: c.web || null, instagram: c.instagram || null, lat: c.lat ?? null, lng: c.lng ?? null,
    races: raceLinks(c),
  });
  const centers = city.centers.map(toCard);
  // La ciudad con más centros de cada provincia recoge también los municipios de la provincia sin página propia
  // (en Madrid: Móstoles, Getafe, Alcorcón…)
  const pageCities = new Set(CENTER_CITIES.map(c => c.fullName));
  const isProvinceHub = CENTER_CITIES.find(c => c.cp === city.cp)?.slug === city.slug;
  const provinceCenters = !isProvinceHub || !city.cp ? [] : CENTROS
    .filter(c => String(c.codigo_postal || "").padStart(5, "0").startsWith(city.cp) && c.ciudad && !pageCities.has(c.ciudad) && c.ciudad !== city.fullName)
    .sort((a, b) => a.ciudad.localeCompare(b.ciudad, "es"))
    .map(toCard);
  const types = {};
  centers.forEach(c => { if (c.tipo) types[c.tipo] = (types[c.tipo] || 0) + 1; });
  const others = CENTER_CITIES.filter(c => c.slug !== city.slug && (c.cp === city.cp || (city.ccaa && c.ccaa === city.ccaa))).slice(0, 8)
    .map(c => ({ slug: c.slug, name: c.name, count: c.count }));
  return {
    props: {
      city: { slug: city.slug, name: city.name, fullName: city.fullName, province: city.province, ccaa: city.ccaa },
      centers, types, provinceCenters, year: focusYear(),
      provinceRaces: inProvince.slice(0, 10).map(pick),
      // Reparto por código postal (los datos no traen barrio; el código postal es lo más fino que hay)
      byCp: centers.length >= 10 ? Object.entries(centers.reduce((m, c) => { if (c.cp) m[c.cp] = (m[c.cp] || 0) + 1; return m; }, {})).sort((a, b) => a[0].localeCompare(b[0])) : [],
      provinceCount: inProvince.length,
      ccaaRaces: inProvince.length ? [] : inCcaa.slice(0, 3).map(pick),
      // "Próximas carreras cerca de…": primero las de la provincia y luego el resto de la comunidad, 4 como mucho
      nearRaces: [...inProvince, ...inCcaa].slice(0, 4).map(pick),
      ccaaRegion: ccaaRegion ? { slug: ccaaRegion.slug, name: ccaaRegion.name } : null,
      region: region ? { slug: region.slug, name: region.name } : null,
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

const joinEs = arr => (arr.length > 1 ? `${arr.slice(0, -1).join(", ")} y ${arr[arr.length - 1]}` : arr.join(""));

function cityFaqs({ city, centers, nearRaces, ccaaRegion }) {
  const n = centers.length;
  const hyrox = centers.filter(c => c.tipo === "HYROX").map(c => c.nombre);
  const next = nearRaces[0];
  return [
    {
      q: `¿Dónde entrenar HYROX en ${city.name}?`,
      a: `Tenemos ${n} centros en ${city.fullName}${hyrox.length ? `; los que se presentan como centro HYROX son ${joinEs(hyrox.slice(0, 4))}` : ""}. Antes de apuntarte, pregunta si tienen trineo con pista larga, SkiErg y remo, y si te dejan usarlos fuera de clase.`,
    },
    {
      q: `¿Cuál es la próxima carrera híbrida cerca de ${city.name}?`,
      a: next
        ? `${next.nombre}, el ${fechaLarga(next.fecha_iso)}${next.municipio ? ` en ${next.municipio}` : ""}.${nearRaces.length > 1 ? ` Después vienen ${joinEs(nearRaces.slice(1).map(r => r.nombre))}.` : ""}`
        : "Ahora mismo no hay ninguna con fecha en la zona. Las tienes todas en el calendario de carreras híbridas de España.",
    },
    {
      q: `¿Hay HYROX en ${city.name}?`,
      a: `Las HYROX con fecha en España en 2027 son Bilbao (Barakaldo), Madrid y Málaga; Barcelona y Valencia aún no han publicado fecha. Si no hay HYROX en ${city.name}, ${ccaaRegion ? `en carreras híbridas en ${ccaaRegion.name} tienes` : "en el calendario tienes"} DEKA, Hyatlón, HURBAX y otras pruebas que se preparan igual.`,
    },
  ];
}

function CenterItem({ c, city }) {
  return (
    <li>
      <span className="center-name">{c.nombre}</span>
      <span className="center-meta">{[c.tipo, c.direccion && c.direccion.replace(/<[^>]+>/g, " "), c.cp, c.ciudad !== city.fullName ? c.ciudad : null].filter(Boolean).join(" · ")}</span>
      {c.races?.map(r => <span key={r.slug} className="center-meta">Organiza <a href={`/carreras/${r.slug}`}>{r.nombre}</a> ({fechaLarga(r.fecha_iso)})</span>)}
      {c.web && <a href={c.web.startsWith("http") ? c.web : `https://${c.web}`} target="_blank" rel="nofollow noopener noreferrer" onClick={() => trackCenterOutbound({ center: c.nombre, city: city.slug, link_type: "web" })}>Web</a>}
      {c.instagram && <a href={c.instagram} target="_blank" rel="nofollow noopener noreferrer" onClick={() => trackCenterOutbound({ center: c.nombre, city: city.slug, link_type: "instagram" })}>Instagram</a>}
      {c.telefono && <a href={`tel:${c.telefono.replace(/[\s-]/g, "")}`} onClick={() => trackCenterOutbound({ center: c.nombre, city: city.slug, link_type: "telefono" })}>Llamar</a>}
    </li>
  );
}

function RacesBlock({ city, nearRaces, ccaaRegion, region }) {
  return (
    <>
      <h2 id="carreras">Próximas carreras cerca de {city.name}</h2>
      {nearRaces.length > 0 ? (
        <ul className="plain-list">
          {nearRaces.map((r, i) => (
            <li key={i}>{r.slug ? <a href={`/carreras/${r.slug}`}><strong>{r.nombre}</strong></a> : <strong>{r.nombre}</strong>} · {dateParts(r.fecha_iso)?.long}{r.municipio ? ` · ${r.municipio}` : ""}</li>
          ))}
        </ul>
      ) : (
        <p>No hay carreras con fecha en la zona ahora mismo.</p>
      )}
      <p>
        {ccaaRegion
          ? <>Todas las fechas de la zona, con precio e inscripción, en <a href={`/carreras-hibridas/${ccaaRegion.slug}`}>carreras híbridas en {ccaaRegion.name}</a>{region && region.slug !== ccaaRegion.slug ? <> y en <a href={`/carreras-hibridas/${region.slug}`}>carreras híbridas en {region.name}</a></> : null}. El resto de España, en el <Link href="/calendario">calendario</Link>.</>
          : <>Fechas, precios e inscripción en el <Link href="/calendario">calendario de carreras híbridas de España</Link>.</>}
        {" "}Para preparar la primera, hazte el <Link href="/plan-entrenamiento-hyrox">plan de entrenamiento HYROX gratis</Link>.
      </p>
    </>
  );
}

function intro({ city, centers, types, provinceRaces, provinceCount, ccaaRaces }) {
  const n = centers.length;
  const typeList = Object.entries(types).sort((a, b) => b[1] - a[1]).map(([t, k]) => `${k} de ${t === "Multidisciplinar" ? "entrenamiento multidisciplinar" : t === "Funcional" ? "entrenamiento funcional" : t}`);
  const parts = [];
  parts.push(`Tenemos ${n} centros en ${city.fullName} donde se puede preparar una HYROX o una carrera de obstáculos${typeList.length ? `: ${joinEs(typeList)}` : ""}.`);
  if (provinceRaces.length) {
    const r = provinceRaces[0];
    parts.push(`La próxima carrera híbrida en la provincia de ${city.province} es ${r.nombre}, el ${fechaLarga(r.fecha_iso)}${r.municipio && r.municipio !== city.fullName ? ` en ${r.municipio}` : ""}${provinceCount > 1 ? `, y hay ${provinceCount - 1} más en el calendario` : ""}.`);
  } else if (ccaaRaces.length) {
    parts.push(`En la provincia de ${city.province} no hay ahora carreras con fecha, pero en ${city.ccaa} tienes ${ccaaRaces.map(r => `${r.nombre} (${fechaLarga(r.fecha_iso)})`).join(" y ")}.`);
  } else {
    parts.push(`Ahora mismo no hay carreras híbridas con fecha en la provincia de ${city.province || city.fullName}; tienes todas las de España en el calendario.`);
  }
  return parts.join(" ");
}

export default function CentrosCiudad(props) {
  const { city, centers, provinceRaces, region, others, generated, byCp = [], nearRaces = [], ccaaRegion = null, provinceCenters = [], year } = props;
  const path = `/centros-entrenamiento/${city.slug}`;
  const url = `${SITE_URL}${path}`;
  const title = cityTitle(city.name, year);
  const faqs = cityFaqs({ city, centers, nearRaces, ccaaRegion });
  const h1 = `Dónde entrenar HYROX en ${city.name}`;
  const next = nearRaces[0];
  const zona = ccaaRegion?.name || city.ccaa || city.province || city.name;
  const lead = intro(props);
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
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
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

      <article className="guide city-page">
        <div className="guide-head">
          <Breadcrumbs items={crumbs} />
          <p className="section-label">Centros de entrenamiento · {city.province || city.fullName}</p>
          <h1 className="guide-title">{h1}</h1>
          <p className="guide-updated">{centers.length} centros · Actualizado: <time dateTime={generated}>{fechaLarga(generated)}</time></p>
        </div>

        <div className="guide-body">
          <p className="city-summary"><strong>{centers.length} centros en {city.fullName}</strong>{provinceCenters.length ? ` y ${provinceCenters.length} más en otros municipios de la provincia` : ""} · {nearRaces.length ? `${nearRaces.length} ${nearRaces.length === 1 ? "carrera" : "carreras"} con fecha cerca` : "sin carreras con fecha cerca ahora"}</p>
          <p className="guide-lead">{lead}</p>
          <RacesBlock city={city} nearRaces={nearRaces} ccaaRegion={ccaaRegion} region={region} />
          {CITY_NOTES[city.slug] && <p>{CITY_NOTES[city.slug]}</p>}
          {(CITY_EXTRA[city.slug] || []).map((p, i) => <p key={i}>{p}</p>)}
          <p>
            Antes de ir, llama: lo que más cuesta encontrar es trineo con pista suficiente, SkiErg y remo, que son tres de las ocho estaciones de HYROX.
            Si vas a una carrera de obstáculos, pregunta también por rig con cuerda y barras para trabajar el agarre.
          </p>

          <h2 id="elegir">Qué mirar al elegir box para HYROX u OCR</h2>
          <p>
            Para HYROX, que haya trineo con pista de al menos 12 metros, SkiErg, remo y balones de wall ball, y que te dejen usarlos fuera de clase.
            Para una carrera de obstáculos importa más el rig: barras, anillas y cuerda para trabajar el agarre, y espacio para burpees y arrastres.
            Pregunta también si hacen sesiones específicas de carrera híbrida o grupos que entrenan juntos para una prueba concreta.
          </p>

          <h2 id="centros">Gimnasios y boxes en {city.fullName}</h2>
          <ul className="center-list">
            {centers.map((c, i) => <CenterItem key={i} c={c} city={city} />)}
          </ul>
          {byCp.length > 0 && (
            <>
              <h3 id="zonas">Por zona (código postal)</h3>
              <p className="center-cps">
                {byCp.map(([cp, n], i) => <span key={cp}>{i > 0 && " · "}{cp}: {n} {n === 1 ? "centro" : "centros"}</span>)}
              </p>
            </>
          )}
          {provinceCenters.length > 0 && (
            <>
              <h2 id="provincia">Otros municipios de la provincia de {city.province}</h2>
              <p>Centros en localidades que aún no tienen página propia{city.slug === "madrid" ? ", como los de la zona sur (Móstoles, Getafe, Alcorcón…)" : ""}.</p>
              <ul className="center-list">
                {provinceCenters.map((c, i) => <CenterItem key={i} c={c} city={city} />)}
              </ul>
            </>
          )}
          <p>¿Falta tu centro o hay un dato mal? <Link href="/contacto-organizadores">Escríbenos</Link> y lo corregimos.</p>

          <h2 id="faq">Preguntas frecuentes</h2>
          <dl className="faq-list">
            {faqs.map((f, i) => <div key={i}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}
          </dl>

          {others.length > 0 && (
            <>
              <h2 id="otras">Otras ciudades cerca</h2>
              <ul className="city-links city-links--inline">
                {others.map(o => (
                  <li key={o.slug}><a href={`/centros-entrenamiento/${o.slug}`}>{o.name}<span className="city-count">{o.count} centros</span></a></li>
                ))}
              </ul>
            </>
          )}
          <p><Link href="/centros-entrenamiento">Ver el directorio completo de centros en España →</Link></p>
        </div>
      </article>
    </PageShell>
  );
}
