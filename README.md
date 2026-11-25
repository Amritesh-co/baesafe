# Baesafe

The Baesafe D2C storefront — a Next.js 16 (App Router) site — plus planning docs,
competitor research, brand source-of-truth data, and product creative.

## How it runs

- **Hosting:** Hostinger Node.js Web App hosting (Business / Unlimited plan, Node 22).
  Hostinger builds from GitHub on every push to `main` (`npm run build`, then
  `npm start`). Runbook: [`docs/DEPLOY-HOSTINGER.md`](docs/DEPLOY-HOSTINGER.md).
- **Backend and CMS:** headless Shopify. Products, prices, cart and checkout come from
  the Shopify Storefront API, and editable content (hero banners, FAQs, reviews,
  home videos, founder's note, blog posts) is managed as Shopify metaobjects and the
  `blogs` blog. There is no MongoDB or other database.
- **Fallback:** when Shopify is off or unreachable, every page renders from the local
  data in `data/` so the design never breaks.
- **Local dev:** `npm install`, copy `.env.example` to `.env.local`, `npm run dev`.

## Layout

```
baesafe/
├── app/, components/, lib/, data/  Next.js app (lib/shopify = Shopify client)
├── docs/
│   ├── PLAN.md                     Master build plan (start here)
│   └── DEPLOY-HOSTINGER.md         Hosting, env vars, DNS, webhooks, content editing
├── research/
│   ├── seo/
│   │   ├── _BRIEF.md               Scope + method for the SEO workstream
│   │   └── 00-SEO-MASTER-PLAN.md
│   ├── competitors/
│   │   ├── _BRIEF.md               Read first — how the teardowns are structured
│   │   ├── 00-SYNTHESIS.md         Cross-brand findings
│   │   ├── durex/pages/            6 page-by-page teardowns
│   │   └── manforce/pages/         6 page-by-page teardowns
│   └── top-condom-sites-india.txt  Landscape scan: top condom sites in India
├── brand/
│   ├── brand.json                  Brand Book identity system — the palette of record
│   ├── catalogue.json              SKU specs (palette here is SUPERSEDED by brand.json)
│   ├── honeymoon-kit.json          Honeymoon-kit bundle contents
│   ├── tokens.css                  Design tokens (Tailwind v4 @theme)
│   └── theme.css                   Ships as app/globals.css
└── assets/
    └── images/                     42 product creatives + _rename-manifest.csv
```

## Conventions

- **Paths in docs are repo-root-relative** (`brand/catalogue.json`), not relative to the
  file that mentions them.
- **Image names** are `{variant}-{subject}-{qualifier}`, so they group by product line in
  any sorted listing:
  - `bubble-bae-*` — bubblegum / pink line (14)
  - `dark-desire-*` — chocolate / kraft line (12)
  - `ultra-thin-*` — blue delay line (3)
  - `feature-*` — unbranded creatives, reusable across variants (6)
  - `range-*` — multi-variant lineups (3)
  - `brand-*`, `afterhours-*` — brand promise and gift-box assets (4)
  - `assets/images/_rename-manifest.csv` maps every original camera/export filename to its
    current name.

## Known gaps

Three files are referenced by `docs/PLAN.md` but do not exist in this folder — they were
either never written or lost:

- `research/seo/04-ecommerce-onpage-schema.md`
- `research/seo/06-nextjs-implementation.md`
- `research/competitors/baesafe-current-site.webp`

Two content conflicts are still open in the creative:

- **Bubble bae micron count.** `bubble-bae-60-micron-callouts-black.png` and
  `bubble-bae-why-choose-comparison-pink.png` claim 60 microns; the Bubble bae packaging
  itself says 0.05 mm (= 50 microns). One of the two is wrong.
- **Palette.** `brand/catalogue.json` carries colours sampled from packaging artwork that
  are out of sync with the identity system. `brand/brand.json` is the source of truth.

## History

This folder was reconstructed on 2026-08-22 after an accidental deletion: the documents
were recovered byte-exact from Claude Code session history, and the images were
re-downloaded from source. It is now under git version control, with GitHub as the
deploy source for Hostinger.
