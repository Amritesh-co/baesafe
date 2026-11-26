import Reveal from '@/components/ui/Reveal';
import { getFaqs } from '@/lib/shopify/content';
import { faqSchema } from '@/lib/schema';
import { jsonLd } from '@/lib/format';

export const metadata = {
  alternates: { canonical: '/faqs' },
  title: 'FAQs',
  description: 'Answers to common questions about Baesafe products and delivery.',
};

/** Group FAQs by their optional category, keeping Shopify's sort order. */
function groupFaqs(faqs) {
  const groups = new Map();
  for (const faq of faqs) {
    const key = faq.category ?? '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(faq);
  }
  return [...groups.entries()];
}

// Questions and answers are edited in Shopify (faq metaobjects). Until
// any exist, the placeholder line below is shown.
export default async function FaqsPage() {
  const faqs = await getFaqs();

  return (
    <section className="container-page py-16 md:py-24">
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(faqs)) }}
        />
      )}
      <Reveal>
      <h1 className="font-display text-4xl text-[var(--text)] md:text-5xl">FAQs</h1>
      {faqs.length === 0 && (
        <p className="mt-4 max-w-2xl text-lg text-[var(--text-muted)]">
          Frequently asked questions are coming soon.
        </p>
      )}
      </Reveal>

      {faqs.length > 0 && (
        <div className="mt-10 max-w-3xl space-y-12">
          {groupFaqs(faqs).map(([category, items]) => (
            <Reveal key={category || 'general'} as="section">
              {category && (
                <h2 className="mb-4 font-display text-xl text-[var(--text)] md:text-2xl">
                  {category}
                </h2>
              )}
              <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {items.map((faq) => (
                  <details key={faq.id} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-lg text-[var(--text)] [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span
                        aria-hidden="true"
                        className="mt-0.5 text-[var(--text-muted)] transition-transform group-open:rotate-45"
                      >
                        +
                      </span>
                    </summary>
                    <div className="mt-3 space-y-3 leading-relaxed text-[var(--text-muted)]">
                      {faq.answer.split(/\n\s*\n/).map((para, i) => (
                        <p key={i} className="whitespace-pre-line">
                          {para}
                        </p>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
