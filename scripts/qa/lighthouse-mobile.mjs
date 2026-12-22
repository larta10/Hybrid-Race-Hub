// Lighthouse móvil (4 categorías) sobre las 12 URLs de la auditoría.
//   node scripts/qa/lighthouse-mobile.mjs [base] [salida.json]
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const OUT = process.argv[3] || "lighthouse-mobile.json";
export const PATHS = ["/", "/calendario", "/calendario/2027/enero", "/carreras/hyrox-madrid-2027", "/carreras/hybrid-day-vigo-2026",
  "/carreras-hibridas/andalucia", "/centros-entrenamiento", "/centros-entrenamiento/vigo", "/blog/calendario-hyrox-espana-2027",
  "/plan-entrenamiento-hyrox", "/que-es-una-carrera-hibrida", "/contacto-organizadores"];
const dir = mkdtempSync(join(tmpdir(), "lh-"));
const res = [];
for (const p of PATHS) {
  const f = join(dir, "r.json");
  try {
    execFileSync("npx", ["-y", "lighthouse@12.6.1", BASE + p, "--output=json", `--output-path=${f}`, "--quiet",
      "--only-categories=performance,accessibility,best-practices,seo", "--chrome-flags=--headless=new --no-sandbox"],
      { stdio: "ignore", shell: true, env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe" } });
    const j = JSON.parse(readFileSync(f, "utf8"));
    const c = j.categories, a = j.audits;
    const fails = Object.values(c).flatMap(cat => cat.auditRefs.filter(r => r.weight > 0 && a[r.id].score !== null && a[r.id].score < 0.9 && cat.id !== "performance").map(r => `${cat.id}:${r.id}`));
    const row = { path: p, perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), bp: Math.round(c["best-practices"].score * 100), seo: Math.round(c.seo.score * 100),
      lcp: a["largest-contentful-paint"].displayValue, cls: a["cumulative-layout-shift"].displayValue, tbt: a["total-blocking-time"].displayValue, fails };
    res.push(row);
    console.log(p, row.perf, row.a11y, row.bp, row.seo, "| LCP", row.lcp, "CLS", row.cls, "TBT", row.tbt, fails.length ? "| " + fails.join(" ") : "");
  } catch (e) { console.log(p, "ERROR", e.message.slice(0, 120)); }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
