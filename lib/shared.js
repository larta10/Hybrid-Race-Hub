import { openConsentSettings } from "./consent";

import Link from "next/link";
/* ─── Supabase ─────────────────────────────────────────────────────────────── */
export const SUPABASE_URL = "https://ssyljhtganuaanczxeep.supabase.co";
export const ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzeWxqaHRnYW51YWFuY3p4ZWVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5MzA2MDcsImV4cCI6MjA5MjUwNjYwN30.kY5rw5BFXqdMze0IMQmbDQNfh5uXhaI35e4LfMYNOjE";

/* ─── Datos ───────────────────────────────────────────────────────────────── */
export const NICHE_PARENTS = ["ocr", "funcional"];

export const CCAA = [
  "Andalucía","Aragón","Asturias","Baleares","Canarias","Cantabria",
  "Castilla-La Mancha","Castilla y León","Cataluña","Ceuta",
  "Comunidad Valenciana","Extremadura","Galicia","La Rioja",
  "Madrid","Melilla","Murcia","Navarra","País Vasco",
];

/* ─── Helpers ──────────────────────────────────────────────────────────────── */
/* Envía un evento a GTM (dataLayer). Ver docs/historico/AUDITORIA.md → "GTM — cómo crear activadores" */
export function track(event, params = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

/* ─── Iconos ──────────────────────────────────────────────────────────────── */
export const InstagramIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/>
  </svg>
);

export const EnvelopeIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="3"/>
    <path d="M2 7l10 7 10-7"/>
  </svg>
);

/* ─── SiteFooter ───────────────────────────────────────────────────────────── */
/* Pie corto (rediseño 22-12-2026): un logo, los cuatro accesos, contacto y legal. */
const FOOTER_MAIN = [
  ["/calendario", "Calendario"], ["/centros-entrenamiento", "Dónde entrenar"], ["/plan-entrenamiento-hyrox", "Plan gratis"], ["/blog", "Guías"],
  ["/contacto-organizadores", "Publicar una carrera"], ["/sobre-nosotros", "Quiénes somos"], ["/creditos-fotos", "Créditos de fotos"],
];

export function SiteFooter() {
  return (
    <footer className="ft ft--short">
      <div className="ft-inner">
        <Link href="/" className="ft-logo" aria-label="Hybrid Race Hub, inicio">
          <svg className="ft-mark" width="30" height="30" viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor"><rect x="8" y="7" width="7" height="24" /><rect x="25" y="7" width="7" height="24" /><rect x="15" y="16" width="10" height="5" /></g><rect x="8" y="34" width="24" height="3" fill="var(--ink-2)" /></svg>
          <span className="ft-wordmark">Hybrid Race Hub</span>
        </Link>
        <nav aria-label="Pie de página">
          <ul className="ft-main">{FOOTER_MAIN.map(([href, label]) => <li key={href}><Link href={href} className="ft-link">{label}</Link></li>)}</ul>
        </nav>
        <ul className="ft-contact">
          <li><a href="https://www.instagram.com/hybridracehub_spain" target="_blank" rel="noopener noreferrer" className="ft-link ft-icon-link"><InstagramIcon size={16} /><span>@hybridracehub_spain</span></a></li>
          <li><a href="mailto:hola@hybridracehub.com" className="ft-link ft-icon-link"><EnvelopeIcon size={16} /><span>hola@hybridracehub.com</span></a></li>
        </ul>
        <div className="ft-bottom">
          <p className="ft-copy">© {new Date().getFullYear()} Hybrid Race Hub</p>
          <ul className="ft-legal">
            <li><Link href="/aviso-legal" className="ft-link">Aviso legal</Link></li>
            <li><Link href="/privacidad" className="ft-link">Privacidad</Link></li>
            <li><Link href="/politica-cookies" className="ft-link">Cookies</Link></li>
            <li><button type="button" className="ft-link ft-btn" onClick={openConsentSettings}>Configurar cookies</button></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export function CookieBanner() {
  return null;
}
