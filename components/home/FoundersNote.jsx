'use client';

import Link from 'next/link';
import { ArrowRight, Quote } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';
import { FOUNDERS as LOCAL_FOUNDERS } from '@/data/founders';

/**
 * Home-page teaser for the founders' story on /about. `founders` comes
 * from Shopify (founders_note metaobject); defaults to data/founders.js.
 */
export default function FoundersNote({ founders: FOUNDERS = LOCAL_FOUNDERS }) {
  return (
    <section className="overflow-hidden bg-blush">
      <div className="container-page grid gap-10 py-16 md:py-24 lg:grid-cols-2 lg:items-center">
        {/* No founder photos yet, so the quote carries the visual. */}
        <Reveal className="order-2 flex justify-center lg:order-1">
          <figure className="relative flex aspect-square w-full max-w-lg flex-col justify-between overflow-hidden rounded-[var(--radius-xl)] bg-cream p-8 shadow-card md:p-12 2xl:max-w-2xl">
            <Quote className="size-12 fill-coral text-coral md:size-16" aria-hidden />
            <blockquote className="font-display text-2xl leading-snug text-midnight md:text-3xl">
              {FOUNDERS.quote}
            </blockquote>
            <figcaption className="text-sm font-semibold uppercase tracking-wider text-coral-800">
              — {FOUNDERS.signature}
            </figcaption>
          </figure>
        </Reveal>

        <div className="order-1 flex flex-col justify-center lg:order-2">
          <Reveal as="p" className="text-sm font-semibold uppercase tracking-wider text-coral-800">
            {FOUNDERS.eyebrow}
          </Reveal>
          <Reveal as="h2" delay={0.05} className="mt-3 text-3xl text-midnight md:text-4xl lg:text-5xl">
            {FOUNDERS.headline}
          </Reveal>
          <Reveal
            as="p"
            delay={0.1}
            className="mt-5 max-w-md 2xl:max-w-lg text-midnight/80"
          >
            {FOUNDERS.intro}
          </Reveal>
          <Reveal delay={0.15} className="mt-8">
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 font-display font-semibold text-midnight transition-colors hover:text-cobalt"
            >
              Read the Baesafe story
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
