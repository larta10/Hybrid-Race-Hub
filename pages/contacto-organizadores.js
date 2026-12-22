import { useState } from "react";
import { trackContactSubmit } from "../lib/track";
import Head from "next/head";

import { SITE_URL, breadcrumbLd, ROBOTS_INDEX } from "../lib/site";
import Link from "next/link";
const INITIAL_FORM = { nombre: "", email: "", tipo: "", mensaje: "" };

export default function ContactOrganizers() {
  const [form, setForm]       = useState(INITIAL_FORM);
  const [status, setStatus]   = useState("idle");
  const [errors, setErrors]   = useState({});
  const [submitError, setSubmitError] = useState("");

  function validate() {
    const errs = {};
    if (!form.nombre.trim()) errs.nombre = true;
    if (!form.email.trim() || !form.email.includes("@")) errs.email = true;
    if (!form.mensaje.trim()) errs.mensaje = true;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setStatus("loading");
    setSubmitError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre:  form.nombre,
          email:   form.email,
          tipo:    form.tipo,
          mensaje: form.mensaje,
        }),
      });
      if (res.ok) {
        setForm(INITIAL_FORM);
        setStatus("success");
        trackContactSubmit("organizadores");
      } else {
        const data = await res.json().catch(() => ({}));
        setSubmitError(data.error || "Error al enviar. Escríbenos directamente a hola@hybridracehub.com");
        setStatus("idle");
      }
    } catch {
      setSubmitError("Error al enviar. Escríbenos directamente a hola@hybridracehub.com");
      setStatus("idle");
    }
  }

  return (
    <>
      <Head>
        <title>Publica tu carrera OCR o HYROX en el calendario</title>
        <meta name="description" content="¿Organizas una carrera OCR, HYROX o de fitness funcional? Envíanos la fecha y la publicamos gratis en el calendario de carreras híbridas de España." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={`${SITE_URL}/contacto-organizadores`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/contacto-organizadores`} />
        <meta property="og:title" content="Publica tu carrera en Hybrid Race Hub" />
        <meta property="og:description" content="Promociona tu evento OCR, HYROX o CrossFit en Hybrid Race Hub, el calendario de referencia en España." />
        <meta property="og:site_name" content="Hybrid Race Hub" />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Publica tu carrera en Hybrid Race Hub" />
        <meta name="twitter:description" content="Promociona tu evento OCR, HYROX o CrossFit en Hybrid Race Hub, el calendario de referencia en España." />
        <meta name="twitter:image" content={`${SITE_URL}/og-image.png`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd([{ name: "Inicio", href: "/" }, { name: "Organizadores" }], `${SITE_URL}/contacto-organizadores`)) }} />
      </Head>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
          background: var(--bg);
          color: var(--text);
          font-family: var(--font-body);
          line-height: 1.6;
          min-height: 100vh;
        }
        a { color: var(--text); text-decoration: none; }
        a:hover { text-decoration: underline; }

        .contact-page { max-width: 1200px; margin: 0 auto; padding: 2rem; }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-mono);
          font-size:14px;
          font-weight: 500;
          letter-spacing:0.01em;
          color: var(--muted);
          margin-bottom: 1rem;
        }
        .back-link:hover { color: var(--text); text-decoration: none; }

        .contact-hero { text-align: center; padding: 4rem 0 3rem; }
        .contact-eyebrow {
          font-family: var(--font-mono);
          font-size:14px;
          font-weight: 500;
          letter-spacing:0.01em;
          color: var(--text);
          margin-bottom: 1rem;
        }
        .contact-title {
          font-family: var(--font-display);
          font-size: clamp(42px, 8vw, 72px);
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.05;
          margin-bottom: 1rem;
        }
        .contact-sub {
          font-size: 16px;
          color: var(--muted);
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.7;
        }
        .contact-sub strong { color: var(--text); font-weight: 600; }
        .contact-sub a { color: var(--text); text-decoration: underline; text-underline-offset: 3px; }
        .contact-email { margin-top: 1.5rem; }
        .contact-email a {
          font-family: var(--font-mono);
          font-size:14px;
          color: var(--text);
        }

        .form-section { max-width: 560px; margin: 0 auto; padding: 2rem 0 4rem; }
        .form-title {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-align: center;
          margin-bottom: 2rem;
        }
        .form-group { margin-bottom: 1rem; }
        .form-label {
          display: block;
          font-family: var(--font-mono);
          font-size:14px;
          font-weight: 600;
          letter-spacing:0.01em;
          color: var(--muted);
          margin-bottom: 6px;
        }
        .form-input, .form-textarea, .form-select {
          width: 100%;
          background: var(--bg2);
          color: var(--text);
          border: 1px solid var(--border2);
          border-radius: var(--radius-sm);
          padding: 12px 16px;
          font-family: var(--font-body);
          font-size: 14px;
          outline: none;
          transition: border-color 0.15s;
        }
        .form-input:focus, .form-textarea:focus, .form-select:focus {
          border-color: var(--text);
        }
        .form-input.error, .form-textarea.error { border-color: var(--red); }
        .form-textarea { min-height: 130px; resize: vertical; }
        .form-select { cursor: pointer; }

        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

        .form-submit {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 28px;
          background: var(--text);
          color: var(--bg);
          font-family: var(--font-display);
          font-size: 15px;
          font-weight: 700;
          letter-spacing:0.01em;
          border: none;
          border-radius: var(--radius-sm);
          cursor: pointer;
          margin-top: 1rem;
          transition: border-color .15s, background-color .15s, color .15s;
        }
        .form-submit:hover:not(:disabled) {
          
        }
        .form-submit:disabled { opacity: 0.6; cursor: not-allowed; }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(20,22,26,0.35);
          border-top-color: var(--bg);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .alert-success {
          padding: 14px 18px;
          background: rgba(20,22,26,0.05);
          border: 1px solid rgba(20,22,26,0.08);
          border-radius: var(--radius-sm);
          color: var(--green);
          font-size: 14px;
          font-weight: 600;
          margin-top: 1rem;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .alert-error {
          padding: 12px 16px;
          background: var(--red-bg);
          border: 1px solid var(--red);
          border-radius: var(--radius-sm);
          color: var(--red);
          font-size:14px;
          margin-top: 1rem;
          line-height: 1.5;
        }

        @media (max-width: 640px) {
          .contact-page { padding: 1rem; }
          .contact-hero { padding: 2rem 0; }
          .form-row { grid-template-columns: 1fr; }
        }
        .contact-next { max-width: 720px; margin: 40px auto 0; color: var(--ink-2); line-height: 1.6; }
        .contact-next h2 { color: var(--ink); margin-bottom: 12px; }
        .contact-next ol { padding-left: 20px; display: grid; gap: 10px; }
        .contact-next strong { color: var(--ink); }
        .contact-next a { color: var(--ink); text-decoration: underline; }
      `}</style>

      <div className="contact-page">
        <Link href="/" className="back-link">← Volver al calendario</Link>

        <header className="contact-hero">
          <p className="contact-eyebrow">Colaboraciones</p>
          <h1 className="contact-title">Publica tu carrera o tu centro</h1>
          <p className="contact-sub">
            ¿Organizas eventos de <strong>OCR/HYROX</strong> o gestionas un <strong>centro de entrenamiento funcional</strong>? Contacta con nosotros para aparecer destacado en la plataforma y llegar a miles de atletas interesados.
          </p>
          <p className="contact-sub">
            Publicamos gratis carreras híbridas, HYROX-like, DEKA, ligas de box y carreras de obstáculos que se celebren en España, y centros con
            material para prepararlas. Cuéntanos nombre, fecha, sede y enlace de inscripción: la comprobamos en tu web y te mandamos el enlace de su ficha.
            En la <Link href="/organizadores">página de organizadores</Link> tienes cómo funciona y el sello «Carrera verificada» para tu web.
          </p>
          <p className="contact-email">
            <a href="mailto:hola@hybridracehub.com">hola@hybridracehub.com</a>
          </p>
        </header>

        <section className="form-section" id="contact-form">
          <h2 className="form-title">Escríbenos</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="co-nombre">Nombre *</label>
                <input
                  id="co-nombre"
                  name="nombre"
                  type="text"
                  autoComplete="name"
                  className={`form-input${errors.nombre ? " error" : ""}`}
                  value={form.nombre}
                  onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
                  placeholder="Tu nombre"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="co-email">Email *</label>
                <input
                  id="co-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className={`form-input${errors.email ? " error" : ""}`}
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="tu@email.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="co-tipo">Soy... *</label>
              <select
                id="co-tipo"
                name="tipo"
                className="form-select"
                value={form.tipo}
                onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}
                required
              >
                <option value="">Selecciona tu perfil</option>
                <option value="organizador">Organizador de eventos (OCR / HYROX / CrossFit)</option>
                <option value="entrenador">Entrenador personal</option>
                <option value="centro">Centro de entrenamiento funcional</option>
                <option value="otro">Otro / Consulta general</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="co-mensaje">Mensaje *</label>
              <textarea
                id="co-mensaje"
                name="mensaje"
                className={`form-textarea${errors.mensaje ? " error" : ""}`}
                value={form.mensaje}
                onChange={e => setForm(f => ({ ...f, mensaje: e.target.value }))}
                placeholder="Cuéntanos sobre tu evento o propuesta..."
                required
              />
            </div>

            {status === "success" && (
              <div className="alert-success">
                <span aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7"/></svg></span>
                Mensaje enviado. Te contestaremos en un plazo máximo de 48 horas.
              </div>
            )}

            {submitError && (
              <div className="alert-error">{submitError}</div>
            )}

            <button type="submit" className="form-submit" disabled={status === "loading"}>
              {status === "loading" ? (
                <><span className="spinner" /> Enviando...</>
              ) : (
                "Enviar mensaje →"
              )}
            </button>
            <p className="form-privacy"><strong>Protección de datos.</strong> Responsable: Hybrid Race Hub. Finalidad: responder a tu mensaje y, si nos lo pides, publicar tu carrera o tu centro. Base legal: tu consentimiento. No cedemos tus datos. Puedes ejercer tus derechos en hola@hybridracehub.com. Más información en la <Link href="/privacidad">política de privacidad</Link>.</p>
          </form>
        </section>

        {/* Qué pasa después de escribir (22-12-2026): resuelve dudas antes de que lleguen por correo */}
        <section className="contact-next" aria-labelledby="que-pasa">
          <h2 id="que-pasa">Qué pasa después</h2>
          <ol>
            <li><strong>Lo comprobamos en tu web.</strong> Fecha, sede, precio y enlace de inscripción tienen que estar publicados por la organización; si algo no cuadra, te escribimos antes de publicar.</li>
            <li><strong>Creamos la ficha.</strong> Sale en el calendario, en la página de su mes, en la de su comunidad y en la de su modalidad, con plan de entrenamiento gratis hasta la fecha.</li>
            <li><strong>Te mandamos el enlace.</strong> Si cambias algo (fecha, precio, plazas), avísanos y lo actualizamos el mismo día.</li>
          </ol>
          <p>
            Para centros: necesitamos nombre, dirección, web o Instagram y qué material tenéis (trineo, SkiErg, remo, wall balls).
            Aparecéis en el <Link href="/centros-entrenamiento">directorio de centros</Link> y en la página de vuestra ciudad, también gratis.
          </p>
        </section>
      </div>
    </>
  );
}
