import 'server-only';
import { cache } from 'react';
import { shopifyFetch } from '@/lib/shopify/client';
import { isShopifyEnabled } from '@/lib/shopify/config';
import {
  METAOBJECTS_QUERY,
  BLOG_POSTS_QUERY,
  BLOG_POST_QUERY,
} from '@/lib/shopify/contentQueries';
import { REVIEWS } from '@/data/reviews';
import { FOUNDERS } from '@/data/founders';
import { VIDEO_REVIEWS, BRAND_VIDEOS, QUALITY_VIDEOS } from '@/data/videos';

/**
 * Editable site content from Shopify (metaobjects + the "blogs" blog).
 *
 * Every getter returns data in the exact shape the components already
 * consume, and falls back to the local data/*.js values when Shopify is
 * off, errors, or has no entries yet — so the site never renders empty.
 */

/** Cache tag on every content read — the revalidation webhook busts it. */
export const CONTENT_TAG = 'shopify-content';

/** Seconds before cached content is refetched in the background. */
export const CONTENT_REVALIDATE = 600;

const BLOG_HANDLE = 'blogs';

async function contentFetch(query, variables) {
  return shopifyFetch({
    query,
    variables,
    tags: [CONTENT_TAG],
    revalidate: CONTENT_REVALIDATE,
  });
}

/** Flatten a metaobject's fields into { key: { value, reference } }. */
function fieldMap(node) {
  const out = {};
  for (const f of node.fields ?? []) out[f.key] = f;
  return out;
}

const text = (f) => (f?.value ?? '').trim();
const int = (f) => {
  const n = Number.parseInt(f?.value, 10);
  return Number.isFinite(n) ? n : null;
};
const imageUrl = (f) => f?.reference?.image?.url ?? null;
const imageAlt = (f) => f?.reference?.image?.altText ?? '';
function videoSrc(f) {
  const sources = f?.reference?.sources ?? [];
  const mp4 = sources.find((s) => s.mimeType === 'video/mp4');
  return (mp4 ?? sources[0])?.url ?? null;
}
const videoPreview = (f) => f?.reference?.previewImage?.url ?? null;

const bySort = (a, b) =>
  (a.sort ?? Number.MAX_SAFE_INTEGER) - (b.sort ?? Number.MAX_SAFE_INTEGER);

/**
 * All entries of one metaobject type as { id, handle, f } sorted by the
 * `sort` field. Returns null (never throws) when Shopify is off or fails.
 */
const getMetaobjects = cache(async (type) => {
  if (!isShopifyEnabled()) return null;
  try {
    const data = await contentFetch(METAOBJECTS_QUERY, { type });
    return (data?.metaobjects?.nodes ?? [])
      .map((node) => {
        const f = fieldMap(node);
        return { id: node.id, handle: node.handle, f, sort: int(f.sort) };
      })
      .sort(bySort);
  } catch (err) {
    console.error(`[shopify] CONTENT_FALLBACK ${type} fetch failed, using local data:`, err);
    return null;
  }
});

/* ------------------------------------------------------------------ */

/**
 * Home hero slides: [{ id, image, alt, href }]. Returns null when there
 * are no usable Shopify banners — Hero then uses its built-in SLIDES.
 */
export const getHeroBanners = cache(async () => {
  const entries = await getMetaobjects('hero_banner');
  const slides = (entries ?? [])
    .map(({ handle, f }) => ({
      id: handle,
      image: imageUrl(f.image),
      alt: text(f.alt) || imageAlt(f.image),
      href: text(f.link) || '/shop',
    }))
    .filter((s) => s.image);
  return slides.length ? slides : null;
});

/** FAQs: [{ id, question, answer, category }]. Empty array = placeholder. */
export const getFaqs = cache(async () => {
  const entries = await getMetaobjects('faq');
  return (entries ?? [])
    .map(({ handle, f }) => ({
      id: handle,
      question: text(f.question),
      answer: text(f.answer),
      category: text(f.category) || null,
    }))
    .filter((q) => q.question && q.answer);
});

/** Reviews in the data/reviews.js shape; falls back to those placeholders. */
export const getReviews = cache(async () => {
  const entries = await getMetaobjects('review');
  const reviews = (entries ?? [])
    .map(({ handle, f }) => {
      const rating = Math.min(5, Math.max(1, int(f.rating) ?? 5));
      return {
        id: handle,
        name: text(f.name),
        age: text(f.age),
        city: text(f.city),
        product: text(f.product),
        rating,
        text: text(f.text),
      };
    })
    .filter((r) => r.name && r.text);
  return reviews.length ? reviews : REVIEWS;
});

/**
 * Home videos grouped by kind, in the data/videos.js shape
 * ({ id, src, poster, title }). Each kind falls back to its local list
 * on its own, so filling in only one kind in Shopify is fine.
 */
export const getHomeVideos = cache(async () => {
  const entries = (await getMetaobjects('home_video')) ?? [];
  const toVideo = ({ handle, f }) => ({
    id: handle,
    src: videoSrc(f.video),
    poster: imageUrl(f.poster) || videoPreview(f.video),
    title: text(f.title) || undefined,
  });
  const ofKind = (kind) =>
    entries
      .filter((e) => text(e.f.kind).toLowerCase() === kind)
      .map(toVideo)
      // A card needs either footage or a poster image to show anything.
      .filter((v) => v.src || v.poster);

  const reviews = ofKind('review');
  const brand = ofKind('brand');
  const quality = ofKind('quality');
  return {
    reviews: reviews.length ? reviews : VIDEO_REVIEWS,
    brandVideos: brand.length ? brand : BRAND_VIDEOS,
    qualityVideos: quality.length ? quality : QUALITY_VIDEOS,
  };
});

/** Founders note in the data/founders.js shape; missing fields fall back. */
export const getFoundersNote = cache(async () => {
  const entries = await getMetaobjects('founders_note');
  const entry = entries?.[0];
  if (!entry) return FOUNDERS;
  const { f } = entry;
  const story = text(f.story)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    eyebrow: text(f.eyebrow) || FOUNDERS.eyebrow,
    headline: text(f.headline) || FOUNDERS.headline,
    intro: text(f.intro) || FOUNDERS.intro,
    story: story.length ? story : FOUNDERS.story,
    quote: text(f.quote) || FOUNDERS.quote,
    signature: text(f.signature) || FOUNDERS.signature,
  };
});

/* ------------------------------------------------------------------ */

function toPost(a) {
  return {
    id: a.id,
    handle: a.handle,
    title: a.title,
    excerpt: a.excerpt ?? '',
    publishedAt: a.publishedAt,
    image: a.image
      ? {
          url: a.image.url,
          alt: a.image.altText ?? '',
          width: a.image.width,
          height: a.image.height,
        }
      : null,
    author: a.authorV2?.name ?? null,
    seoTitle: a.seo?.title || null,
    seoDescription: a.seo?.description || null,
    ...(a.contentHtml !== undefined ? { contentHtml: a.contentHtml } : {}),
  };
}

/** Blog posts, newest first. No local posts exist, so fallback is []. */
export const getBlogPosts = cache(async () => {
  if (!isShopifyEnabled()) return [];
  try {
    const data = await contentFetch(BLOG_POSTS_QUERY, { blog: BLOG_HANDLE });
    return (data?.blog?.articles?.nodes ?? []).map(toPost);
  } catch (err) {
    console.error('[shopify] blog fetch failed:', err);
    return [];
  }
});

/** One post with contentHtml, or null when missing / Shopify off. */
export const getBlogPost = cache(async (handle) => {
  if (!isShopifyEnabled() || !handle) return null;
  try {
    const data = await contentFetch(BLOG_POST_QUERY, {
      blog: BLOG_HANDLE,
      handle,
    });
    const article = data?.blog?.articleByHandle;
    return article ? toPost(article) : null;
  } catch (err) {
    console.error(`[shopify] blog post "${handle}" fetch failed:`, err);
    return null;
  }
});
