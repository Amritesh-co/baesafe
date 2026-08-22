# Durex India — Product page (PDP)

`04-pdp-desktop.webp` (3001px) · `05-pdp-mobile.webp`
Sample: *Extra Time Ultra Thin — 10 Condoms*, ₹349 (was ₹550, 36% off), 4.8★ (727)

## Section stack

```
breadcrumb:  Home / Durex extra time ultra thin - 10 condoms

┌─ 1. BUY BOX (669px) — 2 col, ~50/50 ─────────────────────────┐
│ LEFT                      │ RIGHT                            │
│  gallery, tinted bg       │  H1 product title                │
│  matching pack colour     │  ★★★★★ (727)                     │
│  ‹ › arrows, expand icon  │  ₹349  ₹550  36% OFF             │
│  progress bar (not dots)  │  "MRP (incl. of all taxes)"      │
│                           │  ┌──────────┬──────────┐         │
│                           │  │ Pack Of 3│Pack Of 10│ variant │
│                           │  └──────────┴──────────┘         │
│                           │  ▸ Product Overview   (accordion)│
│                           │  ▸ FAQ's              (accordion)│
└──────────────────────────────────────────────────────────────┘
┌─ 2. STICKY ADD-TO-CART BAR ──────────────────────────────────┐
│ thumb · title · price/MRP/% │ [− 1 +] │ [   Add to Cart   ]  │
│ sticks on scroll, full width, white                          │
└──────────────────────────────────────────────────────────────┘
┌─ 3. "WHAT SETS IT AHEAD" (476px) ────────────────────────────┐
│ dark purple rounded panel, matches pack art                  │
│ 2 benefit cards, image + headline + subline                  │
│ e.g. "Helps Him Last Up To 40% Longer*" / "Designed To       │
│ Enhance Sensations"                                          │
└──────────────────────────────────────────────────────────────┘
┌─ 4. REVIEWS (751px) ─────────────────────────────────────────┐
│ LEFT: 4.8 ★★★★★ + 5→1 histogram with counts                  │
│ RIGHT: [Write Review] [Filter / Sort by]                     │
│ 2-col review cards: name · stars · date · body               │
│ paginated ‹‹ ‹ › ››                                          │
└──────────────────────────────────────────────────────────────┘
┌─ 5. PAYMENT TRUST (228px) ───────────────────────────────────┐
│ black band, "100% Secure Payment"                            │
│ Paytm · RuPay · UPI · GPay · Visa · Amex · Mastercard · PhonePe│
└──────────────────────────────────────────────────────────────┘
┌─ 6. FOOTER — same as home                                    │
```

## What they get right

**Sticky add-to-cart bar** with thumbnail, price and qty stepper. On a 3000px page this
is the difference between converting and not. **Copy this.**

**Variant selector is two large labelled buttons**, not a dropdown — Pack Of 3 / Pack Of 10.
Exactly the pattern Baesafe needs (3ct/10ct). Selected state is a filled navy pill.

**"MRP (incl. of all taxes)"** stated directly under price — Legal Metrology compliance
done plainly. Baesafe must do the same (§1.1).

**Gallery background is tinted to match the pack**, and the "What Sets It Ahead" panel
reuses the same purple. Per-product colour theming — precisely the `[data-line]`
approach already in `brand/tokens.css`.

**Payment logos as a trust band.** Cheap, effective, reduces payment anxiety in a
category where people are already nervous.

**Rating histogram** with real counts (601/90/36/0/0) rather than just an average.

## What they get wrong — the openings for Baesafe

**Product info is hidden behind two collapsed accordions.** "Product Overview" and
"FAQ's" are both closed by default. In a category where the buyer is uncertain and
embarrassed to ask, burying the explanation is a conversion error. Baesafe's §4.2 spec
(specs table + "who is this for" + benzocaine safety note, all visible) is stronger.

**No product specifications anywhere visible** — no width, length, thickness, material.
Baesafe has all of this and should show it.

**No safety/ingredient disclosure** on a delay product. Baesafe's benzocaine allergy
note is both safer and a trust differentiator.

**Only 2 benefit cards.** Thin for a 3000px page.

**Reviews look templated** — several near-identical phrasings across different names and
the same dates. Undermines the exact trust they're built to create. Reinforces the
earlier note: Baesafe should launch verified-purchase-only rather than seeded.

**No cross-sell.** No "frequently bought together", no bundle, no subscription. On a
consumable with obvious replenishment, that's money left on the table — and it's where
Baesafe's kit/bundle/subscribe plan (§4.4, §4.5) directly out-competes them.

**No discretion messaging on the PDP at all.** It's on the homepage banner but absent at
the moment of decision. Baesafe should carry it into PDP → cart → checkout.
