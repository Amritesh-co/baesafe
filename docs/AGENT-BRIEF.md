# Agent brief — Baesafe storefront

Read this fully before writing code. Then read `docs/PLAN.md` §1 (locked decisions), §4 (design system), §9 (take/reject).

## Project

Next.js 16 App Router, **JavaScript only** — `.js` for pages, `.jsx` for components. No TypeScript. No `src/`. Path alias `@/` maps to the repo root.

Baesafe is an Indian D2C condom brand. Gen-Z audience, ~90% mobile traffic. The tone is **warm, unapologetic, couple-first, female-first**. Cheeky, never crude. Zero shame. Never health-PSA, never bro-coded, never male-gaze, never fear-based, never corporate.

## Design direction

**Clean, uncluttered, confident, slightly quirky.** Restraint is the premium signal. The buyer is often embarrassed and uncertain — the job of the design is to make them feel confident and unjudged, never lectured.

Reject what the competition does: no discount-led screaming, no accordions hiding product info, no clutter, no trust-badge soup. Editorial typography, generous whitespace, colour-blocked sections, calm layout.

## Design tokens — use these, never hard-coded values

Everything is in `app/globals.css`. Tailwind v4 `@theme`, so tokens are available as utility classes.

**Colour.** `cobalt` `midnight` `blush` `butter` `cream` `coral`, plus ramps `cobalt-50..900`, `coral-200..800`, `butter-100/400/700`, `blush-100/300`.

Contrast rules — these are hard requirements:
- **Midnight `#1A2A7A` is the default text colour. Never pure black.**
- Cobalt (6.58:1) and Midnight (12.68:1) pass on white for all text.
- **Blush, Butter, Cream and Coral are FILL ONLY.** They fail as text at every size. For text in those hues use `coral-800` (4.98:1) or `butter-700` (4.73:1).
- On cobalt, use **cream** (6.06:1). **Never small blush on cobalt** — 4.2:1, fails AA.
- On midnight: cream 11.68:1, butter 10.05:1, coral 5.90:1 all pass.

**Per-line theming.** Never hard-code a line colour. Set `data-line="ultrathin|darkdesire|bubblebae|kit"` on a subtree and use `var(--line)`, `var(--line-ink)`, `var(--line-wash)`.

**Semantic tokens** (CSS vars, work in both themes): `--bg` `--bg-alt` `--bg-subtle` `--surface` `--text` `--text-muted` `--border` `--accent` `--highlight`.

**Dark mode is required.** It is defined already via `prefers-color-scheme` and `[data-theme]`. Use semantic tokens and it works for free. Do not write a colour that only exists in one theme.

**Type.** Display face is Archivo at `wdth 125`, applied automatically to `h1`–`h6` and `.font-display`. Body is Montserrat. Scale runs `text-2xs` through `text-7xl`.

**Radii:** the radius tokens (xs, sm, md, lg, xl, 2xl, pill) via arbitrary-value syntax. **Shadows:** `shadow-card`, `shadow-card-hover`, `shadow-lift`.

**Layout:** use the `container-page` utility for page gutters.

## Animation

Use **Motion** — `import { motion } from 'motion/react'`. Never `framer-motion`.

Primitives already exist: `@/components/ui/Reveal` exports `Reveal`, `RevealGroup`, `RevealItem`. Use them for scroll reveals rather than writing new `whileInView` code.

Rules:
- Animate **transform and opacity only**. Never animate `width`, `height`, `top`, `left`, or `box-shadow` — they cause layout thrash.
- Motion must be purposeful and restrained. No bouncing everything. Entrances are subtle; hover states are crisp.
- `prefers-reduced-motion` is handled globally in CSS, but do not build anything whose meaning depends on movement.
- Any `'use client'` component must declare it at the top of the file.

## Data

`@/data/products` exports:
- `products` — 3 lines, each with `variants[]`
- `bundles` — Honeymoon Kit and the 3+3 Combo
- `allSellables`, `getProduct(handle)`, `getBundle(handle)`, `getSellable(handle)`, `allHandles()`, `fromPrice(item)`
- `BRAND_CLAIMS`, `QUALITY_TESTS`, `brandImages`, `logos`, `company`

`@/lib/format` exports `price(n)`, `perUnit(total, count)`, `savingPct(mrp, price)`, `saving(mrp, price)`, `TAX_LINE`.

Images live in `/public/images/*.webp` and `/public/logos/*.webp`. Paths are already on the product objects — use `item.images.hero`, `item.images.gallery`, etc. **Always use `next/image`** with explicit `width`/`height` or `fill` + `sizes`. Most product shots are 1080×1080 square.

## Hard content rules

1. **Prices always show `TAX_LINE` ("MRP inclusive of all taxes")** next to them. Legal requirement.
2. **Never render the 0.05mm ultra-thin claim on Dark Desire.** It has no recorded thickness. Gate on `product.ultraThin`.
3. **Bubblebae is 50 microns / 0.05mm.** Never 60.
4. **The Honeymoon Kit has 9 condoms**, not 10.
5. **The Extratime `safetyNote` (benzocaine) must render on its PDP.** No competitor discloses this; it is a differentiator, not fine print. Do not bury it.
6. **No review stars, no ratings, no AggregateRating schema anywhere.** There are no genuine reviews yet and Google bars self-serving markup.
7. **No FAQPage JSON-LD.** Google removed the rich result on 7 May 2026. FAQ *content* is fine and encouraged; the schema is not.
8. **Never invent copy that states a fact, spec, price, certification or claim.** Use what is in the data. Marketing connective tissue is fine; invented specs are not.
9. **No placeholder text.** No lorem ipsum, no "Name Goes Here", no TODO strings in committed files.
10. Fields that are `null` in `company` (CDSCO licence, GSTIN, CIN, grievance officer) are **blocked, not missing**. Render nothing rather than a placeholder, and leave a `{/* BLOCKED: ... */}` comment.

## Copy already decided

- Header lockup: **Be Safe With Baesafe**
- Homepage hero: **Queens don't wait. Queens carry.**
- Per-product hero/tagline/support lines are on the product objects. Use them verbatim.

## Quality bar

- Mobile-first. Test mentally at 375px before desktop.
- Semantic HTML. One `h1` per page. Real `<button>` and `<a>`.
- Every image needs meaningful `alt`. Decorative images get `alt=""`.
- WCAG 2.1 AA.
- No horizontal page scroll at any width. Wide content scrolls inside its own container.
- Keep components small and composable. If a file passes ~250 lines, split it.

## Do not touch

`brand/`, `assets/`, `research/`, `docs/`, `app/globals.css`, `app/layout.js`, `data/products.js`, `lib/format.js`, `components/ui/Reveal.jsx`, `components/ui/Button.jsx`. These are fixed. If you need something from them changed, say so in your final report instead of editing.

Only create or edit the files your task names.
