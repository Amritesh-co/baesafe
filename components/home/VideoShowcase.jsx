'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Play, X } from 'lucide-react';
import Reveal from '@/components/ui/Reveal';

/**
 * Muted, looping inline preview that plays by default. It pauses while
 * off screen (saves battery and data) and stays still for visitors who
 * ask for reduced motion. Clicking the card opens the player with sound.
 */
function AutoplayVideo({ src, poster }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      className="absolute inset-0 size-full object-cover"
    />
  );
}

export function VideoCard({ video, vertical, onPlay, hidden, className, badge, as: Tag = 'li' }) {
  const ready = Boolean(video.src);

  return (
    <Tag
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={clsx('shrink-0', className ?? (vertical ? 'w-[13rem] md:w-[15rem]' : 'w-[19rem] md:w-[26rem]'))}
    >
      <button
        type="button"
        disabled={!ready}
        onClick={() => onPlay(video)}
        aria-label={ready ? (video.title ? `Play: ${video.title}${video.product ? ` — ${video.product}` : ''}` : 'Play video') : undefined}
        className={clsx(
          'group relative block w-full overflow-hidden rounded-[var(--radius-lg)] bg-[var(--bg-subtle)] text-left shadow-card',
          'transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2',
          vertical ? 'aspect-[9/16]' : 'aspect-video',
          ready ? 'hover:-translate-y-1 hover:shadow-card-hover' : 'cursor-default'
        )}
      >
        {ready ? (
          <AutoplayVideo src={video.src} poster={video.poster} />
        ) : (
          <Image
            src={video.poster}
            alt=""
            fill
            sizes={vertical ? '(max-width: 640px) 60vw, 20vw' : '(max-width: 640px) 80vw, 33vw'}
            className="object-cover transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        <span className="absolute inset-0 flex items-center justify-center">
          <span
            className={clsx(
              'flex size-14 items-center justify-center rounded-full bg-white/90 text-midnight shadow-card backdrop-blur',
              'transition-[transform,opacity] duration-300 group-hover:scale-110',
              // Playing previews only show the button on hover/focus.
              ready ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : 'opacity-60'
            )}
          >
            <Play className="ml-0.5 size-6 fill-current" aria-hidden />
          </span>
        </span>

        {(badge || !ready) && (
          <span className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
            {badge && (
              <span className="rounded-[var(--radius-pill)] bg-cobalt px-3 py-1 text-2xs font-semibold uppercase tracking-wider text-cream">
                {badge}
              </span>
            )}
            {!ready && (
              <span className="rounded-[var(--radius-pill)] bg-white/85 px-3 py-1 text-2xs font-semibold uppercase tracking-wider text-midnight">
                Coming soon
              </span>
            )}
          </span>
        )}

        {video.title && (
          <span className="absolute inset-x-0 bottom-0 p-4 text-white">
            <span className="block font-display text-base leading-tight md:text-lg">{video.title}</span>
            {video.product && (
              <span className="mt-1 block text-2xs uppercase tracking-widest text-white/80">
                {video.product}
              </span>
            )}
          </span>
        )}
      </button>
    </Tag>
  );
}

export function VideoModal({ video, onClose }) {
  const reduced = useReducedMotion();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!video) return;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [video, onClose]);

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={video.title || 'Video'}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4"
          onClick={onClose}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="absolute top-4 right-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="size-6" aria-hidden />
          </button>
          <video
            key={video.id}
            src={video.src}
            poster={video.poster}
            controls
            autoPlay
            playsInline
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-[var(--radius-lg)] bg-black"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Infinite, seamless video ticker (same technique as ReviewsMarquee): two
 * identical groups, the track slides -50%. Short lists are repeated inside
 * each group so one group is always wider than the widest screen, otherwise
 * a gap would show before the loop wraps. Only the very first set is
 * exposed to keyboard and screen readers; every copy after it is inert.
 * Hover/focus pauses; reduced motion turns it into a swipeable row.
 */
function VideoMarquee({ videos, vertical, repeat, duration, reverse, onPlay }) {
  const group = Array.from({ length: repeat }, () => videos).flat();

  return (
    <Reveal
      delay={0.1}
      amount={0.15}
      className={clsx('marquee mt-8', reverse && 'marquee-reverse')}
      style={{ '--marquee-duration': duration }}
    >
      <div className="marquee-track py-2">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 gap-4 pr-4 md:gap-5 md:pr-5">
            {group.map((v, i) => (
              <VideoCard
                key={`${v.id}-${i}`}
                video={v}
                vertical={vertical}
                onPlay={onPlay}
                hidden={copy > 0 || i >= videos.length}
              />
            ))}
          </ul>
        ))}
      </div>
    </Reveal>
  );
}

/**
 * Influencer reviews and brand reels (both vertical 9:16), playing
 * muted by default, each in its own infinite ticker. The rows run in
 * opposite directions.
 */
export default function VideoShowcase({ reviews, brandVideos }) {
  const [playing, setPlaying] = useState(null);

  return (
    <section className="overflow-hidden bg-[var(--bg-subtle)] py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <h2 className="text-3xl text-[var(--text)] md:text-4xl">Testimonials</h2>
          {/* Newly written supporting line — needs brand sign-off before launch. */}
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
            Honest video reviews from people who carry Baesafe.
          </p>
        </Reveal>
      </div>

      <VideoMarquee videos={reviews} vertical repeat={1} duration="90s" onPlay={setPlaying} />

      <div className="container-page mt-16 md:mt-20">
        <Reveal>
          <h3 className="text-2xl text-[var(--text)] md:text-3xl">From Baesafe</h3>
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
            Short films on the range, the packaging and how we deliver.
          </p>
        </Reveal>
      </div>

      <VideoMarquee
        videos={brandVideos}
        vertical
        repeat={1}
        duration="70s"
        reverse
        onPlay={setPlaying}
      />

      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
