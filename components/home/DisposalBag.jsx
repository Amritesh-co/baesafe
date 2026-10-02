'use client';

import Image from 'next/image';
import { BadgeCheck } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';

export default function DisposalBag({ image }) {
  return (
    <section className="overflow-hidden bg-cream py-16 md:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="order-2 flex justify-center lg:order-1">
          <Reveal className="relative aspect-square w-full max-w-lg 2xl:max-w-2xl overflow-hidden rounded-[var(--radius-xl)] bg-[var(--bg)] shadow-card">
            <Image
              src={image}
              alt="Hygienic disposal bag included in every Baesafe pack"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-6"
            />
          </Reveal>
        </div>

        <div className="order-1 flex flex-col justify-center lg:order-2">
          <Reveal as="p" className="text-sm font-semibold uppercase tracking-wider text-coral-800">
            Care Beyond the Moment
          </Reveal>
          <Reveal as="h2" delay={0.05} className="mt-3 text-3xl text-midnight md:text-4xl lg:text-5xl">
            A disposal bag in every pack.
          </Reveal>
          <Reveal
            as="p"
            delay={0.1}
            className="mt-5 max-w-md 2xl:max-w-lg text-midnight/80"
          >
            Clean, sealed, and ready when you are. Because the end should feel as easy as the beginning.
          </Reveal>
          <Reveal delay={0.15} className="mt-6 flex items-center gap-3 text-sm font-semibold text-midnight">
            <BadgeCheck className="h-5 w-5 text-cobalt" aria-hidden="true" />
            Included free in every pack
          </Reveal>
        </div>
      </div>
    </section>
  );
}
