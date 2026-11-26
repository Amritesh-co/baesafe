import { getCatalogue } from '@/lib/shopify/catalogue';
import ProductCard from '@/components/product/ProductCard';
import { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import Link from 'next/link';
import { jsonLd } from '@/lib/format';
import { productListSchema } from '@/lib/schema';

export const metadata = {
  alternates: { canonical: '/shop' },
  title: 'Shop',
  description:
    'Browse the full Baesafe range — ultrathin delay, flavoured and textured condoms, plus the Honeymoon Kit and 3+3 Combo.',
};

function BreadcrumbSchema() {
  const json = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://baesafe.in/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Shop',
        item: 'https://baesafe.in/shop',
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

export default async function ShopPage() {
  const { products, bundles } = await getCatalogue();

  return (
    <>
      <BreadcrumbSchema />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(productListSchema([...products, ...bundles], 'Shop all Baesafe')),
        }}
      />
      <section className="container-page py-8 md:py-12 lg:py-16">
        <div className="max-w-3xl">
          <h1 className="text-3xl md:text-4xl lg:text-5xl text-[var(--text)]">
            Shop
          </h1>
          <p className="mt-3 text-base md:text-lg text-[var(--text-muted)]">
            The full Baesafe range — everything we make, in one place.
          </p>
        </div>

        <div className="mt-10 md:mt-14">
          <h2 className="text-2xl md:text-3xl text-[var(--text)]">Condoms</h2>
          <RevealGroup
            className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            stagger={0.08}
          >
            {products.map((product) => (
              <RevealItem key={product.id}>
                <ProductCard item={product} />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>

        <div id="kits" className="mt-14 md:mt-16">
          <Link
            href="/shop#kits"
            className="group inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
          >
            <h2 className="text-2xl md:text-3xl text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
              Kits & Combos
            </h2>
            <span aria-hidden="true" className="text-lg text-[var(--text-muted)]">#</span>
          </Link>
          <RevealGroup
            className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            stagger={0.08}
          >
            {bundles.map((bundle) => (
              <RevealItem key={bundle.id}>
                <ProductCard item={bundle} />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>
    </>
  );
}
