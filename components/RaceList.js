/* Fila de carrera: el mismo componente en home, calendario, mes, comunidad y ficha.
   Unos 76 px de alto: día y mes a la izquierda, nombre y ciudad en el centro, modalidad y precio a la derecha.
   Solo se marca la excepción del estado ("Aún no abierta", "Agotado", "Por confirmar"); "abierta" es lo normal. */
import Link from "next/link";
import { dateParts, modalityLabel } from "../lib/races-server";
import { raceStatus, racePrice } from "../lib/race-ui";
import { raceSlug } from "../lib/race-slug";

const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function RaceCard({ race: r, showRegion = false, today = null }) {
  const dp = dateParts(r.fecha_iso);
  const status = raceStatus(r);
  const price = racePrice(r);
  const city = r.municipio || r.ubicacion;
  const slug = r.slug || raceSlug(r);
  const past = today && (r.fecha_iso || "") < today;
  const place = [city, showRegion && r.comunidad && r.comunidad !== city ? r.comunidad : null].filter(Boolean).join(" · ");
  const flag = !past && status.key !== "abierta" && status.key !== "cerrada" ? status.label : null;
  return (
    <li className="rc">
      <time className="rc-date" dateTime={r.fecha_iso}>
        <span className="rc-day">{dp?.d}</span>
        <span className="rc-mon">{dp?.m}</span>
      </time>
      <div className="rc-main">
        <h3 className="rc-name"><Link className="rc-open" href={`/carreras/${slug}`}>{r.nombre}</Link></h3>
        {place && <p className="rc-place">{place}</p>}
      </div>
      <div className="rc-side">
        <span className="rc-mod">{modalityLabel(r)}</span>
        {flag ? <span className={`rc-flag st--${status.kind}`}>{flag}</span> : price && <span className="rc-price">{price.replace(/^Desde /, "")}</span>}
      </div>
    </li>
  );
}

/** groupByMonth: cabecera fija por mes ("Marzo 2027 · 4"); groupByYear queda por compatibilidad */
export default function RaceList({ races, showRegion = false, groupByMonth = false, groupByYear = false, today = null }) {
  if (!races || races.length === 0) return null;
  if (groupByMonth) {
    const groups = [];
    for (const r of races) {
      const k = (r.fecha_iso || "").slice(0, 7);
      if (!groups.length || groups[groups.length - 1].k !== k) groups.push({ k, list: [] });
      groups[groups.length - 1].list.push(r);
    }
    return (
      <div className="rcm">
        {groups.map(g => {
          const [y, m] = g.k.split("-");
          const label = m ? `${MESES_LARGOS[Number(m) - 1]} ${y}` : "Sin fecha";
          return (
            <section key={g.k} className="rcm-group" aria-labelledby={`m-${g.k}`}>
              <h2 id={`m-${g.k}`} className="rcm-head">{label}<span>{g.list.length}</span></h2>
              <ol className="rcl">{g.list.map((r, i) => <RaceCard key={r.id || `${r.nombre}-${i}`} race={r} showRegion={showRegion} today={today} />)}</ol>
            </section>
          );
        })}
      </div>
    );
  }
  let lastYear = null;
  const items = [];
  races.forEach((r, i) => {
    const y = (r.fecha_iso || "").slice(0, 4);
    if (groupByYear && y && y !== lastYear) items.push(<li key={`y${y}`} className="rc-year-head"><h2 id={`carreras-${y}`}>Carreras de {y}</h2></li>);
    lastYear = y;
    items.push(<RaceCard key={r.id || `${r.nombre}-${r.fecha_iso}-${i}`} race={r} showRegion={showRegion} today={today} />);
  });
  return <ol className="rcl">{items}</ol>;
}
