# Durex India — teardown overview

**Captured:** 1 Aug 2026 · `durexindia.com` · desktop 1440×900 and mobile 390×844
**Purpose:** competitive layout reference for the Baesafe D2C build.

## Stack

| | |
|---|---|
| Platform | **Shopify** (`window.Shopify` present; `.shopify-section` throughout) |
| Theme | Custom / heavily modified — section-group header + footer (Online Store 2.0) |
| Reviews | Third-party app (rating widget + Write Review + Filter/Sort) |
| Bot protection | Cloudflare — some `/pages/*` routes challenge on direct navigation |
| Cart | Drawer, opens over page |

Notable: Durex India — a global brand with real budget — runs on **stock Shopify**.
That's a strong signal for the Baesafe stack debate. They are not hand-rolling commerce.

## Navigation IA

Top level: **Condoms · Lubes · Massagers · Playthings · Playkits · Combos · Blogs**
plus search, account, cart.

Each opens a mega-menu listing *individual products*, not sub-categories:

- **Condoms** (16 items): Smooth Glide, Assorted Pack, Invisible 003, Extra Time Ultra Thin, Close Fit, Extra Time, Real Feel, Mutual Climax, Intense, Invisible, Thin Flavoured, Air, Dotted, Ribbed, Extra Thin
- **Lubes** (7), **Massagers** (6), **Performance** (3), **Playthings** (5)

**Read:** the catalogue is huge (**217 product cards** on `/collections/all-condoms`),
so the nav is a product directory. Baesafe has 8 SKUs — copying this structure would be
absurd. See `04-takeaways-for-baesafe.md`.

## Page inventory captured

| Screenshot | Page | Viewport |
|---|---|---|
| `01-home-desktop.webp` | Home | 1440 (full page, 3376px tall) |
| `02-home-mobile.webp` | Home | 390 (full page) |
| `03-collection-desktop.webp` | `/collections/all-condoms` | 1440 (viewport) |
| `04-pdp-desktop.webp` | Extra Time Ultra Thin 10s | 1440 (full page, 3001px) |
| `05-pdp-mobile.webp` | same PDP | 390 (full page) |
| `06-discreet-delivery-desktop.webp` | `/pages/discrete-packaging` | 1440 (full page, 3296px) |
| `07-discreet-delivery-mobile.webp` | same | 390 (full page) |

## Not captured — and why

- **Screen recordings / GIFs.** The available browser tool (`chrome-devtools-mcp`) does
  screenshots only. Video capture lives in the Claude-in-Chrome extension, which is not
  connected in this environment. Static full-page captures instead.
- **Checkout** — not entered. Would require adding to cart and submitting personal data.
