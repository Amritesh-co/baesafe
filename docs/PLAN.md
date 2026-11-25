# Baesafe — Storefront Build Plan

**Status:** active build plan. Supersedes the strategy document of the same name (recoverable at `git show 0dd45a5^:docs/PLAN.md`).
**Last updated:** 2026-08-23

This plan covers the **browsable storefront** — home, products, PDPs, and supporting pages. Cart, checkout, and payments are specified here but built in a later phase.

---

## 1. Decisions locked

Every item below was decided explicitly. Do not re-open without asking.

| # | Decision | Value |
|---|---|---|
| 1 | Hosting | Hostinger Node.js Web App hosting (Business / Unlimited plan, Node 22), auto-deployed from GitHub — see `docs/DEPLOY-HOSTINGER.md` |
| 2 | Exposure | Hostinger-managed domain and free SSL; external domain pointed via DNS |
| 3 | Database | None. Headless Shopify is both the commerce backend (products, cart, checkout, orders) and the CMS (metaobjects + `blogs` blog); local `data/` is the fallback |
| 4 | Palette | **Brand Book** — Cobalt `#3B52C4`, Midnight `#1A2A7A`, Blush `#F9C0C8`, Butter `#FFE566`, Cream `#FFF5DC`, Coral `#FF8FAB` |
| 5 | Display font | **Archivo Expanded**, free, via `next/font/google` with the width axis loaded |
| 6 | Bubblebae thickness | **50 microns (0.05mm)** — packaging and `catalogue.json` are correct |
| 7 | Header lockup | **"Be Safe With Baesafe"** |
| 8 | Homepage hero | **"Queens don't wait. Queens carry."** |
| 9 | Bundle name | **Honeymoon Kit** |
| 10 | Kit contents | **9 condoms** (3+3+3) |
| 11 | Catalogue size | **8 SKUs** |
| 12 | Combo price | **₹210** (MRP ₹234 struck, saves ₹24 ≈ 10%) |
| 13 | COD | Yes, minimal guardrails — phone OTP + order value cap, no RTO blocklist at launch |
| 14 | Scope | Full browsable storefront, separate pages, no checkout |
| 15 | Animation | Motion (`motion/react`) |

**Design direction:** Gen-Z focused. Clean, uncluttered, confident. Quirky but not cluttered — restraint is the premium signal. Take structural inspiration from Durex India's site (see §9) while rejecting its discount-led, brand-less character.

---

## 2. Stack

| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js, App Router | 16.3.2 |
| React | React | 19.2.8 |
| Language | **JavaScript** — `.js` pages, `.jsx` components. No TypeScript, no `src/` | — |
| Styling | Tailwind v4, `@theme` tokens in `app/globals.css` | 4.3.3 |
| Animation | Motion for React | 13.1.1 |
| Icons | lucide-react | 1.33.0 |
| Commerce + CMS | Shopify Storefront API (headless), server-side only | — |
| Runtime | Node | 22.22.2 |

**Why plain Node hosting matters:** running Next on a normal Node server sidesteps the `@opennextjs/cloudflare` / Next 16 ISR incompatibility that the strategy doc flagged as the single biggest technical risk. ISR and `revalidatePath` work natively. That risk is closed.

**What managed hosting gives us:** Hostinger handles uptime, TLS and the Node runtime; checkout runs on Shopify, so a site outage is not a payments outage. Content edits in Shopify reach the site through webhooks to `/api/shopify/revalidate`, with no redeploy. Orders, payments and fulfilment live in Shopify, so there is no database for us to back up.

---

## 3. Repository structure

```
baesafe/
├── app/
│   ├── layout.js                 root layout, fonts, age gate, header/footer
│   ├── globals.css               Tailwind v4 @theme — single source of truth
│   ├── page.js                   homepage
│   ├── shop/
│   │   ├── page.js               all 8 SKUs
│   │   └── [handle]/page.js      PDP
│   ├── collections/[handle]/page.js
│   ├── discreet-shipping/page.js
│   ├── learn/
│   │   ├── page.js               hub
│   │   └── [slug]/page.js        article
│   ├── about/page.js
│   ├── authenticity/page.js
│   └── legal/[slug]/page.js
├── components/
│   ├── layout/                   Header, Footer, AgeGate, MobileNav
│   ├── product/                  ProductCard, Gallery, VariantPicker, SpecTable, ClaimStrip
│   ├── home/                     Hero, LineRail, QueensCarry, DiscreetTeaser, QualityCheck
│   └── ui/                       Button, Badge, Accordion, Reveal, Marquee
├── lib/
│   ├── catalogue.js              product data access
│   ├── shopify/                  Storefront API client, queries, catalogue, cart
│   └── format.js                 ₹ formatting, per-unit maths
├── data/
│   └── products.js               8 SKUs, normalised
├── brand/                        source of truth — brand.json, catalogue.json (unchanged)
├── assets/                       original creative (unchanged, git-tracked)
├── public/images/                web-optimised derivatives
├── docs/
└── research/
```

`brand/` and `assets/` remain the **source of truth** and are not edited by app code. `public/images/` holds optimised derivatives generated from `assets/images/`.

---

## 4. Design system

Single file: `app/globals.css`. **`brand/tokens.css` and `brand/theme.css` are consolidated into it and retired** — they were unlinked duplicates that had already drifted (bubblebae accent `#FF8FAB` vs `#FFB0C6`, dark mode present in one and absent from the other).

### Colour

```
Cobalt    #3B52C4   6.58:1 on white   primary, buttons, links
Midnight  #1A2A7A   12.68:1           default text colour — not black
Blush     #F9C0C8   1.57:1            fill only
Butter    #FFE566   1.26:1            fill only, highest energy
Cream     #FFF5DC   1.09:1            warm surface
Coral     #FF8FAB   2.15:1            fill only
```

Three of six fail as text. Accessible partners: `--coral-800 #B84A68` (**4.98:1** — the 5.4 annotation in the old files is wrong) and `--butter-700 #8A7100` (**4.73:1** — the 5.6 annotation is wrong). Both still pass AA for normal text; neither passes for large-text-only thresholds by the margin previously claimed.

Known brand-book bug: small blush on cobalt is 4.2:1. **Use cream on cobalt (6.06:1)** for small text.

Dark mode: midnight ground, butter accent (10.05:1). Worth having — the category is browsed at night.

### Per-line theming

`[data-line]` attribute drives PDP accent colour:

| Line | Accent | Ink | Wash |
|---|---|---|---|
| `ultrathin` | `#73AFFF` | `#1F5FA8` | `#EAF2FF` |
| `darkdesire` | `#8A6E56` | `#6B5442` | `#F5EFE8` |
| `bubblebae` | `#FF8FAB` | `#B84A68` | `#FDE8EB` |
| `kit` | `#3B52C4` | `#1A2A7A` | `#F2F4FD` |

### Typography

- Display: **Archivo Expanded**, weight 600, `wdth` 125. Loaded via `next/font/google` with the width axis — the previous `@import` served no `wdth` axis, so `font-stretch: 125%` silently no-opped and the brand's wide look never rendered.
- Body: **Montserrat**, also via `next/font/google`.
- `@import` of Google Fonts in CSS is **removed** — render-blocking third-party hop on a ~90% mobile base.

### Missing and to be authored

None of these exist anywhere in `brand/` and must be defined fresh: **spacing scale, border radii, type scale (no font sizes or line heights exist today), z-index layers, breakpoints.** Shadows exist only as two tokens and will be extended.

---

## 5. Data model

`brand/catalogue.json` cannot drive a storefront as-is: the six line variants have **no SKU, no ID, no slug, no currency, and no image references**. `data/products.js` normalises it.

### Shape

```
Product (line)
  id, handle, name, subtitle, line, tagline, hero, support
  features[], specs{}, claims[]
  accent, images{ hero, gallery[], diagram, callouts }
  variants[]  ->  { sku, count, mrp, price, perUnit, asin }

Bundle
  id, handle, name, tagline, price, mrp
  contents[]  ->  { productId, qty }   // per-component stock decrement
```

`Bundle` as a distinct product type with `contents[]` is **the one modelling decision that is painful to retrofit** — build it now even though checkout is later.

### The 8 SKUs

| Handle | Name | Pack | MRP | Price | Per unit |
|---|---|---|---|---|---|
| `ultrathin-extratime` | Ultrathin – Extratime | 3 | ₹135 | ₹135 | ₹45.00 |
| `ultrathin-extratime` | Ultrathin – Extratime | 10 | ₹420 | ₹420 | ₹42.00 |
| `dark-desire` | Dark Desire | 3 | ₹99 | ₹99 | ₹33.00 |
| `dark-desire` | Dark Desire | 10 | ₹299 | ₹299 | ₹29.90 |
| `bubblebae` | Bubblebae | 3 | ₹99 | ₹99 | ₹33.00 |
| `bubblebae` | Bubblebae | 10 | ₹299 | ₹299 | ₹29.90 |
| `honeymoon-kit` | Honeymoon Kit | 9 | ₹319 | ₹319 | ₹35.44 |
| `variety-combo` | 3+3 Combo | 6 | ₹234 | **₹210** | ₹35.00 |

Every price displays **"MRP inclusive of all taxes"** — condoms are 0%-rated GST in India. Tax is a **field on the line item**, never baked into price maths (the Honeymoon Kit is mixed-rate: candle, wipes and blindfold are not exempt).

### Specs

| | Ultrathin | Dark Desire | Bubblebae |
|---|---|---|---|
| Thickness | 0.05 mm | *not recorded* | 0.05 mm |
| Min length | 180 mm | 190 mm | 180 mm |
| Lateral width | 52 ± 2 mm | 53 ± 2 mm | 53 ± 2 mm |
| Active | 4.5% benzocaine | — | — |

---

## 6. Copy assignment

Locked in §1. Full map:

| Slot | Line |
|---|---|
| Header lockup | Be Safe With Baesafe |
| Homepage hero | Queens don't wait. Queens carry. |
| Claims strip | India's 1st Candy Box Condoms · 0.05mm ultra-thin\* · Easy Peel packaging · Hygienic disposable bag included · No vulgar designs · 5X Stringent Quality Check · Confidence is for Everyone |
| Ultrathin PDP | *Skin Feel* + three benefit pillars |
| Dark Desire PDP | *Taste the Temptation* / Multiple Textures. Maximum Pleasure. / Silky Smooth. Effortless Feel. |
| Bubblebae PDP | Feel Everything. Nothing in Between. / Smart Packaging. Sweet Discretion. |
| Honeymoon Kit PDP | Your all-in-one protection box for every mood. / Intimacy Made Effortless / One ribbon, Endless Possibilities. |

**Retired:** "Keep it real. Keep it safe." · "Because good sex starts with great conversation." · the long no-shame line · "No compromise. Just better." · "Wellness with Care" · the Queens Carry body copy and four sub-pillars.

**\* Claim scoping — action required.** "0.05mm ultra-thin" is true for Ultrathin and Bubblebae but **Dark Desire has no recorded thickness**. Render it per-line, not sitewide, until the Dark Desire figure is supplied.

**Superlative to substantiate.** "India's 1st Candy Box Condoms" is a first-claim; ASCI and the CCPA expect substantiation on request. Keep it — it is the strongest PR hook — but hold evidence.

**Consequence of retiring the Queens Carry body copy:** the hero headline now stands alone. That section needs a new supporting line or it reads as a bare slogan.

---

## 7. Assets

42 images (49 MB) + 5 logos. All currently **unreferenced by any data file** — the only image references in the repo are 13 Amazon URLs that the file's own note prohibits hotlinking.

### Actions

1. **Optimise.** 21 of 42 files exceed 1.5 MB because photographic content is stored as PNG. Convert to WebP into `public/images/`. Expected: ~49 MB → under 10 MB. The `feature-*` set proves the headroom — same dimensions, 177–423 KB.
2. **Rename** `afterhours-*` → `honeymoon-kit-*` (2 files) to match the locked product name.
3. **De-space logos**: `black BS.png` → `logo-black.png`, and the same for blue, white, dark-pink, light-pink. Spaces break unquoted paths and need URL-encoding on the web.
4. **Quarantine two wrong-spec creatives.** `bubble-bae-60-micron-callouts-black.png` and `bubble-bae-why-choose-comparison-pink.png` claim 60µm against the confirmed 50µm. **Do not ship.** Re-render required.
5. **Convert `_rename-manifest.csv` to LF.** It is CRLF; any tool reading it without stripping `\r` sees 42 phantom mismatches.
6. Replace `bubble-bae-3pack-box-foil-white.jpg` — a WhatsApp re-compress at 81 KB, the lowest-fidelity file in the set and currently Bubblebae's primary PDP hero.

### Coverage gap

**Ultra-thin has 3 assets against 12–14 for its siblings** and is missing 7 of 10 shot types — back panel, comparison, delivery, diagram, pouch, easy-peel, reliable-protection. Its PDP will lean on the unbranded lilac `feature-*` generics, which are off-palette. Either shoot the gaps or design its PDP around what exists. **Dark Desire has no micron callout**, the only line without one.

---

## 8. Page inventory

| Route | Purpose | Priority |
|---|---|---|
| `/` | Homepage — brand, not catalogue | P0 |
| `/shop` | All 8 SKUs, grouped by line. **No filters, no pagination** — facets on 8 products are theatre | P0 |
| `/shop/[handle]` | PDP × 4 lines | P0 |
| `/discreet-shipping` | The highest-value page in the plan | P0 |
| `/about` | Brand story, manifesto, Queens Carry | P1 |
| `/learn` | Hub on the five pillars | P1 |
| `/learn/[slug]` | Articles | P1 |
| `/collections/queens-carry` | Female-first entry point | P1 |
| `/authenticity` | Batch-code lookup | P2 |
| `/legal/[slug]` | Terms, privacy, refunds, shipping, grievance | P0 (compliance) |

**Separate indexable URL per pack size** with differentiated content — different purchase intents, and the long-tail surface a zero-authority domain needs.

**Nav principle:** the top nav must be safe to have open on a phone in public. Category labels stay clinical — "Condoms", "Kits", "Learn". Personality lives in copy and imagery below the fold.

---

## 9. What to take from the competition — and what to reject

Neither Durex nor Manforce does more than half of what is specified here, and their gaps overlap.

### Take

- **Sticky add-to-cart bar** — thumbnail, title, price, qty stepper (Durex)
- **Variant as two large labelled buttons**, never a dropdown (Durex)
- **"MRP (incl. of all taxes)"** directly under price (Durex)
- **Payment-logo trust band** — UPI, RuPay, Paytm, PhonePe (Durex)
- **Rating histogram with real counts** (Durex) — but it must render gracefully with zero reviews
- **One reused `ProductCard`** across grid, rail and search (Durex — good discipline)
- **Annotated feature diagrams with leader lines** (Manforce — the best product education found in the category)
- **Hard published numbers** — we have 0.05mm, 180/190mm, 52–53mm ±2mm, 4.5% benzocaine
- **Benefit-led taxonomy** (Manforce) — though with 8 SKUs we need no tabs
- **A named education hub with an "ask your own question" box** (Manforce)
- **The entire discreet-delivery page pattern** (Durex) — evidence, not badges

### Reject

- **Discount-led homepage.** Durex runs 16–36% off on its own site. We price at ~2% off MRP and compete on bundles, subscription and brand — the only way to avoid a margin race against Reckitt.
- **A homepage that never explains the brand.** Durex's is a catalogue front door. This is our single biggest opening.
- **Product info behind collapsed accordions.** In a category where the buyer is uncertain and embarrassed to ask, burying the explanation is a conversion error.
- **No specs, no safety disclosure.** Durex publishes neither, on a delay product.
- **Seeded-looking reviews.** Launch verified-purchase-only, or with none.
- **Discretion messaging only in the footer.** Durex's own PDP has none. Ours goes on PDP and checkout too.
- **Filters behind a button.** And placeholder text in production (Carex ships testimonials reading "Name Goes Here").
- **A sub-brand that is only a name.** Dark Desire and Bubblebae need real landing surfaces.

### The unclaimed differentiator

**10 of 10 brands in the category say nothing about the card statement descriptor.** Card statements are exactly as revealing as packaging. Naming ours — and naming the return-address limitation honestly — beats every competitor on the category's #1 conversion lever at zero cost.

Likewise **10 of 10 fail full India compliance**, including the government-owned one. The compliance block is a differentiator, not just a legal cost.

---

## 10. Compliance — renders from one config file

Required on every PDP under Legal Metrology (Packaged Commodities) Rules:

- Net quantity · MRP inclusive of all taxes · manufacturer/packer name and address · country of origin · consumer-care email and phone · month/year of manufacture
- CDSCO medical-device licence number *(blocked — see §12)*
- Grievance officer name, email, phone *(blocked)*
- GSTIN, CIN *(blocked)*
- 18+ age gate

**Age gate implementation is load-bearing for SEO.** A non-blocking overlay over **fully-rendered SSR HTML**. Never a redirect, never conditional server rendering — a badly built gate can silently de-index the whole site. 90-day cookie, do not re-prompt each session. Verify with URL Inspection plus a UA-spoofed `curl` diff before launch.

Note: Durex and Bold Care were both verified to serve full content with **no age gate at all**. Ours is a compliance choice, not a competitive one — so it must cost nothing in crawlability.

---

## 11. SEO

- **Abandon transactional SEO deliberately.** Amazon, 1mg, PharmEasy and Flipkart own "buy condoms online" and every comparison term. A three-month-old domain will not take them.
- **Target informational queries.** Hinglish is genuinely underserved and native to the brand voice.
- **Ship JSON-LD server-rendered:** Product, Offer, BreadcrumbList, Organization, WebSite+SearchAction.
- **Do NOT ship FAQPage schema** — Google removed the rich result on 7 May 2026. Keep FAQ *content* for users and AI citations; stop budgeting it as SERP real estate.
- **Do NOT ship AggregateRating/Review markup** until roughly 10+ genuine verified reviews per SKU. Google bars self-serving reviews — the exact anti-pattern flagged on Durex.
- **Do not target "female condom."** Different product; the traffic would bounce.
- **Allow all AI crawlers.** ~89–93% of AI citations come from pages already in the organic top 10, so GEO is downstream of ordinary SEO. Skip `llms.txt`.
- **Core Web Vitals as a weapon.** Durex mobile Best Practices scored 0/100 with CLS 0.19; Bold Care CLS 0.51. Targets: LCP < 2.0s on 4G, CLS < 0.1, WCAG 2.1 AA, ~90% mobile.

---

## 12. Blockers

Cannot be resolved in code. Ordered by severity.

| Blocker | Impact |
|---|---|
| **CDSCO manufacturing licence number** | Legally required on every PDP. On-pack but too low-res to transcribe. **Gates launch.** |
| **Logo vector** | Only 4949px palette PNGs with binary transparency exist. No SVG. Any small or print use is a downscale. |
| **Blank shipping box photograph** | The discreet-shipping page is a photograph, not code. Two shots needed, plus one annotated real shipping label. |
| **GSTIN, CIN, named grievance officer** | Compliance block cannot render. |
| **Ultra-thin creative** | 7 of 10 shot types missing. |
| **Dark Desire thickness** | Blocks sitewide use of the 0.05mm claim. |
| **Razorpay, Shiprocket, Cloudinary accounts** | Checkout phase. |
| **GoDaddy account access** | Needed to point the domain's DNS at Hostinger. |
| **Credentialed medical reviewer** | Named, checkable byline is the entry ticket for YMYL. No `/learn` content ships without it. ~₹1,500–5,000/article, directional. |
| **Serviceable pincodes** | Pan-India or phased from Raipur — undecided. |
| **Statement descriptor** | Default assumption "BAESAFE PVT LTD". Needs confirming, then publishing. |

---

## 13. Off-site — ranked above the entire site build

The research is unambiguous that these outrank Phase 1, cost nothing, and need no code:

1. **Change the Instagram bio CTA.** It currently tells 85.7K followers to "search Amazon for Baesafe Condoms." Searching "baesafe" on Amazon.in returns a different brand's pepper spray; "baesafe condoms" returns nine competitors. **The bio is currently routing the entire audience to Manforce and KamaSutra.** Replace with a direct link.
2. **Amazon Brand Registry** — free with a trademark. Gives Amazon a canonical brand object to resolve the query against.
3. **Fix Amazon backend keywords and title structure.** A disambiguation gap, not an algorithm mystery.
4. **Correct the Honeymoon Kit net quantity.** The listing declares "10 Count" against 9 actual condoms — a Legal Metrology exposure on the marketplace, independent of the site.

---

## 14. Build order

**Phase A — foundation** *(in progress)*
Repo hygiene ✅ · Next 16 scaffold ✅ · design system consolidation · asset optimisation and renames · `data/products.js`

**Phase B — storefront** *(this build)*
Layout shell, header, footer, age gate · homepage · `/shop` · PDP × 4 · `/discreet-shipping` · `/about` · legal pages

**Phase C — conversion**
Cart · Shopify checkout · COD with OTP and value cap · Shopify orders · GST-correct invoicing · Shiprocket · order tracking

**Phase D — retention**
Find-your-fit quiz · build-your-own box (any 3 = 10%, any 5 = 20%) · subscriptions · verified reviews · `/learn` · authenticity checker

---

## 15. Working agreement

- **Ask, don't assume.** Where the source data conflicts, surface it rather than picking. Every conflict resolved so far is recorded in §1.
- `brand/` and `assets/` are source of truth and are not edited by app code.
- Copy is reviewed against the brand's own "is not" list: never health-PSA, raunchy, fear-based, corporate, bro-coded, trying-too-hard, or male-gaze-only.
- No placeholder text reaches a committed file.
