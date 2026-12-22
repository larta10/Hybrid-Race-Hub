// Pantallas (alto total / 844 a 390 px) y palabras (mismo método que crawl-site.mjs) de las páginas del rediseño.
//   node scripts/qa/medir-rediseno.mjs [base] [salida.json]
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const OUT = process.argv[3];
export const PAGES = [
  ["/", 6, 500], ["/calendario", 9, 1400], ["/centros-entrenamiento", 5, 600], ["/plan-entrenamiento-hyrox", 5, 700],
  ["/carreras-hibridas/andalucia", 5, 450], ["/carreras/hyrox-madrid-2027", 3.5, 300],
  ["/que-es-una-carrera-hibrida", null, 900], ["/blog/que-es-hurbax", null, 900], ["/blog/que-es-el-hyatlon", null, 900],
  ["/blog/hyrox-vs-carrera-hibrida-diferencias", null, 900], ["/blog/que-es-hyrox", null, 900],
  ["/blog/carreras-hibridas-principiantes-primera-prueba", null, 900], ["/blog/material-hyrox-carreras-obstaculos", null, 900],
];
const decode = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ");
function words(html) {
  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<header class="sh"[\s\S]*?<\/header>/gi, " ").replace(/<footer class="site-footer"[\s\S]*?<\/footer>/gi, " ")
    .replace(/<nav class="(sh-|crumbs)[^"]*"[\s\S]*?<\/nav>/gi, " ").replace(/<[^>]+>/g, " ");
  return decode(body).split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
}
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => { try { localStorage.setItem("hrh_consent", JSON.stringify({ a: false, p: false, v: 1, t: "qa" })); } catch {} });
const page = await ctx.newPage();
const rows = [];
for (const [p, maxS, maxW] of PAGES) {
  const html = await (await fetch(BASE + p)).text();
  await page.goto(BASE + p, { waitUntil: "networkidle" });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const r = { path: p, pantallas: +(h / 844).toFixed(1), palabras: words(html), maxS, maxW };
  r.ok = (maxS == null || r.pantallas <= maxS) && r.palabras <= maxW;
  rows.push(r);
  console.log(`${r.ok ? "OK " : "-- "}${p.padEnd(52)} ${String(r.pantallas).padStart(5)} pant (máx ${maxS ?? "—"})  ${String(r.palabras).padStart(5)} pal (máx ${maxW})`);
}
if (OUT) writeFileSync(OUT, JSON.stringify(rows, null, 1));
await browser.close();
