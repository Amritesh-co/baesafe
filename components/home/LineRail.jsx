import Image from 'next/image';
import clsx from 'clsx';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import CategoryIcon from '@/components/home/CategoryIcon';
import { categories } from '@/data/categories';

function CategoryCard({ category, featured }) {
  const count = category.items.length;

  return (
    <RevealItem className={clsx('h-full', featured && 'col-span-2')}>
      <Link
        href={`/category/${category.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface)] shadow-card transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
      >
        <div
          className={clsx(
            'relative flex aspect-square items-center justify-center overflow-hidden',
            // On lg the row height comes from the square siblings, so the
            // featured image fills it rather than holding its own ratio.
            featured && 'sm:aspect-[2/1] lg:aspect-auto lg:flex-1',
            category.wash,
          )}
        >
          {category.image ? (
            <Image
              src={category.image}
              alt={category.alt}
              fill
              sizes={
                featured
                  ? '(max-width: 1024px) 100vw, 50vw'
                  : '(max-width: 1024px) 50vw, 25vw'
              }
              className="object-contain transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
            />
          ) : (
            <CategoryIcon
              name={category.icon}
              className="size-1/3 text-midnight/70 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-110"
            />
          )}
          {count === 0 && (
            <span className="absolute top-3 left-3 rounded-[var(--radius-pill)] bg-white/85 px-3 py-1 text-2xs font-semibold uppercase tracking-wider text-midnight">
              Coming soon
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 p-4 md:p-5">
          <h3 className="font-display text-lg leading-tight text-[var(--text)] md:text-xl">
            {category.label}
          </h3>
          <ArrowRight
            className="size-5 shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </div>
      </Link>
    </RevealItem>
  );
}

export default function LineRail() {
  return (
    <section className="bg-[var(--bg)] py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <h2 className="text-3xl text-[var(--text)] md:text-4xl">Shop by category</h2>
          {/* Newly written supporting line — needs brand sign-off before launch. */}
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
            Pick what you're in the mood for. Everything ships in the same discreet box.
          </p>
        </Reveal>

        {/* Condoms spans two columns so 7 cards fill a 4-col grid evenly (2+6). */}
        <RevealGroup
          className="mt-8 grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4"
          stagger={0.06}
          amount={0.1}
        >
          {categories.map((category, i) => (
            <CategoryCard key={category.slug} category={category} featured={i === 0} />
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
