// Comprobación de seguridad: a las 22:00 de Madrid tiene que haber una publicación del día en ig_posts_log.
// Si no la hay, email a hola@hybridracehub.com (lib/alertas.mjs) y el workflow sale en rojo: un workflow en verde que
// no ha publicado NO es un éxito. De 0:00 a 5:59 (cron con retraso) vigila el día anterior.
// Un solo aviso por día: deja una fila "vigilancia-<día>" (status failed) en ig_posts_log y no repite si ya existe.
//
//   node scripts/instagram/vigilar-publicacion.mjs            (FORZAR=true para comprobar aunque no sean las 22:00)
import { createClient } from "@supabase/supabase-js";
import { supabaseKey } from "./lib/config.mjs";
import { enviarAlerta } from "./lib/alertas.mjs";
import { diaVigilado } from "./lib/horario.mjs";

const db = createClient(process.env.SUPABASE_URL || "https://ssyljhtganuaanczxeep.supabase.co", supabaseKey(), { auth: { persistSession: false } });
const { dia, avisar } = diaVigilado(new Date());
if (!avisar && process.env.FORZAR !== "true") {
  console.log(`Aún no son las 22:00 en Madrid: no se comprueba el ${dia}.`);
  process.exit(0);
}

const { data, error } = await db.from("ig_posts_log").select("post_id,status,ig_media_id,created_at").eq("fecha", dia);
if (error) throw new Error(`ig_posts_log: ${error.message}`);
const publicadas = (data || []).filter((r) => r.status === "published" && !/^x\d/.test(r.post_id));
if (publicadas.length) {
  console.log(`✓ ${dia}: publicado ${publicadas.map((r) => `${r.post_id} (${r.ig_media_id})`).join(", ")}`);
  process.exit(0);
}

const marca = `vigilancia-${dia}`;
const intentos = (data || []).filter((r) => r.post_id !== marca).map((r) => `${r.post_id}: ${r.status}`);
console.log(`✗ ${dia}: sin publicación a las 22:00.${intentos.length ? ` Intentos: ${intentos.join("; ")}` : " Ningún intento registrado."}`);
if ((data || []).some((r) => r.post_id === marca)) {
  console.log("El aviso de hoy ya se mandó.");
} else {
  await enviarAlerta(
    `el ${dia} no se ha publicado nada en Instagram`,
    `A las 22:00 de Madrid no hay ninguna publicación del ${dia} en ig_posts_log.\n\n${intentos.length ? `Intentos de hoy:\n${intentos.map((i) => `- ${i}`).join("\n")}` : "No consta ningún intento: el workflow «Instagram diario» puede no haber arrancado (cron retrasado o desactivado)."}\n\nRevisa GitHub Actions o publica a mano: node scripts/instagram/publish.mjs --id=<id de la cola>`,
  );
  const { error: e2 } = await db.from("ig_posts_log").insert({ post_id: marca, fecha: dia, status: "failed", tipo: "reel", error: "Sin publicación a las 22:00 (aviso enviado)" });
  if (e2) console.warn(`No se pudo registrar el aviso: ${e2.message}`);
}
process.exit(1);
