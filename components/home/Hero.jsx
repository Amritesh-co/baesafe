'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import Button from '@/components/ui/Button';
import Reveal from '@/components/ui/Reveal';
import { brandImages } from '@/data/products';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="container-page grid gap-8 py-16 md:py-20 lg:grid-cols-2 lg:py-24">
        <div className="flex flex-col justify-center">
          <Reveal as="div" amount={0.2}>
            <h1 className="font-display text-4xl text-midnight sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl">
              Queens don't wait. Queens carry.
            </h1>
          </Reveal>

          {/**
           * Newly written supporting line — not from the Brand Book.
           * Needs brand sign-off before launch.
           */}
          <Reveal
            as="p"
            delay={0.1}
            amount={0.2}
            className="mt-6 max-w-md text-lg text-midnight/80"
          >
            Condoms made to carry — because your confidence shouldn't wait for permission.
          </Reveal>

          <Reveal
            as="div"
            delay={0.2}
            amount={0.2}
            className="mt-8 flex flex-wrap gap-4"
          >
            <Button href="/shop" size="lg">
              Shop the range
            </Button>
            <Button href="/discreet-shipping" variant="outline" size="lg">
              How discreet delivery works
            </Button>
          </Reveal>
        </div>

        <motion.div
          className="relative aspect-square w-full max-w-lg justify-self-center lg:max-w-none lg:justify-self-end"
          initial={{ opacity: 0, scale: 0.95, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            type: 'spring',
            bounce: 0.18,
            duration: 0.9,
            delay: 0.15,
          }}
        >
          <Image
            src={brandImages.rangeHero}
            alt="Baesafe range: Ultrathin, Dark Desire and Bubblebae condom boxes arranged together"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain"
          />
        </motion.div>
      </div>
    </section>
  );
}
