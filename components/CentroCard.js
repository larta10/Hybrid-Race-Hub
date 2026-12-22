/* Tarjeta de centro: nombre, ciudad, etiqueta oficial si la tiene, web o Instagram, teléfono y mapa. */
import { trackCenterOutbound } from "../lib/track";

export default function CentroCard({ centro: c, city = null }) {
  const out = type => () => trackCenterOutbound({ center: c.nombre, city: city || c.ciudad || "", link_type: type });
  const official = c.tipo === "HYROX";
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([c.nombre, c.direccion, c.ciudad].filter(Boolean).join(", "))}`;
  const web = c.web && c.web.trim() ? (c.web.startsWith("http") ? c.web : `https://${c.web}`) : null;
  const ig = c.instagram ? (c.instagram.startsWith("http") ? c.instagram : `https://www.instagram.com/${c.instagram.replace(/^@/, "")}`) : null;
  return (
    <li className="cc">
      <div className="cc-head">
        <h3 className="cc-name">{c.nombre}</h3>
        {official && <span className="cc-tag">HYROX oficial</span>}
      </div>
      <div className="cc-row">
      <p className="cc-place">{[c.ciudad, typeof c.distKm === "number" ? `a ${c.distKm < 10 ? c.distKm.toFixed(1) : Math.round(c.distKm)} km` : null].filter(Boolean).join(" · ")}</p>
      <p className="cc-links">
        {web && <a href={web} target="_blank" rel="nofollow noopener noreferrer" onClick={out("web")}>Web</a>}
        {!web && ig && <a href={ig} target="_blank" rel="nofollow noopener noreferrer" onClick={out("instagram")}>Instagram</a>}
        {c.telefono && <a href={`tel:${c.telefono.replace(/[\s-]/g, "")}`} onClick={out("telefono")}>Llamar</a>}
        <a href={maps} target="_blank" rel="nofollow noopener noreferrer" onClick={out("mapa")}>Mapa</a>
      </p>
      </div>
    </li>
  );
}
