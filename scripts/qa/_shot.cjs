// node shot.cjs out_dir path1 path2 ... (390x844, scroll completo antes de capturar)
const { chromium } = require("@playwright/test");
(async () => {
  const [out, ...paths] = process.argv.slice(2);
  const b = await chromium.launch({ channel: "chrome" });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await c.addInitScript(() => { try { localStorage.setItem("hrh_consent", JSON.stringify({ a: false, p: false, v: 1, t: "qa" })); } catch {} });
  const p = await c.newPage();
  for (const u of paths) {
    await p.goto("http://localhost:3000" + u, { waitUntil: "networkidle" });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } window.scrollTo(0, 0); });
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/${u.replace(/\W+/g, "_") || "home"}.png`, fullPage: true });
  }
  await b.close();
})();
