'use client';

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { VideoCard, VideoModal } from '@/components/home/VideoShowcase';

/**
 * The 5X quality check on camera: one vertical clip per test. A row of
 * five on desktop, a sideways snap-scroll row on phones.
 */
export default function QualityVideos({ videos }) {
  const [playing, setPlaying] = useState(null);

  return (
    <section className="bg-[var(--bg-subtle)] py-16 md:py-24" aria-labelledby="quality-videos-title">
      <div className="container-page">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--accent)]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <ShieldCheck className="size-4" aria-hidden /> 5X quality checked
          </span>
          <h2 id="quality-videos-title" className="mt-4 text-3xl text-[var(--text)] md:text-4xl">
            Quality check videos
          </h2>
          {/* Newly written supporting line — needs brand sign-off before launch. */}
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
            Every condom goes through five tests before it reaches you. Watch each one.
          </p>
        </Reveal>

        <RevealGroup as="ul" amount={0.15} className="-mx-[clamp(1.25rem,4vw,5rem)] mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1.25rem,4vw,5rem)] pb-2 [scrollbar-width:none] md:gap-5 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {videos.map((v, i) => (
            <RevealItem key={v.id} as="li" className="w-[60vw] shrink-0 snap-start sm:w-[16rem] lg:w-auto">
              <VideoCard as="div" video={v} vertical onPlay={setPlaying} badge={`Test ${i + 1}`} className="w-full" />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
