'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { price, TAX_LINE } from '@/lib/format';
import { fromPrice } from '@/data/products';

function ProductCard({ item }) {
  const href = `/shop/${item.handle}`;
  const startPrice = price(fromPrice(item));

  return (
    <RevealItem>
      <Link
        href={href}
        data-line={item.line}
        className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] bg-[var(--line-wash)] shadow-card transition-shadow duration-200 hover:shadow-card-hover"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-[var(--bg)]">
          <Image
            src={item.images.hero}
            alt={`${item.name} — ${item.subtitle}`}
            fill
            sizes="(max-width: 768px) 90vw, (max-width: 1200px) 45vw, 30vw"
            className="object-contain p-6 transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex flex-1 flex-col p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--line-ink)] opacity-80">
            {item.subtitle}
          </p>
          <h3 className="mt-2 text-2xl text-[var(--line-ink)] md:text-3xl">
            {item.hero}
          </h3>

          <div className="mt-auto pt-6">
            <p className="text-xl text-[var(--line-ink)]">
              from {startPrice}
            </p>
            <p className="text-2xs text-[var(--text-muted)]">{TAX_LINE}</p>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--line-ink)]">
            Shop {item.shortName ?? item.name}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </RevealItem>
  );
}

function FeatureBundleCard({ bundle }) {
  const href = `/shop/${bundle.handle}`;
  const startPrice = price(fromPrice(bundle));

  return (
    <Reveal>
      <Link
        href={href}
        data-line={bundle.line}
        className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] bg-[var(--line-wash)] shadow-card transition-shadow duration-200 hover:shadow-card-hover lg:flex-row"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-[var(--bg)] lg:aspect-auto lg:w-1/2">
          <Image
            src={bundle.images.hero}
            alt={`${bundle.name} — ${bundle.subtitle}`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex flex-1 flex-col justify-center p-6 lg:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--line-ink)] opacity-80">
            {bundle.subtitle}
          </p>
          <h3 className="mt-2 text-3xl text-[var(--line-ink)] md:text-4xl">
            {bundle.hero}
          </h3>
          {bundle.support && (
            <p className="mt-3 max-w-md text-[var(--text)]">{bundle.support}</p>
          )}

          <div className="mt-6">
            <p className="text-xl text-[var(--line-ink)]">
              from {startPrice}
            </p>
            <p className="text-2xs text-[var(--text-muted)]">{TAX_LINE}</p>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--line-ink)]">
            Shop the {bundle.name}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

export default function LineRail({ products, featureBundle }) {
  return (
    <section className="bg-[var(--bg)] py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <h2 className="text-3xl text-[var(--text)] md:text-4xl">The range</h2>
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">
            Three lines, one box. Pick the mood, or let the Honeymoon Kit cover all of them.
          </p>
        </Reveal>

        <RevealGroup
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.1}
          amount={0.15}
        >
          {products.map((product) => (
            <ProductCard key={product.id} item={product} />
          ))}
        </RevealGroup>

        {featureBundle && (
          <div className="mt-5">
            <FeatureBundleCard bundle={featureBundle} />
          </div>
        )}
      </div>
    </section>
  );
}
