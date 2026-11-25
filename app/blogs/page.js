import Reveal from '@/components/ui/Reveal';

export const metadata = {
  title: 'Blogs',
  description: 'Stories, guides and honest talk from Baesafe.',
};

// Placeholder — posts to be supplied by the brand team.
export default function BlogsPage() {
  return (
    <section className="container-page py-16 md:py-24">
      <Reveal>
      <h1 className="font-display text-4xl text-[var(--text)] md:text-5xl">Blogs</h1>
      <p className="mt-4 max-w-2xl text-lg text-[var(--text-muted)]">
        Our first posts are on the way.
      </p>
      </Reveal>
    </section>
  );
}
