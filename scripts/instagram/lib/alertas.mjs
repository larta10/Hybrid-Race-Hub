// Avisos por email (Resend) a hola@hybridracehub.com cuando algo impide publicar en Instagram.
// Nunca más un parón silencioso: cualquier fallo de publicación, token o cola vacía manda un correo.
const DESTINO = "hola@hybridracehub.com";

export async function enviarAlerta(asunto, cuerpo, { dryRun = false } = {}) {
  const key = process.env.RESEND_API_KEY;
  const run = process.env.GITHUB_SERVER_URL && process.env.GITHUB_RUN_ID
    ? `\n\nEjecución: ${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : "";
  if (dryRun) return console.log(`  (DRY_RUN) se enviaría la alerta "${asunto}"`);
  if (!key) return console.warn(`  Falta RESEND_API_KEY: no se puede enviar la alerta "${asunto}"`);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Hybrid Race Hub <hola@hybridracehub.com>", to: [DESTINO], subject: `Instagram: ${asunto}`, text: `${cuerpo}${run}` }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
    console.log(`  Alerta enviada a ${DESTINO}: ${asunto}`);
  } catch (e) {
    console.warn(`  No se pudo enviar la alerta: ${e.message}`);
  }
}
