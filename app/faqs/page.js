import Reveal from '@/components/ui/Reveal';

export const metadata = {
  title: 'FAQs',
  description: 'Answers to common questions about Baesafe products and delivery.',
};

// Placeholder — questions and answers to be supplied by the brand team.
export default function FaqsPage() {
  return (
    <section className="container-page py-16 md:py-24">
      <Reveal>
      <h1 className="font-display text-4xl text-[var(--text)] md:text-5xl">FAQs</h1>
      <p className="mt-4 max-w-2xl text-lg text-[var(--text-muted)]">
        Frequently asked questions are coming soon.
      </p>
      </Reveal>
    </section>
  );
}
