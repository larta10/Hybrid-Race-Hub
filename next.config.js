/** @type {import('next').NextConfig} */
const RACE_REDIRECTS = require("./lib/race-redirects.json");


const nextConfig = {
  reactStrictMode: true,

  // `next lint` de Next 14 no entiende ESLint 9 ("Invalid Options: useEslintrc, extensions").
  // El lint va aparte, con `npm run lint` (paso propio en el CI).
  eslint: { ignoreDuringBuilds: true },

  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },

  // Las antiguas páginas /calendario/<ciudad> pasan a /carreras-hibridas/<ciudad> (301).
  // Solo redirecciones de ruta: el dominio no se toca desde el código.
  async redirects() {
    return [
      ...["bilbao", "barcelona", "madrid", "valencia", "malaga", "sevilla", "zaragoza", "murcia"].map(slug => ({
        source: `/calendario/${slug}`,
        destination: `/carreras-hibridas/${slug}`,
        permanent: true,
      })),
      // Fichas de ediciones ya celebradas con la siguiente edición publicada (lib/race-redirects.json)
      ...Object.entries(RACE_REDIRECTS).filter(([k]) => !k.startsWith("_")).map(([from, to]) => ({
        source: `/carreras/${from}`, destination: `/carreras/${to}`, statusCode: 301,
      })),
      // Meses de 2026 ya pasados -> mismo mes de 2027 (diciembre de 2026 lo redirige la propia página desde el 1 de enero)
      ...["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre"].map(mes => ({
        source: `/calendario/2026/${mes}`, destination: `/calendario/2027/${mes}`, statusCode: 301,
      })),
      // Pilar HYROX: la guía 2026-2027 pasa a ser la de 2027
      { source: "/blog/calendario-hyrox-espana-2026-2027", destination: "/blog/calendario-hyrox-espana-2027", statusCode: 301 },
      // El generador de planes se mudó a la página pilar (11/2026). 301 para no perder los enlaces ni el tráfico.
      { source: "/plan-entrenamiento", destination: "/plan-entrenamiento-hyrox", statusCode: 301 },
      // Rediseño 22-12-2026: páginas sin impresiones consolidadas en la guía más cercana (contenido útil movido allí)
      { source: "/productos", destination: "/blog/material-hyrox-carreras-obstaculos", statusCode: 301 },
      { source: "/productos/:categoria", destination: "/blog/material-hyrox-carreras-obstaculos", statusCode: 301 },
      { source: "/race-hub", destination: "/", statusCode: 301 },
      { source: "/blog/zapatillas-hyrox-running-hibrido-2026", destination: "/blog/material-hyrox-carreras-obstaculos", statusCode: 301 },
      { source: "/blog/hyrox-vs-ocr-diferencias", destination: "/blog/hyrox-vs-carrera-hibrida-diferencias", statusCode: 301 },
      { source: "/blog/primera-carrera-obstaculos-guia", destination: "/blog/carreras-hibridas-principiantes-primera-prueba", statusCode: 301 },
      { source: "/blog/formato-individual-parejas-mixtas-equipo", destination: "/blog/que-es-hyrox", statusCode: 301 },
      { source: "/blog/como-saber-si-puedo-superar-la-carrera", destination: "/blog/carreras-hibridas-principiantes-primera-prueba", statusCode: 301 },
    ];
  },

  // Imágenes Open Graph del blog: URL pública /og (fuera de /api, que está bloqueado en robots.txt)
  async rewrites() {
    return [{ source: "/og", destination: "/api/og" }];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options",   value: "nosniff"                      },
          { key: "X-Frame-Options",           value: "SAMEORIGIN"                   },
          { key: "Referrer-Policy",           value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        /* Stub / coming-soon pages — keep out of Google */
        source: "/(centros-deportivos|calculadora)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      // Landings del plan abiertas con respuestas en la URL (desde el calendario o "Cambiar respuestas"):
      // noindex; el canonical de la página ya apunta a la landing limpia.
      ...["/plan-entrenamiento-hyrox", "/plan-entrenamiento-hyrox/:variante", "/plan-entrenamiento-ocr"].map(source => ({
        source,
        has: [{ type: "query", key: "prueba" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      })),
      {
        /* API routes — never indexed */
        source: "/api/(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
