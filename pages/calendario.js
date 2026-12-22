import { useState, useEffect, useMemo, useRef, useId } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import SiteHeader from "../components/SiteHeader";
import RaceList from "../components/RaceList";
import PartnerBuscarPareja from "../components/PartnerBuscarPareja";
import PlanCta from "../components/plan/PlanCta";
import { Breadcrumbs } from "../components/PageShell";
import { trackSearch } from "../lib/track";
import { SITE_URL, breadcrumbLd, pageTitle, ROBOTS_INDEX } from "../lib/site";
import { track, SiteFooter } from "../lib/shared";
import { fetchUpcomingRaces, fetchAllRaces, raceEndDate, seasonLabel, modalityLabel, todayISO, priceNumber } from "../lib/races-server";
import { monthsWithCounts } from "../lib/calendar-months";
import { hubModalities } from "../lib/modalities";
import { HYBRID_CITIES, raceMatchesCity } from "../lib/hybrid-cities";
import { fechaLarga } from "../lib/dates";
import { withOfficialUrl } from "../lib/race-links";
import RACE_REDIRECTS from "../lib/race-redirects.json";
import FaqBlock, { faqLd } from "../components/FaqBlock";

// El HTML sale ya con todas las carreras futuras (ISR cada hora): Google ve el calendario
// sin ejecutar JS y los filtros trabajan en el navegador sobre estos datos, sin más consultas.
export async function getStaticProps() {
  const races = (await fetchUpcomingRaces()).map(withOfficialUrl);
  const today = todayISO();
  const d365 = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  // Celebradas en el último año (sin las que redirigen a su nueva edición): van plegadas tras
  // "Ver pruebas ya celebradas", en la misma URL, y sus fichas siguen indexables
  const recent = (await fetchAllRaces()).filter(r => { const e = raceEndDate(r) || ""; return e < today && e >= d365 && !RACE_REDIRECTS[r.slug]; })
    .sort((a, b) => b.fecha_iso.localeCompare(a.fecha_iso))
    .map(r => ({ slug: r.slug, nombre: r.nombre, fecha_iso: r.fecha_iso, municipio: r.municipio || null }));
  // Página pilar (22-12-2026): resumen del año, tabla por meses y FAQ con datos reales
  const season = seasonLabel();
  const inSeason = races.filter(r => (r.fecha_iso || "").startsWith(season));
  const byMod = Object.entries(counts(inSeason, r => modalityLabel(r))).sort((a, b) => b[1] - a[1]);
  const byCcaa = Object.entries(counts(inSeason, r => r.comunidad)).sort((a, b) => b[1] - a[1]);
  const monthTable = monthsWithCounts(races, today).filter(m => m.count > 0).map(m => ({
    key: m.key, href: m.href, label: m.label, n: m.count,
    names: races.filter(r => (r.fecha_iso || "").startsWith(m.key)).slice(0, 3).map(r => ({ slug: r.slug, nombre: r.nombre })),
  }));
  const topMonth = [...monthTable].filter(m => m.key.startsWith(season)).sort((a, b) => b.n - a.n)[0] || null;
  const prices = races.map(r => priceNumber(r.precio)).filter(n => n != null && n > 0).sort((a, b) => a - b);
  const summary = {
    total: inSeason.length, mods: byMod.length, modList: byMod.slice(0, 6).map(([k, n]) => `${k} (${n})`), ccaas: byCcaa.length,
    topCcaa: byCcaa.slice(0, 3).map(([k, n]) => `${k} (${n})`), topMonth: topMonth ? { label: topMonth.label, n: topMonth.n } : null,
    minPrice: prices[0] ?? null, medianPrice: prices.length ? prices[Math.floor(prices.length / 2)] : null, withPrice: prices.length,
  };
  return {
    props: {
      races, season, today, recent, summary, monthTable,
      months: monthsWithCounts(races, today).map(m => ({ key: m.key, href: m.href, label: m.label, n: m.count })),
      hubs: hubModalities(races).map(m => ({ href: m.hub, label: m.fixedHub ? m.hubLabel : `Carreras ${m.name} en España`, n: m.count })),
      regions: HYBRID_CITIES.map(c => ({ slug: c.slug, en: c.en || `en ${c.name}`, kind: c.kind, n: races.filter(r => raceMatchesCity(r, c)).length })),
    },
    revalidate: 3600,
  };
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MES_CORTO = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
// Enlaces antiguos ?modalidad=<id de subtipo> (desde las guías del blog)
const LEGACY_MOD = { "func-hyatlon": /hyatl/i, "func-hurbax": /hurbax/i, "func-hyrox": /hyrox/i, "ocr-spartan": /spartan/i };
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Fila de chips. En móvil es una fila deslizable (con desvanecido a la derecha mientras quede
// algo por ver); desde 720 px hace wrap. Con `limit`, en escritorio solo salen las primeras
// opciones y un chip "+N más" despliega el resto. Todo se decide por CSS: el HTML es el mismo.
function Chips({ label, options, value, onChange, limit = 0 }) {
  const rowRef = useRef(null);
  const rowId = useId();
  const [open, setOpen] = useState(false);
  const collapsible = limit > 0 && options.length > limit + 1;
  const hidden = collapsible ? options.slice(limit).filter(o => o.key !== value).length : 0;

  // .has-more: hay chips fuera de la vista · .at-end: ya se ha llegado al último
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const update = () => {
      const more = row.scrollWidth - row.clientWidth > 1;
      row.classList.toggle("has-more", more);
      row.classList.toggle("at-end", !more || row.scrollLeft + row.clientWidth >= row.scrollWidth - 2);
    };
    update();
    row.addEventListener("scroll", update, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (ro) ro.observe(row);
    return () => { row.removeEventListener("scroll", update); if (ro) ro.disconnect(); };
  }, [options.length]);

  // Con un filtro activo (p. ej. al abrir una URL compartida), su chip queda a la vista
  useEffect(() => {
    const row = rowRef.current;
    if (!row || !value || row.scrollWidth - row.clientWidth <= 1) return;
    const on = row.querySelector(".cchip--on");
    if (on) on.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [value]);

  return (
    <div className="cal-chips" role="group" aria-label={label}>
      <span className="cal-chips-label">{label}</span>
      <div className={`cal-chips-row${open ? " is-open" : ""}`} id={rowId} ref={rowRef}>
        <button type="button" className={`cchip${!value ? " cchip--on" : ""}`} aria-pressed={!value} onClick={() => onChange("")}>Todas</button>
        {options.map((o, i) => (
          <button key={o.key} type="button"
            className={`cchip${value === o.key ? " cchip--on" : ""}${collapsible && i >= limit && value !== o.key ? " cchip--extra" : ""}`}
            aria-pressed={value === o.key} onClick={() => onChange(value === o.key ? "" : o.key)}>
            {o.label}<span className="cchip-n">{o.n}</span>
          </button>
        ))}
        {collapsible && hidden > 0 && (
          <button type="button" className="cchip cchip--more" aria-expanded={open} aria-controls={rowId} onClick={() => setOpen(v => !v)}>
            {open ? "Menos" : `+${hidden} más`}
          </button>
        )}
      </div>
    </div>
  );
}

const counts = (races, fn) => races.reduce((m, r) => { const k = fn(r); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});

/** FAQ del calendario con datos del momento (mismo texto en la página y en el FAQPage) */
function calendarFaq({ races, season, summary }) {
  const next = races[0];
  const faq = [];
  faq.push({ q: `¿Cuántas carreras híbridas hay en España en ${season}?`,
    a: `Ahora mismo hay ${summary.total} con fecha publicada en ${season}, de ${summary.mods} modalidades: ${summary.modList.join(", ")}. La lista crece cada semana, porque muchos organizadores anuncian la fecha con pocos meses de margen.` });
  if (next) faq.push({ q: "¿Cuál es la próxima carrera híbrida en España?",
    a: `${next.nombre}, el ${fechaLarga(next.fecha_iso)}${next.municipio ? ` en ${next.municipio}` : ""}. Después vienen ${races.slice(1, 3).map(r => `${r.nombre} (${fechaLarga(r.fecha_iso)})`).join(" y ")}.` });
  if (summary.topMonth) faq.push({ q: `¿Qué mes de ${season} tiene más carreras híbridas?`,
    a: `${summary.topMonth.label.charAt(0).toUpperCase() + summary.topMonth.label.slice(1)}, con ${summary.topMonth.n} pruebas. La primavera, de marzo a junio, es la época fuerte: coinciden las grandes sedes de HYROX y DEKA con el inicio de la temporada de obstáculos al aire libre.` });
  if (summary.topCcaa.length) faq.push({ q: "¿Qué comunidades tienen más carreras híbridas?",
    a: `En ${season}, ${summary.topCcaa.join(", ")}. Hay pruebas en ${summary.ccaas} comunidades y cada una tiene su página con las fechas y los centros donde entrenar.` });
  if (summary.minPrice != null) faq.push({ q: "¿Cuánto cuesta inscribirse en una carrera híbrida?",
    a: `Desde ${summary.minPrice} €, y la mitad de las ${summary.withPrice} pruebas que publican precio no pasa de ${summary.medianPrice} € (los precios por equipo cuentan como uno). Las de box y las OCR locales rondan los 30-60 €; DEKA empieza en 50 €, y HYROX solo muestra el precio en su tienda oficial, al elegir categoría. Casi todas suben de precio por tramos según se acerca la fecha.` });
  faq.push({ q: "¿Qué carrera híbrida elegir si es la primera?",
    a: "Una con poca carrera y estaciones asequibles: un DEKA MILE o DEKA FIT, un Hyatlón H4 o H6, o una HYROX en parejas, donde repartes el trabajo de las estaciones. Con dos o tres meses de preparación llegas bien si ya corres 5 km seguidos." });
  return faq;
}

export default function Calendario({ races = [], season, today, recent = [], months = [], hubs = [], regions = [], summary = null, monthTable = [] }) {
  const router = useRouter();
  const [region, setRegion] = useState("");
  const [mod, setMod] = useState("");
  const [mes, setMes] = useState("");
  const [q, setQ] = useState("");
  const [ready, setReady] = useState(false);

  // Opciones con su número de carreras (solo las que existen)
  const regionOpts = useMemo(() => Object.entries(counts(races, r => r.comunidad)).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, label: k, n })), [races]);
  const modOpts = useMemo(() => Object.entries(counts(races, r => modalityLabel(r))).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ key: k, label: k, n })), [races]);
  const mesOpts = useMemo(() => Object.entries(counts(races, r => (r.fecha_iso || "").slice(0, 7))).sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => {
    const [y, m] = k.split("-").map(Number);
    return { key: k, label: `${MES_CORTO[m - 1]}${String(y) !== today.slice(0, 4) ? ` ${String(y).slice(2)}` : ""}`, n };
  }), [races, today]);

  // Leer la URL al cargar (?region=&modalidad=&mes=&q=)
  useEffect(() => {
    if (!router.isReady) return;
    const g = k => (typeof router.query[k] === "string" ? router.query[k] : "");
    /* eslint-disable react-hooks/set-state-in-effect -- la query solo existe tras hidratar */
    setRegion(g("region")); setMod(g("modalidad")); setMes(g("mes")); setQ(g("q"));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [router.isReady]); // eslint-disable-line react-hooks/exhaustive-deps

  // Escribir los filtros en la URL (compartible); el canonical sigue siendo /calendario
  useEffect(() => {
    if (!ready) return;
    const query = {};
    if (region) query.region = region;
    if (mod) query.modalidad = mod;
    if (mes) query.mes = mes;
    if (q.trim()) query.q = q.trim();
    router.replace({ pathname: "/calendario", query }, undefined, { shallow: true, scroll: false });
  }, [region, mod, mes, q, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (q.trim().length >= 2) trackSearch(q, "calendario"); }, [q]);

  // Búsqueda por palabras, en cualquier orden ("madrid hyrox" = "hyrox madrid"); sin tildes ni mayúsculas
  const match = (r, f) => {
    const words = norm(f.q.trim()).split(/\s+/).filter(w => w.length > 1 && !["de", "del", "en", "la", "el", "carrera", "carreras"].includes(w));
    const hay = norm(`${r.nombre} ${r.ubicacion} ${r.municipio} ${r.provincia} ${r.comunidad} ${r.modalidad} ${modalityLabel(r)}`);
    return (!f.region || r.comunidad === f.region) &&
      (!f.mod || (LEGACY_MOD[f.mod] ? LEGACY_MOD[f.mod].test(`${r.nombre} ${r.modalidad}`) : modalityLabel(r) === f.mod)) &&
      (!f.mes || (r.fecha_iso || "").startsWith(f.mes)) &&
      words.every(w => hay.includes(w));
  };
  const filtered = useMemo(() => races.filter(r => match(r, { region, mod, mes, q })), [races, region, mod, mes, q]); // eslint-disable-line react-hooks/exhaustive-deps
  // Sin resultados: cuántas habría quitando cada filtro, para ofrecer la salida más útil
  const escapes = useMemo(() => {
    if (filtered.length) return [];
    const f = { region, mod, mes, q };
    return [
      q.trim() && { key: "q", label: `Quitar la búsqueda «${q.trim()}»`, run: () => setQ("") },
      mes && { key: "mes", label: "Quitar el mes", run: () => setMes("") },
      region && { key: "region", label: `Quitar ${region}`, run: () => setRegion("") },
      mod && { key: "mod", label: "Quitar la modalidad", run: () => setMod("") },
    ].filter(Boolean).map(e => ({ ...e, n: races.filter(r => match(r, { ...f, [e.key]: "" })).length })).filter(e => e.n > 0);
  }, [filtered.length, races, region, mod, mes, q]); // eslint-disable-line react-hooks/exhaustive-deps

  const anyFilter = region || mod || mes || q.trim();
  const set = (fn, type) => v => { if (v) track("calendar_filter", { filter_type: type, filter_value: v }); fn(v); };
  const clear = () => { setRegion(""); setMod(""); setMes(""); setQ(""); };
  const mesLabel = mes ? `${MESES[Number(mes.slice(5, 7)) - 1]} de ${mes.slice(0, 4)}` : "";

  return (
    <>
      <Head>
        <title>{pageTitle(`Calendario de carreras híbridas ${season} en España`)}</title>
        <meta name="description" content={`${races.length} carreras híbridas con fecha en España: HYROX, DEKA, Hyatlón, HURBAX, ATHX y OCR. Filtra por comunidad y mes, y prepara la tuya con un plan gratis.`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={`${SITE_URL}/calendario`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/calendario`} />
        <meta property="og:title" content={`Calendario de carreras híbridas en España ${season}`} />
        <meta property="og:description" content={`Todas las carreras HYROX, OCR, Spartan y DEKA en España ${season}. Filtra por comunidad, modalidad y mes.`} />
        <meta property="og:site_name" content="Hybrid Race Hub" />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`Calendario de carreras híbridas en España ${season}`} />
        <meta name="twitter:description" content={`Todas las carreras HYROX, OCR, Spartan y DEKA en España ${season}.`} />
        <meta name="twitter:image" content={`${SITE_URL}/og-image.png`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd([{ name: "Inicio", href: "/" }, { name: "Calendario" }], `${SITE_URL}/calendario`)) }} />
        {/* ItemList de las próximas carreras (enlaces a sus fichas, que llevan el SportsEvent completo) */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "ItemList", "name": `Próximas carreras híbridas en España ${season}`,
          "numberOfItems": races.length,
          "itemListElement": races.slice(0, 30).map((r, i) => ({ "@type": "ListItem", "position": i + 1, "url": `${SITE_URL}/carreras/${r.slug}`, "name": r.nombre })),
        }) }} />
        {summary && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(calendarFaq({ races, season, summary }))) }} />}
      </Head>

      <SiteHeader activePath="/calendario" />

      <main className="cal" id="contenido">
        <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Calendario" }]} />
        <h1 className="cal-h1">Calendario de carreras híbridas {season} en España</h1>
        <div className="cal-intro">
          <p>
            {summary ? <><strong>{summary.total} pruebas en {season}</strong> de {summary.mods} modalidades y en {summary.ccaas} comunidades, </> : null}
            de la más próxima a la más lejana. Cada una lleva a su ficha con sede, precio, inscripción oficial y plan de entrenamiento gratis.
          </p>
        </div>

        <div className="cal-filters">
          <label className="cal-search">
            <span className="sr-only">Buscar carrera, ciudad o comunidad</span>
            <input type="search" inputMode="search" enterKeyHint="search" autoComplete="off"
              placeholder="Buscar carrera, ciudad o comunidad" value={q} onChange={e => setQ(e.target.value)} />
          </label>
          <Chips label="Región" options={regionOpts} value={region} onChange={set(setRegion, "ccaa")} limit={6} />
          <Chips label="Modalidad" options={modOpts} value={mod} onChange={set(setMod, "tipo")} />
          <Chips label="Mes" options={mesOpts} value={mes} onChange={set(setMes, "mes")} />
        </div>

        <div className="cal-count" aria-live="polite">
          <p><strong>{filtered.length}</strong> {filtered.length === 1 ? "carrera" : "carreras"}{mesLabel ? ` en ${mesLabel}` : ""}{region ? ` · ${region}` : ""}{mod && !LEGACY_MOD[mod] ? ` · ${mod}` : ""}</p>
          {anyFilter && <button type="button" className="btn-line cal-clear" onClick={clear}>Limpiar filtros</button>}
        </div>

        {filtered.length
          ? <RaceList races={filtered} pageUrl={`${SITE_URL}/calendario`} groupByYear today={today} />
          : (
            <div className="cal-empty">
              <p className="cal-empty-title">Ninguna carrera con esos filtros</p>
              <p>En invierno hay menos carreras de obstáculos y más pruebas en pabellón. Prueba a quitar un filtro:</p>
              <div className="cal-escapes">
                {escapes.map(e => <button key={e.key} type="button" className="btn-line" onClick={e.run}>{e.label} ({e.n})</button>)}
                <button type="button" className="btn-solid" onClick={clear}>Ver las {races.length} carreras</button>
              </div>
            </div>
          )}

        <PlanCta title="Elige carrera y llévate el plan" text="En cada carrera tienes el enlace «Prepárala: plan gratis»: abre el plan con su fecha ya puesta y las semanas que faltan." cta="Ver cómo es el plan" />

        <PartnerBuscarPareja variant="destacada" placement="calendario" />

        <section className="cal-more cal-pillar" aria-labelledby="resumen">
          <h2 id="resumen">El calendario de {season} en cifras</h2>
          {summary && (
            <p>
              Hay {summary.total} carreras híbridas con fecha en España en {season}. Por modalidad: {summary.modList.join(", ")}.
              Las comunidades con más pruebas son {summary.topCcaa.join(", ")}{summary.topMonth ? <>, y el mes más cargado es {summary.topMonth.label}, con {summary.topMonth.n}</> : null}.
              {summary.minPrice != null && <> La inscripción más barata cuesta {summary.minPrice} € y la mitad de las que publican precio no pasa de {summary.medianPrice} €.</>}
            </p>
          )}

          <h2 id="proximas-10">Las 10 próximas</h2>
          <div className="table-wrap">
            <table className="cal-table">
              <thead><tr><th>Fecha</th><th>Prueba</th><th>Lugar</th><th>Modalidad</th></tr></thead>
              <tbody>
                {races.slice(0, 10).map(r => (
                  <tr key={r.slug}>
                    <td><time dateTime={r.fecha_iso}>{fechaLarga(r.fecha_iso).replace(/ de \d{4}$/, "")}</time></td>
                    <td><a href={`/carreras/${r.slug}`}>{r.nombre}</a></td>
                    <td>{r.municipio || r.ubicacion || "—"}</td>
                    <td>{modalityLabel(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 id="por-mes">Carreras por mes</h2>
          <div className="table-wrap">
            <table className="cal-table">
              <thead><tr><th>Mes</th><th>Pruebas</th><th>Algunas de ellas</th></tr></thead>
              <tbody>
                {monthTable.map(m => (
                  <tr key={m.key}>
                    <td><a href={m.href}>{m.label.charAt(0).toUpperCase() + m.label.slice(1)}</a></td>
                    <td>{m.n}</td>
                    <td>{m.names.map((x, i) => <span key={x.slug}>{i > 0 && ", "}<a href={`/carreras/${x.slug}`}>{x.nombre}</a></span>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 id="elegir">Cómo elegir tu prueba</h2>
          <ul className="cal-guide">
            <li><strong>Si vienes de correr:</strong> HYROX o el <a href="/blog/que-es-el-hyatlon">Hyatlón</a>. Hay 1 km de carrera entre estación y estación, así que tu fondo cuenta mucho; lo que tendrás que entrenar son el trineo y los wall balls.</li>
            <li><strong>Si vienes del box o del gimnasio:</strong> DEKA (menos carrera y más estaciones) o una competición por parejas. El tramo de carrera es corto y gana quien no se para.</li>
            <li><strong>Si prefieres el monte:</strong> una OCR o una Spartan Sprint. Barro, desnivel y obstáculos, y cada recorrido es distinto.</li>
            <li><strong>Si quieres algo diferente:</strong> <a href="/blog/que-es-hurbax">HURBAX</a>, que se corre por el centro de la ciudad, o ATHX, que mezcla fuerza máxima, motor y metcon.</li>
          </ul>
          <p>
            Antes de pagar, mira tres cosas en la ficha: el formato (individual, parejas o relevos), las semanas que faltan y si la inscripción está abierta.
            Las fechas de HYROX tienen su propia página, el <a href="/blog/calendario-hyrox-espana-2027">calendario HYROX España 2027</a>. Cuando elijas,
            el <a href="/plan-entrenamiento-hyrox">plan de entrenamiento gratis</a> te da las semanas que faltan, y en los <a href="/centros-entrenamiento">centros de entrenamiento</a> tienes dónde preparar las estaciones.
          </p>

          {summary && <FaqBlock faq={calendarFaq({ races, season, summary })} id="faq" />}

          <h2 id="todos-los-meses">Todos los meses</h2>
          <nav className="month-nav" aria-label="Calendario por meses">
            {months.map(m => <a key={m.key} href={m.href}>{m.label} ({m.n})</a>)}
          </nav>
          <h2 id="por-modalidad">Por modalidad</h2>
          <ul className="city-links city-links--long">
            {hubs.map(h => <li key={h.href}><a href={h.href}>{h.label} ({h.n})</a></li>)}
          </ul>
          <h2 id="por-zona">Carreras híbridas por comunidad</h2>
          <ul className="city-links city-links--long">
            {regions.filter(r => r.kind === "comunidad" || r.slug === "madrid").sort((a, b) => b.n - a.n).map(r => <li key={r.slug}><a href={`/carreras-hibridas/${r.slug}`}>Carreras híbridas {r.en} ({r.n})</a></li>)}
          </ul>
          <h2 id="por-ciudad">Por ciudad</h2>
          <ul className="city-links city-links--long">
            {regions.filter(r => r.kind === "ciudad" && r.slug !== "madrid").map(r => <li key={r.slug}><a href={`/carreras-hibridas/${r.slug}`}>Carreras híbridas {r.en} ({r.n})</a></li>)}
          </ul>
          {recent.length > 0 && (
            <details className="cal-past" id="celebradas">
              <summary>Ver pruebas ya celebradas ({recent.length})</summary>
              <p>Cada ficha tiene el aviso de que la edición ya se celebró y pruebas parecidas con fecha. Las que ya tienen nueva edición llevan directamente a ella.</p>
              <ul className="plain-list">
                {recent.map(r => <li key={r.slug}><a href={`/carreras/${r.slug}`}>{r.nombre}</a> · {fechaLarga(r.fecha_iso)}{r.municipio ? ` · ${r.municipio}` : ""}</li>)}
              </ul>
            </details>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
