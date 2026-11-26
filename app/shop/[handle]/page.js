import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import clsx from 'clsx';
import { QUALITY_TESTS } from '@/data/products';
import { getLiveSellable, getLiveHandles } from '@/lib/shopify/catalogue';
import Reveal, { RevealGroup, RevealItem } from '@/components/ui/Reveal';
import Gallery from '@/components/product/Gallery';
import SpecTable from '@/components/product/SpecTable';
import FeatureDiagram from '@/components/product/FeatureDiagram';
import LegalBlock from '@/components/product/LegalBlock';
import SafetyNote from '@/components/product/SafetyNote';
import { ProductBuySection } from '@/components/product/StickyBuyBar';
import PdpBackdrop from '@/components/product/PdpBackdrop';
import { FeatureTiles, PackClaimsRibbon, PillarsSection } from '@/components/product/ThemedPdp';
import { getPdpTheme } from '@/lib/pdpThemes';
import { jsonLd } from '@/lib/format';
import { amazonUrls } from '@/lib/schema';

// Local handles plus anything added in Shopify. Products added after the
// build still render on first visit (dynamicParams defaults to true);
// unknown handles 404 below.
export async function generateStaticParams() {
  const handles = await getLiveHandles();
  return handles.map((handle) => ({ handle }));
}

const BASE_URL = 'https://baesafe.in';

/** Local images are site-relative; Shopify images are already absolute. */
const absoluteUrl = (src) => (/^https?:\/\//.test(src) ? src : `${BASE_URL}${src}`);

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const item = await getLiveSellable(handle);
  if (!item) return { title: 'Not Found' };

  const description = [item.hero, item.tagline, item.support, item.subtitle]
    .filter(Boolean)
    .join('. ');

  return {
    title: `${item.name} — ${item.subtitle || 'Baesafe'}`,
    alternates: { canonical: `/shop/${item.handle}` },
    description,
    openGraph: {
      images: [{ url: absoluteUrl(item.images.hero) }],
    },
  };
}

/** Local data carries no stock, so only Shopify can mark an item sold out. */
function schemaAvailability(available) {
  return available === false
    ? 'https://schema.org/OutOfStock'
    : 'https://schema.org/InStock';
}

function buildJsonLd(item) {
  const baseUrl = 'https://baesafe.in';
  const productUrl = `${baseUrl}/shop/${item.handle}`;
  const isBundle = item.type === 'bundle';

  const brand = {
    '@type': 'Brand',
    name: 'Baesafe',
  };

  const offers = isBundle
    ? [
        {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: 'INR',
          price: item.price,
          itemCondition: 'https://schema.org/NewCondition',
          availability: schemaAvailability(item.available),
          sku: item.sku,
        },
      ]
    : item.variants.map((variant) => ({
        '@type': 'Offer',
        url: variant.count ? `${productUrl}?pack=${variant.count}` : productUrl,
        priceCurrency: 'INR',
        price: variant.price,
        itemCondition: 'https://schema.org/NewCondition',
        availability: schemaAvailability(variant.available),
        sku: variant.sku,
      }));

  const product = {
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    name: item.name,
    description: item.hero || item.subtitle,
    image: (item.images.gallery || [item.images.hero]).map(absoluteUrl),
    brand,
    offers,
    ...(amazonUrls(item).length ? { sameAs: amazonUrls(item) } : {}),
  };

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Shop',
        item: `${baseUrl}/shop`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: item.name,
        item: productUrl,
      },
    ],
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [product, breadcrumb],
  };
}

function BreadcrumbNav({ item }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        <li>
          <Link
            href="/"
            className="underline-offset-2 hover:text-[var(--accent)] hover:underline"
          >
            Home
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <Link
            href="/shop"
            className="underline-offset-2 hover:text-[var(--accent)] hover:underline"
          >
            Shop
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li className="text-[var(--text)]" aria-current="page">
          {item.name}
        </li>
      </ol>
    </nav>
  );
}

function FeaturesSection({ item }) {
  const visualPool = [
    { key: 'easyPeel', label: 'Easy Peel' },
    { key: 'pouch', label: 'Disposable bag' },
    { key: 'protection', label: 'Reliable protection' },
    { key: 'diagram', label: 'Built for comfort' },
  ].filter(({ key }) => item.images[key]);

  const points = [
    ...(item.pillars || []),
    ...(item.features || []),
  ];

  if (!points.length || !visualPool.length) return null;

  return (
    <section className="bg-[var(--bg-alt)] py-16 md:py-24">
      <div className="container-page">
        <Reveal>
          <h2 className="font-display text-3xl text-[var(--text)] md:text-4xl">
            Why {item.name}?
          </h2>
          {item.hero && (
            <p className="mt-3 max-w-2xl text-lg text-[var(--text-muted)] md:text-xl">
              {item.hero}
            </p>
          )}
        </Reveal>

        <RevealGroup className="mt-12 grid gap-10 md:gap-12" stagger={0.1}>
          {points.map((point, i) => {
            const visual = visualPool[i % visualPool.length];
            const isEven = i % 2 === 0;
            if (!visual) return null;

            return (
              <RevealItem key={`${visual.key}-${i}`}>
                <div className="grid items-center gap-6 md:grid-cols-2">
                  <div
                    className={clsx(
                      'order-2 overflow-hidden rounded-[var(--radius-lg)] shadow-card',
                      isEven ? 'md:order-1' : 'md:order-2'
                    )}
                  >
                    <div className="relative aspect-square">
                      <Image
                        src={item.images[visual.key]}
                        alt={`${item.name} — ${visual.label}`}
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  </div>

                  <div
                    className={clsx(
                      'order-1',
                      isEven ? 'md:order-2 md:pl-8' : 'md:order-1 md:pr-8'
                    )}
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--line)]">
                      {visual.label}
                    </span>
                    <h3 className="mt-2 font-display text-xl text-[var(--text)] md:text-2xl">
                      {point}
                    </h3>
                  </div>
                </div>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}

function QualitySection({ className = '' }) {
  return (
    <div className={className}>
      <Reveal>
        <h2 className="font-display text-2xl text-[var(--text)] md:text-3xl">
          5X Stringent Quality Check
        </h2>
        <p className="mt-2 text-sm text-[var(--text-muted)] md:text-base">
          Every batch is tested through our five-step protocol so every single
          pack earns its place in your bag.
        </p>
      </Reveal>

      <RevealGroup className="mt-6 grid gap-3" stagger={0.05}>
        {QUALITY_TESTS.map((test) => (
          <RevealItem key={test}>
            <div className="flex items-start gap-3 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 md:p-4">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--line)] text-[10px] font-bold text-white">
                ✓
              </span>
              <span className="text-sm text-[var(--text)] md:text-base">
                {test}
              </span>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  );
}

export default async function ProductPage({ params }) {
  const { handle } = await params;
  const item = await getLiveSellable(handle);
  if (!item) notFound();

  const themed = Boolean(getPdpTheme(item));
  const gallery = item.images.gallery || [];
  const backPanel = item.images.backPanel;
  const allGallery =
    backPanel && !gallery.includes(backPanel)
      ? [...gallery, backPanel]
      : gallery;

  return (
    <article
      data-line={item.line}
      data-pdp-theme={themed ? item.theme : undefined}
      className="bg-[var(--bg)] pb-28 text-[var(--text)] md:pb-16"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(buildJsonLd(item)) }}
      />

      {/*
        No `isolate`/z-index here: a stacking context would trap the fixed
        StickyBuyBar (rendered inside the buy box) under later sections.
        The backdrop is positioned first, the content after it, so plain
        DOM order keeps the sky behind.
      */}
      <div className={clsx(themed && 'relative')}>
        {themed && <PdpBackdrop theme={item.theme} />}

        {/* Chocolate's drip hangs from the top edge — start content below it */}
        <div
          className={clsx(
            'container-page relative',
            item.theme === 'chocolate' ? 'pt-32 md:pt-44' : 'pt-4 md:pt-6',
          )}
        >
          <BreadcrumbNav item={item} />
        </div>

        <section id="buy-box" className="container-page relative py-8 md:py-14">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
            <Gallery images={allGallery} altPrefix={item.name} />
            <ProductBuySection item={item} />
          </div>
        </section>
      </div>

      {themed && <PackClaimsRibbon claims={item.packClaims} />}

      {item.safetyNote && (
        <section className={clsx('container-page pb-12 md:pb-20', themed && 'pt-12 md:pt-16')}>
          <SafetyNote note={item.safetyNote} />
        </section>
      )}

      {themed ? (
        <>
          <PillarsSection item={item} />
          <FeatureTiles item={item} />
        </>
      ) : (
        <FeaturesSection item={item} />
      )}

      {(item.images.diagram || item.images.callouts) && (
        <section className="container-page py-12 md:py-20">
          <FeatureDiagram item={item} />
        </section>
      )}

      {(item.specs || item.qualityChecked !== false) && (
      <section className="container-page py-12 md:py-20">
        <div
          className={clsx(
            'grid gap-12',
            item.specs ? 'lg:grid-cols-2' : ''
          )}
        >
          {item.specs && (
            <SpecTable specs={item.specs} ultraThin={item.ultraThin} />
          )}
          {/* The 5X condom tests are a claim: Shopify-only products opt in by tag. */}
          {item.qualityChecked !== false && (
            <QualitySection
              className={item.specs ? '' : 'mx-auto max-w-2xl'}
            />
          )}
        </div>
      </section>
      )}

      <section className="container-page py-12 md:py-20">
        <LegalBlock item={item} />
      </section>
    </article>
  );
}
