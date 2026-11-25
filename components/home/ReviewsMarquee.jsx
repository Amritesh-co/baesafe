import { Star } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';

function Stars({ rating }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={
            i < rating
              ? 'h-4 w-4 fill-[var(--color-butter)] text-[var(--color-butter-700)]'
              : 'h-4 w-4 text-[var(--border-strong)]'
          }
        />
      ))}
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <figure className="flex w-[18rem] shrink-0 flex-col gap-4 rounded-[var(--radius-md)] bg-[var(--surface)] p-6 shadow-card md:w-[22rem]">
      <Stars rating={review.rating} />
      <blockquote className="flex-1 text-sm leading-relaxed text-[var(--text)]">
        “{review.text}”
      </blockquote>
      <figcaption className="text-xs text-[var(--text-muted)]">
        <span className="font-semibold text-[var(--text)]">{review.name}</span>
        {review.age && `, ${review.age}`}
        {' · '}
        {review.city}
        <span className="mt-0.5 block text-2xs uppercase tracking-widest">
          {review.product}
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Infinite review ticker. The list is rendered twice and the track slides
 * -50%, so the second copy lands exactly where the first began. Each group
 * carries its own trailing padding (not a gap between groups) to keep the
 * loop seamless. CSS transform animation stays on the compositor.
 */
export default function ReviewsMarquee({ reviews }) {
  return (
    <section className="overflow-hidden bg-[var(--bg-subtle)] py-14 md:py-20">
      <Reveal className="container-page">
        <h2 className="text-3xl text-[var(--text)] md:text-4xl">
          Loved by couples across India
        </h2>
        <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
          Real talk from people who carry their own confidence.
        </p>
      </Reveal>

      <Reveal delay={0.1} amount={0.15} className="marquee mt-10">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1 ? 'true' : undefined}
              className="flex shrink-0 gap-4 pr-4 md:gap-6 md:pr-6"
            >
              {reviews.map((review) => (
                <li key={review.id} className="flex">
                  <ReviewCard review={review} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
