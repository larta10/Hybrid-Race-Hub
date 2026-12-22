// Capturas de página completa tras recorrer la página (para que carguen las imágenes diferidas).
// node scripts/qa/_shot.cjs <carpeta> <base> <ancho> <prefijo> <ruta1> <ruta2> ...
const { chromium } = require("@playwright/test");
(async () => {
  const [out, base, width, prefix, ...paths] = process.argv.slice(2);
  const w = +width, mobile = w < 800;
  const b = await chromium.launch({ channel: "chrome" });
  const c = await b.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  await c.addInitScript(() => { try { localStorage.setItem("hrh_consent", JSON.stringify({ a: false, p: false, v: 1, t: "qa" })); } catch {} });
  const p = await c.newPage();
  for (const u of paths) {
    try {
      await p.goto(base + u, { waitUntil: "networkidle", timeout: 60000 });
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } window.scrollTo(0, 0); });
      await p.waitForTimeout(800);
      await p.screenshot({ path: `${out}/${prefix}${(u === "/" ? "_home" : u.replace(/\W+/g, "_"))}-${w}.jpg`, fullPage: true, type: "jpeg", quality: 70 });
      console.log("ok", prefix, u, w);
    } catch (e) { console.log("ERR", u, e.message.split("\n")[0]); }
  }
  await b.close();
})();
