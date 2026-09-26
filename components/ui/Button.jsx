import Link from 'next/link';
import clsx from 'clsx';

/**
 * Cobalt on white is 6.58:1; cream on cobalt is 6.06:1. Both pass AA.
 * Never blush on cobalt for small text — that pairing is 4.2:1.
 */
const base =
  'inline-flex items-center justify-center gap-2 font-display font-semibold ' +
  'transition-all duration-200 ease-[var(--ease-out-soft)] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-3 ' +
  'disabled:opacity-50 disabled:pointer-events-none select-none';

const variants = {
  primary:
    'bg-cobalt text-cream hover:bg-cobalt-800 active:scale-[0.98] shadow-card hover:shadow-card-hover',
  butter:
    'bg-butter text-midnight hover:bg-butter-400 active:scale-[0.98] shadow-card hover:shadow-card-hover',
  outline:
    'border-2 border-cobalt text-cobalt hover:bg-cobalt hover:text-cream active:scale-[0.98]',
  /** No text colour of its own — set it at the call site (e.g. the themed header). */
  ghost: 'hover:bg-[var(--bg-subtle)] active:scale-[0.98]',
  line: 'bg-[var(--line)] text-white hover:brightness-95 active:scale-[0.98] shadow-card',
  /** Line ink — AA with white text on every line (lowest is Bubblebae, 4.98:1). */
  ink: 'bg-[var(--line-ink)] text-white hover:brightness-110 active:scale-[0.98] shadow-card hover:shadow-card-hover',
  /** Themed-PDP side-panel colour (--deep / --on-deep, AA per line in globals.css). */
  deep: 'bg-[var(--deep)] text-[var(--on-deep)] hover:brightness-110 active:scale-[0.98] shadow-card hover:shadow-card-hover',
};

const sizes = {
  sm: 'text-sm px-4 py-2 rounded-[var(--radius-pill)]',
  md: 'text-base px-6 py-3 rounded-[var(--radius-pill)]',
  lg: 'text-lg px-8 py-4 rounded-[var(--radius-pill)]',
};

export default function Button({
  children,
  href,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}) {
  const cls = clsx(base, variants[variant], sizes[size], className);
  if (href) {
    return (
      <Link href={href} className={cls} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}
