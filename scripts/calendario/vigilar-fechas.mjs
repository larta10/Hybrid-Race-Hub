// Vigilante mensual del calendario: lee las webs oficiales de los grandes organizadores, saca las fechas futuras
// que publican y avisa por email a hola@hybridracehub.com si alguna no está en la tabla races.
// Solo avisa: no inserta nada. Cada fecha nueva hay que comprobarla a mano (edición, día y sede) antes de añadirla.
//
//   node scripts/calendario/vigilar-fechas.mjs            (SIN_EMAIL=true para ver el resultado sin mandar correo)
import { createClient } from "@supabase/supabase-js";

const DESTINO = "hola@hybridracehub.com";
const ORGANIZADORES = [
  { nombre: "Farinato Race", patron: /farinato/i, webs: ["https://farinatorace.es/"] },
  { nombre: "HYROX", patron: /hyrox/i, webs: ["https://hyrox.es/eventos/"] },
  { nombre: "Spartan / DEKA", patron: /spartan|deka/i, webs: ["https://es.spartan.com/es/race/find-race"] },
  { nombre: "HURBAX", patron: /hurbax/i, webs: ["https://hurbax.com/", "https://hurbax.com/eventos"] },
  { nombre: "Hyatlón", patron: /hyatl/i, webs: ["https://hyatlon.org/"] },
  { nombre: "Survivor Race", patron: /survivor/i, webs: ["https://survivor-race.com/"] },
  { nombre: "Desafío de Guerreros", patron: /desaf[ií]o de guerreros/i, webs: ["https://www.desafiodeguerreros.com.es/"] },
];

const MESES = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
  ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, sept: 9, oct: 10, nov: 11, dic: 12,
  january: 1, february: 2, march: 3, april: 4, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, apr: 4, aug: 8, dec: 12 };
const iso = (y, m, d) => (m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null);

/** Fechas con año que aparecen en el texto: "17 de marzo de 2027", "17-21 marzo 2027", "17/03/2027", "2027-03-17", "March 17, 2027". */
export function fechasEnTexto(texto) {
  const t = texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ");
  const out = new Set();
  const mes = Object.keys(MESES).sort((a, b) => b.length - a.length).join("|");
  for (const m of t.matchAll(new RegExp(`\\b(\\d{1,2})(?:\\s*(?:-|al|y|a)\\s*\\d{1,2})?\\s+(?:de\\s+)?(${mes})\\.?(?:\\s+de)?,?\\s+(20\\d\\d)\\b`, "g")))
    out.add(iso(+m[3], MESES[m[2]], +m[1]));
  for (const m of t.matchAll(new RegExp(`\\b(${mes})\\.?\\s+(\\d{1,2})(?:\\s*-\\s*\\d{1,2})?,?\\s+(20\\d\\d)\\b`, "g")))
    out.add(iso(+m[3], MESES[m[1]], +m[2]));
  for (const m of t.matchAll(/\b(\d{1,2})[/.](\d{1,2})[/.](20\d\d)\b/g)) out.add(iso(+m[3], +m[2], +m[1]));
  // HYROX: "05-07.02.27" (días, mes y año con dos cifras)
  for (const m of t.matchAll(/(?<![\d/-])(\d{2})(?:[-/]\d{2})?\.(\d{2})\.(\d{2})\b/g)) out.add(iso(2000 + +m[3], +m[2], +m[1]));
  for (const m of t.matchAll(/\b(20\d\d)-(\d{2})-(\d{2})\b/g)) out.add(iso(+m[1], +m[2], +m[3]));
  out.delete(null);
  return [...out].sort();
}

/** Eventos en JSON-LD (SportsEvent/Event con startDate); fuera los de países que no sean España o Andorra. */
export function fechasJsonLd(html) {
  const out = new Set();
  const visitar = (n) => {
    if (Array.isArray(n)) return n.forEach(visitar);
    if (!n || typeof n !== "object") return;
    if (/Event$/.test(String(n["@type"] || "")) && /^20\d\d-\d\d-\d\d/.test(n.startDate || "")) {
      const pais = n.location?.address?.addressCountry;
      if (!pais || /^(ES|AD|Spain|España|Andorra)$/i.test(pais)) out.add(n.startDate.slice(0, 10));
    }
    Object.values(n).forEach(visitar);
  };
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { visitar(JSON.parse(m[1])); } catch { /* JSON-LD roto: se ignora */ }
  }
  return [...out];
}

const texto = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ");
const dias = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;

async function main() {
  const hoy = new Date().toISOString().slice(0, 10);
  const db = createClient(process.env.SUPABASE_URL || "https://ssyljhtganuaanczxeep.supabase.co", process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { data: races, error } = await db.from("races").select("nombre,fecha_iso").gte("fecha_iso", hoy);
  if (error) throw new Error(`races: ${error.message}`);

  const nuevas = [], fallos = [];
  for (const o of ORGANIZADORES) {
    const conocidas = races.filter((r) => o.patron.test(r.nombre)).map((r) => r.fecha_iso);
    for (const web of o.webs) {
      let html;
      try {
        const r = await fetch(web, { headers: { "User-Agent": "Mozilla/5.0 (calendario Hybrid Race Hub)" }, signal: AbortSignal.timeout(30000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        html = await r.text();
      } catch (e) {
        fallos.push(`${o.nombre} · ${web}: ${e.message}`);
        continue;
      }
      const jsonLd = fechasJsonLd(html);
      const fechas = (jsonLd.length ? jsonLd : fechasEnTexto(texto(html))).filter((f) => f >= hoy).sort();
      const sinFila = fechas.filter((f) => !conocidas.some((c) => dias(c, f) <= 3));
      console.log(`${o.nombre} · ${web}: ${fechas.length} fechas futuras, ${sinFila.length} sin fila en races`);
      for (const f of sinFila) if (!nuevas.some((n) => n.organizador === o.nombre && n.fecha === f)) nuevas.push({ organizador: o.nombre, fecha: f, web });
    }
  }

  if (!nuevas.length && fallos.length < ORGANIZADORES.length) return console.log("Sin fechas nuevas.");
  const cuerpo = [
    nuevas.length ? `Fechas publicadas en webs oficiales que no están en el calendario:\n${nuevas.map((n) => `- ${n.fecha} · ${n.organizador} · ${n.web}`).join("\n")}` : "Ninguna web se pudo leer: revisa el vigilante.",
    "Antes de añadir nada, abre la web y comprueba edición, día exacto y sede. Este aviso no inserta nada.",
    fallos.length ? `Webs que no se pudieron leer:\n${fallos.map((f) => `- ${f}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
  console.log(`\n${cuerpo}`);
  if (process.env.SIN_EMAIL === "true") return;
  if (!process.env.RESEND_API_KEY) throw new Error("Falta RESEND_API_KEY: no se puede avisar");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Hybrid Race Hub <hola@hybridracehub.com>", to: [DESTINO], subject: `Calendario: ${nuevas.length} fechas nuevas en webs oficiales`, text: cuerpo }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
  console.log(`Aviso enviado a ${DESTINO}.`);
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("vigilar-fechas.mjs")) {
  main().catch((e) => { console.error(e.message); process.exitCode = 1; });
}
