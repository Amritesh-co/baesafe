'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import clsx from 'clsx';

export default function Gallery({ images, altPrefix }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % images.length);
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + images.length) % images.length);
      }
    },
    [images.length]
  );

  if (!images.length) return null;

  return (
    <div
      className="flex flex-col gap-4"
      role="region"
      aria-label="Product gallery"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-xl)] bg-[var(--bg-subtle)] shadow-card">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={reduced ? {} : { opacity: 0, scale: 0.96 }}
            animate={reduced ? {} : { opacity: 1, scale: 1 }}
            exit={reduced ? {} : { opacity: 0, scale: 1.02 }}
            transition={{
              duration: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Image
              src={images[index]}
              alt={`${altPrefix} — product image ${index + 1} of ${images.length}`}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            onClick={() => setIndex(i)}
            aria-current={i === index ? 'true' : undefined}
            aria-label={`View product image ${i + 1}`}
            className={clsx(
              'relative shrink-0 snap-start overflow-hidden rounded-[var(--radius-md)] border-2 transition-all',
              i === index
                ? 'border-[var(--line)]'
                : 'border-transparent hover:border-[var(--border-strong)]'
            )}
          >
            <Image
              src={src}
              alt={`${altPrefix} thumbnail ${i + 1}`}
              width={80}
              height={80}
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
