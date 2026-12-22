/* Plan de entrenamiento (rediseño 22-12-2026): el generador es la página. Debajo, una semana tipo en formato visual
   y los enlaces a las variantes. Estaciones y ajustes, resumidos en /blog/que-es-hyrox. */
import Link from "next/link";
import PlanLanding from "../../components/plan/PlanLanding";

const PATH = "/plan-entrenamiento-hyrox";

const SEMANA = [
  { d: "L", s: "Fuerza", t: "4 × 6 sentadilla, peso muerto, press y remo", k: "fuerza" },
  { d: "M", s: "Umbral", t: "3 × 8 min a ritmo de umbral", k: "rapido" },
  { d: "X", s: "Descanso", t: "", k: "off" },
  { d: "J", s: "Tirada larga", t: "40-50 min suave", k: "suave" },
  { d: "V", s: "Descanso", t: "", k: "off" },
  { d: "S", s: "Carrera + estaciones", t: "1 km a ritmo y una estación, 3-5 veces", k: "rapido" },
  { d: "D", s: "Descanso", t: "", k: "off" },
];

export default function PlanHyrox() {
  return (
    <PlanLanding
      path={PATH}
      title="Plan de entrenamiento HYROX gratis, a tu fecha"
      description="Plan de entrenamiento HYROX gratis: dinos la fecha de tu carrera, tu nivel y tu material y te damos las semanas que faltan, sesión a sesión. PDF y Excel."
      h1="Plan de entrenamiento HYROX gratis"
      lead="Dinos qué carrera preparas y cuándo es. Te damos las semanas que faltan, sesión a sesión. Sin registro, en PDF o Excel."
      crumbs={[{ name: "Inicio", href: "/" }, { name: "Plan de entrenamiento HYROX" }]}
      presets={{ prueba: "hyrox" }}
      published="2026-11-11"
      updated="2026-12-22"
    >
      <h2 id="semana-tipo">Así es una semana de 4 días</h2>
      <ol className="week">
        {SEMANA.map(x => (
          <li key={x.d} className={`week-day week-day--${x.k}`}>
            <span className="week-d">{x.d}</span>
            <strong>{x.s}</strong>
            {x.t && <span className="week-t">{x.t}</span>}
          </li>
        ))}
      </ol>
      <p className="week-note">Casi todo suave y poco muy duro. Cada 3-4 semanas, una de descarga; las 1-2 últimas, la mitad de volumen.</p>

      <h2 id="otros-planes">Otros planes</h2>
      <ul className="plan-links">
        <li><Link href="/plan-entrenamiento-hyrox/principiantes">Principiantes</Link></li>
        <li><Link href="/plan-entrenamiento-hyrox/12-semanas">12 semanas</Link></li>
        <li><Link href="/plan-entrenamiento-hyrox/dobles">Dobles</Link></li>
        <li><Link href="/plan-entrenamiento-ocr">Carreras de obstáculos</Link></li>
        <li><Link href="/blog/que-es-hyrox">Las 8 estaciones y sus errores</Link></li>
        <li><Link href="/calculadora-hyrox">Calculadora HYROX</Link></li>
      </ul>
    </PlanLanding>
  );
}
