import { notFound } from 'next/navigation';
import Link from 'next/link';
import clsx from 'clsx';
import { ChevronRight } from 'lucide-react';
import { categories, getCategory } from '@/data/categories';
import { getCategoryItems } from '@/lib/shopify/catalogue';
import ProductCard from '@/components/product/ProductCard';
import CategoryIcon from '@/components/home/CategoryIcon';
import Button from '@/components/ui/Button';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { jsonLd } from '@/lib/format';

export async function generateStaticParams() {
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: 'Not Found' };

  return {
    title: category.label,
    alternates: { canonical: `/category/${category.slug}` },
    description: category.blurb,
  };
}

function BreadcrumbSchema({ category }) {
  const json = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://baesafe.in/' },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://baesafe.in/shop' },
      {
        '@type': 'ListItem',
        position: 3,
        name: category.label,
        item: `https://baesafe.in/category/${category.slug}`,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(json) }}
    />
  );
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const others = categories.filter((c) => c.slug !== slug);
  const items = await getCategoryItems(category);
  const count = items.length;

  return (
    <>
      <BreadcrumbSchema category={category} />
      <section className="container-page py-8 md:py-12 lg:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-[var(--text-muted)]">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-[var(--accent)]">Home</Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden />
            <li>
              <Link href="/shop" className="hover:text-[var(--accent)]">Shop</Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden />
            <li aria-current="page" className="text-[var(--text)]">{category.label}</li>
          </ol>
        </nav>

        <div className="mt-6 max-w-3xl">
          <h1 className="text-3xl text-[var(--text)] md:text-4xl lg:text-5xl">
            {category.label}
          </h1>
          <p className="mt-3 text-base text-[var(--text-muted)] md:text-lg">
            {category.blurb}
          </p>
        </div>

        <div className="mt-10 md:mt-12">
          {count > 0 ? (
            <RevealGroup
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
              stagger={0.08}
            >
              {items.map((item) => (
                <RevealItem key={item.id}>
                  <ProductCard item={item} />
                </RevealItem>
              ))}
            </RevealGroup>
          ) : (
            <Reveal
              className={clsx(
                'flex flex-col items-center rounded-[var(--radius-lg)] px-6 py-16 text-center md:py-20',
                category.wash,
              )}
            >
              <CategoryIcon name={category.icon} className="size-16 text-midnight/70" />
              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-midnight/70">
                {category.label}
              </p>
              <h2 className="mt-2 text-2xl text-midnight md:text-3xl">
                Launching soon
              </h2>
              <p className="mt-3 max-w-md text-midnight/80">
                We’re putting the finishing touches on this range. Same discreet delivery, same Baesafe standard.
              </p>
              <Button href="/category/condoms" className="mt-8">
                Shop condoms meanwhile
              </Button>
            </Reveal>
          )}
        </div>

        <div className="mt-16 md:mt-20">
          <h2 className="text-xl text-[var(--text)] md:text-2xl">More categories</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {others.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="rounded-[var(--radius-pill)] border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
