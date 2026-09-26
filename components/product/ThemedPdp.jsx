import Image from 'next/image';
import clsx from 'clsx';
import { Candy, Cookie, Droplets, Feather, Gift, Hourglass, Waves } from 'lucide-react';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import Sparkle from '@/components/ui/Sparkle';
import { caslon, fredoka } from '@/lib/fonts';

/**
 * Sections for themed PDPs (lib/pdpThemes.js), each echoing its box.
 * Colours come from the --deep / --on-deep / --deep-accent line tokens.
 */

const ICONS = { Candy, Cookie, Droplets, Feather, Gift, Hourglass, Waves };

/** Pack faces carry their own width; undo the global Archivo wdth 125. */
const packFace = '[font-variation-settings:normal]';

/* ------------------------------------------------------------------ */
/* Title lettering                                                     */
/* ------------------------------------------------------------------ */

/** "Ultra" heavy, "thin" hairline — the Ultrathin pack-front lettering. */
export function Wordmark({ heavy, light, className }) {
  return (
    <span className={className}>
      <span className="font-extrabold">{heavy}</span>
      <span className="font-extralight">{light}</span>
    </span>
  );
}

/** The product name set the way its box sets it. Falls back to plain text. */
export function ThemedTitle({ item }) {
  const w = item.wordmark;
  if (!w) return item.name;

  if (w.serif) {
    return (
      <span className={clsx(caslon.className, packFace, 'font-normal tracking-tight text-[var(--deep)]')}>
        {w.serif}
      </span>
    );
  }

  if (w.bubbly) {
    const [first, second] = w.bubbly;
    return (
      <span className={clsx(fredoka.className, packFace, 'block leading-[0.9] font-bold tracking-normal text-[var(--deep)]')}>
        {first}
        <span className="relative ml-[0.55em] block w-fit">
          {/* the glossy bubble that overlaps the "b" on the pack */}
          <span
            aria-hidden
            className="absolute top-1/2 left-[-0.55em] size-[0.62em] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_30%_26%,rgb(255_255_255/0.95)_0,rgb(255_255_255/0.5)_12%,rgb(255_143_171/0.45)_40%,rgb(194_48_110/0.45)_100%)] ring-1 ring-white/80"
          />
          {second}
        </span>
      </span>
    );
  }

  return (
    <>
      <Wordmark heavy={w.heavy} light={w.light} />
      <span className="sr-only"> – </span>
      <span className="mt-1 block text-xl font-semibold tracking-[0.2em] text-[var(--line-ink)] uppercase md:text-2xl">
        {w.suffix}
      </span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Claims ribbon                                                       */
/* ------------------------------------------------------------------ */

/**
 * The box side panel, unrolled: claims separated by ✦, drifting past on
 * the shared .marquee (pauses on hover; static under reduced motion).
 * The list is rendered twice so the loop is seamless.
 */
export function PackClaimsRibbon({ claims }) {
  if (!claims?.length) return null;

  const list = (hidden) => (
    <ul
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : 'On the pack'}
      className="flex shrink-0 items-center"
    >
      {claims.map((claim) => (
        <li
          key={claim}
          className="flex items-center gap-6 pr-6 text-sm font-medium whitespace-nowrap text-[var(--on-deep)] md:gap-8 md:pr-8 md:text-base"
        >
          {claim}
          <Sparkle className="size-3 text-[var(--deep-accent)]" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee border-y border-[var(--line)]/25 bg-[var(--deep)] py-4">
      <div className="marquee-track [animation-duration:35s]">
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pillars band                                                        */
/* ------------------------------------------------------------------ */

/** Pillars are written "Title — body" for Ultrathin, plain for the rest. */
function splitPillar(pillar) {
  const [title, ...rest] = pillar.split(' — ');
  return { title, body: rest.join(' — ') };
}

/** item.hero, lettered to match the title. */
function HeroHeading({ item }) {
  const hero = item.hero;

  if (item.theme === 'chocolate') {
    // "Multiple Textures. Maximum Pleasure." — second beat in italic serif
    const [a, ...b] = hero.split('. ');
    return (
      <>
        {a}.{' '}
        <span className={clsx(caslon.className, packFace, 'font-normal text-[var(--deep-accent)] italic')}>
          {b.join('. ')}
        </span>
      </>
    );
  }

  if (item.theme === 'bubblegum') {
    return (
      <span className={clsx(fredoka.className, packFace, 'font-bold tracking-normal')}>{hero}</span>
    );
  }

  const [first, ...rest] = hero.split(' ');
  return <Wordmark heavy={first} light={` ${rest.join(' ')}`} />;
}

export function PillarsSection({ item }) {
  if (!item.pillars?.length) return null;
  // Sky sits on its pale wash; the others on the box side-panel colour.
  const deep = item.theme !== 'sky';

  return (
    <section
      className={clsx(
        'relative overflow-hidden py-16 md:py-24',
        deep ? 'bg-[var(--deep)] text-[var(--on-deep)]' : 'bg-[var(--line-wash)] text-[var(--text)]',
      )}
    >
      <Sparkle className="absolute top-10 right-[8%] size-6 text-[var(--deep-accent)] opacity-60" />
      <Sparkle className="absolute bottom-12 left-[5%] size-4 text-[var(--deep-accent)] opacity-40" />

      <div className="container-page">
        <Reveal className="max-w-3xl">
          <p className={clsx('text-xs font-semibold tracking-wider uppercase', deep ? 'opacity-80' : 'text-[var(--line-ink)]')}>
            Why {item.shortName ?? item.name}
          </p>
          <h2 className="mt-3 text-4xl md:text-6xl">
            <HeroHeading item={item} />
          </h2>
          {item.support && (
            <p className={clsx('mt-4 max-w-xl text-lg', deep ? 'opacity-85' : 'text-[var(--text-muted)]')}>
              {item.support}
            </p>
          )}
        </Reveal>

        <RevealGroup className="mt-10 grid gap-5 md:grid-cols-3 md:gap-6" stagger={0.1}>
          {item.pillars.map((pillar, i) => {
            const { title, body } = splitPillar(pillar);
            const Icon = ICONS[item.pillarIcons?.[i]];
            return (
              <RevealItem
                key={title}
                className={clsx(
                  'relative flex flex-col rounded-[var(--radius-lg)] p-6 md:p-8',
                  deep
                    ? 'bg-white/[0.07] ring-1 ring-white/15'
                    : 'bg-[var(--surface)]/80 shadow-card ring-1 ring-[var(--line)]/15 backdrop-blur',
                )}
              >
                {Icon && (
                  <span
                    className={clsx(
                      'flex size-12 items-center justify-center rounded-full ring-1',
                      deep
                        ? 'bg-white/10 text-[var(--deep-accent)] ring-white/20'
                        : 'bg-[var(--line-wash)] text-[var(--line-ink)] ring-[var(--line)]/30',
                    )}
                  >
                    <Icon className="size-6" strokeWidth={1.5} aria-hidden />
                  </span>
                )}
                <h3 className={clsx('mt-5 text-xl md:text-2xl', !deep && 'text-[var(--text)]')}>
                  {title}
                </h3>
                {body && (
                  <p className={clsx('mt-2', deep ? 'opacity-80' : 'text-[var(--text-muted)]')}>
                    {body.charAt(0).toUpperCase() + body.slice(1)}.
                  </p>
                )}
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Feature tiles — each line-specific creative shown once              */
/* ------------------------------------------------------------------ */

const TILES = [
  { key: 'easyPeel', label: 'Easy Peel' },
  { key: 'pouch', label: 'Disposable bag' },
  { key: 'protection', label: 'Reliable protection' },
  { key: 'delivery', label: 'Discreet delivery' },
];

export function FeatureTiles({ item }) {
  // Lines with a creative gap would only get the off-palette generics.
  if (item.creativeGap) return null;
  const tiles = TILES.filter(({ key }) => item.images[key]);
  if (!tiles.length) return null;

  return (
    <section className="container-page py-16 md:py-24">
      <Reveal>
        <h2 className="text-3xl text-[var(--text)] md:text-4xl">The little things</h2>
      </Reveal>
      <RevealGroup className="mt-8 grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4" stagger={0.08}>
        {tiles.map(({ key, label }) => (
          <RevealItem key={key}>
            <figure className="overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface)] shadow-card ring-1 ring-[var(--border)]">
              <div className="relative aspect-square bg-[var(--line-wash)]">
                <Image
                  src={item.images[key]}
                  alt={`${item.name} — ${label}`}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="px-4 py-3 text-sm font-semibold text-[var(--line-ink)]">
                {label}
              </figcaption>
            </figure>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
