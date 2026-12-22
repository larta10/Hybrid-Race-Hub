// Prueba del buscador y los filtros del calendario en móvil (390x844), como un usuario real.
//   node scripts/qa/calendar-filters.mjs [base]
import { chromium } from "@playwright/test";
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => { try { localStorage.setItem("hrh_consent", JSON.stringify({ a: false, p: false, v: 1, t: "qa" })); } catch {} });
const page = await ctx.newPage();
const count = async () => (await page.locator(".cal-count strong").first().textContent()).trim();
const log = (...a) => console.log(...a);
await page.goto(BASE + "/calendario", { waitUntil: "networkidle" });
log("inicio:", await count(), "carreras ·", page.url());

await page.fill(".cal-search input", "hyrox madrid"); await page.waitForTimeout(400);
log("'hyrox madrid':", await count(), "·", page.url(), "·", (await page.locator(".rc-name").allTextContents()).join(" | "));
await page.fill(".cal-search input", "madrid hyrox"); await page.waitForTimeout(400);
log("'madrid hyrox' (orden inverso):", await count());
await page.fill(".cal-search input", ""); await page.waitForTimeout(300);

await page.locator('.cal-chips[aria-label="Región"] button', { hasText: "Andalucía" }).first().click(); await page.waitForTimeout(300);
log("región Andalucía:", await count(), "·", page.url());
await page.locator('.cal-chips[aria-label="Modalidad"] button', { hasText: "DEKA" }).first().click(); await page.waitForTimeout(300);
log("+ modalidad DEKA:", await count(), "·", page.url());
await page.locator('.cal-chips[aria-label="Mes"] button').nth(2).click(); await page.waitForTimeout(300);
const n = await count();
log("+ mes:", n, "·", page.url());
if (n === "0") log("sin resultados -> salidas:", (await page.locator(".cal-escapes button").allTextContents()).join(" | "));
// Quita el mes y entra en una ficha, luego atrás
await page.locator('.cal-chips[aria-label="Mes"] button', { hasText: "Todas" }).click(); await page.waitForTimeout(300);
const before = page.url(); const c1 = await count();
await page.locator(".rc-open").first().click(); await page.waitForLoadState("networkidle");
log("ficha:", page.url());
await page.goBack(); await page.waitForLoadState("networkidle"); await page.waitForTimeout(600);
log("atrás:", page.url() === before ? "misma URL" : `URL distinta ${page.url()}`, "·", await count(), "carreras (antes", c1 + ")");
log("canónica con filtros:", await page.locator('link[rel="canonical"]').getAttribute("href"));
// Abrir una URL con filtros directamente (compartida)
await page.goto(BASE + "/calendario?modalidad=HYROX", { waitUntil: "networkidle" }); await page.waitForTimeout(400);
log("URL compartida ?modalidad=HYROX:", await count(), "carreras");
await page.goto(BASE + "/calendario?q=hyrox%20madrid", { waitUntil: "networkidle" }); await page.waitForTimeout(400);
log("SearchAction ?q=hyrox madrid:", await count(), "carreras");
await browser.close();
