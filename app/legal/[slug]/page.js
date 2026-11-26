import { notFound } from 'next/navigation';
import { LEGAL_PAGES, getLegalPage } from '@/lib/legal';
import Reveal from '@/components/ui/Reveal';

export function generateStaticParams() {
  return LEGAL_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = getLegalPage(slug);
  if (!page) return {};
  return {
    title: page.title,
    alternates: { canonical: `/legal/${page.slug}` },
    description: page.description,
  };
}

export default async function LegalPage({ params }) {
  const { slug } = await params;
  const page = getLegalPage(slug);
  if (!page) {
    notFound();
  }

  return (
    <article className="container-page py-12 md:py-20">
      <Reveal className="mx-auto max-w-3xl">
        <div
          role="note"
          className="mb-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text)]"
        >
          <strong className="font-semibold">Draft pending legal review.</strong>{' '}
          This page is a working draft for internal and developer review. It must
          be checked by a qualified Indian counsel before launch.
        </div>

        <header className="mb-12">
          <h1 className="font-display text-3xl md:text-5xl text-[var(--text)]">
            {page.title}
          </h1>
          <p className="mt-4 text-lg text-[var(--text-muted)]">
            {page.description}
          </p>
        </header>

        <div className="space-y-12">
          {page.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-xl md:text-2xl text-[var(--text)] mb-4">
                {section.heading}
              </h2>
              <div className="space-y-4 text-[var(--text)]">
                {section.body.map((paragraph, i) => (
                  <p key={i} className="leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        {page.slug === 'grievance' && (
          <>
            {/* BLOCKED: company.grievanceOfficer is null. Insert the appointed Grievance Officer name, email and phone once confirmed. Render nothing visible until then. */}
            <div className="mt-12 border-t border-[var(--border)]" aria-hidden="true" />
          </>
        )}
      </Reveal>
    </article>
  );
}
