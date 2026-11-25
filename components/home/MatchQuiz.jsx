import { ArrowRight, Heart, ShieldCheck, Sparkles, Trash2, Truck, Star } from 'lucide-react';
import { REVIEWS } from '@/data/reviews';
import Button from '@/components/ui/Button';
import { RevealGroup, RevealItem } from '@/components/ui/Reveal';

/** Reasons shown beside the quiz; each one comes from BRAND_CLAIMS. */
const TRUST = [
  { icon: ShieldCheck, label: '5X stringent quality check' },
  { icon: Sparkles, label: 'Easy-peel packaging' },
  { icon: Trash2, label: 'Hygienic disposal bag in every pack' },
  { icon: Truck, label: '100% discreet delivery' },
];

// Placeholder review (see data/reviews.js) — swap for a verified one before launch.
const QUOTE = REVIEWS.find((r) => r.id === 'r3');

/** Home-page call-out for the quiz at /quiz. */
export default function MatchQuiz() {
  return (
    <section className="bg-[var(--bg)] py-16 md:py-24" aria-labelledby="match-quiz-title">
      <div className="container-page">
        <RevealGroup className="grid gap-6 lg:grid-cols-2 lg:gap-8" stagger={0.12}>
          {/* Left: quiz */}
          <RevealItem className="h-full">
          <div className="relative isolate flex h-full items-center justify-center overflow-hidden rounded-[var(--radius-xl)] bg-gradient-to-br from-blush-100 via-cream to-cobalt-50 px-6 py-14 md:px-12 md:py-16 lg:justify-start lg:px-16 lg:py-20">
            {/* Soft colour fields */}
            <span aria-hidden className="absolute -top-28 right-1/4 -z-10 size-96 rounded-full bg-butter opacity-50 blur-3xl" />
            <span aria-hidden className="absolute -bottom-40 -left-20 -z-10 size-96 rounded-full bg-blush opacity-70 blur-3xl" />
            <span aria-hidden className="absolute -right-24 bottom-0 -z-10 size-80 rounded-full bg-cobalt-200 opacity-60 blur-3xl" />

            {/* Copy */}
            <div className="relative z-10 text-center lg:text-left">
              <h2 id="match-quiz-title" className="text-5xl leading-[0.98] text-midnight md:text-6xl lg:text-7xl">
                Find your{' '}
                <span className="relative inline-block whitespace-nowrap text-cobalt">
                  match
                  <Heart
                    aria-hidden
                    className="absolute -top-3 -right-8 size-7 rotate-12 fill-coral text-coral md:-right-10 md:size-9"
                  />
                  <svg
                    aria-hidden
                    viewBox="0 0 200 12"
                    preserveAspectRatio="none"
                    className="absolute -bottom-2 left-0 h-3 w-full text-coral"
                  >
                    <path
                      d="M2 9 Q 50 1 100 7 T 198 4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              <Button href="/quiz" size="lg" className="group/btn mt-10">
                Take the quiz
                <ArrowRight className="size-5 transition-transform group-hover/btn:translate-x-1" aria-hidden />
              </Button>
            </div>
          </div>
          </RevealItem>

            {/* Right: trust panel */}
            <RevealItem className="h-full">
            <div className="flex h-full flex-col justify-center rounded-[var(--radius-xl)] bg-white px-6 py-12 text-midnight shadow-card md:px-12 md:py-16 lg:px-16">
              <h3 className="text-3xl leading-tight md:text-4xl lg:text-5xl">
                Trusted by <span className="text-cobalt">Indian men</span>
              </h3>
              <RevealGroup as="ul" className="mt-6 space-y-4" stagger={0.07}>
                {TRUST.map(({ icon: Icon, label }) => (
                  <RevealItem as="li" key={label} className="flex items-center gap-3 text-sm font-medium md:text-base">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blush-100">
                      <Icon className="size-4 text-coral-800" aria-hidden />
                    </span>
                    {label}
                  </RevealItem>
                ))}
              </RevealGroup>
              {QUOTE && (
                <figure className="mt-6 border-t border-midnight/10 pt-5">
                  <div className="flex gap-0.5" role="img" aria-label={`${QUOTE.rating} out of 5 stars`}>
                    {Array.from({ length: QUOTE.rating }, (_, i) => (
                      <Star key={i} aria-hidden className="size-4 fill-[var(--color-butter)] text-[var(--color-butter-700)]" />
                    ))}
                  </div>
                  <blockquote className="mt-2 text-sm leading-relaxed">“{QUOTE.text}”</blockquote>
                  <figcaption className="mt-2 text-xs text-midnight/70">
                    <span className="font-semibold text-midnight">{QUOTE.name}</span>
                    {QUOTE.age && `, ${QUOTE.age}`} · {QUOTE.city}
                  </figcaption>
                </figure>
              )}
            </div>
            </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
