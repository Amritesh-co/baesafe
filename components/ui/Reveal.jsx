'use client';

import { motion } from 'motion/react';

/**
 * Scroll-triggered reveal. Follows the official Motion pattern:
 * initial/whileInView variants with a viewport amount + once.
 * Animates transform and opacity only, so it stays off the main thread.
 *
 * Delay is passed through Motion's `custom` prop into the variant itself.
 * Passing it as a separate `transition` prop replaces the variant's own
 * transition and leaves the element stuck at its initial state.
 */
const variants = {
  offscreen: { opacity: 0, y: 24 },
  onscreen: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { type: 'spring', bounce: 0.18, duration: 0.7, delay },
  }),
};

export default function Reveal({
  children,
  delay = 0,
  amount = 0.25,
  className = '',
  as = 'div',
  ...rest
}) {
  const MotionTag = motion[as] ?? motion.div;
  return (
    <MotionTag
      className={className}
      custom={delay}
      initial="offscreen"
      whileInView="onscreen"
      viewport={{ once: true, amount }}
      variants={variants}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/** Staggers children on entry. Pair with <RevealItem> children. */
export function RevealGroup({
  children,
  className = '',
  stagger = 0.08,
  amount = 0.2,
  as = 'div',
}) {
  const MotionTag = motion[as] ?? motion.div;
  return (
    <MotionTag
      className={className}
      initial="offscreen"
      whileInView="onscreen"
      viewport={{ once: true, amount }}
      variants={{
        offscreen: {},
        onscreen: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </MotionTag>
  );
}

/** Child of RevealGroup — inherits the parent's variant state. */
export function RevealItem({ children, className = '', as = 'div' }) {
  const MotionTag = motion[as] ?? motion.div;
  return (
    <MotionTag className={className} variants={variants}>
      {children}
    </MotionTag>
  );
}
