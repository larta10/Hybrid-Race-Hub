// Tareas reales en móvil (390 × 844) contando toques. node scripts/qa/tareas-movil.mjs [base]
import { chromium } from "@playwright/test";
const BASE = process.argv[2] || "http://localhost:3000";
const b = await chromium.launch({ channel: "chrome" });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => { try { localStorage.setItem("hrh_consent", JSON.stringify({ a: false, p: false, v: 1, t: "qa" })); } catch {} });
const out = [];
async function task(name, max, fn) {
  const p = await ctx.newPage(); let taps = 0;
  const tap = async loc => { await loc.first().scrollIntoViewIfNeeded(); await loc.first().tap(); taps++; await p.waitForLoadState("networkidle").catch(() => {}); };
  try { const res = await fn(p, tap); taps += p.extraTaps || 0; out.push({ name, taps, max, ok: taps <= max && !!res, res }); }
  catch (e) { out.push({ name, taps, max, ok: false, res: "ERROR " + e.message.split("\n")[0] }); }
  await p.close();
}
await task("Carrera en Madrid en marzo → inscripción oficial", 4, async (p, tap) => {
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await tap(p.locator(".chip-nav a", { hasText: /^Madrid/ }));
  const head = p.locator(".rcm-head", { hasText: /marzo/i });
  const row = head.locator("xpath=following-sibling::ol[1]//a[contains(@class,'rc-open')]");
  await tap(row);
  const cta = p.locator("a", { hasText: "Inscribirme en la web oficial" });
  const href = await cta.first().getAttribute("href");
  p.extraTaps = 1; // el toque final en "Inscribirme" (abre la web oficial)
  return `${p.url().replace(BASE, "")} → ${href}`;
});
await task("Club HYROX en Valencia", 3, async (p, tap) => {
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await tap(p.locator("a.acc", { hasText: "Dónde entrenar" }));
  const card = p.locator("li.cc", { hasText: "Valencia" }).filter({ hasText: "HYROX oficial" });
  const name = (await card.first().locator("h3, strong, .cc-name").first().textContent())?.trim();
  const link = card.first().locator(".cc-links a").first();
  const href = await link.getAttribute("href"); p.extraTaps = 1;
  return `${name} → ${href}`;
});
await task("Empezar el plan", 2, async (p, tap) => {
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await tap(p.locator("a.acc", { hasText: "Plan gratis" }));
  await tap(p.locator("button", { hasText: "HYROX individual" }));
  return p.url().replace(BASE, "");
});
await b.close();
for (const t of out) console.log(t.ok ? "OK " : "NO ", `${t.taps}/${t.max}`, t.name, "·", t.res);
