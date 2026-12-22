/* Créditos de las fotografías: autor, licencia y enlace de cada foto que usa la web (lib/blog-photos.js). */
import Head from "next/head";
import Link from "next/link";
import PageShell, { Breadcrumbs } from "../components/PageShell";
import { PHOTOS } from "../lib/blog-photos";
import { SITE_URL, pageTitle, ROBOTS_INDEX } from "../lib/site";

export async function getStaticProps() {
  // Agrupa por crédito: varias fotos del mismo autor y licencia van en una sola línea
  const byCredit = {};
  for (const [key, p] of Object.entries(PHOTOS)) {
    (byCredit[p.credit] ||= []).push({ key, href: p.href, src: p.src });
  }
  const credits = Object.entries(byCredit).map(([credit, photos]) => ({ credit, photos }));
  return { props: { credits } };
}

export default function CreditosFotos({ credits }) {
  const url = `${SITE_URL}/creditos-fotos`;
  const title = "Créditos de las fotografías";
  return (
    <PageShell>
      <Head>
        <title>{pageTitle(title)}</title>
        <meta name="description" content="Autor, licencia y enlace de cada fotografía que usa Hybrid Race Hub." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content={ROBOTS_INDEX} />
        <link rel="canonical" href={url} />
      </Head>
      <article className="ctr">
        <Breadcrumbs items={[{ name: "Inicio", href: "/" }, { name: title }]} />
        <h1 className="ctr-h1">{title}</h1>
        <p className="ctr-sub">Solo usamos fotografía real de competición con licencia libre. Las que lo piden están recortadas y con un ajuste común de contraste y color.</p>
        <ul className="credits">
          {credits.map(c => (
            <li key={c.credit}>
              <p>{c.credit}</p>
              <p className="credits-files">
                {c.photos.map((ph, i) => <span key={ph.key}>{i > 0 && " · "}<a href={ph.href} target="_blank" rel="noopener noreferrer">{ph.key}</a></span>)}
              </p>
            </li>
          ))}
        </ul>
        <p className="ctr-sub">¿Eres autor de alguna y quieres cambiar algo? Escríbenos desde <Link href="/sobre-nosotros">quiénes somos</Link>.</p>
      </article>
    </PageShell>
  );
}
