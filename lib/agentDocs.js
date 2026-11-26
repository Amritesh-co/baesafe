import 'server-only';
import { products as localProducts, bundles as localBundles, company } from '@/data/products';
import { categories } from '@/data/categories';
import { LEGAL_PAGES } from '@/lib/legal';
import { getCatalogue } from '@/lib/shopify/catalogue';
import { getFaqs } from '@/lib/shopify/content';

/**
 * Plain-text / Markdown views of the site for AI agents: /llms.txt,
 * Markdown on `Accept: text/markdown`, and the MCP tools. Built from the
 * same catalogue as the pages, so prices and packs always match.
 */
export const SITE = 'https://baesafe.in';

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const TAX = 'MRP inclusive of all taxes';

export async function liveCatalogue() {
  try {
    return await getCatalogue();
  } catch {
    return { products: localProducts, bundles: localBundles };
  }
}

export const allItems = (cat) => [...cat.products, ...cat.bundles];

function packs(item) {
  if (!item.variants?.length) {
    const sold = item.available === false ? ' (sold out)' : '';
    return [`- ${inr(item.price)}${item.mrp > item.price ? ` (MRP ${inr(item.mrp)})` : ''}${sold}`];
  }
  return item.variants.map((v) => {
    const name = v.count ? `Pack of ${v.count}` : v.label || 'Standard';
    const mrp = v.mrp > v.price ? ` (MRP ${inr(v.mrp)})` : '';
    const sold = v.available === false ? ' (sold out)' : '';
    const url = v.count ? `${SITE}/shop/${item.handle}?pack=${v.count}` : `${SITE}/shop/${item.handle}`;
    return `- [${name}](${url}): ${inr(v.price)}${mrp}${sold}`;
  });
}

/** One product as Markdown. */
export function productMarkdown(item) {
  const lines = [`# ${item.name}`, ''];
  if (item.subtitle) lines.push(`**${item.subtitle}**`, '');
  for (const t of [item.tagline, item.hero, item.support]) if (t) lines.push(t, '');
  lines.push(`## Price (${TAX})`, '', ...packs(item), '');
  const features = item.features ?? item.pillars;
  if (features?.length) lines.push('## Features', '', ...features.map((f) => `- ${f}`), '');
  if (item.packClaims?.length) lines.push('## On the pack', '', ...item.packClaims.map((c) => `- ${c}`), '');
  if (item.contents?.length) lines.push("## What's inside", '', ...item.contents.map((c) => `- ${c.label}`), '');
  if (item.specs) {
    const s = item.specs;
    const rows = [
      ['Material', s.material],
      ['Thickness', s.thickness_mm && `${s.thickness_mm} mm`],
      ['Length', s.length_min_mm && `≥ ${s.length_min_mm} mm`],
      ['Width', s.lateralWidth_mm && `${s.lateralWidth_mm} mm`],
      ['Lubricant', s.lubricant],
      ['Active ingredient', s.active],
    ].filter(([, v]) => v);
    if (rows.length) lines.push('## Specifications', '', ...rows.map(([k, v]) => `- ${k}: ${v}`), '');
  }
  if (item.safetyNote) lines.push('## Safety', '', item.safetyNote, '');
  lines.push(
    '## Buying',
    '',
    `- Buy: ${SITE}/shop/${item.handle}`,
    `- Discreet, unbranded packaging. Delivery across India: ${SITE}/discreet-shipping`,
    `- For adults (18+) only.`,
    ''
  );
  return lines.join('\n');
}

function productLine(item) {
  const prices = item.variants?.length
    ? item.variants.map((v) => `${v.count ? `${v.count}-pack` : v.label} ${inr(v.price)}`).join(', ')
    : inr(item.price);
  return `- [${item.name}](${SITE}/shop/${item.handle}): ${item.subtitle || item.hero || ''} — ${prices}`;
}

/** /llms.txt and the homepage in Markdown. */
export async function siteMarkdown() {
  const cat = await liveCatalogue();
  return [
    '# Baesafe',
    '',
    `> ${company.lockup}. Indian condom brand (${company.legalName}, Raipur). Ultra-thin, flavoured, textured and delay condoms, plus kits and combos, delivered discreetly across India. Prices in INR, ${TAX}. Adults (18+) only.`,
    '',
    '## Products',
    '',
    ...cat.products.map(productLine),
    '',
    '## Kits and combos',
    '',
    ...cat.bundles.map(productLine),
    '',
    '## Shop',
    '',
    `- [All products](${SITE}/shop)`,
    ...categories.map((c) => `- [${c.label}](${SITE}/category/${c.slug})`),
    '',
    '## Help',
    '',
    `- [FAQs](${SITE}/faqs)`,
    `- [Discreet shipping](${SITE}/discreet-shipping)`,
    `- [Find your match (quiz)](${SITE}/quiz)`,
    `- [About](${SITE}/about)`,
    `- [Contact](${SITE}/contact): ${company.email}`,
    '',
    '## Policies',
    '',
    ...LEGAL_PAGES.map((p) => `- [${p.title}](${SITE}/legal/${p.slug})`),
    '',
    '## For agents',
    '',
    `- Markdown: send \`Accept: text/markdown\` to ${SITE}/, ${SITE}/shop or any ${SITE}/shop/<product> page.`,
    `- MCP server (read-only product and policy tools): ${SITE}/api/mcp — card at ${SITE}/.well-known/mcp/server-card.json`,
    `- Sitemap: ${SITE}/sitemap.xml`,
    '',
  ].join('\n');
}

export async function shopMarkdown() {
  const cat = await liveCatalogue();
  return [
    '# Shop all Baesafe',
    '',
    `Prices in INR, ${TAX}.`,
    '',
    ...allItems(cat).flatMap((item) => [`## [${item.name}](${SITE}/shop/${item.handle})`, '', item.subtitle || '', '', ...packs(item), '']),
  ].join('\n');
}

export async function faqMarkdown() {
  const faqs = await getFaqs().catch(() => []);
  if (!faqs.length) return `# FAQs\n\nFrequently asked questions are coming soon. Contact: ${company.email}\n`;
  return ['# FAQs', '', ...faqs.flatMap((f) => [`## ${f.question}`, '', f.answer, ''])].join('\n');
}

export function legalMarkdown(page) {
  return [
    `# ${page.title}`,
    '',
    page.description || '',
    '',
    ...(page.sections ?? []).flatMap((s) => [`## ${s.heading}`, '', ...(s.body ?? []).flatMap((b) => [b, '']), '']),
  ].join('\n');
}

/** Markdown for a site path, or null when there is no Markdown version. */
export async function markdownFor(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/') return siteMarkdown();
  if (clean === '/shop') return shopMarkdown();
  if (clean === '/faqs') return faqMarkdown();
  const prod = clean.match(/^\/shop\/([a-z0-9-]{1,80})$/);
  if (prod) {
    const item = allItems(await liveCatalogue()).find((i) => i.handle === prod[1]);
    return item ? productMarkdown(item) : null;
  }
  const legal = clean.match(/^\/legal\/([a-z0-9-]{1,40})$/);
  if (legal) {
    const page = LEGAL_PAGES.find((p) => p.slug === legal[1]);
    return page ? legalMarkdown(page) : null;
  }
  return null;
}
