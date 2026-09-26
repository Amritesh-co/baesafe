'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '@/components/ui/Button';
import { price } from '@/lib/format';
import {
  brandImages,
  getBundle,
  getProduct,
  fromPrice,
} from '@/data/products';

const AUTOPLAY_MS = 6000;
/** Drag distance (px) or flick velocity that commits a slide change. */
const SWIPE_OFFSET = 80;
const SWIPE_VELOCITY = 400;

const bubblebae = getProduct('bubblebae');
const darkDesire = getProduct('dark-desire');
const honeymoon = getBundle('honeymoon-kit');

/**
 * Slide copy is pulled from data/products.js wherever it exists so the
 * claims rules there (e.g. no thickness on Dark Desire) carry through.
 */
const SLIDES = [
  {
    id: 'range',
    bg: 'bg-cream',
    eyebrow: 'Be Safe With Baesafe',
    // Newly written supporting line — not from the Brand Book.
    // Needs brand sign-off before launch.
    title: "Queens don't wait. Queens carry.",
    body: "Condoms made to carry — because your confidence shouldn't wait for permission.",
    image: brandImages.rangeHero,
    alt: 'Baesafe range: Ultrathin, Dark Desire and Bubblebae condom boxes arranged together',
    cta: { href: '/shop', label: 'Shop the range' },
    secondary: { href: '/discreet-shipping', label: 'How discreet delivery works' },
  },
  {
    id: bubblebae.id,
    bg: 'bg-blush-100',
    eyebrow: bubblebae.subtitle,
    title: bubblebae.hero,
    body: bubblebae.support,
    image: bubblebae.images.hero,
    alt: `${bubblebae.name} — ${bubblebae.subtitle}`,
    priceFrom: fromPrice(bubblebae),
    cta: { href: `/shop/${bubblebae.handle}`, label: `Shop ${bubblebae.name}` },
  },
  {
    id: darkDesire.id,
    bg: 'bg-butter-100',
    eyebrow: darkDesire.tagline,
    title: darkDesire.hero,
    body: `${darkDesire.subtitle}. ${darkDesire.support}`,
    image: darkDesire.images.hero,
    alt: `${darkDesire.name} — ${darkDesire.subtitle}`,
    priceFrom: fromPrice(darkDesire),
    cta: { href: `/shop/${darkDesire.handle}`, label: `Shop ${darkDesire.name}` },
  },
  {
    id: honeymoon.id,
    bg: 'bg-cobalt-50',
    eyebrow: honeymoon.name,
    title: honeymoon.hero,
    body: `${honeymoon.tagline} ${honeymoon.condomCount} condoms across all three lines, plus a few extras.`,
    image: honeymoon.images.hero,
    alt: `${honeymoon.name} — ${honeymoon.subtitle}`,
    priceFrom: fromPrice(honeymoon),
    cta: { href: `/shop/${honeymoon.handle}`, label: 'Get the kit' },
  },
  {
    id: 'discreet',
    bg: 'bg-cream',
    eyebrow: '100% discreet delivery',
    // Newly written title/body — needs brand sign-off before launch.
    title: 'No labels. No awkward doorstep.',
    body: 'Plain outer packaging across India — nobody knows what is inside but you.',
    image: brandImages.discreetPromise,
    alt: 'Baesafe discreet delivery promise',
    cta: { href: '/discreet-shipping', label: 'How discreet delivery works' },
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
      className={clsx(
        'relative overflow-hidden transition-colors duration-500',
        slide.bg,
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onKeyDown={onKeyDown}
    >
      <div className="container-page relative">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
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
            onDragEnd={(_, { offset, velocity }) => {
              if (offset.x < -SWIPE_OFFSET || velocity.x < -SWIPE_VELOCITY) go(1);
              else if (offset.x > SWIPE_OFFSET || velocity.x > SWIPE_VELOCITY) go(-1);
            }}
            className="grid cursor-grab touch-pan-y items-center gap-6 pt-8 pb-16 active:cursor-grabbing md:px-14 lg:h-[min(560px,calc(100svh-4rem))] lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-10"
          >
            <div className="order-2 flex flex-col justify-center lg:order-1">
              <p className="font-display text-sm font-semibold uppercase tracking-wider text-cobalt">
                {slide.eyebrow}
              </p>
              {index === 0 ? (
                <h1 className="mt-3 font-display text-3xl text-balance text-midnight sm:text-4xl lg:text-5xl">
                  {slide.title}
                </h1>
              ) : (
                <h2 className="mt-3 font-display text-3xl text-balance text-midnight sm:text-4xl lg:text-5xl">
                  {slide.title}
                </h2>
              )}
              <p className="mt-4 max-w-md text-base text-midnight/80 md:text-lg">
                {slide.body}
              </p>
              {slide.priceFrom != null && (
                <p className="mt-3 font-display text-xl font-semibold text-midnight">
                  From {price(slide.priceFrom)}
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Button href={slide.cta.href} size="lg" draggable={false}>
                  {slide.cta.label}
                </Button>
                {slide.secondary && (
                  <Button
                    href={slide.secondary.href}
                    variant="outline"
                    size="lg"
                    draggable={false}
                  >
                    {slide.secondary.label}
                  </Button>
                )}
              </div>
            </div>

            <div className="relative order-1 mx-auto aspect-square w-full max-w-[260px] sm:max-w-xs lg:order-2 lg:h-full lg:w-auto lg:max-w-none">
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={index === 0}
                draggable={false}
                sizes="(max-width: 1024px) 80vw, 50vw"
                className="pointer-events-none select-none object-contain"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Arrows — desktop only; mobile swipes */}
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous slide"
          className="absolute top-1/2 left-2 hidden -translate-y-1/2 rounded-full bg-white/80 p-3 text-midnight shadow-card backdrop-blur transition hover:bg-white hover:shadow-card-hover md:block"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next slide"
          className="absolute top-1/2 right-2 hidden -translate-y-1/2 rounded-full bg-white/80 p-3 text-midnight shadow-card backdrop-blur transition hover:bg-white hover:shadow-card-hover md:block"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>

        {/* Dots — the active one fills over the autoplay interval */}
        <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2">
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
                    // Alternates cobalt / pink per slide. coral-600 rather
                    // than brand coral so it still reads on the blush slide.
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
      </div>
    </section>
  );
}
