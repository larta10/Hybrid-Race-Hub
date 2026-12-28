/* Ficha de cada carrera: /carreras/<nombre-ciudad-año>. Datos de Supabase (más los eventos comprobados a mano),
   regenerada cada hora. Las carreras pasadas siguen vivas con aviso y, a los 60 días, llevan noindex. */
import Head from "next/head";
import { useState } from "react";
import PageShell, { Breadcrumbs } from "../../components/PageShell";
import { SITE_URL, pageTitle, fitDesc, breadcrumbLd, ROBOTS_INDEX, ROBOTS_NOINDEX } from "../../lib/site";
import { fetchAllRaces, todayISO, raceEndDate, raceEventSchema, raceOrganizer, modalityLabel } from "../../lib/races-server";
import { raceStatus, racePrice, raceDisplayName } from "../../lib/race-ui";
import { raceSlug } from "../../lib/race-slug";
import { fechaLarga, rangoFechas } from "../../lib/dates";
import { modalityOf, hubModalities } from "../../lib/modalities";
import { HYBRID_CITIES, raceMatchesCity } from "../../lib/hybrid-cities";
import { CENTER_CITIES, CENTER_CITY_BY_SLUG } from "../../lib/center-cities";
import { downloadIcs, onOrganizerClick } from "../../lib/race-actions";
import { isTeamRace } from "../../lib/partners";
import { planHrefForRace } from "../../lib/plan/from-race.js";
import { weeksUntil } from "../../lib/plan/dates.js";
import RACE_REDIRECTS from "../../lib/race-redirects.json";
import RaceList from "../../components/RaceList";
import Image from "next/image";
import { photoForModality } from "../../lib/site-photos";
import { BUSCAR_PAREJA, trackPartnerClick } from "../../lib/partners";

import Link from "next/link";
// Las ediciones celebradas siguen indexables un año (con aviso y pruebas parecidas); las que tienen
// la siguiente edición publicada llevan 301 (lib/race-redirects.json) y no llegan aquí.
const NOINDEX_AFTER_DAYS = 365;
const PREBUILD_PAST_DAYS = 60;
const addDays = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export async function getStaticPaths() {
  const all = await fetchAllRaces();
  const from = addDays(todayISO(), -PREBUILD_PAST_DAYS);
  // Se generan en el build las futuras y las recientes; el resto, la primera vez que alguien las pide
  return { paths: all.filter(r => (raceEndDate(r) || "") >= from && !RACE_REDIRECTS[r.slug]).map(r => ({ params: { slug: r.slug } })), fallback: "blocking" };
}

/** Región de la ficha: la página de ciudad si existe; si no, la de la comunidad */
function regionsFor(r) {
  const m = HYBRID_CITIES.filter(c => raceMatchesCity(r, c));
  return [...m.filter(c => c.kind === "ciudad"), ...m.filter(c => c.kind === "comunidad")].map(c => ({ slug: c.slug, name: c.name, en: c.en || `en ${c.name}` }));
}

const lite = r => ({
  slug: r.slug, nombre: r.nombre, fecha_iso: r.fecha_iso, municipio: r.municipio || null, provincia: r.provincia || null,
  comunidad: r.comunidad || null, modalidad: r.modalidad || null, modalidad_id: r.modalidad_id || null, modalidad_parent: r.modalidad_parent || null,
  precio: r.precio || null, estado: r.estado || null, ubicacion: r.ubicacion || null, id: r.id,
});

export async function getStaticProps({ params }) {
  const all = await fetchAllRaces();
  if (RACE_REDIRECTS[params.slug]) return { redirect: { destination: `/carreras/${RACE_REDIRECTS[params.slug]}`, statusCode: 301 } };
  const race = all.find(r => r.slug === params.slug);
  if (!race) return { notFound: true, revalidate: 3600 };
  const today = todayISO();
  const end = raceEndDate(race);
  const past = end < today;
  const modRaw = modalityOf(race);
  // El hub de la modalidad solo se enlaza si existe (HYROX siempre; el resto con 3 o más carreras futuras)
  const hubOk = hubModalities(all.filter(r => raceEndDate(r) >= today)).some(m => m.slug === modRaw.slug);
  const mod = hubOk ? modRaw : { ...modRaw, hub: "/calendario", hubLabel: "Calendario de carreras híbridas" };
  const upcoming = all.filter(r => raceEndDate(r) >= today && r.slug !== race.slug).sort((a, b) => a.fecha_iso.localeCompare(b.fecha_iso));
  const regions = regionsFor(race);
  const sameMod = upcoming.filter(r => modalityOf(r).slug === mod.slug).slice(0, 4);
  const ccaaPage = regions.find(c => HYBRID_CITIES.find(h => h.slug === c.slug)?.kind === "comunidad") || regions[0] || null;
  // Próxima edición: misma modalidad y mismo municipio, o mismo nombre sin el año
  const base = s => String(s || "").replace(/\b20\d\d\b|\([^)]*\)/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const nextEdition = past ? upcoming.find(r => base(r.nombre) === base(race.nombre) || (modalityOf(r).slug === mod.slug && r.municipio && r.municipio === race.municipio)) : null;
  // Centros para prepararla: ciudades de la misma provincia
  // (primero la ciudad de la propia carrera, si tiene página de centros)
  const sameCity = c => !!race.municipio && [c.name, c.fullName].includes(race.municipio);
  const centerCities = CENTER_CITIES.filter(c => race.provincia && c.province === race.provincia)
    .sort((a, b) => sameCity(b) - sameCity(a)).slice(0, 4);
  // Dos ediciones de la misma prueba en el mismo año (p. ej. HYROX Barcelona de mayo y de noviembre): la que lleva
  // el id en el slug suma el mes al H1 y al title para que no se dupliquen.
  const twin = race.slug !== raceSlug(race) && all.some(o => o !== race && o.slug === raceSlug(race));
  const edition = twin ? ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][Number(race.fecha_iso.slice(5, 7)) - 1] : null;
  // Edición celebrada: 3-4 pruebas futuras parecidas (misma modalidad y, si faltan, misma comunidad)
  const similar = past ? [...sameMod, ...upcoming.filter(r => race.comunidad && r.comunidad === race.comunidad && !sameMod.includes(r))].slice(0, 4) : [];
  const weeksLeft = past ? null : weeksUntil(race.fecha_iso, today);
  return {
    props: {
      mapHref: mapsHref(race),
      race: { ...lite(race), url: race.url || null, formato: race.formato || null, distancia: race.distancia || null, notas: race.notas || null, fecha_fin_iso: end },
      past,
      edition,
      teamRace: isTeamRace(race),
      noindex: addDays(end, NOINDEX_AFTER_DAYS) < today,
      schema: raceEventSchema(race, SITE_URL, { allowPast: true }),
      similar: similar.map(lite),
      isHyrox: /^hyrox/i.test(race.nombre || ""),
      organizer: raceOrganizer(race),
      mod: { slug: mod.slug, name: mod.name, about: mod.about, guide: mod.guide, ranking: mod.ranking, hub: mod.hub, hubLabel: mod.hubLabel },
      regions,
      sameMod: sameMod.map(lite),
      ccaaPage,
      nextEdition: nextEdition ? lite(nextEdition) : null,
      centerCities: centerCities.map(c => ({ slug: c.slug, name: c.name, count: c.count })),
      generated: today,
      today,
      // Semanas completas hasta la carrera, para el botón del plan
      weeksLeft,
    },
    revalidate: 3600,
  };
}

/** Búsqueda de la sede en Google Maps */
function mapsHref(race) {
  const q = [race.ubicacion, race.municipio, race.provincia, "España"].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function MiniList({ races }) {
  return (
    <ul className="plain-list">
      {races.map(r => (
        <li key={r.slug}><a href={`/carreras/${r.slug}`}><strong>{r.nombre}</strong></a> · {fechaLarga(r.fecha_iso)}{r.municipio ? ` · ${r.municipio}` : ""}</li>
      ))}
    </ul>
  );
}

function Actions({ race, url, mapHref }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const text = `${race.nombre} · ${fechaLarga(race.fecha_iso)}`;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "race_share", race_name: race.nombre });
    try { if (navigator.share) { await navigator.share({ title: race.nombre, text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }
  return (
    <div className="race-acts">
      <button type="button" className="btn-line" onClick={() => downloadIcs(race, url)}>Guardar fecha</button>
      <button type="button" className="btn-line" onClick={share}>{copied ? "Copiado" : "Compartir"}</button>
      <a className="btn-line" href={mapHref} target="_blank" rel="nofollow noopener noreferrer">Mapa</a>
    </div>
  );
}

const MES_CORTO = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
/** Fechas cortas para el title: "12-13 dic", "28 nov", "30 oct-1 nov". */
function shortDates(a, b) {
  if (!a) return "";
  const d = iso => Number(iso.slice(8, 10)), m = iso => MES_CORTO[Number(iso.slice(5, 7)) - 1];
  if (!b || b === a) return `${d(a)} ${m(a)}`;
  return a.slice(0, 7) === b.slice(0, 7) ? `${d(a)}-${d(b)} ${m(a)}` : `${d(a)} ${m(a)}-${d(b)} ${m(b)}`;
}

export default function Ficha({ mapHref = null, race, past, edition = null, teamRace, noindex, schema, organizer, mod, regions, sameMod, ccaaPage = null, nextEdition, centerCities, weeksLeft, similar = [], isHyrox = false, today = null }) {
  const photo = photoForModality(modalityLabel(race));
  const path = `/carreras/${race.slug}`;
  const url = `${SITE_URL}${path}`;
  const h1 = raceDisplayName(race) + (edition ? ` (${edition})` : "");
  const status = raceStatus(race);
  const price = racePrice(race);
  const when = rangoFechas(race.fecha_iso, race.fecha_fin_iso);
  const place = [race.ubicacion, race.municipio, race.provincia].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
  const region = regions[0] || null;
  const crumbs = [
    { name: "Inicio", href: "/" },
    { name: "Calendario", href: "/calendario" },
    ...(region ? [{ name: region.name, href: `/carreras-hibridas/${region.slug}` }] : []),
    { name: h1 },
  ];
  // Plantilla de meta (auditoría 12/2026): fecha, ciudad y precio reales primero, y un beneficio concreto (plan gratis)
  const enCity = race.municipio ? ` en ${race.municipio}` : "";
  const priceTxt = price ? ` ${price}.` : "";
  const templated = past ? [] : [
    `${h1}: ${when}${enCity}.${priceTxt} Enlace a la inscripción oficial, plan de entrenamiento gratis hasta el día de la prueba y dónde entrenar cerca.`,
    `${h1}: ${when}${enCity}.${priceTxt} Inscripción oficial, plan de entrenamiento gratis hasta la fecha y dónde entrenar cerca.`,
    `${h1}: ${when}${enCity}.${priceTxt} Inscripción oficial, plan de entrenamiento gratis y dónde entrenar.`,
    `${h1}: ${when}${enCity}.${priceTxt} Inscripción oficial y plan gratis.`,
  ];
  // La plantilla (con fecha, ciudad y precio) manda siempre que quepa en 155; si no, las descripciones de antes
  const fitsTemplate = templated.filter(s => s.replace(/\s+/g, " ").length <= 155);
  const pastDesc = [
    `${h1} se celebró: ${when}${enCity}. ${nextEdition ? `Próxima edición: ${nextEdition.nombre}, ${fechaLarga(nextEdition.fecha_iso)}.` : "Web de la prueba y carreras parecidas que ya tienen fecha en el calendario."}`,
    `${h1} se celebró: ${when}. Web de la prueba y próximas carreras parecidas con fecha.`,
    `${h1}: edición ya celebrada. Web de la prueba y próximas carreras.`,
  ];
  const desc = past ? fitDesc(pastDesc) : fitsTemplate.length ? fitDesc(fitsTemplate) : fitDesc([
    `${h1}: ${when}${race.municipio ? ` en ${race.municipio}` : ""}. ${modalityLabel(race)}${race.formato ? `, ${race.formato.toLowerCase()}` : ""}${price ? `, ${price.toLowerCase()}` : ""}. Inscripción oficial, cómo prepararla y dónde entrenar.`,
    `${h1}: ${when}${race.municipio ? ` en ${race.municipio}` : ""}. Fecha, sede, precio, estado de la inscripción y enlace oficial, y dónde entrenar cerca.`,
    `${h1}, ${when}${race.municipio ? ` en ${race.municipio}` : ""}: sede, formato, precio, estado de la inscripción, enlace oficial, cómo prepararla y dónde entrenar cerca.`,
    `${h1}, ${when}: sede, formato, precio, estado de la inscripción, enlace a la web oficial, cómo prepararla y centros donde entrenar cerca.`,
    `${h1}, ${when}: sede, precio, estado de la inscripción, enlace oficial, cómo prepararla y dónde entrenar cerca.`,
    `${h1}, ${when}: sede, precio, inscripción oficial, cómo prepararla y dónde entrenar cerca.`,
    `${h1}: ${when}. Fecha, sede, precio, inscripción oficial y dónde entrenar.`,
  ]);
  const ld = [breadcrumbLd(crumbs, url), ...(schema ? [{ "@context": "https://schema.org", ...schema }] : [])];
  const ogImg = `${SITE_URL}/og?title=${encodeURIComponent(h1)}&cat=${encodeURIComponent(modalityLabel(race))}`;

  return (
    <PageShell activePath="/calendario">
      <Head>
        {/* Plantilla de title (auditoría 12/2026): "{Nombre} {año}: fecha, precio e inscripción", con recortes si no cabe en 60 */}
        <title>{pageTitle((past ? [
          // Edición celebrada: no se promete inscripción ni precio
          `${h1}: web oficial y próximas carreras`, `${h1}: próximas carreras`, h1,
        ] : [
          `${h1}: fecha, precio e inscripción`, `${h1}: fecha e inscripción`,
          `${h1}: ${shortDates(race.fecha_iso, race.fecha_fin_iso)} e inscripción`, `${h1}: inscripción`, h1,
        ]).find(t => t.length <= 60) || h1)}</title>
        <meta name="description" content={desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={h1} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={ogImg} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </Head>

      <article className="race2">
        <div className="race2-photo">
          <Image src={photo.d} alt={photo.alt} fill priority sizes="(max-width: 720px) 100vw, 1200px" quality={55} className="race2-img" />
        </div>
        <div className="race2-body">
          <Breadcrumbs items={crumbs} />
          <h1 className="race2-title">{h1}</h1>

          {past && (
            <div className="race-past" role="status">
              <p><strong>Esta edición ya se celebró</strong> ({when}).{" "}
                {nextEdition
                  ? <>La próxima: <Link href={`/carreras/${nextEdition.slug}`}>{nextEdition.nombre}</Link>.</>
                  : <>Aún no hay fecha de la siguiente.</>}
              </p>
              {race.url && !/carrerasocr\.com\/?$/.test(race.url) && <p>¿Buscas resultados o fotos? Los publica la organización, no nosotros: <a href={race.url} target="_blank" rel="nofollow noopener noreferrer">web de la prueba</a>.</p>}
              {similar.length > 0 && <RaceList races={similar.slice(0, 3)} today={today} showRegion />}
            </div>
          )}

          <dl className="race2-facts">
            <div><dt>Fecha</dt><dd><time dateTime={race.fecha_iso}>{when.charAt(0).toUpperCase() + when.slice(1)}</time></dd></div>
            {place && <div><dt>Lugar</dt><dd>{place}</dd></div>}
            <div><dt>Precio</dt><dd>{price || "Precio en la web oficial"}</dd></div>
            <div><dt>Formato</dt><dd>{[mod.slug ? mod.name : modalityLabel(race), race.distancia, race.formato].filter(Boolean).join(" · ")}</dd></div>
            {!past && status.key !== "abierta" && <div><dt>Inscripción</dt><dd>{status.label}</dd></div>}
          </dl>

          {!past && (race.url
            ? <a className="btn-solid race2-cta" href={race.url} target="_blank" rel="nofollow noopener noreferrer" onClick={() => onOrganizerClick(race)}>
                {status.key === "por_confirmar" ? "Ver la web del organizador" : "Inscribirme en la web oficial"}</a>
            : <p className="race2-cta-off">Sin web oficial publicada todavía.</p>)}
          {!past && <Actions race={race} url={url} mapHref={mapHref} />}

          {race.notas && <p className="race-notes">{race.notas}</p>}
          {organizer && <p className="race2-org">Organiza: <a href={organizer.url} target="_blank" rel="nofollow noopener noreferrer">{organizer.name}</a></p>}

          {!past && (
            <p className="race2-plan">
              <span>{weeksLeft != null && weeksLeft >= 1 ? `Plan gratis: ${weeksLeft} semanas hasta la carrera` : "Plan gratis hasta la carrera"}</span>
              <Link className="btn-line" href={weeksLeft == null || weeksLeft < 0 ? "/plan-entrenamiento-hyrox" : planHrefForRace(race)}>Ver mi plan</Link>
            </p>
          )}
          {!past && teamRace && (
            <p className="race2-line">¿Te falta pareja? <a href={BUSCAR_PAREJA.url} target="_blank" rel="noopener" data-partner={BUSCAR_PAREJA.id} onClick={() => trackPartnerClick("ficha_carrera")}>Buscar Pareja Híbrida</a></p>
          )}

          {!past && sameMod.length > 0 && (
            <section aria-labelledby="parecidas">
              <h2 id="parecidas" className="race2-h2">Pruebas parecidas</h2>
              <RaceList races={sameMod.slice(0, 3)} today={today} showRegion />
            </section>
          )}

          <nav className="chip-nav race2-chips" aria-label="Más carreras y dónde entrenar">
            {centerCities.length > 0 && <>
              <h2>Dónde entrenar cerca</h2>
              <ul>{centerCities.map(c => <li key={c.slug}><Link href={`/centros-entrenamiento/${c.slug}`}>{c.name}<span>{c.count}</span></Link></li>)}</ul>
            </>}
            <h2>Más carreras</h2>
            <ul>
              {ccaaPage && <li><Link href={`/carreras-hibridas/${ccaaPage.slug}`}>{ccaaPage.name}</Link></li>}
              <li><Link href={mod.hub}>{mod.hubLabel}</Link></li>
              {isHyrox && mod.hub !== "/blog/calendario-hyrox-espana-2027" && <li><Link href="/blog/calendario-hyrox-espana-2027">Calendario HYROX 2027</Link></li>}
            </ul>
          </nav>
        </div>
      </article>
    </PageShell>
  );
}
