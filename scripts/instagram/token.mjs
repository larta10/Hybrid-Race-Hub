// Token de Instagram: lectura, comprobación y renovación automática.
//
//   node scripts/instagram/token.mjs            -> comprueba el token y lo renueva si quedan < 20 días (o caducidad desconocida y hay credenciales)
//
// El token vigente vive en la tabla app_secrets de Supabase (clave IG_ACCESS_TOKEN, RLS sin políticas: solo service role).
// Si la tabla no tiene fila, se usa el secreto IG_ACCESS_TOKEN de GitHub (o .env.local) y se guarda en la tabla.
// - Token de Instagram Login (empieza por IGAA): se renueva con graph.instagram.com/refresh_access_token (60 días más).
// - Token de Facebook Login (empieza por EAA): se renueva con fb_exchange_token si hay FB_APP_ID y FB_APP_SECRET.
//   Los tokens de página obtenidos de un token de usuario de larga duración no caducan (expires_in ausente).
// Si no se puede renovar y está caducado o a punto, manda un email (lib/alertas.mjs) con los pasos de docs/instagram-token.md.
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { GRAPH, supabaseKey, mask } from "./lib/config.mjs";
import { enviarAlerta } from "./lib/alertas.mjs";

const CLAVE = "IG_ACCESS_TOKEN";
const DIAS_AVISO = 20;
const SUPABASE_URL = process.env.SUPABASE_URL || "https://ssyljhtganuaanczxeep.supabase.co";
const db = () => (supabaseKey() ? createClient(SUPABASE_URL, supabaseKey()) : null);

/** Token vigente: el de app_secrets si existe; si no, el de la variable de entorno */
export async function tokenVigente() {
  const c = db();
  if (c) {
    const { data, error } = await c.from("app_secrets").select("value,expires_at").eq("key", CLAVE).maybeSingle();
    if (!error && data?.value) return data.value;
  }
  return process.env.IG_ACCESS_TOKEN || null;
}

async function guardar(value, expiresAt) {
  const c = db();
  if (!c) return console.warn("  Sin SUPABASE_SERVICE_ROLE_KEY: no se guarda el token en app_secrets");
  const { error } = await c.from("app_secrets").upsert({ key: CLAVE, value, expires_at: expiresAt, updated_at: new Date().toISOString() });
  if (error) throw new Error(`app_secrets: ${error.message}`);
}

async function getJson(url) {
  const r = await fetch(url);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error?.message || `HTTP ${r.status}`);
  return j;
}

/** { valido, diasRestantes (null si no caduca o no se sabe), tipo } */
export async function comprobar(token) {
  const tipo = token.startsWith("IGAA") ? "instagram" : "facebook";
  const base = tipo === "instagram" ? "https://graph.instagram.com" : GRAPH;
  try {
    await getJson(`${base}/me?fields=id&access_token=${encodeURIComponent(token)}`);
  } catch (e) {
    return { valido: false, diasRestantes: 0, tipo, error: e.message };
  }
  let dias = null;
  if (tipo === "facebook") {
    try {
      const info = await getJson(`${GRAPH}/oauth/access_token_info?access_token=${encodeURIComponent(token)}`);
      if (info.expires_in) dias = info.expires_in / 86400;
    } catch {}
  }
  return { valido: true, diasRestantes: dias, tipo };
}

async function renovar(token, tipo) {
  if (tipo === "instagram") {
    const j = await getJson(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
    return { value: j.access_token, expiresAt: new Date(Date.now() + j.expires_in * 1000).toISOString() };
  }
  const { FB_APP_ID: id, FB_APP_SECRET: secret } = process.env;
  if (!id || !secret) throw new Error("faltan FB_APP_ID y FB_APP_SECRET para renovar un token de Facebook");
  const j = await getJson(`${GRAPH}/oauth/access_token?grant_type=fb_exchange_token&client_id=${id}&client_secret=${secret}&fb_exchange_token=${encodeURIComponent(token)}`);
  return { value: j.access_token, expiresAt: j.expires_in ? new Date(Date.now() + j.expires_in * 1000).toISOString() : null };
}

export async function revisarToken() {
  const token = await tokenVigente();
  if (!token) {
    await enviarAlerta("no hay token", "No hay token de Instagram ni en app_secrets ni en el secreto IG_ACCESS_TOKEN. Sigue docs/instagram-token.md.");
    return 1;
  }
  const st = await comprobar(token);
  console.log(`Token ${mask(token)} (${st.tipo}): ${st.valido ? "válido" : `NO válido (${st.error})`}, ${st.diasRestantes == null ? "sin caducidad informada" : `caduca en ${Math.round(st.diasRestantes)} días`}`);
  const necesita = !st.valido || (st.diasRestantes != null && st.diasRestantes < DIAS_AVISO);
  if (!necesita) {
    // Primera vez: deja el token en app_secrets para que el resto lo lea de ahí
    if (!(await db()?.from("app_secrets").select("key").eq("key", CLAVE).maybeSingle())?.data) {
      await guardar(token, st.diasRestantes != null ? new Date(Date.now() + st.diasRestantes * 86400e3).toISOString() : null).catch((e) => console.warn(e.message));
    }
    return 0;
  }
  try {
    const nuevo = await renovar(token, st.tipo);
    await guardar(nuevo.value, nuevo.expiresAt);
    console.log(`Token renovado ${mask(nuevo.value)}${nuevo.expiresAt ? `, caduca el ${nuevo.expiresAt.slice(0, 10)}` : ""}`);
    return 0;
  } catch (e) {
    await enviarAlerta(st.valido ? "el token caduca pronto" : "el token ha caducado",
      `El token de Instagram ${st.valido ? `caduca en ${Math.round(st.diasRestantes)} días` : "ya no es válido"} y no se ha podido renovar solo (${e.message}).\n\nSigue los pasos de docs/instagram-token.md (una sola vez).`);
    return 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  revisarToken().then((c) => process.exit(c)).catch((e) => { console.error(e.message); process.exit(1); });
}
