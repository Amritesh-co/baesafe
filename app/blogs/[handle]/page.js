import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Reveal from '@/components/ui/Reveal';
import { getBlogPost } from '@/lib/shopify/content';
import { articleSchema } from '@/lib/schema';
import { jsonLd } from '@/lib/format';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  // Dates are Indian dates whatever the server's clock zone (UTC on Hostinger).
  timeZone: 'Asia/Kolkata',
});

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const post = await getBlogPost(handle);
  if (!post) return {};
  const description = post.seoDescription || post.excerpt || undefined;
  return {
    title: post.seoTitle || post.title,
    alternates: { canonical: `/blogs/${post.handle}` },
    description,
    openGraph: {
      title: post.seoTitle || post.title,
      description,
      type: 'article',
      publishedTime: post.publishedAt,
      ...(post.image ? { images: [{ url: post.image.url, alt: post.image.alt }] } : {}),
    },
  };
}

/**
 * One blog post. contentHtml comes from the Shopify admin rich-text
 * editor (staff-authored), rendered in a simple prose container.
 */
export default async function BlogPostPage({ params }) {
  const { handle } = await params;
  const post = await getBlogPost(handle);
  if (!post) notFound();

  return (
    <article className="container-page py-12 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema(post)) }}
      />
      <Reveal className="mx-auto max-w-3xl">
        <Link
          href="/blogs"
          className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
        >
          ← All posts
        </Link>

        <header className="mt-6 mb-10">
          <h1 className="font-display text-3xl text-[var(--text)] md:text-5xl">
            {post.title}
          </h1>
          {(post.publishedAt || post.author) && (
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              {post.publishedAt && dateFormat.format(new Date(post.publishedAt))}
              {post.publishedAt && post.author && ' · '}
              {post.author}
            </p>
          )}
        </header>

        {post.image && (
          <div className="relative mb-10 aspect-video overflow-hidden rounded-[var(--radius-lg)] bg-[var(--bg-subtle)]">
            <Image
              src={post.image.url}
              alt={post.image.alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 48rem"
              className="object-cover"
            />
          </div>
        )}

        <div
          className="space-y-4 leading-relaxed text-[var(--text)] [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--border-strong)] [&_blockquote]:pl-4 [&_blockquote]:text-[var(--text-muted)] [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h3]:mt-8 [&_h3]:font-display [&_h3]:text-xl [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-[var(--radius-md)] [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: post.contentHtml ?? '' }}
        />
      </Reveal>
    </article>
  );
}
