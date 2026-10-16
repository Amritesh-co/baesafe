'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Reveal from '@/components/ui/Reveal';

/**
 * Category cards act as tabs: choosing one shows its products in the panel
 * below. Follows the WAI-ARIA tabs pattern (arrow keys move between cards).
 */
export default function CategoryPicker({ tabs }) {
  const [active, setActive] = useState(tabs[0]?.slug);
  const tabRefs = useRef([]);
  const reduced = useReducedMotion();
  const current = tabs.find((t) => t.slug === active);

  const onKeyDown = (e, i) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    let next;
    if (step) next = (i + step + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    setActive(tabs[next].slug);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div
        role="tablist"
        aria-label="Product categories"
        className="mt-8 grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4"
      >
          {tabs.map((tab, i) => {
            const selected = tab.slug === active;
            return (
              <Reveal key={tab.slug} delay={i * 0.06} amount={0.1} className="h-full">
                <button
                  ref={(el) => (tabRefs.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`cat-tab-${tab.slug}`}
                  aria-selected={selected}
                  aria-controls="cat-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(tab.slug)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={clsx(
                    'group flex h-full w-full flex-col overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface)] text-left shadow-card',
                    'transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-card-hover',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2',
                    selected && 'ring-2 ring-[var(--accent)]',
                  )}
                >
                  <div
                    className={clsx(
                      'relative flex aspect-square w-full items-center justify-center overflow-hidden',
                      tab.wash,
                    )}
                  >
                    <Image
                      src={tab.image}
                      alt={tab.alt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-contain transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="flex w-full items-center justify-between gap-3 p-4 md:p-5">
                    <span
                      className={clsx(
                        'font-display text-lg leading-tight md:text-xl',
                        selected ? 'text-[var(--accent)]' : 'text-[var(--text)]',
                      )}
                    >
                      {tab.label}
                    </span>
                    <ChevronDown
                      className={clsx(
                        'size-5 shrink-0 text-[var(--accent)] transition-transform duration-300',
                        selected ? 'rotate-180' : 'group-hover:translate-y-0.5',
                      )}
                      aria-hidden
                    />
                  </div>
                </button>
              </Reveal>
            );
          })}
      </div>

      <div
        id="cat-panel"
        role="tabpanel"
        aria-labelledby={`cat-tab-${active}`}
        className="mt-10 scroll-mt-24 md:mt-12"
      >
        <AnimatePresence mode="wait" initial={false}>
          {current && (
            <motion.div
              key={current.slug}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-6">
                <h3 className="text-2xl text-[var(--text)] md:text-3xl">{current.label}</h3>
                <p className="mt-2 text-[var(--text-muted)]">{current.blurb}</p>
              </div>
              {current.panel}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
