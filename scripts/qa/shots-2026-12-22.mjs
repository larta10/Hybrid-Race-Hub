// Capturas de la revisión visual del 22-12-2026 (390x844 y 1440x900).
//   node scripts/qa/shots-2026-12-22.mjs antes|despues [base]
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const [label = "antes", baseArg] = process.argv.slice(2);
const BASE = (baseArg || "http://localhost:3000").replace(/\/$/, "");
export const PAGES = [
  "/", "/calendario", "/calendario/2027/enero", "/carreras/hyrox-madrid-2027", "/carreras/hybrid-day-vigo-2026",
  "/carreras-hibridas/andalucia", "/centros-entrenamiento", "/centros-entrenamiento/vigo",
  "/blog/calendario-hyrox-espana-2027", "/plan-entrenamiento-hyrox", "/que-es-una-carrera-hibrida", "/contacto-organizadores",
];
const dir = `qa-screenshots/2026-12-22/${label}`;
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  await ctx.addInitScript(() => {
    try { localStorage.setItem("hrh_consent", JSON.stringify({ a: false, p: false, v: 1, t: "qa" })); } catch {}
    try { localStorage.setItem("hrh_cookies_ok", "1"); } catch {}
  });
  const page = await ctx.newPage();
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(300);
    const name = (p === "/" ? "home" : p.slice(1).replace(/\//g, "_")) + `-${w}`;
    await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
    // Objetivos táctiles de menos de 44 px (solo móvil)
    if (w < 500) {
      const small = await page.evaluate(() => [...document.querySelectorAll("main a, main button, main input, main summary, header a, header button")]
        .filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== "inline" && (r.height < 44 && r.width < 200 || r.height < 32); })
        .map(e => `${e.tagName.toLowerCase()}.${(e.className || "").toString().split(" ")[0]} "${(e.textContent || "").trim().slice(0, 25)}" ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      console.log(p, "overflow:", ov, "| pequeños:", [...new Set(small)].slice(0, 12).join(" ; "));
    }
  }
  await ctx.close();
}
await browser.close();
