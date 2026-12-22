import { useState, useEffect } from "react";
import SiteHeader from "../components/SiteHeader";
import { trackContactSubmit } from "../lib/track";
import Head from "next/head";
import Image from "next/image";
import { SITE_URL, SITE_EMAIL, SITE_INSTAGRAM, ROBOTS_INDEX } from "../lib/site";
import RaceList from "../components/RaceList";
import PlanCta from "../components/plan/PlanCta";
import PartnerBuscarPareja from "../components/PartnerBuscarPareja";
import { fetchUpcomingRaces, seasonLabel, raceEventSchema, todayISO } from "../lib/races-server";
import { CENTER_CITIES } from "../lib/center-cities";
import { hubModalities } from "../lib/modalities";
import { monthsWithCounts } from "../lib/calendar-months";
import { HYBRID_CITIES, CITY_BY_SLUG, raceMatchesCity } from "../lib/hybrid-cities";
import { fechaLarga } from "../lib/dates";
import Link from "next/link";
import {
  InstagramIcon, EnvelopeIcon, SiteFooter, CookieBanner,
} from "../lib/shared";

/* ─── FAQ (visible y con los mismos textos en el FAQPage) ────────────────── */
function buildHomeFaqs({ madridRaces, races2027, count2027 }) {
  const list = arr => arr.map(r => `${r.nombre} (${fechaLarga(r.fecha_iso)})`).join("; ");
  return [
    {
      q: "¿Qué es una hybrid race o carrera híbrida?",
      a: "Es una competición que mezcla carrera a pie con ejercicios de fuerza o con obstáculos. En España las más conocidas son HYROX, DEKA, el Hyatlón de la Federación Española de Triatlón y HURBAX, que alternan tramos de carrera con estaciones, y las carreras de obstáculos (OCR) como Spartan Race. Hybrid race es el nombre en inglés.",
    },
    {
      q: "¿Cuáles son las próximas carreras híbridas en Madrid?",
      a: madridRaces.length
        ? `La próxima es ${list(madridRaces.slice(0, 1))}. Todas las de la Comunidad de Madrid, con precios, inscripción y dónde entrenar, están en la página de carreras híbridas en Madrid.`
        : "Ahora mismo no hay carreras con fecha en Madrid en el calendario. En cuanto un organizador publique una, aparecerá en la página de carreras híbridas en Madrid.",
      link: { href: "/carreras-hibridas/madrid", label: "Carreras híbridas en Madrid" },
    },
    {
      q: "¿Qué carreras híbridas hay en 2027?",
      a: count2027
        ? `Ya hay ${count2027} carreras con fecha en 2027 en el calendario. Las primeras son ${list(races2027)}. Las organizaciones siguen anunciando sedes, así que la lista crece cada semana.`
        : "Todavía no hay carreras con fecha en 2027 en el calendario. Las organizaciones suelen anunciar la temporada con pocos meses de margen.",
    },
    {
      q: "¿Es lo mismo HYROX que una carrera híbrida?",
      a: "No exactamente. HYROX es una marca concreta de carrera híbrida: 8 km de carrera y 8 estaciones, siempre en el mismo orden y en pabellón. Carrera híbrida es el término general, que incluye también DEKA, Hyatlón, HURBAX, Hybrid Day y las carreras de obstáculos.",
    },
    {
      q: "¿Cómo me inscribo en una carrera?",
      a: "Cada carrera tiene su propia inscripción. En la ficha de cada prueba del calendario tienes el enlace a la web oficial del organizador, que es donde se paga y se elige categoría. Nosotros no vendemos dorsales.",
    },
    {
      q: "¿Dónde puedo entrenar para una carrera híbrida?",
      a: "En boxes de CrossFit y gimnasios funcionales con trineo, SkiErg y remo. En el directorio de centros de entrenamiento tienes más de 400 por toda España, con páginas por ciudad; llama antes de ir para confirmar el material.",
    },
  ];
}

function FAQSection({ faqs }) {
  return (
    <section className="faq" aria-labelledby="faq-home">
      <div className="faq-inner">
        <div className="faq-header">
          <p className="faq-eyebrow">Preguntas frecuentes</p>
          <h2 id="faq-home" className="faq-title">Lo que más nos preguntáis</h2>
        </div>
        <div className="faq-plain">
          {faqs.map((f, i) => (
            <details key={i} className="faq-d" open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}{f.link && <> <a href={f.link.href}>{f.link.label} →</a></>}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── OrganizerContact ─────────────────────────────────────────────────────── */
function OrganizerContact() {
  const [form, setForm]     = useState({ nombre:"", email:"", prueba:"", mensaje:"" });
  const [status, setStatus] = useState("idle");
  const [errMsg, setErrMsg] = useState("");

  function set(field, val){ setForm(f=>({...f,[field]:val})); }

  async function handleSubmit(e) {
    e.preventDefault();
    if(!form.nombre||!form.email||!form.mensaje) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/contact",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(form),
      });
      if(res.ok){ setStatus("success"); trackContactSubmit("home"); }
      else { const body=await res.json().catch(()=>({})); throw new Error(body.error||"Error al enviar"); }
    } catch(err) { setStatus("error"); setErrMsg(err.message||"No se pudo enviar. Inténtalo de nuevo."); }
  }

  return (
    <section className="oc">
      <div className="oc-inner">
        <div className="oc-text">
          <p className="oc-eyebrow">Organizadores</p>
          <h2 className="oc-title">¿Organizas una carrera?</h2>
          <p className="oc-sub">
            ¿Organizas una prueba, llevas un box o entrenas a atletas híbridos?
            Escríbenos. Publicamos tu evento en el calendario y vemos juntos cómo
            llegar a la gente que ya está buscando carrera.
          </p>
          <a href="mailto:hola@hybridracehub.com" className="oc-ig-link" style={{marginBottom:8,display:"inline-flex"}}>
            <EnvelopeIcon size={14}/><span>hola@hybridracehub.com</span>
          </a>
          <br/>
          <a href="https://www.instagram.com/hybridracehub_spain" target="_blank" rel="noreferrer" className="oc-ig-link">
            <InstagramIcon size={14}/><span>O por mensaje directo · @hybridracehub_spain</span>
          </a>
        </div>

        <div className="oc-form-wrap">
          {status==="success"?(
            <div className="oc-success">
              <span className="oc-check" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7"/></svg></span>
              <div>
                <p className="oc-success-title">Mensaje enviado</p>
                <p className="oc-success-sub">Te contestamos en 48 horas como mucho.</p>
              </div>
            </div>
          ):(
            <form className="oc-form" onSubmit={handleSubmit}>
              <div className="oc-field">
                <label className="oc-label" htmlFor="oc-nombre">Nombre *</label>
                <input id="oc-nombre" name="nombre" className="oc-input" type="text" autoComplete="name" placeholder="Tu nombre" required
                  value={form.nombre} onChange={e=>set("nombre",e.target.value)} disabled={status==="loading"}/>
              </div>
              <div className="oc-field">
                <label className="oc-label" htmlFor="oc-email">Email de contacto *</label>
                <input id="oc-email" name="email" className="oc-input" type="email" inputMode="email" autoComplete="email" placeholder="tu@email.com" required
                  value={form.email} onChange={e=>set("email",e.target.value)} disabled={status==="loading"}/>
              </div>
              <div className="oc-field">
                <label className="oc-label" htmlFor="oc-prueba">Nombre del evento</label>
                <input id="oc-prueba" name="prueba" className="oc-input" type="text" autoComplete="off" placeholder="Nombre de la prueba (opcional)"
                  value={form.prueba} onChange={e=>set("prueba",e.target.value)} disabled={status==="loading"}/>
              </div>
              <div className="oc-field">
                <label className="oc-label" htmlFor="oc-mensaje">Mensaje *</label>
                <textarea id="oc-mensaje" name="mensaje" className="oc-input oc-textarea" placeholder="Cuéntanos tu prueba, fecha, lugar…" required
                  rows={4} value={form.mensaje} onChange={e=>set("mensaje",e.target.value)} disabled={status==="loading"}/>
              </div>
              <button type="submit" className="oc-btn" disabled={status==="loading"}>
                {status==="loading"?"Enviando…":"Enviar mi carrera"}
              </button>
              {status==="error"&&<p className="oc-error">{errMsg}</p>}
              <p className="form-privacy"><strong>Protección de datos.</strong> Responsable: Hybrid Race Hub. Finalidad: responder a tu mensaje y, si nos lo pides, publicar tu carrera o tu centro. Base legal: tu consentimiento. No cedemos tus datos. Puedes ejercer tus derechos en hola@hybridracehub.com. Más información en la <Link href="/privacidad">política de privacidad</Link>.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* ─── HomeSections: índice editorial del hub (sin iconos, filas con separador) ─ */
function HomeSections() {
  const sections = [
    {
      href: "/calendario",
      title: "Calendario",
      desc: "Todas las pruebas de OCR, HYROX y funcional con fecha en España. Filtra por comunidad, formato y mes.",
      cta: "Ver carreras",
    },
    {
      href: "/plan-entrenamiento-hyrox",
      title: "Plan de entrenamiento gratis",
      desc: "Pon la fecha de tu HYROX, tu OCR o tu DEKA y te damos las semanas que faltan, sesión a sesión, con tus ritmos. En PDF o Excel.",
      cta: "Crear plan",
    },
    {
      href: "/blog",
      title: "Blog",
      desc: "Guías de carrera, análisis de material y estrategia para el día de la prueba.",
      cta: "Leer artículos",
    },
    {
      href: "/productos",
      title: "Material",
      desc: "Qué mirar en zapatillas, relojes GPS, pulsómetros y ropa antes de gastar, según la carrera que vas a hacer.",
      cta: "Ver guías",
    },
    {
      href: "/calculadora-hyrox",
      title: "Calculadora HYROX",
      desc: "Mete tu ritmo de carrera y tus tiempos por estación, del SkiErg a los wall balls, y mira dónde acabas.",
      cta: "Calcular",
    },
    {
      href: "/centros-entrenamiento",
      title: "Centros de entrenamiento",
      desc: "Boxes y gimnasios con material de OCR, HYROX y CrossFit. Busca por ciudad o código postal.",
      cta: "Buscar centro",
    },
  ];
  return (
    <section className="home-index" aria-label="Secciones del hub">
      <div className="home-index-inner">
        <div className="home-index-head">
          <p className="section-label">EL HUB</p>
          <h2 className="section-title">Todo lo que hay aquí</h2>
        </div>
        <ol className="home-index-list">
          {sections.map((s,i)=>(
            <li key={s.href}>
              <a href={s.href} className="home-index-row">
                <span className="home-index-num">{String(i+1).padStart(2,"0")}</span>
                <span className="home-index-body">
                  <h3 className="home-index-title">{s.title}</h3>
                  <span className="home-index-desc">{s.desc}</span>
                </span>
                <span className="home-index-cta">{s.cta} →</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ─── Editorial Block ──────────────────────────────────────────────────────── */
function EditorialBlock({ imgSrc, imgAlt, eyebrow, title, body, cta, ctaHref, reverse }) {
  return (
    <section className="editorial-section">
      <div className={`editorial${reverse ? " editorial--reverse" : ""}`}>
        <Image src={imgSrc} alt={imgAlt} width={900} height={675} className="editorial-photo"
          sizes="(max-width: 900px) 100vw, 560px"/>
        <div className="editorial-text">
          {eyebrow && <p className="editorial-eyebrow">{eyebrow}</p>}
          <h2 className="editorial-title">{title}</h2>
          <p className="editorial-body">{body}</p>
          {cta && <a href={ctaHref} className="editorial-cta">{cta}</a>}
        </div>
      </div>
    </section>
  );
}

/* ─── Home ─────────────────────────────────────────────────────────────────── */
const TOP_TRAIN_CITIES = ["madrid", "vigo", "barcelona", "palma", "zaragoza", "sevilla"];

export async function getStaticProps() {
  const races = await fetchUpcomingRaces();
  const madridRaces = races.filter(r => raceMatchesCity(r, CITY_BY_SLUG.madrid)).slice(0, 3)
    .map(r => ({ nombre: r.nombre, fecha_iso: r.fecha_iso }));
  const all2027 = races.filter(r => (r.fecha_iso || "").startsWith("2027"));
  return {
    props: {
      nextRaces: races.slice(0, 6), upcomingCount: races.length, season: seasonLabel(),
      madridRaces, count2027: all2027.length,
      races2027: all2027.slice(0, 3).map(r => ({ nombre: r.nombre, fecha_iso: r.fecha_iso })),
      generated: todayISO(),
      regions: HYBRID_CITIES.map(c => ({ slug: c.slug, label: c.en || `en ${c.name}`, count: races.filter(r => raceMatchesCity(r, c)).length })),
      modalities: hubModalities(races).map(m => ({ slug: m.slug, name: m.name, hub: m.hub, count: m.count })),
      // Primero las seis ciudades con más impresiones en Search Console; después, las de más centros
      trainCities: [...TOP_TRAIN_CITIES.map(slug => CENTER_CITIES.find(c => c.slug === slug)).filter(Boolean),
        ...CENTER_CITIES.filter(c => !TOP_TRAIN_CITIES.includes(c.slug))].slice(0, 8).map(c => ({ slug: c.slug, name: c.name, count: c.count })),
      // Enlaces de texto a las seis fichas más próximas (reparten autoridad desde la home)
      nextLinks: races.filter(r => r.slug).slice(0, 6).map(r => ({ slug: r.slug, nombre: r.nombre, fecha_iso: r.fecha_iso, municipio: r.municipio || null })),
      months: monthsWithCounts(races, todayISO()).slice(0, 2),
    },
    revalidate: 3600,
  };
}

export default function Home({ nextRaces = [], upcomingCount = 0, season, madridRaces = [], races2027 = [], count2027 = 0, generated, regions = [], modalities = [], trainCities = [], months = [], nextLinks = [] }) {
  const faqs = buildHomeFaqs({ madridRaces, races2027, count2027 });
  return (
    <>
      <Head>
        <title>{`Carreras híbridas en España ${season} | Hybrid Race Hub`}</title>
        <meta name="description" content={`Calendario de carreras híbridas en España ${season}: HYROX, DEKA, Hyatlón, OCR y Spartan con fecha, precio e inscripción oficial y plan de entrenamiento gratis.`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:title" content={`Carreras híbridas en España ${season}: calendario HYROX y OCR`} />
        <meta property="og:description" content="Todas las carreras híbridas de España en un calendario: HYROX, OCR, Spartan y DEKA. Fechas, precios, inscripción y dónde entrenar." />
        <meta property="og:site_name" content="Hybrid Race Hub" />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`Carreras híbridas en España ${season}`} />
        <meta name="twitter:description" content="Calendario de carreras híbridas en España: HYROX, OCR, Spartan y DEKA." />
        <meta name="twitter:image" content={`${SITE_URL}/og-image.png`} />
        {nextRaces.length > 0 && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(
            nextRaces.map(r => raceEventSchema(r, SITE_URL)).filter(Boolean).map(e => ({ "@context": "https://schema.org", ...e }))
          ) }} />
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${SITE_URL}/#organization`,
                "name": "Hybrid Race Hub",
                "url": `${SITE_URL}/`,
                "logo": { "@type": "ImageObject", "url": `${SITE_URL}/icon-512.png`, "width": 512, "height": 512 },
                "description": "Calendario y guías de carreras híbridas en España: HYROX, OCR, Spartan y DEKA.",
                "email": SITE_EMAIL,
                "contactPoint": { "@type": "ContactPoint", "email": SITE_EMAIL, "contactType": "customer support", "availableLanguage": ["es"] },
                "sameAs": [SITE_INSTAGRAM],
              },
              {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                "url": `${SITE_URL}/`,
                "name": "Hybrid Race Hub",
                "description": "Calendario de carreras híbridas en España",
                "inLanguage": "es-ES",
                "publisher": { "@id": `${SITE_URL}/#organization` },
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": { "@type": "EntryPoint", "urlTemplate": `${SITE_URL}/calendario?q={search_term_string}` },
                  "query-input": "required name=search_term_string",
                },
              },
            ],
          })}}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
        }) }} />
      </Head>

      <SiteHeader activePath="/" />

      {/* ── HERO ── */}
      <section className="hero hero--home">
        <Image src="/hero-home.webp" alt="" fill priority fetchPriority="high" quality={45}
          sizes="(max-width: 720px) 75vw, (max-width: 1200px) 100vw, 1200px" className="hero-photo" />

        {/* Hero body */}
        <div className="hero-body" style={{ paddingTop: 0 }}>
          <div className="hero-left">
            <p className="section-label">{`Calendario · Temporada ${season}`}</p>
            <h1 className="hero-title" style={{ fontSize: 'clamp(32px,6vw,48px)', textTransform:'none' }}>
              {`Carreras híbridas en España ${season}`}
            </h1>
            <p className="hero-sub" style={{ maxWidth: 640 }}>
              Todas las carreras híbridas de España en un solo calendario: HYROX, DEKA, Hyatlón, HURBAX, Spartan y OCR.
              Elige fecha y ciudad, prepara la carrera y busca dónde entrenar.
            </p>
            <div className="hero-actions">
              <Link href="/calendario" className="btn-solid">Ver el calendario</Link>
              <Link href="/plan-entrenamiento-hyrox" className="btn-line">Crear plan gratis</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Próximas carreras reales (Supabase, ISR cada hora) */}
      <section className="home-next" aria-labelledby="proximas">
        <div className="home-next-inner">
          <div className="home-next-head">
            <p className="section-label">Próximas carreras</p>
            <h2 id="proximas" className="section-title">Las siguientes {nextRaces.length} carreras híbridas</h2>
          </div>
          {nextRaces.length
            ? <RaceList races={nextRaces} pageUrl={`${SITE_URL}/`} />
            : <p className="home-next-sub">Ahora mismo no podemos cargar las próximas fechas. Las tienes en el <Link href="/calendario">calendario</Link>.</p>}
          <PlanCta title="¿Ya tienes carrera? Prepárala con un plan gratis" text="Elige la prueba y la fecha y te damos las semanas que faltan, sesión a sesión: carrera, estaciones y fuerza, con tus ritmos y tu material. Sin registro." />
          {upcomingCount > 0 && (
            <p className="home-next-sub">
              Hay {upcomingCount} carreras programadas en el calendario. Fechas y precios los publica cada organizador.
              {generated && <> Actualizado: <time dateTime={generated}>{fechaLarga(generated)}</time>.</>}
            </p>
          )}
          {months.some(m => m.count > 0) && (
            <p className="home-next-sub">
              {months.filter(m => m.count > 0).map((m, i) => (
                <span key={m.key}>{i > 0 && " · "}<a href={m.href}>{i === 0 ? "Este mes" : "Próximo mes"}: carreras en {m.label}</a> ({m.count})</span>
              ))}
            </p>
          )}
          <div className="home-next-more">
            <Link href="/calendario" className="btn-line">Ver todo el calendario</Link>
            <Link href="/que-es-una-carrera-hibrida" className="btn-line">Qué es una carrera híbrida</Link>
          </div>
          <p className="home-next-sub"><Link href="/calendario#celebradas">Ver pruebas ya celebradas</Link>.</p>
          <PartnerBuscarPareja variant="destacada" placement="home" />
        </div>
      </section>

      {/* Qué es esto, en pocas líneas */}
      <section className="home-intro" aria-label="Sobre el calendario">
        <div className="home-intro-inner">
          <p>
            Hybrid Race Hub reúne en un solo calendario las carreras híbridas que se celebran en España. Si buscas una <em>hybrid race</em>,
            aquí la llamamos carrera híbrida: una prueba que mezcla correr con estaciones de fuerza, como HYROX, DEKA o el Hyatlón, o con obstáculos,
            como Spartan y el resto de OCR. Revisamos las fechas con las webs de los organizadores y enlazamos siempre a la inscripción oficial.
          </p>
          <p>
            También tienes las competiciones híbridas por zona, de <Link href="/carreras-hibridas/madrid">Madrid</Link> y <Link href="/carreras-hibridas/cataluna">Cataluña</Link>{" "}
            a <Link href="/carreras-hibridas/andalucia">Andalucía</Link>, <Link href="/carreras-hibridas/canarias">Canarias</Link> o <Link href="/carreras-hibridas/galicia">Galicia</Link>,
            y las que ya tienen fecha en 2027. Si es tu primera, empieza por <Link href="/que-es-una-carrera-hibrida">qué es una carrera híbrida</Link>.
          </p>
          <p>
            Todas las pruebas, mes a mes, en el <Link href="/calendario">calendario de carreras híbridas {season} en España</Link>; las sedes y fechas de HYROX,
            en el <Link href="/blog/calendario-hyrox-espana-2027">calendario HYROX España 2027</Link>; y los boxes con trineo y SkiErg de tu ciudad, en los{" "}
            <Link href="/centros-entrenamiento">centros de entrenamiento HYROX e híbrido por ciudad</Link>.
          </p>
        </div>
      </section>

      {/* Accesos por ciudad + guía + guías de material */}
      <section className="home-cities" aria-labelledby="por-ciudad">
        <div className="home-cities-inner">
          <div>
            <p className="section-label">Por zona</p>
            <h2 id="por-ciudad" className="section-title">Carreras por comunidad</h2>
          </div>
          <ul className="city-links city-links--long">
            {regions.map(c => (
              <li key={c.slug}><a href={`/carreras-hibridas/${c.slug}`}>Carreras híbridas {c.label}<span className="home-count">{c.count ? `${c.count} ${c.count === 1 ? "carrera" : "carreras"}` : "sin fechas"}</span></a></li>
            ))}
          </ul>
          <div className="home-guides">
            <p className="section-label">Por modalidad</p>
            <ul>
              {modalities.map(m => (
                <li key={m.slug}><a href={m.hub}>{m.slug === "hyrox" ? "Calendario HYROX España" : `Carreras ${m.name} en España`} ({m.count})</a></li>
              ))}
              <li><Link href="/blog/que-es-hurbax">Qué es HURBAX y sus sedes</Link></li>
              <li><Link href="/blog/que-es-el-hyatlon">Qué es el Hyatlón y sus fechas</Link></li>
            </ul>
          </div>
          {nextLinks.length > 0 && (
            <div className="home-guides">
              <p className="section-label">Las más próximas</p>
              <ul>
                {nextLinks.map(r => (
                  <li key={r.slug}><a href={`/carreras/${r.slug}`}>{r.nombre}</a> · {fechaLarga(r.fecha_iso)}{r.municipio ? ` · ${r.municipio}` : ""}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="home-guides">
            <p className="section-label">Dónde entrenar</p>
            <ul>
              {trainCities.map(c => (
                <li key={c.slug}><a href={`/centros-entrenamiento/${c.slug}`}>Dónde entrenar HYROX en {c.name} ({c.count} centros)</a></li>
              ))}
              <li><Link href="/centros-entrenamiento">Todos los centros por ciudad</Link></li>
            </ul>
          </div>
          <div className="home-guides">
            <p className="section-label">Empieza aquí</p>
            <ul>
              <li><Link href="/que-es-una-carrera-hibrida">Qué es una carrera híbrida y qué tipos hay</Link></li>
              <li><Link href="/blog/que-es-hyrox">Qué es HYROX: estaciones, pesos y cómo inscribirte</Link></li>
              <li><Link href="/blog/calendario-hyrox-espana-2027">Calendario HYROX España 2027: fechas y sedes</Link></li>
              <li><Link href="/blog/carreras-hibridas-principiantes-primera-prueba">Cómo elegir tu primera carrera híbrida</Link></li>
              <li><Link href="/plan-entrenamiento-hyrox">Plan de entrenamiento HYROX gratis, a tu fecha</Link></li>
              <li><Link href="/plan-entrenamiento-ocr">Plan para carreras de obstáculos</Link></li>
              <li><Link href="/blog/plan-entrenamiento-hyrox-12-semanas">Plan de entrenamiento HYROX de 12 semanas</Link></li>
              <li><Link href="/blog/material-hyrox-carreras-obstaculos">Material para HYROX y carreras de obstáculos</Link></li>
              <li><Link href="/productos/zapatillas-hyrox">guía de zapatillas para HYROX</Link></li>
              <li><Link href="/productos/zapatillas-trail">guía de zapatillas de trail para OCR</Link></li>
              <li><Link href="/productos/relojes">guía de relojes GPS</Link></li>
              <li><Link href="/calculadora-hyrox">Calculadora de tiempos HYROX</Link></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Cómo funciona: lista numerada, sin tarjetas ni iconos */}
      <section className="steps" aria-label="Cómo funciona">
        <div className="steps-inner">
          <div className="steps-head">
            <p className="section-label">Cómo funciona</p>
            <h2 className="section-title">De la inscripción a la línea de meta</h2>
          </div>
          <ol className="steps-list">
            <li className="step">
              <span className="step-num">01</span>
              <h3 className="step-title">Elige carrera</h3>
              <p className="step-text">Todas las fechas de OCR, HYROX y funcional que conocemos en España. Filtra por ciudad, mes y formato: individual, parejas o equipos.</p>
              <Link href="/calendario" className="step-link">Ver calendario →</Link>
            </li>
            <li className="step">
              <span className="step-num">02</span>
              <h3 className="step-title">Prepárala con un plan</h3>
              <p className="step-text">Pones la fecha y tu nivel y te damos las semanas que faltan hasta la carrera, con tus ritmos, descargas y taper. Sin registro. Lo bajas en PDF o Excel.</p>
              <p className="step-text step-text--small">¿Prefieres que te lleve un entrenador? Escríbenos a <a href="mailto:hola@hybridracehub.com">hola@hybridracehub.com</a></p>
              <Link href="/plan-entrenamiento-hyrox" className="step-link">Crear mi plan →</Link>
            </li>
            <li className="step">
              <span className="step-num">03</span>
              <h3 className="step-title">Entrena cerca de casa</h3>
              <p className="step-text">Más de 400 boxes y centros con sleds, rigs y remos. Busca por ciudad o código postal y llama antes de ir.</p>
              <Link href="/centros-entrenamiento" className="step-link">Buscar centro →</Link>
            </li>
          </ol>
        </div>
      </section>

      {/* Banda de foto a ancho completo */}
      <figure className="photo-band">
        <Image
          src="https://images.unsplash.com/photo-1743993414654-0be2b73a9620?w=1920&q=80&fit=crop&auto=format"
          alt="Fila de atletas en la estación de SkiErg durante una competición de fitness híbrido en pabellón"
          width={1920}
          height={1080}
          sizes="100vw"
          quality={65}
        />
        <figcaption>SkiErg, la primera estación de HYROX: 1.000 metros tirando de brazos con la carrera recién empezada.</figcaption>
      </figure>

      {/* Editorial 1: Eventos */}
      <EditorialBlock
        imgSrc="https://images.unsplash.com/photo-1741562238447-d7c44397f7e0?w=900&q=80&fit=crop&auto=format"
        imgAlt="Corredores en carrera indoor de atletismo híbrido"
        eyebrow="Calendario"
        title="Fechas comprobadas con el organizador"
        body={`${upcomingCount} pruebas con fecha en España, desde una Spartan Sprint de 5 km hasta HYROX Madrid. Comprobamos fechas y enlaces de inscripción con la web de cada organizador para que no te enteres cuando ya no quedan dorsales.`}
        cta="Cómo verificamos las carreras →"
        ctaHref="/como-verificamos-las-carreras"
      />

      <HomeSections/>

      {/* Editorial 2: Comunidad */}
      <EditorialBlock
        imgSrc="https://images.unsplash.com/photo-1757147517580-90c214fc28f3?w=900&q=80&fit=crop&auto=format"
        imgAlt="Atletas compitiendo en evento HYROX Grand Palais París"
        eyebrow="Quiénes somos"
        title="Lo hacemos atletas"
        body="Corremos OCR, competimos en HYROX y entrenamos en box. Montamos esto porque estábamos hartos de buscar fechas en veinte webs distintas. Las guías de material explican qué mirar antes de gastar, sin enlaces de compra."
        cta="Síguenos en Instagram →"
        ctaHref="https://www.instagram.com/hybridracehub_spain"
        reverse
      />

      <FAQSection faqs={faqs}/>
      <OrganizerContact/>
      <SiteFooter/>
      <CookieBanner/>
    </>
  );
}
