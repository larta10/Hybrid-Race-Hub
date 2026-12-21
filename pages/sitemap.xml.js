import RACE_REDIRECTS from "../lib/race-redirects.json";
import { allSummaries, PER_PAGE } from "../lib/blog";
import { CATEGORIES } from "../lib/blog-categories";
import { SUPABASE_URL, ANON_KEY } from "../lib/shared";

import { SITE_URL } from "../lib/site";
import { fetchUpcomingRaces, fetchAllRaces, lastUpdated, raceEndDate } from "../lib/races-server";
import { monthsWithCounts, MIN_MONTH_RACES } from "../lib/calendar-months";
import { hubModalities } from "../lib/modalities";
import { HYBRID_CITIES, raceMatchesCity } from "../lib/hybrid-cities";
import { CENTER_CITIES } from "../lib/center-cities";
import { todayISO } from "../lib/races-server";
const BASE = `${SITE_URL}`;

// Última modificación real del contenido o de las metas de cada plantilla estática.
// Actualiza la fecha cuando cambies el texto visible o el title/description de la página.
const STATIC_LASTMOD = {
  "/que-es-una-carrera-hibrida": "2026-12-21",
  "/plan-entrenamiento-hyrox": "2026-12-21",
  "/plan-entrenamiento-hyrox/principiantes": "2026-11-11",
  "/plan-entrenamiento-hyrox/12-semanas": "2026-11-11",
  "/plan-entrenamiento-hyrox/dobles": "2026-11-11",
  "/plan-entrenamiento-ocr": "2026-11-11",
  "/centros-entrenamiento": "2026-12-21",
  "/calculadora-hyrox": "2026-10-27",
  "/race-hub": "2026-10-27",
  "/productos": "2026-11-10",
  "/sobre-nosotros": "2026-10-27",
  "/contacto-organizadores": "2026-10-27",
  "/politica-cookies": "2026-10-27",
  "/como-verificamos-las-carreras": "2026-11-03",
  "/organizadores": "2026-11-03",
  "/carreras-hibridas": "2026-12-21",
  "/privacidad": "2026-11-03",
  "/aviso-legal": "2026-11-03",
};
const RANKINGS_LASTMOD = "2026-11-10"; // guías de material (antes rankings)
// Fecha del último cambio de las plantillas de home, calendario y regiones
const TEMPLATE_LASTMOD = "2026-12-21";

const PRODUCT_SLUGS = [
  "relojes",
  "zapatillas-trail",
  "zapatillas-hyrox",
  "zapatillas-crossfit",
  "pulsometros",
  "ropa",
];

function buildSitemap(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ loc, lastmod, changefreq, priority }) => `  <url>
    <loc>${loc}</loc>
    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
}

export default function SitemapXml() {
  return null;
}

export async function getServerSideProps({ res }) {
  const today = new Date().toISOString().split("T")[0];
  const max = (...d) => d.filter(Boolean).sort().pop();
  const posts = allSummaries();
  const newest = posts.reduce((m, p) => (p.updated > m ? p.updated : m), "2026-01-01");
  const blogPages = Math.max(1, Math.ceil((posts.length - 1) / PER_PAGE));
  const races = await fetchUpcomingRaces();
  // Fichas indexables: futuras y celebradas hace menos de un año (después llevan noindex),
  // sin las que redirigen con 301 a su nueva edición (lib/race-redirects.json)
  const d365 = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  const fichas = (await fetchAllRaces()).filter(r => r.slug && (raceEndDate(r) || "") >= d365 && !RACE_REDIRECTS[r.slug]);
  const months = monthsWithCounts(races, todayISO()).filter(m => m.count >= MIN_MONTH_RACES);
  const hubs = hubModalities(races).filter(m => !m.fixedHub);
  const racesLastmod = max(lastUpdated(races), TEMPLATE_LASTMOD);
  // Solo ciudades con carreras futuras (las demás llevan noindex); lastmod = último cambio de sus carreras
  const cityPages = HYBRID_CITIES
    .map((c) => ({ slug: c.slug, races: races.filter((r) => raceMatchesCity(r, c)) }))
    .filter((c) => c.races.length)
    .map((c) => ({ slug: c.slug, lastmod: max(lastUpdated(c.races), TEMPLATE_LASTMOD) }));

  // Artículos de /comunidad (Supabase). Si falla, el sitemap se genera igual.
  let comunidad = [];
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/articles?select=slug,published_at&order=published_at.desc`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
    });
    if (r.ok) comunidad = (await r.json()).filter((a) => a.slug);
  } catch {}

  const urls = [
    { loc: `${BASE}/`,                          lastmod: racesLastmod, changefreq: "daily",   priority: "1.0" },
    { loc: `${BASE}/que-es-una-carrera-hibrida`, lastmod: STATIC_LASTMOD["/que-es-una-carrera-hibrida"], changefreq: "weekly",  priority: "0.9" },
    { loc: `${BASE}/calendario`,                lastmod: racesLastmod, changefreq: "daily",   priority: "0.9" },
    { loc: `${BASE}/blog`,                      lastmod: newest, changefreq: "weekly",  priority: "0.8" },
    // Plan de entrenamiento: página pilar y variantes (/mi-plan no va: lleva noindex)
    ...["/plan-entrenamiento-hyrox", "/plan-entrenamiento-hyrox/principiantes", "/plan-entrenamiento-hyrox/12-semanas", "/plan-entrenamiento-hyrox/dobles", "/plan-entrenamiento-ocr"]
      .map((p) => ({ loc: `${BASE}${p}`, lastmod: STATIC_LASTMOD[p], changefreq: "monthly", priority: p === "/plan-entrenamiento-hyrox" ? "0.9" : "0.8" })),
    ...["/centros-entrenamiento", "/calculadora-hyrox", "/race-hub", "/productos", "/sobre-nosotros", "/contacto-organizadores", "/politica-cookies", "/como-verificamos-las-carreras", "/organizadores", "/carreras-hibridas", "/privacidad", "/aviso-legal"]
      .map((p) => ({ loc: `${BASE}${p}`, lastmod: STATIC_LASTMOD[p], changefreq: "monthly", priority: p === "/centros-entrenamiento" ? "0.8" : "0.6" })),

    ...PRODUCT_SLUGS.map((slug) => ({
      loc: `${BASE}/productos/${slug}`,
      lastmod: RANKINGS_LASTMOD,
      changefreq: "monthly",
      priority: "0.7",
    })),

    ...cityPages.map(({ slug, lastmod }) => ({
      loc: `${BASE}/carreras-hibridas/${slug}`,
      lastmod,
      changefreq: "daily",
      priority: "0.8",
    })),

    // Fichas de carrera
    ...fichas.map((r) => ({
      loc: `${BASE}/carreras/${encodeURIComponent(r.slug)}`,
      lastmod: max(String(r.updated_at || "").slice(0, 10), TEMPLATE_LASTMOD),
      changefreq: "weekly",
      priority: "0.7",
    })),
    // Calendario por meses (solo meses con carreras; los vacíos llevan noindex). lastmod: último cambio de las carreras del mes
    ...months.map((m) => ({ loc: `${BASE}${m.href}`, lastmod: max(lastUpdated(races.filter((r) => (r.fecha_iso || "").startsWith(m.key))), TEMPLATE_LASTMOD), changefreq: "daily", priority: "0.7" })),
    // Hubs por modalidad (3 o más carreras futuras)
    ...hubs.map((m) => ({ loc: `${BASE}${m.hub}`, lastmod: racesLastmod, changefreq: "daily", priority: "0.7" })),

    // Centros por ciudad (solo ciudades con 3 o más centros)
    ...CENTER_CITIES.map((c) => ({
      loc: `${BASE}/centros-entrenamiento/${c.slug}`,
      lastmod: TEMPLATE_LASTMOD,
      changefreq: "monthly",
      priority: "0.6",
    })),

    // Artículos con su fecha real de última actualización
    ...posts.map((p) => ({
      loc: `${BASE}/blog/${p.slug}`,
      lastmod: p.updated,
      changefreq: "monthly",
      priority: "0.7",
    })),
    // Categorías del blog y páginas 2, 3… del listado
    ...CATEGORIES.map((c) => ({
      loc: `${BASE}/blog/categoria/${c.slug}`,
      lastmod: posts.filter((p) => p.catSlug === c.slug).reduce((m, p) => (p.updated > m ? p.updated : m), "2026-01-01"),
      changefreq: "weekly",
      priority: "0.6",
    })),
    ...Array.from({ length: blogPages - 1 }, (_, i) => ({
      loc: `${BASE}/blog/pagina/${i + 2}`,
      lastmod: newest,
      changefreq: "weekly",
      priority: "0.4",
    })),

    ...comunidad.map((a) => ({
      loc: `${BASE}/comunidad/${encodeURIComponent(a.slug)}`,
      lastmod: a.published_at ? String(a.published_at).split("T")[0] : today,
      changefreq: "monthly",
      priority: "0.5",
    })),
  ];

  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate");
  res.write(buildSitemap(urls));
  res.end();

  return { props: {} };
}
