/* Ficha de cada carrera: /carreras/<nombre-ciudad-año>. Datos de Supabase (más los eventos comprobados a mano),
   regenerada cada hora. Las carreras pasadas siguen vivas con aviso y, a los 60 días, llevan noindex. */
import Head from "next/head";
import { useState } from "react";
import PageShell, { Breadcrumbs } from "../../components/PageShell";
import Related from "../../components/Related";
import { SITE_URL, pageTitle, fitDesc, breadcrumbLd, ROBOTS_INDEX, ROBOTS_NOINDEX } from "../../lib/site";
import { fetchAllRaces, todayISO, raceEndDate, raceEventSchema, raceOrganizer, modalityLabel } from "../../lib/races-server";
import { raceStatus, racePrice, raceDisplayName } from "../../lib/race-ui";
import { raceSlug } from "../../lib/race-slug";
import { fechaLarga, rangoFechas } from "../../lib/dates";
import { modalityOf, hubModalities } from "../../lib/modalities";
import { HYBRID_CITIES, raceMatchesCity } from "../../lib/hybrid-cities";
import { CENTER_CITIES, CENTER_CITY_BY_SLUG } from "../../lib/center-cities";
import { downloadIcs, onOrganizerClick } from "../../lib/race-actions";
import PartnerBuscarPareja from "../../components/PartnerBuscarPareja";
import { isTeamRace } from "../../lib/partners";
import { relatedForRace } from "../../lib/related";
import { planHrefForRace } from "../../lib/plan/from-race.js";
import { weeksUntil } from "../../lib/plan/dates.js";
import PlanCta from "../../components/plan/PlanCta";
import RACE_REDIRECTS from "../../lib/race-redirects.json";
import { raceAbout, raceGettingThere, registrationWindow, mapsHref } from "../../lib/race-copy";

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
  const regionCity = regions[0] ? HYBRID_CITIES.find(c => c.slug === regions[0].slug) : null;
  const sameRegion = regionCity ? upcoming.filter(r => raceMatchesCity(r, regionCity) && !sameMod.includes(r)).slice(0, 4) : [];
  // "Otras carreras en {comunidad}": mismas siglas de comunidad en la tabla, sin repetir las de la misma modalidad
  const sameCcaa = race.comunidad ? upcoming.filter(r => r.comunidad === race.comunidad && !sameMod.includes(r)).slice(0, 4) : [];
  const ccaaPage = regions.find(c => HYBRID_CITIES.find(h => h.slug === c.slug)?.kind === "comunidad") || regions[0] || null;
  // Próxima edición: misma modalidad y mismo municipio, o mismo nombre sin el año
  const base = s => String(s || "").replace(/\b20\d\d\b|\([^)]*\)/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const nextEdition = past ? upcoming.find(r => base(r.nombre) === base(race.nombre) || (modalityOf(r).slug === mod.slug && r.municipio && r.municipio === race.municipio)) : null;
  // Centros para prepararla: ciudades de la misma provincia
  // (primero la ciudad de la propia carrera, si tiene página de centros)
  const sameCity = c => !!race.municipio && [c.name, c.fullName].includes(race.municipio);
  const centerCities = CENTER_CITIES.filter(c => race.provincia && c.province === race.provincia)
    .sort((a, b) => sameCity(b) - sameCity(a)).slice(0, 4);
  const topCity = centerCities[0] ? CENTER_CITY_BY_SLUG[centerCities[0].slug] : null;
  const centers = topCity ? topCity.centers.slice(0, 5).map(c => ({ nombre: c.nombre, tipo: c.tipo || null })) : [];
  // Dos ediciones de la misma prueba en el mismo año (p. ej. HYROX Barcelona de mayo y de noviembre): la que lleva
  // el id en el slug suma el mes al H1 y al title para que no se dupliquen.
  const twin = race.slug !== raceSlug(race) && all.some(o => o !== race && o.slug === raceSlug(race));
  const edition = twin ? ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][Number(race.fecha_iso.slice(5, 7)) - 1] : null;
  const updated = String(race.updated_at || race.created_at || "").slice(0, 10) || null;
  // Edición celebrada: 3-4 pruebas futuras parecidas (misma modalidad y, si faltan, misma comunidad)
  const similar = past ? [...sameMod, ...upcoming.filter(r => race.comunidad && r.comunidad === race.comunidad && !sameMod.includes(r))].slice(0, 4) : [];
  // Texto propio de la ficha (lib/race-copy.js): contexto real del calendario alrededor de esta prueba
  const weeksLeft = past ? null : weeksUntil(race.fecha_iso, today);
  const sameModAll = all.filter(r => r.fecha_iso && raceEndDate(r) >= today && r.slug !== race.slug && modalityOf(r).slug === modRaw.slug && modRaw.slug)
    .sort((a, b) => a.fecha_iso.localeCompare(b.fecha_iso));
  const copyCtx = {
    modName: modRaw.slug ? modRaw.name : "Carrera híbrida", modSlug: modRaw.slug, weeksLeft,
    monthCount: upcoming.filter(r => r.fecha_iso.slice(0, 7) === race.fecha_iso.slice(0, 7)).length,
    ccaaYearCount: race.comunidad ? all.filter(r => r.comunidad === race.comunidad && (r.fecha_iso || "").slice(0, 4) === race.fecha_iso.slice(0, 4)).length : 0,
    nextSameMod: (() => { const n = sameModAll.find(r => r.fecha_iso > race.fecha_iso); return n ? lite(n) : null; })(),
    prevSameMod: (() => { const p = [...sameModAll].reverse().find(r => r.fecha_iso < race.fecha_iso); return p ? lite(p) : null; })(),
    price: racePrice(race), statusKey: raceStatus(race).key, window: registrationWindow(race.notas),
    centersCount: centerCities.reduce((n, c) => n + (c.count || 0), 0),
  };
  const raceForCopy = { ...race, fecha_fin_iso: end };
  return {
    props: {
      about: past ? [] : raceAbout(raceForCopy, copyCtx),
      gettingThere: past ? null : raceGettingThere(raceForCopy, copyCtx),
      regWindow: copyCtx.window,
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
      sameRegion: sameRegion.map(lite),
      sameCcaa: sameCcaa.map(lite),
      ccaaPage,
      nextEdition: nextEdition ? lite(nextEdition) : null,
      centerCities: centerCities.map(c => ({ slug: c.slug, name: c.name, count: c.count })),
      centers,
      updated,
      related: relatedForRace({ race, mod, regions, centerCities, todayIso: today }),
      generated: today,
      // Semanas completas hasta la carrera, para el botón del plan
      weeksLeft,
    },
    revalidate: 3600,
  };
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

function Actions({ race, url, pending }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const text = `${race.nombre} · ${fechaLarga(race.fecha_iso)}`;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "race_share", race_name: race.nombre });
    try { if (navigator.share) { await navigator.share({ title: race.nombre, text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }
  return (
    <div className="race-actions">
      {/* Por confirmar: sin botón destacado; el enlace al organizador queda como secundario */}
      {race.url && !pending
        ? <a className="btn-solid" href={race.url} target="_blank" rel="nofollow noopener noreferrer" onClick={() => onOrganizerClick(race)}>Inscribirme en la web oficial</a>
        : race.url
          ? <a className="btn-line" href={race.url} target="_blank" rel="nofollow noopener noreferrer" onClick={() => onOrganizerClick(race)}>Web del organizador</a>
          : <span className="btn-line race-actions-off">Sin web oficial publicada</span>}
      <button type="button" className="btn-line" onClick={() => downloadIcs(race, url)}>Guardar fecha</button>
      <button type="button" className="btn-line" onClick={share}>{copied ? "Enlace copiado" : "Compartir"}</button>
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

export default function Ficha({ about = [], gettingThere = null, regWindow = null, mapHref = null, race, past, edition = null, teamRace, noindex, schema, organizer, mod, regions, sameMod, sameRegion, sameCcaa = [], ccaaPage = null, nextEdition, centerCities, centers, updated, related, weeksLeft, similar = [], isHyrox = false }) {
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
  const desc = fitsTemplate.length ? fitDesc(fitsTemplate) : fitDesc([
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
        <title>{pageTitle([
          `${h1}: fecha, precio e inscripción`, `${h1}: fecha e inscripción`,
          `${h1}: ${shortDates(race.fecha_iso, race.fecha_fin_iso)} e inscripción`, `${h1}: inscripción`, h1,
        ].find(t => t.length <= 60) || h1)}</title>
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

      <article className="guide race-page">
        <div className="guide-head">
          <Breadcrumbs items={crumbs} />
          <p className="section-label">{modalityLabel(race)}{race.comunidad ? ` · ${race.comunidad}` : ""}</p>
          <h1 className="guide-title">{h1}</h1>
          <p className="guide-updated">
            {updated ? <>Dato actualizado el <time dateTime={updated}>{fechaLarga(updated)}</time></> : null}
            {" · "}<Link href="/como-verificamos-las-carreras">Cómo verificamos las carreras</Link>
          </p>
        </div>

        <div className="guide-body">
          {past && (
            <p className="race-past" role="status">
              <strong>Esta edición ya se celebró</strong> ({when}).{" "}
              {nextEdition
                ? <>La próxima edición con fecha es <a href={`/carreras/${nextEdition.slug}`}>{nextEdition.nombre}</a>, el {fechaLarga(nextEdition.fecha_iso)}.</>
                : <>Aún no hay fecha de la próxima edición; mira el <a href={mod.hub}>{mod.hubLabel.toLowerCase()}</a>.</>}
            </p>
          )}
          {past && similar.length > 0 && (
            <section className="race-similar" aria-labelledby="parecidas">
              <h2 id="parecidas">Próximas pruebas parecidas</h2>
              <MiniList races={similar} />
            </section>
          )}

          <section aria-labelledby="saber">
            <h2 id="saber" className="race-h2-first">Lo que tienes que saber</h2>
            <dl className="race-facts">
              <div><dt>Fecha</dt><dd><time dateTime={race.fecha_iso}>{when.charAt(0).toUpperCase() + when.slice(1)}</time></dd></div>
              {place && <div><dt>Lugar</dt><dd>{place}</dd></div>}
              <div><dt>Modalidad</dt><dd>{mod.slug ? mod.name : modalityLabel(race)}</dd></div>
              {race.formato && <div><dt>Categorías</dt><dd>{race.formato}</dd></div>}
              {race.distancia && <div><dt>Distancia o formato</dt><dd>{race.distancia}</dd></div>}
              <div><dt>Precio</dt><dd>{price || "Consultar en la web oficial"}</dd></div>
              <div><dt>Inscripción</dt><dd><span className={`st st--${status.kind}`}>{status.label}</span>{updated && status.key !== "por_confirmar" && <span className="race-checked"> (comprobado el {fechaLarga(updated)})</span>}</dd></div>
              {regWindow && <div><dt>{regWindow.kind === "cierre" ? "Cierre de inscripción" : "Apertura"}</dt><dd>{regWindow.text.replace(/^Inscripción hasta el /, "").replace(/^Abre el /, "")}</dd></div>}
              {organizer && <div><dt>Organiza</dt><dd><a href={organizer.url} target="_blank" rel="nofollow noopener noreferrer">{organizer.name}</a></dd></div>}
            </dl>
          </section>

          {!past && status.key === "por_confirmar" && (
            <p className="race-pending">
              <strong>Por confirmar.</strong> No hemos podido comprobar la fecha, la sede o la inscripción en una web oficial.
              No la des por segura hasta que el organizador la confirme.
            </p>
          )}
          {!past && <Actions race={race} url={url} pending={status.key === "por_confirmar"} />}
          {race.notas && <p className="race-notes">{race.notas}</p>}

          {about.length > 0 && (
            <section aria-labelledby="sobre">
              <h2 id="sobre">Sobre {h1}</h2>
              {about.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          )}

          <PlanCta as="section" primary={past}
            title={past ? "Prepara tu próxima prueba con nuestro plan gratuito" : weeksLeft != null && weeksLeft >= 0 ? `Plan gratis para ${h1}: ${weeksLeft >= 4 ? `${weeksLeft} semanas` : "puesta a punto"}` : "Prepárate para esta prueba con nuestro plan gratuito"}
            text={past ? "Elige tu siguiente carrera y pon su fecha: te damos las semanas que faltan, sesión a sesión. Sin registro." : "Con la fecha de esta carrera ya puesta: las semanas que faltan, sesión a sesión, con carrera, estaciones y descarga final. Sin registro, en PDF o Excel."}
            href={past || weeksLeft == null || weeksLeft < 0 ? "/plan-entrenamiento-hyrox" : planHrefForRace(race)} cta="Ver mi plan gratis" />

          {gettingThere && (
            <section aria-labelledby="llegar">
              <h2 id="llegar">Cómo llegar</h2>
              <p>{gettingThere}</p>
              <p><a href={mapHref} target="_blank" rel="nofollow noopener noreferrer">Ver la sede en el mapa</a>{ccaaPage && <> · <a href={`/carreras-hibridas/${ccaaPage.slug}`}>Más carreras híbridas {ccaaPage.en}</a></>}</p>
            </section>
          )}
          {isHyrox && <p>Todas las sedes y fechas de la temporada en el <Link href="/blog/calendario-hyrox-espana-2027">calendario HYROX España 2027</Link>.</p>}
          {!gettingThere && ccaaPage && <p>Más carreras de la zona en <a href={`/carreras-hibridas/${ccaaPage.slug}`}>carreras híbridas {ccaaPage.en}</a>.</p>}
          {!past && teamRace && <PartnerBuscarPareja variant="compacta" placement="ficha_carrera" />}
          <p className="guide-note">Fecha, precio y plazas los publica el organizador y pueden cambiar: confírmalos en su web antes de pagar.</p>

          <h2 id="modalidad">Qué es {mod.slug ? mod.name : "esta prueba"}</h2>
          <p>{mod.about}</p>
          <p><a href={mod.guide.href}>{mod.guide.label}: formato y cómo prepararla →</a></p>

          {(centerCities.length > 0 || centers.length > 0) && (
            <>
              <h2 id="entrenar">Dónde entrenar en {centerCities[0]?.name || race.provincia}</h2>
              {centers.length > 0 && (
                <p>
                  En {centerCities[0].name} tienes, entre otros, {centers.map(c => c.nombre).join(", ")}.
                  Llama antes de ir para confirmar que tienen el material que pide la prueba.
                </p>
              )}
              <ul className="city-links city-links--inline">
                {centerCities.map(c => (
                  <li key={c.slug}><a href={`/centros-entrenamiento/${c.slug}`}>Dónde entrenar HYROX en {c.name}<span className="city-count">{c.count} centros</span></a></li>
                ))}
              </ul>
            </>
          )}

          <h2 id="material">Material para esta carrera</h2>
          <p>
            Lo primero que conviene tener resuelto son las zapatillas. Para esta modalidad, mira la guía de{" "}
            <a href={mod.ranking.href}>{mod.ranking.label.toLowerCase()}</a>; y si es tu primera, la guía de{" "}
            <Link href="/blog/material-hyrox-carreras-obstaculos">material para HYROX y carreras de obstáculos</Link> ordena por prioridad lo que hace falta y lo que no.
          </p>

          {sameMod.length > 0 && (
            <>
              <h2 id="misma-modalidad">Pruebas parecidas: otras {mod.slug ? mod.name : "carreras híbridas"} con fecha</h2>
              <MiniList races={sameMod} />
              <p><a href={mod.hub}>{mod.hubLabel} →</a></p>
            </>
          )}
          {sameCcaa.length > 0 ? (
            <>
              <h2 id="misma-zona">Otras carreras en {race.comunidad}</h2>
              <MiniList races={sameCcaa} />
              <p><a href={ccaaPage ? `/carreras-hibridas/${ccaaPage.slug}` : "/calendario"}>{ccaaPage ? `Carreras híbridas ${ccaaPage.en}` : "Calendario de carreras híbridas"} →</a></p>
            </>
          ) : sameRegion.length > 0 && region && (
            <>
              <h2 id="misma-zona">Más carreras híbridas {region.en}</h2>
              <MiniList races={sameRegion} />
              <p><a href={`/carreras-hibridas/${region.slug}`}>Carreras híbridas {region.en} →</a></p>
            </>
          )}

          <Related links={related} />
        </div>
      </article>
    </PageShell>
  );
}
