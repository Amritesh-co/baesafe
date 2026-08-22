# Competitor landscape — synthesis across 10 Indian condom brands

Captured 1 Aug 2026. Sources: `research/competitors/<brand>/pages/*.md`.
Durex and Manforce done directly; the other eight by parallel subagents.

## The single biggest finding

**Only 3 of 10 brands actually sell online from their own site.**

| Sells direct | Does not |
|---|---|
| **Durex** (Shopify, full D2C) | **Manforce** — content site, "BUY NOW" → Amazon/Flipkart/Apollo |
| **Bold Care** (D2C, men's wellness) | **Okamoto** — Squarespace microsite, every CTA → Amazon |
| **Bleu** (via parent `thesirona.com`) | **KamaSutra** — a single 191-line static ad page → Amazon |
| | **Carex** — WordPress + dead WooCommerce; `/cart`, `/checkout` all 404 |
| | **MOODS** — catalogue, no transactional depth |
| | **Kohinoor** — no site at all; even Durex's own `/collections/kohinoor` is empty |

The volume leader (Manforce, ~30% share), the premium leader (Okamoto), and the
heritage brand (KamaSutra) have all ceded the transaction layer entirely.

**But do not misread this as "a storefront is optional."** Those brands survive on
decades of pharmacy and general-trade distribution that Baesafe does not have. Baesafe is
Amazon-only *without* the distribution — the weakest of both models. The storefront is
how it gets a home for positioning it can't express on a marketplace listing.

## Gaps that are universal — every single brand, without exception

| Gap | Who fails | Baesafe opportunity |
|---|---|---|
| **Billing / card-statement discretion** | **10 of 10** | The cleanest unclaimed differentiator in the category. Nobody says what appears on the statement. |
| **Bundles / subscription / cross-sell** | 10 of 10 | On a repeat-purchase consumable. Kit + BYO box + subscribe (§4.4/§4.5). |
| **Full India compliance block** | 10 of 10 — *including the state-owned one* | MOODS (Govt. of India enterprise) has no licence no., grievance officer, age gate or CIN. §1.1 is a differentiator, not just a blocker. |
| **Safety disclosure on delay products** | ~all | Skore names "5% Benzocaine Oil" with **no** allergy/overuse warning — worse than silence. Carex markets benzocaine with nothing at all. |
| **Female or couple as buyer** | 9 of 10 | See below. |

## Gender framing — the strategic wedge, with evidence

Direct quotes gathered across the set:

- **Bold Care** — "India's No. 1 Sexual Health Brand" for **"25 Lakh+ Indian Men"**;
  community section named **"Join Our Bold Brotherhood"**. Zero instances of "her",
  "partner" or "couple" on the homepage.
- **Manforce** — "Tease **her** senses", "ignite **her** senses",
  "#Make **her** feel like a **Queen**". *He acts, she receives.*
- **MOODS** — "The MOODS man, understanding and respecting his partner's desires, is the
  epitome of the perfect partner." Softer language, identical structure.
- **Skore** — homepage hero sells a male stroker; "Top Picks" surfaces 8 products, **all
  toys, zero condoms**, on a site whose SEO identity is "Best Condom Brand in India".
- **KamaSutra** — pack art (couple, woman in lingerie) *is* the entire sell; no copy
  addresses a female or couple buyer.

**The one partial exception: Bleu (Sirona).** Its PDP addresses **"vulva owners"** and
names real physical complaints without euphemism. Genuinely female-as-subject.

**So "Queens Carry" is not unoccupied — but the gap is narrower and sharper than assumed:**
Bleu is *woman-solo*, and *diluted* inside a four-brand period-care conglomerate, and sits
at rank #9 by traffic. Baesafe's defensible edge is **couple-first** (per its own brand
book: "Both partners, always") with an **undiluted standalone identity** — not merely
being first to address a woman. Adjust §5.3 accordingly.

## Claims strategy — what Baesafe can and cannot win

**Cannot win: "thinnest."** Okamoto is 0.02mm; Baesafe is 0.05mm. Don't fight there.

**Can win: "most rigorously tested."** Okamoto publishes "0.02mm", "3× stronger than
latex" with **no lab, standard or protocol named**. Bleu asserts "100% vegan",
"clinically tested" with no certifying body. Baesafe's **5X Quality Check** (air burst,
water leak, electrical conductivity, lubricant, elongation) is already more specific than
anything in the category — publish it explicitly and cite **ISO 4074**.

**Can win: "included disposal bag."** Sirona sells a disposal bag as a **separate paid
SKU**. Baesafe includes one free in every pack. That is a stronger claim than currently
credited.

## Patterns worth copying

| Pattern | From | Why |
|---|---|---|
| Discreet-delivery page with **photos of the real plain box + annotated shipping label** | Durex | Evidence, not badges. Best single page found. |
| Sticky add-to-cart bar (thumb + price + qty) | Durex | Essential on long mobile PDPs. |
| Variant as two large labelled buttons | Durex | Maps onto 3ct/10ct. Never a dropdown. |
| Annotated anatomical feature diagrams + hard numbers | Manforce | Best product education found. Beats Durex's collapsed accordions. |
| Named content hub + "ask your own question" box | Manforce | Serves the too-embarrassed-to-ask problem; captures intent. |
| Benefit-led category taxonomy | Manforce | How people actually shop. |
| Restraint as premium signal; one claim, mechanism-first copy | Okamoto | Copy discipline is portable without changing our palette or Gen-Z voice. |

## Anti-patterns — verified failures to avoid

- **Placeholder content in production** — Carex ships testimonials reading
  **"Name Goes Here"**, a heading "About Me" (unrenamed Divi default), and a footer
  identity ("Coral Healthcare") that isn't the brand. Worse than seeded reviews.
- **Seeded-looking reviews** — Durex: repeated phrasings, same dates.
  → Launch verified-purchase-only, or with none.
- **Product info behind collapsed accordions** — Durex hides overview + FAQ by default.
- **Disclosure without caution** — Skore's benzocaine spec with no warning.
- **Broken checkout plumbing** — Carex's `href=""` CTA and 404ing cart.
- **Unmaintained sites** — Manforce © 2023 on a page citing Dec 2025 data.
- **A "sub-brand" that's only a name** — Bold Care's "404" has no landing page.
  Lesson: Dark Desire / Bubblebae need real landing surfaces, not just naming.

## Boundary decision

**Stay out of Rx-adjacent territory.** Bold Care sells Tadalafil; its FAQ says a
prescription is required but no consultation gate was visible in the buy flow. Whatever
the explanation, the liability and trust risk is not worth it. Condoms / delay / lube only.

Corollary: Baesafe's **"Find your fit" quiz** (§4.3) — non-medical, merchandising-only —
would be **novel across the entire competitive set**. Nobody has one.

---

## Data quality notes

Eight agents shared one Chrome instance; contention was severe and caused cross-tab
capture errors. Handling:

- **Verified by me directly:** Skore and KamaSutra homepage captures — both confirmed
  genuine. Durex and Manforce captured by me originally.
- **Self-verified by agent:** Okamoto (all 5 re-checked against URL before capture);
  MOODS discarded 2 mis-captures rather than ship them.
- **No screenshots:** Bold Care, MOODS (contention); Bleu (**genuine DNS failure** —
  `bleuofficial.com` did not resolve via browser, WebFetch or curl).
- **Bleu analysis is inferred** from parent `thesirona.com` + search snippets, not
  observed on Bleu's own domain. Treat its conclusions as provisional.

### Corrections found during my verification pass

1. **KamaSutra pack art** — the agent described "a shirtless man and a faceless nude woman
   shown from behind". The actual art shows a couple, woman facing forward in lingerie,
   man behind. Still male-gaze-coded, but the specific description was wrong.
2. **KamaSutra compliance** — the agent reported "zero compliance surface". The page does
   in fact carry **"MRP ₹30 (Inclusive of all taxes)"** and state-wise pricing disclosures.
   Thin, but not zero.
3. **KamaSutra ownership** — the agent read the "© 2025 Godrej Ltd" footer as evidence of
   neglect. Godrej Consumer Products acquired Raymond's consumer care business (which owns
   KamaSutra) in 2023, so the footer is likely *correct*. My own brief seeded this error by
   naming JK Ansell, the historical owner.

**Recommended follow-ups:** re-capture Bold Care (rank #2 by traffic, currently zero
screenshots) and MOODS with an idle browser; confirm whether `bleuofficial.com` is
permanently dead.
