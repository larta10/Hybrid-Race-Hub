// Comprueba las webs oficiales (campo url) de las carreras: estado HTTP, redirección a otro dominio y DNS.
//   node scripts/check-race-urls.mjs races.json salida.json
import { readFileSync, writeFileSync } from "node:fs";
const rows = JSON.parse(readFileSync(process.argv[2], "utf8"));
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const urls = [...new Set(rows.map(r => r.url).filter(Boolean))];
const out = {};
async function check(u) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
      const r = await fetch(u, { method, redirect: "follow", signal: ctl.signal, headers: { "user-agent": UA, "accept-language": "es-ES,es" } });
      clearTimeout(t);
      if (method === "HEAD" && (r.status >= 400)) continue;
      const fin = new URL(r.url);
      return { status: r.status, final: r.url, otherHost: fin.hostname.replace(/^www\./, "") !== new URL(u).hostname.replace(/^www\./, "") };
    } catch (e) { if (method === "GET") return { status: 0, error: (e.cause?.code || e.name || e.message) }; }
  }
}
let i = 0;
await Promise.all(Array.from({ length: 8 }, async () => { while (i < urls.length) { const u = urls[i++]; out[u] = await check(u); } }));
const bad = rows.filter(r => r.url && (out[r.url].status === 0 || out[r.url].status >= 400 || out[r.url].otherHost)).map(r => ({ id: r.id, nombre: r.nombre, fecha: r.fecha_iso, url: r.url, ...out[r.url] }));
writeFileSync(process.argv[3], JSON.stringify({ checked: urls.length, bad }, null, 1));
console.log(urls.length, "URLs;", bad.length, "carreras con problemas");
for (const b of bad) console.log(b.fecha, b.id, b.nombre, "|", b.url, "→", b.status || b.error, b.otherHost ? "OTRO DOMINIO " + b.final : "");
