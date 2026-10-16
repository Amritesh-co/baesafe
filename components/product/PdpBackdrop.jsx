'use client';

import clsx from 'clsx';
import { motion, useReducedMotion } from 'motion/react';
import Sparkle from '@/components/ui/Sparkle';
import Feather from '@/components/ui/Feather';
import { chocShard, gumBubble } from '@/lib/decor';

/**
 * Hero backdrops for themed PDPs, one per box (see lib/pdpThemes.js).
 * Decorative only. Must be rendered as the FIRST child of a `relative`
 * wrapper with no z-index — see the note in app/shop/[handle]/page.js.
 */
export default function PdpBackdrop({ theme }) {
  const reduced = useReducedMotion();
  const Backdrop = { sky: Sky, chocolate: Chocolate, bubblegum: Bubblegum }[theme];
  if (!Backdrop) return null;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--line-wash)_0%,var(--line-wash)_55%,var(--bg)_100%)]" />
      <Backdrop reduced={reduced} />
    </div>
  );
}

/** Gentle up-and-down drift, off under reduced motion. */
function Float({ reduced, drift, duration, delay = 0, rotate = 0, className, children }) {
  return (
    <motion.div
      className={clsx('absolute', className)}
      style={{ rotate }}
      animate={reduced ? undefined : { y: [0, -drift, 0], rotate: [rotate, rotate + 6, rotate] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

function Twinkle({ reduced, i, className }) {
  return (
    <motion.div
      className={clsx('absolute', className)}
      animate={reduced ? undefined : { opacity: [0.35, 1, 0.35], scale: [0.85, 1, 0.85] }}
      transition={{ duration: 3 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
    >
      <Sparkle className="size-full drop-shadow-[0_0_6px_rgb(255_255_255/0.8)]" />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Ultrathin — powder-blue sky, soap-film bubbles, ✦ sparkles          */
/* ------------------------------------------------------------------ */

const SKY_BUBBLES = [
  { className: 'top-[8%] right-[4%] size-40 md:size-64', drift: 14, duration: 9 },
  { className: 'bottom-[10%] left-[-3%] size-28 md:size-44', drift: 10, duration: 11 },
  { className: 'top-[40%] right-[42%] hidden size-16 lg:block', drift: 8, duration: 7 },
];

/** The feather off the pack, drifting at the edges of the hero. */
const SKY_FEATHERS = [
  { variant: 0, size: 170, className: 'top-[3%] right-[2%]', rotate: -12, drift: 18, duration: 10 },
  { variant: 1, size: 130, className: 'bottom-[4%] right-[30%] hidden md:block', rotate: 24, drift: 14, duration: 12 },
  { variant: 2, size: 120, className: 'top-[1%] left-[30%] hidden lg:block', rotate: -20, drift: 12, duration: 9 },
  { variant: 3, size: 110, className: 'top-[40%] right-[1%] hidden lg:block', rotate: 30, drift: 10, duration: 11 },
]

const SKY_SPARKLES = [
  'top-[14%] left-[46%] size-4',
  'top-[30%] right-[8%] size-3',
  'bottom-[22%] right-[30%] size-5',
  'top-[62%] left-[6%] size-3',
  'top-[6%] left-[12%] size-3 hidden md:block',
];

function Sky({ reduced }) {
  return (
    <>
      {/* Soft glow behind the gallery, like the lens flare on the pack */}
      <div className="absolute top-[-10%] left-[-10%] size-[60%] rounded-full bg-[radial-gradient(closest-side,var(--sky-glow),transparent)]" />
      {SKY_BUBBLES.map((b, i) => (
        <Float key={i} reduced={reduced} drift={b.drift} duration={b.duration} className={b.className}>
          <div className="size-full rounded-full bg-[radial-gradient(circle_at_32%_28%,rgb(255_255_255/0.9)_0,rgb(255_255_255/0.25)_18%,rgb(255_255_255/0.06)_55%,rgb(115_175_255/0.18)_100%)] ring-1 ring-white/60" />
        </Float>
      ))}
      {SKY_FEATHERS.map((f, i) => (
        <Float key={i} reduced={reduced} drift={f.drift} duration={f.duration} delay={i * 0.9} rotate={f.rotate} className={f.className}>
          <Feather variant={f.variant} size={f.size} className="opacity-90" />
        </Float>
      ))}
      {SKY_SPARKLES.map((className, i) => (
        <Twinkle key={i} i={i} reduced={reduced} className={clsx('text-[var(--line)]', className)} />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Dark Desire — kraft cream, a chocolate drip, drifting shards        */
/* ------------------------------------------------------------------ */

/** [x, length, half-width] in a 1440×160 viewBox. */
const DRIPS = [
  [60, 64, 9], [180, 118, 12], [290, 48, 8], [420, 146, 14], [555, 84, 10],
  [690, 112, 11], [815, 56, 8], [945, 138, 13], [1075, 74, 9], [1195, 120, 12],
  [1320, 60, 9], [1405, 96, 10],
];
const BAND = 26;

function ChocolateDrip() {
  return (
    <svg
      viewBox="0 0 1440 160"
      preserveAspectRatio="xMidYMin slice"
      className="absolute inset-x-0 top-0 h-28 w-full drop-shadow-[0_6px_10px_rgb(59_37_25/0.25)] md:h-40"
    >
      <defs>
        <linearGradient id="choc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3624" />
          <stop offset="1" stopColor="#3b2519" />
        </linearGradient>
      </defs>
      <g fill="url(#choc)">
        <rect x="0" y="0" width="1440" height={BAND} />
        {DRIPS.map(([x, len, w]) => (
          <g key={x}>
            {/* fillet where the drip leaves the band */}
            <path d={`M${x - w * 2.4},${BAND} Q${x - w},${BAND} ${x - w},${BAND + w * 2.2} L${x + w},${BAND + w * 2.2} Q${x + w},${BAND} ${x + w * 2.4},${BAND} Z`} />
            {/* stem with a rounded end */}
            <path d={`M${x - w},${BAND - 1} L${x - w},${len - w} A${w},${w} 0 0 0 ${x + w},${len - w} L${x + w},${BAND - 1} Z`} />
            {/* the heavier drop at the tip */}
            <circle cx={x} cy={len - w * 0.4} r={w * 1.3} />
          </g>
        ))}
      </g>
      {/* gloss down the left of each drip */}
      <g stroke="#fff" strokeOpacity="0.28" strokeLinecap="round" fill="none">
        <line x1="0" y1="7" x2="1440" y2="7" strokeWidth="3" strokeOpacity="0.15" />
        {DRIPS.map(([x, len, w]) => (
          <line key={x} x1={x - w * 0.45} y1={BAND + w} x2={x - w * 0.45} y2={len - w * 0.8} strokeWidth={w * 0.35} />
        ))}
      </g>
    </svg>
  );
}

const SHARDS = [
  { className: 'top-[34%] right-[3%] size-14 md:size-20', rotate: 18, drift: 10, duration: 8 },
  { className: 'bottom-[14%] left-[1%] size-10 md:size-14', rotate: -24, drift: 8, duration: 10 },
  { className: 'top-[58%] right-[40%] hidden size-8 lg:block', rotate: 40, drift: 6, duration: 7 },
  { className: 'bottom-[6%] right-[12%] size-7 md:size-10', rotate: -8, drift: 7, duration: 9 },
  { className: 'top-[30%] left-[44%] hidden size-6 md:block', rotate: 60, drift: 5, duration: 6 },
];

function Chocolate({ reduced }) {
  return (
    <>
      <ChocolateDrip />
      {/* warm glow behind the gallery */}
      <div className="absolute top-[5%] left-[-10%] size-[60%] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.7),transparent)]" />
      {SHARDS.map((s, i) => (
        <Float key={i} reduced={reduced} drift={s.drift} duration={s.duration} delay={i * 0.6} rotate={s.rotate} className={s.className}>
          {/* a broken square of chocolate: bevelled top-left, shadowed base */}
          <div className={clsx('size-full', chocShard)} />
        </Float>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Bubblebae — candy pink, glossy bubblegum bubbles                    */
/* ------------------------------------------------------------------ */

/** Still bubbles — used only under reduced motion. */
const GUM_BUBBLES_STILL = [
  { className: 'top-[6%] right-[3%] size-36 md:size-56' },
  { className: 'top-[46%] right-[34%] hidden size-14 lg:block' },
  { className: 'bottom-[8%] left-[-2%] size-24 md:size-40' },
  { className: 'top-[12%] left-[40%] size-8 md:size-12' },
  { className: 'bottom-[18%] right-[8%] size-12 md:size-20' },
];

/**
 * Rising bubbles: [left %, size px, rise seconds, sway px, start offset 0–1].
 * Very slow (60–85s bottom-to-top) and staggered via negative delays, so
 * the hero is already populated on first paint rather than filling from
 * empty. Kept sparse on purpose. Big ones sit at the edges so they drift
 * behind the gallery and buy box rather than across the text.
 */
const GUM_RISERS = [
  [3, 140, 80, 16, 0.15],
  [24, 70, 68, 12, 0.7],
  [48, 34, 60, 8, 0.35],
  [72, 90, 75, 14, 0.9],
  [90, 160, 85, 18, 0.5],
];

const GUM_SPARKLES = [
  'top-[22%] left-[52%] size-4',
  'bottom-[30%] right-[22%] size-3',
  'top-[70%] left-[8%] size-4',
];

function Bubblegum({ reduced }) {
  return (
    <>
      <div className="absolute top-[0%] left-[-10%] size-[60%] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.7),transparent)]" />
      {/* the glossy pink bubbles on the pack: bright specular, pink body */}
      {reduced
        ? GUM_BUBBLES_STILL.map((b, i) => (
            <div key={i} className={clsx('absolute', gumBubble, b.className)} />
          ))
        : GUM_RISERS.map(([left, size, rise, sway, offset], i) => (
            // Full-height lane: the bubble starts just below the bottom edge
            // and the lane's rise keyframe carries it out past the top.
            <div
              key={i}
              className={clsx('bubble-rise absolute inset-0', size > 100 && 'max-md:hidden')}
              style={{
                '--size': `${size}px`,
                animationDuration: `${rise}s`,
                animationDelay: `${-offset * rise}s`,
              }}
            >
              <div
                className="bubble-sway absolute top-full"
                style={{
                  left: `${left}%`,
                  '--sway': `${sway}px`,
                  animationDuration: `${9 + (i % 3) * 2}s`, // lazy sway to match the rise
                }}
              >
                <div className={gumBubble} style={{ width: size, height: size }} />
              </div>
            </div>
          ))}
      {GUM_SPARKLES.map((className, i) => (
        <Twinkle key={i} i={i} reduced={reduced} className={clsx('text-[var(--line)]', className)} />
      ))}
    </>
  );
}
