'use client';

import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';

export default function QualityCheck({ tests, image }) {
  return (
    <section className="bg-[var(--bg-subtle)] py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <h2 className="text-3xl text-[var(--text)] md:text-4xl">
            5X Stringent Quality Check
          </h2>
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
            Every single condom is put through five non-negotiable tests before it reaches you. No exceptions.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-center">
          <RevealGroup
            className="grid gap-4 sm:grid-cols-2"
            stagger={0.08}
            amount={0.2}
          >
            {tests.map((test, i) => (
              <RevealItem
                key={test}
                className="flex items-start gap-4 rounded-[var(--radius-md)] bg-[var(--surface)] p-5 shadow-card"
              >
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-lg text-[var(--text)]">{test}</p>
                  <p className="mt-1 text-2xs text-[var(--text-muted)]">
                    Test {i + 1} of 5
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-lg)]">
            <Image
              src={image}
              alt="Baesafe 5X quality check protocol"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
