import { useState, useEffect, useMemo, useRef, useId } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import SiteHeader from "../components/SiteHeader";
import RaceList from "../components/RaceList";
import { Breadcrumbs } from "../components/PageShell";
import { trackSearch } from "../lib/track";
import { SITE_URL, breadcrumbLd, pageTitle, ROBOTS_INDEX } from "../lib/site";
import { track, SiteFooter } from "../lib/shared";
import { fetchUpcomingRaces, seasonLabel, modalityLabel, todayISO } from "../lib/races-server";
import { monthsWithCounts } from "../lib/calendar-months";
import { hubModalities } from "../lib/modalities";
import { HYBRID_CITIES, raceMatchesCity } from "../lib/hybrid-cities";
import { withOfficialUrl } from "../lib/race-links";

import Link from "next/link";
// El HTML sale ya con todas las carreras futuras (ISR cada hora): Google ve el calendario
// sin ejecutar JS y los filtros trabajan en el navegador sobre estos datos, sin más consultas.
export async function getStaticProps() {
  const races = (await fetchUpcomingRaces()).map(withOfficialUrl);
  const today = todayISO();
  return {
    props: {
      races, season: seasonLabel(), today,
      months: monthsWithCounts(races, today).filter(m => m.count > 0).map(m => ({ key: m.key, href: m.href, label: m.label, n: m.count })),
      hubs: hubModalities(races).map(m => ({ href: m.hub, label: m.fixedHub ? m.hubLabel : m.name, n: m.count })),
      regions: HYBRID_CITIES.map(c => ({ slug: c.slug, name: c.name, kind: c.kind, n: races.filter(r => raceMatchesCity(r, c)).length })).filter(r => r.n > 0),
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
function Chips({ label, options, value, onChange, limit = 0, all = "Todas" }) {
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
        <button type="button" className={`cchip${!value ? " cchip--on" : ""}`} aria-pressed={!value} onClick={() => onChange("")}>{all}</button>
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

/** Preguntas del calendario con los datos del momento (solo pruebas del año foco) */
function calendarFaq(races, season) {
  const list = races.filter(r => (r.fecha_iso || "").startsWith(season));
  if (!list.length) return [];
  const top = fn => Object.entries(counts(list, fn)).sort((a, b) => b[1] - a[1]);
  const [mes, nMes] = top(r => MESES[Number(r.fecha_iso.slice(5, 7)) - 1])[0];
  const ccaa = top(r => r.comunidad), mods = top(r => modalityLabel(r));
  const join = l => l.map(([k, n]) => `${k} (${n})`).join(", ");
  return [
    { q: `¿Cuántas carreras híbridas hay en España en ${season}?`, a: `Ahora mismo hay ${list.length} pendientes de celebrarse con fecha publicada en ${season}. Por modalidad, las que más tienen son: ${join(mods.slice(0, 4))}. Muchos organizadores anuncian la fecha con pocos meses de margen, así que la lista sigue creciendo.` },
    { q: "¿En qué mes hay más?", a: `En ${mes}, con ${nMes} pruebas.` },
    { q: "¿Qué comunidades tienen más carreras?", a: `${join(ccaa.slice(0, 5))}. Hay pruebas en ${ccaa.length} comunidades.` },
    { q: "¿Cuál elijo si es la primera?", a: "Una con poca carrera y estaciones asequibles: un DEKA MILE, un Hyatlón H4 o H6, o una HYROX en parejas, donde repartes el trabajo de las estaciones." },
  ];
}

const counts = (races, fn) => races.reduce((m, r) => { const k = fn(r); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});

export default function Calendario({ races = [], season, today, months = [], hubs = [], regions = [] }) {
  const [panel, setPanel] = useState(false);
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
  const filtered = useMemo(() => races.filter(r => match(r, { region, mod, mes, q })), [races, region, mod, mes, q]);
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
  }, [filtered.length, races, region, mod, mes, q]);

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
      </Head>

      <SiteHeader activePath="/calendario" />

      <main className="cal" id="contenido">
        <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Calendario" }]} />
        <h1 className="cal-h1">Calendario de carreras híbridas {season} en España</h1>

        <div className="cal-bar">
          <label className="cal-search">
            <span className="sr-only">Buscar carrera, ciudad o comunidad</span>
            <input type="search" inputMode="search" enterKeyHint="search" autoComplete="off"
              placeholder="Carrera, ciudad o comunidad" value={q} onChange={e => setQ(e.target.value)} />
          </label>
          <button type="button" className={`cal-filter-btn${region || mod || mes ? " is-on" : ""}`} aria-expanded={panel} aria-controls="cal-panel" onClick={() => setPanel(v => !v)}>
            Filtrar{[region, mod, mes].filter(Boolean).length ? ` (${[region, mod, mes].filter(Boolean).length})` : ""}
          </button>
        </div>
        <div className={`cal-filters${panel ? " is-open" : ""}`} id="cal-panel">
          <Chips label="Comunidad" options={regionOpts} value={region} onChange={set(setRegion, "ccaa")} limit={6} />
          <Chips label="Modalidad" options={modOpts} value={mod} onChange={set(setMod, "tipo")} />
          <Chips label="Mes" options={mesOpts} value={mes} onChange={set(setMes, "mes")} all="Todos" />
          <button type="button" className="btn-solid cal-panel-done" onClick={() => setPanel(false)}>Ver {filtered.length} {filtered.length === 1 ? "carrera" : "carreras"}</button>
        </div>

        <div className="cal-count" aria-live="polite">
          <p><strong>{filtered.length}</strong> {filtered.length === 1 ? "carrera" : "carreras"}{mesLabel ? ` en ${mesLabel}` : ""}{region ? ` · ${region}` : ""}{mod && !LEGACY_MOD[mod] ? ` · ${mod}` : ""}</p>
          {anyFilter && <button type="button" className="cal-clear" onClick={clear}>Limpiar</button>}
        </div>

        {filtered.length
          ? <RaceList races={filtered} groupByMonth today={today} showRegion={!region} />
          : (
            <div className="cal-empty">
              <p className="cal-empty-title">Ninguna carrera con esos filtros</p>
              <div className="cal-escapes">
                {escapes.map(e => <button key={e.key} type="button" className="btn-line" onClick={e.run}>{e.label} ({e.n})</button>)}
                <button type="button" className="btn-solid" onClick={clear}>Ver las {races.length} carreras</button>
              </div>
            </div>
          )}

        <nav className="chip-nav" aria-label="Carreras por mes, modalidad y zona">
          <h2>Por mes</h2>
          <ul>{months.map(m => <li key={m.key}><Link href={m.href}>{m.label}<span>{m.n}</span></Link></li>)}</ul>
          <h2>Por modalidad</h2>
          <ul>{hubs.map(h => <li key={h.href}><Link href={h.href}>{h.label}<span>{h.n}</span></Link></li>)}</ul>
          <h2>Por zona</h2>
          <ul>{regions.sort((a, b) => b.n - a.n).map(r => <li key={r.slug}><Link href={`/carreras-hibridas/${r.slug}`}>{r.name}<span>{r.n}</span></Link></li>)}
            <li><Link href="/carreras-hibridas">Todas las zonas</Link></li></ul>
        </nav>

        <section className="cal-more seo-text" aria-labelledby="elegir">
          <h2 id="elegir">Cómo elegir tu carrera híbrida</h2>
          <ul>
            <li><strong>Si vienes de correr:</strong> <Link href="/blog/calendario-hyrox-espana-2027">HYROX</Link> o el <Link href="/blog/que-es-el-hyatlon">Hyatlón</Link>. Corres 1 km entre estación y estación, así que tu fondo cuenta mucho.</li>
            <li><strong>Si vienes del box o del gimnasio:</strong> DEKA o una prueba por parejas, con menos carrera seguida.</li>
            <li><strong>Si prefieres el monte:</strong> una OCR o una Spartan Sprint, con barro, desnivel y obstáculos.</li>
            <li><strong>Si quieres algo distinto:</strong> <Link href="/blog/que-es-hurbax">HURBAX</Link>, que se corre por el centro de la ciudad.</li>
          </ul>
          <p>Antes de pagar, mira en la ficha el formato, el precio y si la inscripción sigue abierta. Después, el <Link href="/plan-entrenamiento-hyrox">plan de entrenamiento gratis</Link> se ajusta a las semanas que te queden.</p>
          <h2>Preguntas frecuentes</h2>
          {calendarFaq(races, season).map(f => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
