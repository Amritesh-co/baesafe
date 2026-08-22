# Durex India — Collection page

`03-collection-desktop.webp` · `/collections/all-condoms`

## Layout

```
┌─ HEADER (sticky, same as home) ──────────────────────────────┐
┌─ H1 "All Condoms" ───────────────────────────────────────────┐
┌─ CONTROL BAR ────────────────────────────────────────────────┐
│ [Filters ▾]                     "All Condoms"     [Sort by ▾]│
│ [Clear All]                                                   │
└──────────────────────────────────────────────────────────────┘
┌─ PRODUCT GRID — 4-up desktop, paginated ─────────────────────┐
│  same card component as homepage "Brand Deals":              │
│  ribbon · pack shot on tinted bg · rating pill · descriptor  │
│  · title · price/%off/MRP · full-width ADD TO CART           │
└──────────────────────────────────────────────────────────────┘
        ‹ 1 2 3 … ›   (page-based, not infinite scroll)
```

**Scale:** 217 product cards matched on this collection; page height 4838px.
Pagination is URL-based (`?page=2`) — scrolling to the bottom auto-advanced the URL
during capture, so there is some infinite-scroll-plus-URL hybrid behaviour.

## Observations

**Filters are collapsed behind a single "Filters" button** rather than a persistent
left rail. For 217 products that's a poor trade — the user must open a panel to do
any narrowing. A left facet rail would serve this catalogue much better.

**No filter chips visible by default**, only "Clear All" — so applied filters aren't
obvious at a glance.

**Card component is reused verbatim from the homepage.** Good discipline; worth copying
as a practice. One `ProductCard`, used in grid, rail and search.

**Add-to-cart on every card** means the collection page is a genuine purchase surface,
not just navigation. For a repeat-purchase consumable that's correct.

**Sort control returned no `<option>` values** to the DOM scrape — it's a custom
JS dropdown, not a native `<select>`. Worth noting for accessibility: native selects are
better on mobile and free with keyboards.

## Relevance to Baesafe

Baesafe has **8 SKUs**, not 217. Almost none of this machinery is needed:

- **No filters at all** for launch. Facets on 8 products is theatre.
- **No pagination.** One grid, everything visible.
- The whole `/shop` page can be a single well-designed grid of 8 cards, grouped by line
  (Ultrathin–Extratime / Dark Desire / Bubblebae / Kits).
- **Do copy** the card anatomy — pack shot on a line-tinted background, rating, clear
  per-unit price, and add-to-cart directly on the card.
- Where Durex needs search and filtering to cope with catalogue sprawl, Baesafe's
  advantage is that a first-time visitor can comprehend the *entire range* in one screen.
  The §4.3 "Find your fit" quiz replaces filtering as the guidance mechanism.
