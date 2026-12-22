/* Preguntas frecuentes reutilizables (calendario, centros, comunidades): mismo marcado que el blog
   y su FAQPage. Las respuestas son texto plano: el JSON-LD repite exactamente lo que se ve. */
export function faqLd(faq) {
  return {
    "@context": "https://schema.org", "@type": "FAQPage",
    "mainEntity": faq.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })),
  };
}

export default function FaqBlock({ faq, id = "faq", title = "Preguntas frecuentes" }) {
  if (!faq?.length) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div className="faq-list">
        {faq.map((f, i) => (
          <details key={i} className="faq-item" open={i === 0}>
            <summary><h3>{f.q}</h3></summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
