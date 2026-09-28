'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getProduct } from '@/data/products';

const AUTOPLAY_MS = 6000;
/** Drag distance (px) or flick velocity that commits a slide change. */
const SWIPE_OFFSET = 80;
const SWIPE_VELOCITY = 400;

const ultrathin = getProduct('ultrathin-extratime');
const darkDesire = getProduct('dark-desire');
const bubblebae = getProduct('bubblebae');

/**
 * Full-bleed campaign banners (sources in /Banners, 2007×783). Headline,
 * callouts and "Shop Now" are baked into the artwork, so the whole slide
 * is the link and the alt text carries the copy.
 */
const SLIDES = [
  {
    id: bubblebae.id,
    image: '/images/banners/banner-bubblebae.webp',
    alt: 'Pure Bubble Bae — Bubblebae 0.05mm ultra thin condoms with bubblegum flavour. Shop now.',
    href: `/shop/${bubblebae.handle}`,
  },
  {
    id: ultrathin.id,
    image: '/images/banners/banner-ultrathin-extratime.webp',
    alt: 'Ultra Thin, Extra Time — Ultrathin Extra Time 0.05mm condoms with 4.5% benzocaine. Shop now.',
    href: `/shop/${ultrathin.handle}`,
  },
  {
    id: darkDesire.id,
    image: '/images/banners/banner-dark-desire.webp',
    alt: 'Dark Desire — multi-textured condoms with rich chocolate flavour. Taste the temptation. Shop now.',
    href: `/shop/${darkDesire.handle}`,
  },
];

const slideVariants = {
  enter: (dir) => ({ opacity: 0, x: dir * 60 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir * -60 }),
};

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const [[index, direction], setSlide] = useState([0, 0]);
  const [paused, setPaused] = useState(false);
  // Set while dragging so the swipe's trailing click doesn't follow the link.
  const dragged = useRef(false);
  const slide = SLIDES[index];

  const go = useCallback((dir) => {
    setSlide(([i]) => [(i + dir + SLIDES.length) % SLIDES.length, dir]);
  }, []);

  const goTo = (i) => setSlide(([cur]) => [i, i > cur ? 1 : -1]);

  // Autoplay. Resets on every slide change, so manual navigation restarts
  // the timer. Off entirely for reduced motion (WCAG 2.2.2).
  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, reduceMotion, go]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };

  const autoplaying = !paused && !reduceMotion;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative overflow-hidden bg-cream"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onKeyDown={onKeyDown}
    >
      <h1 className="sr-only">Baesafe — condoms made to carry</h1>

      <div className="relative aspect-[2007/783] w-full">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${SLIDES.length}`}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', bounce: 0.12, duration: 0.6 }
            }
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragStart={() => {
              dragged.current = true;
            }}
            onDragEnd={(_, { offset, velocity }) => {
              // Clear after the trailing click has been dispatched (and
              // blocked), even if the pointer was released off the link.
              setTimeout(() => {
                dragged.current = false;
              }, 0);
              if (offset.x < -SWIPE_OFFSET || velocity.x < -SWIPE_VELOCITY) go(1);
              else if (offset.x > SWIPE_OFFSET || velocity.x > SWIPE_VELOCITY) go(-1);
            }}
            className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
          >
            <Link
              href={slide.href}
              draggable={false}
              className="block size-full"
              onClick={(e) => {
                if (dragged.current) e.preventDefault();
              }}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                sizes="100vw"
                quality={85}
                loading={index === 0 ? 'eager' : undefined}
                fetchPriority={index === 0 ? 'high' : undefined}
                draggable={false}
                className="pointer-events-none select-none object-cover"
              />
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Arrows — desktop only; mobile swipes */}
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous slide"
          className="absolute top-1/2 left-3 z-10 hidden -translate-y-1/2 rounded-full bg-white/80 p-3 text-midnight shadow-card backdrop-blur transition hover:bg-white hover:shadow-card-hover md:block"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next slide"
          className="absolute top-1/2 right-3 z-10 hidden -translate-y-1/2 rounded-full bg-white/80 p-3 text-midnight shadow-card backdrop-blur transition hover:bg-white hover:shadow-card-hover md:block"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      {/* Dots sit below the artwork so they never cover the baked-in copy.
          The active one fills over the autoplay interval. */}
      <div className="flex justify-center gap-2 py-4">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            className={clsx(
              'relative h-2 overflow-hidden rounded-full bg-midnight/20 transition-all duration-300',
              i === index ? 'w-10' : 'w-2 hover:bg-midnight/40',
            )}
          >
            {i === index && (
              <motion.span
                key={`${index}-${autoplaying}`}
                className={clsx(
                  'absolute inset-0 origin-left',
                  index % 2 === 0 ? 'bg-cobalt' : 'bg-coral-600',
                )}
                initial={{ scaleX: autoplaying ? 0 : 1 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: autoplaying ? AUTOPLAY_MS / 1000 : 0,
                  ease: 'linear',
                }}
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
