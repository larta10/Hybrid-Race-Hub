// axe-core (WCAG 2.1 A/AA) en las 12 URLs de la auditoría, en móvil 390x844 y tema oscuro por defecto.
//   node scripts/qa/axe-2026-12-22.mjs [base] [--light]
import { chromium } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const BASE = (process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://localhost:3000").replace(/\/$/, "");
const LIGHT = process.argv.includes("--light");
const PATHS = ["/", "/calendario", "/calendario/2027/enero", "/carreras/hyrox-madrid-2027", "/carreras/hybrid-day-vigo-2026",
  "/carreras-hibridas/andalucia", "/centros-entrenamiento", "/centros-entrenamiento/vigo", "/blog/calendario-hyrox-espana-2027",
  "/plan-entrenamiento-hyrox", "/que-es-una-carrera-hibrida", "/contacto-organizadores"];
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(light => {
  try { localStorage.setItem("hrh_consent", JSON.stringify({ a: false, p: false, v: 1, t: "qa" })); if (light) localStorage.setItem("hrh_theme", "light"); } catch {}
}, LIGHT);
const page = await ctx.newPage();
let serious = 0;
for (const p of PATHS) {
  await page.goto(BASE + p, { waitUntil: "networkidle" });
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const bad = r.violations.filter(v => v.impact === "serious" || v.impact === "critical");
  const minor = r.violations.filter(v => !bad.includes(v));
  serious += bad.length;
  console.log(p, bad.length ? "" : "OK", minor.length ? `(menores: ${minor.map(v => v.id).join(", ")})` : "");
  for (const v of bad) console.log(`  ${v.impact} ${v.id} x${v.nodes.length}: ${v.nodes.slice(0, 3).map(n => n.target.join(" ") + (n.any[0]?.message ? " — " + n.any[0].message.slice(0, 110) : "")).join(" | ")}`);
}
console.log(serious ? `${serious} reglas graves o críticas` : "Sin errores graves ni críticos");
await browser.close();
