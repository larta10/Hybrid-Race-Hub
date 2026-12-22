// Borra del bucket de Supabase (instagram) los archivos generados con más de 7 días:
// vídeos y portadas de reels/<fecha>/, imágenes de carruseles <fecha>/ y previas/<fecha>/ del control nocturno.
// No toca biblioteca/ (planos reales en uso) ni clips/ (clips aprobados): esos son la materia prima de los Reels.
//
//   node scripts/instagram/limpiar-storage.mjs [--dias=7] [--dry]
import { createClient } from "@supabase/supabase-js";

const dias = Number(process.argv.find((a) => a.startsWith("--dias="))?.split("=")[1] || 7);
const dry = process.argv.includes("--dry");
const url = process.env.SUPABASE_URL || "https://ssyljhtganuaanczxeep.supabase.co";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) {
  console.log("Sin SUPABASE_SERVICE_ROLE_KEY: no se limpia nada");
  process.exit(0);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const BUCKET = "instagram";
const madrid = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(d);
const limite = madrid(new Date(Date.now() - dias * 86400000));
const FECHA = /^\d{4}-\d{2}-\d{2}$/;

async function listarTodo(prefijo) {
  const out = [];
  const { data, error } = await db.storage.from(BUCKET).list(prefijo, { limit: 1000 });
  if (error) throw new Error(`${prefijo || "/"}: ${error.message}`);
  for (const it of data || []) {
    const ruta = prefijo ? `${prefijo}/${it.name}` : it.name;
    if (it.id === null) out.push(...(await listarTodo(ruta))); // carpeta
    else out.push(ruta);
  }
  return out;
}

let borrados = 0;
for (const base of ["", "reels", "previas"]) {
  const { data, error } = await db.storage.from(BUCKET).list(base, { limit: 1000 });
  if (error) { console.warn(`  ${base || "/"}: ${error.message}`); continue; }
  for (const d of data || []) {
    if (!FECHA.test(d.name) || d.name >= limite) continue;
    const prefijo = base ? `${base}/${d.name}` : d.name;
    const rutas = await listarTodo(prefijo);
    if (!rutas.length) continue;
    if (dry) { console.log(`  (prueba) borraría ${rutas.length} de ${prefijo}`); continue; }
    for (let i = 0; i < rutas.length; i += 100) {
      const { error: e2 } = await db.storage.from(BUCKET).remove(rutas.slice(i, i + 100));
      if (e2) console.warn(`  ${prefijo}: ${e2.message}`);
      else borrados += Math.min(100, rutas.length - i);
    }
    console.log(`  ${prefijo}: ${rutas.length} archivos`);
  }
}
console.log(`Limpieza de Storage (más de ${dias} días, antes del ${limite}): ${borrados} archivos borrados${dry ? " (prueba)" : ""}`);
