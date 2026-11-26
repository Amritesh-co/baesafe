/**
 * schema.org JSON-LD builders shared by pages (rendered with jsonLd() from
 * lib/format.js). Prices come from the live catalogue, so the markup
 * always matches what the page shows.
 */
export const SITE = 'https://baesafe.in';

const abs = (path) => (path?.startsWith('http') ? path : `${SITE}${path ?? ''}`);

const availability = (available) =>
  available === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock';

/** Amazon.in listings for an item (its own ASIN and its packs'). */
export function amazonUrls(item) {
  const asins = [item.asin, ...(item.variants ?? []).map((v) => v.asin)].filter(Boolean);
  return [...new Set(asins)].map((a) => `https://www.amazon.in/dp/${a}`);
}

/** One Offer per pack (or one for a bundle), in INR. */
export function offersFor(item) {
  const url = `${SITE}/shop/${item.handle}`;
  if (!item.variants?.length) {
    return [
      {
        '@type': 'Offer',
        url,
        priceCurrency: 'INR',
        price: item.price,
        availability: availability(item.available),
        itemCondition: 'https://schema.org/NewCondition',
        sku: item.sku,
      },
    ];
  }
  return item.variants.map((v) => ({
    '@type': 'Offer',
    url: v.count ? `${url}?pack=${v.count}` : url,
    priceCurrency: 'INR',
    price: v.price,
    availability: availability(v.available),
    itemCondition: 'https://schema.org/NewCondition',
    sku: v.sku,
  }));
}

/** Compact Product with offers, for lists (home, shop). */
export function productSummary(item) {
  const sameAs = amazonUrls(item);
  return {
    '@type': 'Product',
    '@id': `${SITE}/shop/${item.handle}#product`,
    name: item.name,
    description: item.hero || item.subtitle || undefined,
    url: `${SITE}/shop/${item.handle}`,
    image: item.images?.hero ? abs(item.images.hero) : undefined,
    brand: { '@type': 'Brand', name: 'Baesafe' },
    offers: offersFor(item),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/**
 * Products (each with INR Offers) as top-level nodes, plus an ItemList that
 * orders them. Top-level Product/Offer nodes are what scanners and agents
 * read for prices; nesting them only inside the ItemList hides them.
 */
export function productListSchema(items, name) {
  const productNodes = items.map(productSummary);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...productNodes,
      {
        '@type': 'ItemList',
        name,
        numberOfItems: productNodes.length,
        itemListElement: productNodes.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: p.url,
          item: { '@id': p['@id'] },
        })),
      },
    ],
  };
}

export function faqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function articleSchema(post) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${SITE}/blogs/${post.handle}#article`,
    headline: post.title,
    description: post.excerpt || post.seoDescription || undefined,
    url: `${SITE}/blogs/${post.handle}`,
    datePublished: post.publishedAt || undefined,
    image: post.image?.url || undefined,
    author: { '@type': 'Organization', name: 'Baesafe', url: SITE },
    publisher: { '@id': `${SITE}/#organization` },
    mainEntityOfPage: `${SITE}/blogs/${post.handle}`,
  };
}
