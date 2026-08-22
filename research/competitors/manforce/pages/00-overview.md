# Manforce — teardown overview

**Captured:** 1 Aug 2026 · `manforcecondoms.com` · desktop 1440×900, mobile 390×844
**Brand owner:** Mankind Pharma · claims "India's No.1 condom brand" (IQVIA MAT Dec 2025)

## ⚠️ The headline finding: this is not an e-commerce site

Manforce — the market leader by volume — **does not sell online at all** from its own site.

Verified in the DOM:
- `hasCart: false` — no cart element, no cart route anywhere
- `hasPrice: false` — **not a single price on the entire site**
- No "add to cart", "buy now" (as a cart action), or "checkout" strings
- PDP "BUY NOW" is a **row of retailer logos**: Amazon · Flipkart · Apollo 24|7

The site is a **brand + content marketing property** that hands off to marketplaces.
Everything else here should be read in that light: it is optimised for brand recall and
SEO, not conversion.

## Stack

| | |
|---|---|
| Platform | Custom build (no Shopify/WooCommerce markers) |
| Commerce | **None** — outbound affiliate/retailer links only |
| Copyright | "© 2023 Manforce" — footer is ~3 years stale |
| Content | Blog, FAQ, "Ask the Sexologist", travel content hub |

## Navigation IA

Four items only: **PRODUCTS · TRAVEL WITH MANFORCE · TALK SEX · SHOWREEL**

Three of four are *content*, not commerce. That ratio is the whole strategy.

## Page inventory captured

| Screenshot | Page | Viewport |
|---|---|---|
| `01-home-desktop.webp` | Home | 1440 full page |
| `02-pdp-desktop.webp` | `/product/king-dots` | 1440 full page (3466px) |
| `03-pdp-mobile.webp` | same PDP | 390 full page |
| `04-talk-sex-desktop.webp` | `/talk-sex` | 1440 full page (2759px) |
| `05-products-desktop.webp` | `/products` | 1440 full page |

## Capture caveats

- The homepage uses heavy scroll-triggered animation; the full-page capture contains
  large blank regions where content had not yet been triggered. Section *structure* was
  read from the DOM instead — see `01-homepage.md`.
- **No screen recordings.** `chrome-devtools-mcp` is screenshot-only; GIF capture needs
  the Claude-in-Chrome extension, which is not connected.
