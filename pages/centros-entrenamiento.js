import React, { useState, useMemo } from "react";
const { haversine } = require("../lib/distance");
import SiteHeader from "../components/SiteHeader";
import { Breadcrumbs } from "../components/PageShell";
import { CENTER_CITIES } from "../lib/center-cities";
import { trackSearch } from "../lib/track";
import Head from "next/head";
import Link from "next/link";
import centrosJson from "../lib/centros-entrenamiento.json";
import { CookieBanner} from "../lib/shared";

import { SITE_URL, breadcrumbLd, ROBOTS_INDEX } from "../lib/site";
import FaqBlock, { faqLd } from "../components/FaqBlock";
/* ── Data helpers ────────────────────────────────────────────────────────── */
const CCAA_LIST = [...new Set(centrosJson.map((c) => c.ccaa).filter(Boolean))].sort();
const TIPO_LIST = [...new Set(centrosJson.map((c) => c.tipo).filter(Boolean))].sort();
const TOTAL = centrosJson.length;

// haversine helper moved to lib/distance.js
const CIUDADES = [...new Set(centrosJson.map((c) => c.ciudad).filter(Boolean))].length;
const HYROX_CLUBS = centrosJson.filter((c) => c.tipo === "HYROX");
// Ciudades con página agrupadas por comunidad (página pilar, 22-12-2026)
const CITIES_BY_CCAA = Object.entries(CENTER_CITIES.reduce((m, c) => { const k = c.ccaa || "Otras"; (m[k] ||= []).push(c); return m; }, {}))
  .map(([ccaa, cities]) => ({ ccaa, cities, n: centrosJson.filter((c) => c.ccaa === ccaa).length }))
  .sort((a, b) => b.n - a.n);
const TOP_CCAA = [...new Set(centrosJson.map((c) => c.ccaa).filter(Boolean))]
  .map((k) => [k, centrosJson.filter((c) => c.ccaa === k).length]).sort((a, b) => b[1] - a[1]);
const CENTROS_FAQ = [
  { q: "¿Dónde puedo entrenar HYROX en España?",
    a: `En cualquier box de CrossFit o gimnasio funcional con trineo, SkiErg, remo y espacio para wall balls. En este directorio hay ${TOTAL} en ${CIUDADES} localidades, ${HYROX_CLUBS.length} de ellos training clubs oficiales de HYROX. Las comunidades con más centros son ${TOP_CCAA.slice(0, 3).map(([k, n]) => `${k} (${n})`).join(", ")}.` },
  { q: "¿Qué es un training club oficial de HYROX?",
    a: "Es un gimnasio con acuerdo de afiliación con HYROX: tiene el material de las ocho estaciones, entrenadores con la formación de HYROX y clases con el formato de la competición. No es obligatorio entrenar en uno para competir, pero facilita ensayar el trineo y los wall balls con los pesos reales." },
  { q: "¿Hace falta un gimnasio especial para preparar una carrera híbrida?",
    a: "No. La carrera la entrenas en la calle y la fuerza en cualquier gimnasio. Lo difícil de encontrar es el trineo (sled push y pull) y el SkiErg: si tu gimnasio no los tiene, basta con ir una o dos veces por semana a un box que sí los tenga en las últimas semanas antes de la prueba." },
  { q: "¿Cuánto cuesta entrenar en un box o centro HYROX?",
    a: "La cuota mensual de un box suele estar entre 60 y 110 euros, según la ciudad y las sesiones por semana. Muchos venden bonos de clases sueltas o drop-in para quien solo quiere usar el material antes de una carrera: pregúntalo antes de ir." },
];

const TIPO_COLOR = {
  CrossFit:        { color: "var(--text)", bg: "rgba(20,22,26,0.07)" },
  HYROX:           { color: "var(--text)", bg: "rgba(20,22,26,0.07)" },
  OCR:             { color: "var(--text)", bg: "rgba(20,22,26,0.09)" },
  Funcional:       { color: "var(--text)", bg: "rgba(20,22,26,0.07)" },
  Multidisciplinar:{ color: "var(--text-muted)", bg: "rgba(20,22,26,0.07)" },
};

/* Haversine function defined earlier (first definition kept) */

/* ── Proximity expansion ─────────────────────────────────────────────────── */
const MIN_RESULTS = 3;
// Sin búsqueda se pintan los primeros de cada comunidad; el resto, al pulsar "Ver los N centros"
const PER_GROUP = 4;

function expandByProximity(exactResults, allCentros, query, activeCCAA, userLat, userLng) {
  if (exactResults.length >= MIN_RESULTS) return { results: exactResults, expanded: false, reason: "" };

  const pool = activeCCAA ? allCentros.filter((c) => c.ccaa === activeCCAA) : allCentros;
  const exactIds = new Set(exactResults.map((c) => c.id));

  // Detect if query looks like a CP (5 digits)
  const isCP = /^\d{4,5}$/.test(query.trim());

  let expanded = [];
  let reason = "";

  if (isCP) {
    const q = query.trim().padStart(5, "0");
    const province = q.slice(0, 2);

    // Same province (first 2 CP digits)
    expanded = pool.filter(
      (c) => !exactIds.has(c.id) && c.codigo_postal && c.codigo_postal.startsWith(province)
    );
    reason = "Misma provincia";

    // Still not enough → same CCAA
    if (exactResults.length + expanded.length < MIN_RESULTS) {
      const ccaas = new Set([...exactResults, ...expanded].map((c) => c.ccaa).filter(Boolean));
      const byCCAA = pool.filter(
        (c) => !exactIds.has(c.id) && !expanded.find((e) => e.id === c.id) && ccaas.has(c.ccaa)
      );
      expanded = [...expanded, ...byCCAA];
      reason = "Misma comunidad";
    }
  } else {
    // Text search: expand to same CCAA as any exact result
    const ccaas = new Set(exactResults.map((c) => c.ccaa).filter(Boolean));
    if (ccaas.size === 0 && activeCCAA) ccaas.add(activeCCAA);
    expanded = pool.filter(
      (c) => !exactIds.has(c.id) && ccaas.has(c.ccaa)
    );
    reason = "Misma comunidad";
  }

  // Build combined list (exact + expanded) and annotate distances if user location is available
  const additional = expanded.slice(0, Math.max(0, MIN_RESULTS - exactResults.length + 5));
  const combined = [...exactResults, ...additional];
  if (userLat != null && userLng != null) {
    combined.forEach((c) => {
      if (c.lat != null && c.lng != null) {
        c.distKm = haversine(userLat, userLng, c.lat, c.lng);
      } else {
        c.distKm = (c.distKm != null) ? c.distKm : null;
      }
    });
    combined.sort((a,b)=>{
      const da = (typeof a.distKm === 'number') ? a.distKm : Infinity;
      const db = (typeof b.distKm === 'number') ? b.distKm : Infinity;
      return da - db;
    });
  }
  return { results: combined, expanded: expanded.length > 0, reason };
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function CentrosEntrenamiento() {
  const [search, setSearch] = useState("");
  const [activeCCAA, setActiveCCAA] = useState(null);
  const [activeTipo, setActiveTipo] = useState(null);
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);

  const [expandedCCAA, setExpandedCCAA] = useState({});

  // Ubicación solo cuando el usuario la pide (no se pide permiso al cargar la página)
  function askLocation() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setUserLat(pos.coords.latitude);
      setUserLng(pos.coords.longitude);
    }, () => {}, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  }

  const { exact, proximity, proximityReason } = useMemo(() => {
    let pool = centrosJson;
    if (activeCCAA) pool = pool.filter((c) => c.ccaa === activeCCAA);
    if (activeTipo) pool = pool.filter((c) => c.tipo === activeTipo);

    const q = search.trim().toLowerCase();
    if (!q) {
      // Devolver exactamente la misma lista con dist=null cuando no hay búsqueda
      const withDist = pool.map(c => ({ ...c, distKm: (userLat != null && c.lat != null && c.lng != null) ? haversine(userLat, userLng, c.lat, c.lng) : null }));
      return { exact: withDist, proximity: [], proximityReason: "" };
    }

    const exactRaw = pool.filter(
      (c) =>
        c.nombre.toLowerCase().includes(q) ||
        c.ciudad.toLowerCase().includes(q) ||
        (c.codigo_postal && c.codigo_postal.includes(q)) ||
        c.direccion.toLowerCase().includes(q)
    );

    const exactResults = exactRaw.map((c) => ({
      ...c,
      distKm: (userLat != null && userLng != null && c.lat != null && c.lng != null) ? haversine(userLat, userLng, c.lat, c.lng) : null
    }));

    const { results, expanded, reason } = expandByProximity(exactResults, pool, q, activeCCAA, userLat, userLng);
    const expandedIds = new Set(exactResults.map((c) => c.id));
    const prox = results.filter((c) => !expandedIds.has(c.id));
    prox.forEach((c) => {
      if (c.lat != null && c.lng != null && c.distKm == null) {
        c.distKm = (userLat != null && userLng != null) ? haversine(userLat, userLng, c.lat, c.lng) : null;
      }
    });
    const sortFn = (a,b) => {
      const da = a.distKm ?? Infinity;
      const db = b.distKm ?? Infinity;
      return da - db;
    };
    const exactSorted = [...exactResults].sort(sortFn);
    const proxSorted  = [...prox].sort(sortFn);
    return { exact: exactSorted, proximity: proxSorted, proximityReason: expanded ? reason : "" };
  }, [search, activeCCAA, activeTipo, userLat, userLng]);

  const grouped = useMemo(() => {
    if (search.trim()) return null;
    const g = {};
    exact.forEach((c) => {
      const key = c.ccaa || "Otras";
      if (!g[key]) g[key] = [];
      g[key].push(c);
    });
    return g;
  }, [exact, search]);

  const totalShown = exact.length + proximity.length;
  const noResults = search.trim() && exact.length === 0 && proximity.length === 0;

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Centros de entrenamiento OCR, HYROX y CrossFit en España",
    description: "Directorio de centros de entrenamiento funcional, HYROX, OCR y CrossFit en España.",
    numberOfItems: TOTAL,
    itemListElement: centrosJson.slice(0, 50).map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "LocalBusiness",
        name: c.nombre,
        address: {
          "@type": "PostalAddress",
          streetAddress: c.direccion,
          addressLocality: c.ciudad,
          postalCode: c.codigo_postal,
          addressRegion: c.ccaa,
          addressCountry: "ES",
        },
        ...(c.web ? { url: c.web } : {}),
        ...(c.telefono ? { telephone: c.telefono } : {}),
        ...(c.lat ? { geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lng } } : {}),
      },
    })),
  };

  return (
    <>
      <Head>
        <title>{`Gimnasios para entrenar HYROX en España: ${TOTAL} centros`}</title>
        <meta
          name="description"
          content={`${TOTAL} gimnasios y boxes para entrenar HYROX en España, ${HYROX_CLUBS.length} de ellos training clubs oficiales. Con trineo, SkiErg y remo. Busca el tuyo por ciudad.`}
        />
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
        <meta name="twitter:title" content="Gimnasios y centros HYROX en España" />
        <meta name="twitter:description" content={`Directorio de ${TOTAL}+ centros de entrenamiento funcional en España.`} />
        <meta name="twitter:image" content={`${SITE_URL}/og-image.png`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(CENTROS_FAQ)) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd([{ name: "Inicio", href: "/" }, { name: "Centros de entrenamiento" }], `${SITE_URL}/centros-entrenamiento`)) }} />
      </Head>

      <style dangerouslySetInnerHTML={{ __html: `
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background:var(--bg); color:var(--text); font-family:var(--font-body); }
        a { color:inherit; text-decoration:none; }

        .topbar { background:var(--bg); border-bottom:1px solid var(--border); height:64px; display:flex; align-items:center; justify-content:space-between; padding:0 2rem; }
        .brand { display:flex; align-items:center; gap:14px; }
        .brand-logo { width:34px; height:34px; clip-path:polygon(15% 0,100% 0,85% 100%,0 100%); background:var(--text);box-shadow:inset 0 -3px 0 var(--accent); display:flex; align-items:center; justify-content:center; font-family:var(--font-display); font-size:16px; font-weight:900; color:var(--bg); }
        .brand-name { font-family:var(--font-display); font-size:17px; font-weight:800; color:var(--text); }
        .brand-sub { font-family:var(--font-mono); font-size:14px; font-weight:500; letter-spacing:0.01em; color:var(--muted); }
        .topbar-nav { display:flex; gap:4px; }
        .topbar-nav a { font-family:var(--font-mono); font-size:14px; font-weight:500; letter-spacing:0.01em; color:var(--muted); padding:6px 12px; border-radius:var(--radius-sm); border:0.5px solid transparent; transition:color .15s,border-color .15s; }
        .topbar-nav a:hover { color:var(--text); border-color:var(--border2); }
        .topbar-nav a.active { color: var(--text); border-color: transparent; border-radius: 0; box-shadow: inset 0 -2px 0 var(--accent); }

        .page-hero { background:var(--bg); border-bottom:1px solid var(--border); padding:3rem 2rem 2.5rem; }
        .page-hero-inner { max-width:1100px; margin:0 auto; }
        .page-eyebrow { font-family:var(--font-mono); font-size:14px; font-weight:600; letter-spacing:0.01em; color:var(--text-muted); margin-bottom:10px; }
        .page-title { font-family:var(--font-display); font-size:clamp(36px,6vw,70px); font-weight:800; letter-spacing:-0.01em; line-height:0.95; color:var(--text); margin-bottom:14px; }
        .page-sub { font-family:var(--font-body); font-size:15px; color:var(--muted); max-width:640px; line-height:1.65; }
        .page-sub + .page-sub { margin-top:.75rem; }
        .page-sub--cities a { color:var(--text); text-decoration:underline; text-underline-offset:2px; }
        .stats-bar { display:flex; gap:2rem; flex-wrap:wrap; margin-top:1.5rem; }
        .stat-item { display:flex; flex-direction:column; gap:2px; }
        .stat-val { font-family:var(--font-display); font-size:32px; font-weight:800; color:var(--text); line-height:1; }
        .stat-lbl { font-family:var(--font-mono); font-size:14px; font-weight:500; letter-spacing:0.01em; color:var(--muted); }

        .search-bar { background:var(--surface); border-bottom:1px solid var(--border); padding:1rem 2rem; }
        .search-bar-inner { max-width:1100px; margin:0 auto; display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
        .search-input-wrap { position:relative; flex:1; min-width:200px; }
        .search-icon { position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--muted2); pointer-events:none; }
        .search-input { width:100%; background:var(--surface2); border:0.5px solid var(--border2); border-radius:var(--radius-sm); padding:10px 12px 10px 36px; min-height:44px; font-size:16px; font-family:var(--font-body); color:var(--text); outline:none; transition:border-color .15s; }
        .search-input::placeholder { color:var(--muted2); }
        .search-input:focus { border-color:rgba(20,22,26,0.1); }
        .result-count { font-family:var(--font-mono); font-size:14px; font-weight:500; letter-spacing:0.01em; color:var(--muted); white-space:nowrap; }

        .filters-bar { background:var(--surface); border-bottom:1px solid var(--border); padding:.6rem 2rem; display:flex; gap:0; flex-direction:column; }
        .filter-row { display:flex; gap:6px; flex-wrap:wrap; align-items:center; padding:.35rem 0; }
        .filter-row + .filter-row { border-top:0.5px solid var(--border); }
        .filter-label { font-family:var(--font-mono); font-size:14px; font-weight:600; letter-spacing:0.01em; color:var(--muted2); white-space:nowrap; min-width:40px; }
        .filter-chip { font-family:var(--font-mono); font-size:14px; font-weight:600; min-height:36px; letter-spacing:0.01em; padding:4px 11px; border-radius:2px; border:0.5px solid var(--border); background:var(--surface2); color:var(--muted); cursor:pointer; white-space:nowrap; transition:all .15s; }
        .filter-chip:hover { border-color:var(--border2); color:var(--text); }
        .filter-chip--on { background:var(--surface2); color:var(--accent-mid); border-color:rgba(20,22,26,0.1); }
        .filter-chip--tipo { }
        .filter-chip--tipo.filter-chip--on { background:rgba(20,22,26,0.07); color:var(--text); border-color:rgba(20,22,26,0.08); }

        .centros-body { max-width:1100px; margin:0 auto; padding:2.5rem 2rem 4rem; }
        .section-head { margin-bottom:1rem; display:flex; align-items:center; gap:10px; }
        .section-head::after { content:""; flex:1; height:0.5px; background:var(--border); }
        .ccaa-title { font-family:var(--font-display); font-size:19px; font-weight:800; letter-spacing:0.02em; color:var(--text); }
        .section-count { font-family:var(--font-mono); font-size:14px; font-weight:500; letter-spacing:0.01em; color:var(--muted2); }
        .ccaa-section { margin-bottom:2.5rem; }
        .centros-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(270px,1fr)); gap:12px; }

        .proximity-notice { font-family:var(--font-mono); font-size:14px; font-weight:500; letter-spacing:0.01em; color:var(--muted); background:var(--surface); border:0.5px dashed var(--border2); border-radius:var(--radius-sm); padding:10px 16px; margin-bottom:1rem; }

        .centro-card { background:var(--surface); border:0.5px solid var(--border); border-radius:var(--radius); padding:1.1rem; display:flex; flex-direction:column; gap:8px; transition: border-color .15s, background-color .15s, color .15s; }
        .centro-card:hover { border-color:var(--border2); }
        .centro-card-header { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; }
        .tipo-badge { font-family:var(--font-display); font-size:14px; font-weight:700; letter-spacing:0.01em; padding:2px 8px; border-radius:2px; flex-shrink:0; margin-top:2px; }
        .centro-nombre { font-family:var(--font-display); font-size:17px; font-weight:800; letter-spacing:-0.01em; line-height:1.15; color:var(--text); flex:1; }
        .centro-loc { display:flex; align-items:baseline; gap:6px; flex-wrap:wrap; }
        .centro-ciudad { font-family:var(--font-mono); font-size:14px; font-weight:600; letter-spacing:0.01em; color:var(--text-muted); }
        .centro-cp { font-family:var(--font-mono); font-size:14px; font-weight:500; color:var(--muted2); }
        .centro-dir { font-family:var(--font-body); font-size:14px; color:var(--muted); line-height:1.5; flex:1; }
        .centro-links { display:flex; gap:6px; flex-wrap:wrap; padding-top:8px; border-top:0.5px solid var(--border); }
        .centro-link { display:inline-flex; align-items:center; gap:4px; font-family:var(--font-mono); font-size:14px; font-weight:600; min-height:36px; letter-spacing:0.01em; padding:4px 10px; border-radius:2px; border:0.5px solid var(--border); color:var(--muted); transition:color .15s,border-color .15s; }
        .centro-link:hover { color:var(--text); border-color:rgba(20,22,26,0.1); }
        .centro-link--web { color:var(--accent-mid); border-color:rgba(20,22,26,0.1); }
        .centro-link--web:hover { border-color:var(--accent-mid); }
        .centro-link--tel { color:var(--text); border-color:rgba(20,22,26,0.08); }
        .centro-link--tel:hover { border-color:var(--text); }

        .no-results { text-align:center; padding:4rem 2rem; color:var(--muted); }
        .no-results strong { display:block; font-family:var(--font-display); font-size:28px; font-weight:800; color:var(--text); margin-bottom:8px; }

        .by-city { margin-bottom: 2.5rem; }
        .by-city-sub { font-size:14px; color:var(--text-muted); margin:.4rem 0 1rem; }
        .by-city-list { list-style:none; display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:0 1.5rem; border-top:0.5px solid var(--border); }
        .by-city-list li { border-bottom:0.5px solid var(--border); }
        .by-city-list a { display:flex; align-items:center; justify-content:space-between; min-height:44px; font-size:15px; color:var(--text); }
        .by-city-list a span { font-family:var(--font-mono); font-size:14px; color:var(--muted2); }
        .show-more { display:block; width:100%; min-height:44px; margin-top:10px; background:transparent; border:0.5px solid var(--border2); border-radius:var(--radius-sm); color:var(--text-muted); font-family:var(--font-body); font-size:14px; cursor:pointer; }
        .show-more:hover { color:var(--text); border-color:var(--text-muted); }
        .near-btn { min-height:44px; padding:0 14px; background:transparent; border:0.5px solid var(--border2); border-radius:var(--radius-sm); color:var(--text-muted); font-family:var(--font-body); font-size:14px; cursor:pointer; white-space:nowrap; }
        .cta-block { background:var(--surface); border:0.5px solid var(--border); border-radius:var(--radius-lg); padding:2rem; text-align:center; margin-top:3rem; }
        .cta-block-title { font-family:var(--font-display); font-size:26px; font-weight:800; color:var(--text); margin-bottom:8px; }
        .cta-block-sub { font-family:var(--font-body); font-size:14px; color:var(--muted); margin-bottom:1.25rem; line-height:1.6; }
        .cta-btn { display:inline-flex; align-items:center; gap:8px; background: var(--text); color: var(--bg); font-family:var(--font-display); font-size:14px; font-weight:800; letter-spacing:0.01em; padding:12px 24px; border-radius:var(--radius-sm); transition: border-color .15s, background-color .15s, color .15s; }
        .cta-btn:hover {  }

        .bottom-links { margin-top:2rem; display:flex; gap:.75rem; flex-wrap:wrap; justify-content:center; }
        .bottom-link { display:inline-flex; align-items:center; gap:6px; font-family:var(--font-mono); font-size:14px; font-weight:600; letter-spacing:0.01em; border-radius:2px; padding:6px 14px; }
        .bottom-link--accent { color:var(--text); border:0.5px solid rgba(20,22,26,0.1); }
        .bottom-link--muted { color:var(--muted); border:0.5px solid rgba(20,22,26,0.08); }

        @media (max-width:720px) {
          .topbar { padding:0 1rem; }
          .topbar-nav a { font-size:14px; padding:5px 8px; }
          .page-hero { padding:2rem 1rem 1.5rem; }
          .centros-body { padding:1.5rem 1rem 3rem; }
          .search-bar { padding:.75rem 1rem; }
          .filters-bar { padding:.5rem 1rem; }
          .centros-grid { grid-template-columns:1fr; }
          .filter-chip, .centro-link { min-height:44px; }
          .filter-row { flex-wrap:nowrap; overflow-x:auto; -webkit-overflow-scrolling:touch; scrollbar-width:none; margin-right:-1rem; padding-right:1rem; }
          .filter-chip { flex:0 0 auto; white-space:nowrap; }
        }
      ` }} />

      <SiteHeader activePath="/centros-entrenamiento" />

      {/* Hero */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: "Centros de entrenamiento" }]} />
          <h1 className="page-title">
            Gimnasios y centros HYROX en España
          </h1>
          <p className="page-sub">
            {TOTAL} boxes de CrossFit y gimnasios funcionales, {HYROX_CLUBS.length} de ellos training clubs oficiales de HYROX, con material para preparar una HYROX, un DEKA o una carrera de obstáculos:
            trineo, SkiErg, remo, rig para colgarse y espacio para wall balls. Busca por ciudad o código postal y llama antes de ir,
            porque no todos tienen trineo y los horarios de sala libre cambian.
          </p>
          <p className="page-sub">
            Cada ciudad tiene su página con los centros, la dirección y la web, y las próximas carreras de la zona, para que sepas dónde
            entrenar y dónde competir. Si ya tienes fecha, el <Link href="/plan-entrenamiento-hyrox">plan de entrenamiento gratis</Link> te dice
            qué hacer cada semana, y en el <Link href="/calendario">calendario de carreras híbridas</Link> están todas las pruebas de España.
          </p>
          <p className="page-sub page-sub--cities">
            Ciudades con más centros:{" "}
            {CENTER_CITIES.slice(0, 8).map((c, i) => (
              <span key={c.slug}>{i > 0 && " · "}<a href={`/centros-entrenamiento/${c.slug}`}>{c.name}</a> ({c.count})</span>
            ))}
            {" · "}<a href="#por-ciudad">todas las ciudades</a>
          </p>
          <div className="stats-bar">
            <div className="stat-item">
              <span className="stat-val">{TOTAL}+</span>
              <span className="stat-lbl">Centros</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">{CCAA_LIST.length}</span>
              <span className="stat-lbl">CCAA</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">{CIUDADES}</span>
              <span className="stat-lbl">Ciudades</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">{TIPO_LIST.length}</span>
              <span className="stat-lbl">Especialidades</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="search-bar">
        <div className="search-bar-inner">
          <div className="search-input-wrap">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="search"
              className="search-input"
              placeholder="Ciudad, código postal o nombre del centro..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); trackSearch(e.target.value, "centros"); }}
              aria-label="Buscar centros de entrenamiento"
            />
          </div>
          <span className="result-count">{totalShown} resultado{totalShown !== 1 ? "s" : ""}</span>
          {userLat == null && (
            <button type="button" className="near-btn" onClick={askLocation}>Ordenar por cercanía</button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-row">
          <span className="filter-label">Tipo</span>
          <button
            className={`filter-chip filter-chip--tipo${!activeTipo ? " filter-chip--on" : ""}`}
            onClick={() => setActiveTipo(null)}
          >
            Todos
          </button>
          {TIPO_LIST.map((t) => (
            <button
              key={t}
              className={`filter-chip filter-chip--tipo${activeTipo === t ? " filter-chip--on" : ""}`}
              onClick={() => setActiveTipo(activeTipo === t ? null : t)}
              style={activeTipo === t ? { background: TIPO_COLOR[t]?.bg, color: TIPO_COLOR[t]?.color, borderColor: TIPO_COLOR[t]?.color + "66" } : {}}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <span className="filter-label">CCAA</span>
          <button
            className={`filter-chip${!activeCCAA ? " filter-chip--on" : ""}`}
            onClick={() => setActiveCCAA(null)}
          >
            Todas
          </button>
          {CCAA_LIST.map((ccaa) => (
            <button
              key={ccaa}
              className={`filter-chip${activeCCAA === ccaa ? " filter-chip--on" : ""}`}
              onClick={() => setActiveCCAA(activeCCAA === ccaa ? null : ccaa)}
            >
              {ccaa}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="centros-body">

        {noResults && (
          <div className="no-results">
            <strong>Sin resultados exactos</strong>
            No hay centros registrados para &quot;{search}&quot; todavía.
            <br />
            <span style={{ fontSize: 14, marginTop: 8, display: "block" }}>
              Prueba con una ciudad cercana o un código postal de la provincia.
            </span>
          </div>
        )}

        {/* Exact results */}
        {search.trim() && exact.length > 0 && (
          <div className="centros-grid" style={{ marginBottom: proximity.length ? "2rem" : 0 }}>
            {exact.map((c) => <CentroCard key={c.id} centro={c} />)}
          </div>
        )}

        {/* Proximity expansion */}
        {proximity.length > 0 && (
          <>
            <p className="proximity-notice">
              {exact.length === 0
                ? `No hay centros exactos para "${search}" — mostrando centros de la ${proximityReason.toLowerCase()}:`
                : `También cerca (${proximityReason.toLowerCase()}):`}
            </p>
            <div className="centros-grid">
              {proximity.map((c) => <CentroCard key={c.id} centro={c} />)}
            </div>
          </>
        )}

        {/* Más cercanos (solo si el usuario ha compartido su ubicación) */}
        {grouped && userLat != null && (
          <section className="ccaa-section">
            <div className="section-head"><h2 className="ccaa-title">Los más cercanos a ti</h2></div>
            <div className="centros-grid">
              {exact.filter(c => typeof c.distKm === "number").sort((a, b) => a.distKm - b.distKm).slice(0, 9).map((c) => <CentroCard key={`n${c.id}`} centro={c} />)}
            </div>
          </section>
        )}

        {!search.trim() && (
          <section className="by-city" aria-labelledby="por-ciudad">
            <h2 id="por-ciudad" className="ccaa-title">Elige tu ciudad</h2>
            <p className="by-city-sub">Ordenadas por número de centros. Cada ciudad tiene su página con todos los boxes y gimnasios, dirección y web, y las carreras híbridas de la provincia.</p>
            <ul className="by-city-list">
              {CENTER_CITIES.map((c) => (
                <li key={c.slug}><a href={`/centros-entrenamiento/${c.slug}`}>HYROX en {c.name} <span>{c.count}</span></a></li>
              ))}
            </ul>
          </section>
        )}

        {/* Grouped (no search) */}
        {grouped &&
          Object.entries(grouped)
            .sort((a, b) => b[1].length - a[1].length)
            .map(([ccaa, boxes]) => (
              <section key={ccaa} className="ccaa-section">
                <div className="section-head">
                  <h2 className="ccaa-title">{ccaa}</h2>
                  <span className="section-count">{boxes.length} centro{boxes.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="centros-grid">
                  {(expandedCCAA[ccaa] ? boxes : boxes.slice(0, PER_GROUP)).map((c) => <CentroCard key={c.id} centro={c} />)}
                </div>
                {boxes.length > PER_GROUP && !expandedCCAA[ccaa] && (
                  <button type="button" className="show-more" onClick={() => setExpandedCCAA((e) => ({ ...e, [ccaa]: true }))}>
                    Ver los {boxes.length} centros de {ccaa}
                  </button>
                )}
              </section>
            ))}


        {/* CTA */}
        <div className="cta-block">
          <p className="cta-block-title">¿Tu centro no aparece?</p>
          <p className="cta-block-sub">
            Si gestionas un centro de entrenamiento funcional, CrossFit, HYROX u OCR
            y quieres aparecer en el directorio, escríbenos. El listado es gratuito.
          </p>
          <Link href="/contacto-organizadores" className="btn-line cta-line">
            Añadir mi centro
          </Link>
        </div>

        {/* Contenido pilar (22-12-2026): comunidades, training clubs, cómo elegir y FAQ */}
        <section className="guide-body centros-pillar" aria-labelledby="por-comunidad">
          <h2 id="por-comunidad">Centros por comunidad</h2>
          <ul className="centros-ccaa">
            {CITIES_BY_CCAA.map(({ ccaa, cities, n }) => (
              <li key={ccaa}>
                <strong>{ccaa}</strong> <span className="centros-ccaa-n">{n} centros</span>
                <span className="centros-ccaa-cities">{cities.map((c, i) => <span key={c.slug}>{i > 0 && " · "}<a href={`/centros-entrenamiento/${c.slug}`}>{c.name}</a></span>)}</span>
              </li>
            ))}
          </ul>

          <h2 id="training-club">Qué es un training club oficial de HYROX</h2>
          <p>
            Es un gimnasio afiliado a HYROX. Tiene el material de las ocho estaciones (SkiErg, trineo para empujar y arrastrar, remo, kettlebells
            para el farmers carry, saco para las zancadas y balón de wall balls), entrenadores formados por HYROX y clases con el formato de la competición.
            En el directorio hay {HYROX_CLUBS.length}, marcados como «HYROX»: {HYROX_CLUBS.slice(0, 6).map(c => `${c.nombre} (${c.ciudad})`).join(", ")}{HYROX_CLUBS.length > 6 ? " y más" : ""}.
          </p>
          <p>
            No hace falta entrenar en uno para competir. La diferencia está en el trineo y en los pesos: en un training club los ensayas con la carga
            de tu categoría, que es lo que más sorprende el día de la carrera a quien viene solo de correr.
          </p>

          <h2 id="elegir-gimnasio">Cómo elegir gimnasio para preparar una carrera híbrida</h2>
          <ul>
            <li><strong>Trineo y espacio para moverlo:</strong> es la estación que más diferencia marca y la que menos gimnasios tienen. Pregunta cuántos metros de pista hay.</li>
            <li><strong>SkiErg y remo:</strong> mejor si hay varios, para no esperar en las horas punta.</li>
            <li><strong>Horario de sala libre:</strong> las clases dirigidas ayudan, pero necesitarás tiempo para tus propias series.</li>
            <li><strong>Cerca de donde corres:</strong> la mitad del plan es carrera. Un box a 5 minutos de tu ruta habitual te ahorra días perdidos.</li>
            <li><strong>Bono o drop-in:</strong> si ya pagas un gimnasio, busca un box que venda clases sueltas para las sesiones específicas.</li>
          </ul>
          <p>
            Cuando tengas fecha, el <Link href="/plan-entrenamiento-hyrox">plan de entrenamiento gratis</Link> te dice qué sesiones hacer en el gimnasio y cuáles en la calle,
            y en el <Link href="/calendario">calendario de carreras híbridas</Link> ves qué pruebas tienes cerca.
          </p>

          <FaqBlock faq={CENTROS_FAQ} id="faq" />
        </section>

        <div className="bottom-links">
          <Link href="/calendario" className="bottom-link bottom-link--accent">
            Calendario de eventos →
          </Link>
          <Link href="/calculadora-hyrox" className="bottom-link bottom-link--muted">
            Calculadora HYROX →
          </Link>
          <Link href="/blog" className="bottom-link bottom-link--muted">
            Blog y guías →
          </Link>
        </div>
      </div>

      <CookieBanner />
    </>
  );
}

/* ── Card ───────────────────────────────────────────────────────────────── */
function CentroCard({ centro }) {
  const tc = TIPO_COLOR[centro.tipo] || { color: "var(--text-muted)", bg: "rgba(20,22,26,0.12)" };
  const mapsUrl = `https://maps.google.com?q=${encodeURIComponent(
    [centro.nombre, centro.direccion, centro.ciudad].filter(Boolean).join(" ")
  )}`;
  const hasWeb = centro.web && centro.web.trim();
  const hasTel = !!centro.telefono;
  const webUrl = hasWeb
    ? centro.web
    : `https://www.google.com/search?q=${encodeURIComponent([centro.nombre, centro.ciudad].filter(Boolean).join(" "))}`;

  return (
    <article className="centro-card">
      <div className="centro-card-header">
        <h3 className="centro-nombre">{centro.nombre}</h3>
        {centro.tipo && (
          <span className="tipo-badge" style={{ background: tc.bg, color: tc.color }}>
            {centro.tipo}
          </span>
        )}
      </div>

      {(centro.ciudad || centro.codigo_postal) && (
        <div className="centro-loc">
          {centro.ciudad && <span className="centro-ciudad">{centro.ciudad}</span>}
          {centro.codigo_postal && <span className="centro-cp">{centro.codigo_postal}</span>}
        </div>
      )}

      {centro.direccion && <p className="centro-dir">{centro.direccion}</p>}
      {typeof centro.distKm === 'number' && centro.distKm >= 0 && (
        <div className="centro-dist" style={{fontSize: 14, color: 'var(--muted)'}}>A ~{centro.distKm.toFixed(1)} km</div>
      )}

      <div className="centro-links">
        <a
          href={webUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="centro-link centro-link--web"
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M22 12a10 10 0 1 1-9-9"/>
            <path d="M15 7h6v6"/>
          </svg>
          {hasWeb ? "Web" : "Buscar"}
        </a>
        {hasTel && (
          <a href={`tel:${centro.telefono.replace(/[\s-]/g, "")}`} className="centro-link centro-link--tel">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.84a16 16 0 0 0 6 6l.86-.86a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16.92z"/>
            </svg>
            Llamar
          </a>
        )}
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="centro-link" style={{ marginLeft: "auto" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          Mapa
        </a>
      </div>
    </article>
  );
}
