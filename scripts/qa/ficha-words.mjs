// Palabras útiles de cada ficha futura: texto del <article> sin migas, listas de enlaces ni bloque de relacionados.
//   node scripts/qa/ficha-words.mjs [base]
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const cal = await (await fetch(BASE + "/calendario")).text();
const slugs = [...new Set([...cal.matchAll(/href="\/carreras\/([a-z0-9-]+)"/g)].map(m => m[1]))];
const today = new Date().toISOString().slice(0, 10);
const rows = [];
const sentences = new Map();
for (const s of slugs) {
  const h = await (await fetch(`${BASE}/carreras/${s}`)).text();
  if (/Esta edición ya se celebró/.test(h)) continue;
  let a = (h.match(/<article[\s\S]*?<\/article>/) || [""])[0];
  a = a.replace(/<nav[\s\S]*?<\/nav>/g, " ").replace(/<ul class="plain-list"[\s\S]*?<\/ul>/g, " ").replace(/<aside class="related[\s\S]*?<\/aside>/g, " ")
    .replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ");
  const words = a.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
  rows.push({ s, words });
  for (const sent of a.split(/(?<=[.:])\s+/).map(x => x.replace(/\s+/g, " ").trim()).filter(x => x.length > 60)) sentences.set(sent, (sentences.get(sent) || 0) + 1);
}
rows.sort((a, b) => a.words - b.words);
console.log("fichas futuras:", rows.length, "· mínimo:", rows[0]?.words, "· mediana:", rows[Math.floor(rows.length / 2)]?.words, "· <250:", rows.filter(r => r.words < 250).map(r => `${r.s} (${r.words})`).join(", ") || "ninguna");
const rep = [...sentences].filter(([, n]) => n > rows.length * 0.5).sort((a, b) => b[1] - a[1]);
console.log("frases en más de la mitad de fichas:", rep.length);
rep.slice(0, 8).forEach(([t, n]) => console.log(" ", n, t.slice(0, 110)));
