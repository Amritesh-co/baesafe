import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/ui/Reveal';
import { getBlogPosts } from '@/lib/shopify/content';

export const metadata = {
  alternates: { canonical: '/blogs' },
  title: 'Blogs',
  description: 'Stories, guides and honest talk from Baesafe.',
};

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  // Dates are Indian dates whatever the server's clock zone (UTC on Hostinger).
  timeZone: 'Asia/Kolkata',
});

// Posts are articles in the Shopify blog with handle "blogs". Until any
// are published, the placeholder line below is shown.
export default async function BlogsPage() {
  const posts = await getBlogPosts();

  return (
    <section className="container-page py-16 md:py-24">
      <Reveal>
      <h1 className="font-display text-4xl text-[var(--text)] md:text-5xl">Blogs</h1>
      {posts.length === 0 && (
        <p className="mt-4 max-w-2xl text-lg text-[var(--text-muted)]">
          Our first posts are on the way.
        </p>
      )}
      </Reveal>

      {posts.length > 0 && (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Reveal key={post.id} as="li" delay={Math.min(i, 5) * 0.05}>
              <Link
                href={`/blogs/${post.handle}`}
                className="group block overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface)] shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                {post.image && (
                  <div className="relative aspect-video bg-[var(--bg-subtle)]">
                    <Image
                      src={post.image.url}
                      alt={post.image.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-6">
                  {post.publishedAt && (
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {dateFormat.format(new Date(post.publishedAt))}
                    </p>
                  )}
                  <h2 className="mt-2 font-display text-xl text-[var(--text)] md:text-2xl">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-3 line-clamp-3 text-[var(--text-muted)]">{post.excerpt}</p>
                  )}
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      )}
    </section>
  );
}
