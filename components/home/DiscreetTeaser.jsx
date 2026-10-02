'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';

export default function DiscreetTeaser({ image }) {
  return (
    <section className="bg-midnight py-16 md:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="order-1 flex flex-col justify-center">
          <Reveal as="p" className="text-sm font-semibold uppercase tracking-wider text-butter">
            Discreet delivery
          </Reveal>
          <Reveal as="h2" delay={0.05} className="mt-3 text-3xl text-cream md:text-4xl lg:text-5xl">
            Plain outer box. No brand name on the label. Nothing on the parcel that says what is inside.
          </Reveal>
          <Reveal
            as="p"
            delay={0.1}
            className="mt-5 max-w-md 2xl:max-w-lg text-cream/80"
          >
            Your business stays yours — from the moment it leaves our door to the moment it reaches yours.
          </Reveal>
          <Reveal delay={0.15} className="mt-8">
            <Link
              href="/discreet-shipping"
              className="group inline-flex items-center gap-2 rounded-[var(--radius-pill)] bg-cream px-6 py-3 font-display font-semibold text-midnight transition-colors hover:bg-butter"
            >
              How discreet delivery works
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="order-2 flex justify-center">
          <Reveal className="relative aspect-square w-full max-w-lg 2xl:max-w-2xl overflow-hidden rounded-[var(--radius-xl)] bg-cobalt-900">
            <Image
              src={image}
              alt="Baesafe discreet delivery parcel"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-6"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
