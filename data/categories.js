/**
 * Storefront categories. Each one gets a card on the home page and its
 * own page at /category/[slug].
 *
 * Only best sellers, condoms, kits and combos have stock today. The rest render as
 * "coming soon" until products (and photography) exist for them — they
 * carry an icon instead of an image so no creative is invented.
 *
 * All blurbs are newly written — not from the Brand Book. The ones for
 * unlaunched categories describe products that don't exist yet
 * ("body-safe", "condom-compatible"), so confirm them before launch.
 */

import { products, bundles, brandImages } from '@/data/products';

export const categories = [
  {
    slug: 'best-sellers',
    label: 'Best Sellers',
    blurb: 'The three lines couples reorder most.',
    image: brandImages.featureCards,
    alt: 'Baesafe Ultrathin and flavoured condom feature cards',
    wash: 'bg-blush-100',
    items: products,
  },
  {
    slug: 'condoms',
    label: 'Condoms',
    blurb: 'Ultrathin, flavoured and textured — three lines, one standard.',
    image: brandImages.rangeHero,
    alt: 'Baesafe Ultrathin, Dark Desire and Bubblebae condom boxes',
    wash: 'bg-cream',
    items: products,
  },
  {
    slug: 'kits',
    label: 'Kits',
    blurb: 'Everything for the night, in one ribboned box.',
    image: bundles.find((b) => b.handle === 'honeymoon-kit').images.hero,
    alt: 'Baesafe Honeymoon Kit',
    wash: 'bg-cobalt-50',
    items: bundles.filter((b) => b.handle === 'honeymoon-kit'),
  },
  {
    slug: 'combos',
    label: 'Combos',
    blurb: 'Two moods, one box — and a better price than buying them apart.',
    image: brandImages.duoBoxes,
    alt: 'Baesafe Dark Desire and Ultrathin boxes together',
    wash: 'bg-butter-100',
    items: bundles.filter((b) => b.handle !== 'honeymoon-kit'),
  },
  {
    slug: 'custom',
    label: 'Custom Gifts',
    blurb: 'Build your own box — pick the lines and the mix.',
    icon: 'Gift',
    wash: 'bg-coral-200',
    items: [],
  },
  {
    slug: 'lubes',
    label: 'Lubes',
    blurb: 'Water- and silicone-based, condom-compatible.',
    icon: 'Droplet',
    wash: 'bg-cobalt-50',
    items: [],
  },
  {
    slug: 'toys',
    label: 'Toys',
    blurb: 'Body-safe toys, chosen with the same care as everything else.',
    icon: 'Sparkles',
    wash: 'bg-blush-100',
    items: [],
  },
];

export function getCategory(slug) {
  return categories.find((c) => c.slug === slug) ?? null;
}
