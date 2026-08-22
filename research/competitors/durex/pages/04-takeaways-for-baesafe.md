# Durex India → Baesafe: what to take, what to avoid

## Steal these

| Pattern | Where | Why |
|---|---|---|
| **Sticky add-to-cart bar** | PDP | thumb + price + qty stepper + CTA. Essential on long mobile PDPs. |
| **Variant as large labelled buttons** | PDP | "Pack Of 3 / Pack Of 10" — maps exactly onto Baesafe's 3ct/10ct. Never a dropdown. |
| **"MRP (incl. of all taxes)" under price** | PDP | Legal Metrology compliance, stated plainly. |
| **Per-product colour theming** | PDP | Gallery bg + feature panel tinted to the pack. Already scaffolded as `[data-line]` in `tokens.css`. |
| **Payment-logo trust band** | PDP | Cheap, reduces payment anxiety. UPI/RuPay/Paytm/PhonePe matter in India. |
| **Rating histogram with counts** | PDP | More credible than a bare average. |
| **One reused `ProductCard`** | everywhere | Homepage, collection, search — same component. |
| **Add-to-cart on the card** | grid | Correct for a repeat-purchase consumable. |
| **Discreet delivery as a hero-scale banner** | Home | They gave it 891px — more than the hero. Validates §4.1/§4.6. |
| **⭐ The whole Discreet Delivery page** | `/pages/discrete-packaging` | Best page on their site. Photos of the real plain box + an **annotated real shipping label** with "Brand Name Not Mentioned" callouts. Evidence, not badges. See `05-discreet-delivery.md`. |
| **Pre-empting the awkward objection** | same | A panel answers "will the return address give it away?" honestly. Naming the limitation builds trust. |
| **Shopify as the platform** | — | A global brand with real budget runs stock Shopify. Worth weighing against the zero-budget custom build. |

## Avoid these

**Accordion-collapsed product info.** Overview and FAQs both closed by default. In a
category where buyers are uncertain and too embarrassed to ask, hiding the explanation
is a conversion error. Baesafe's §4.2 (visible specs table, "who is this for",
benzocaine safety note) is the stronger spec.

**No specifications at all.** No width, length, thickness, material anywhere. Baesafe
has all of it — show it.

**No safety disclosure on a delay product.** Baesafe's benzocaine allergy note is both
safer and a differentiator.

**Discount-led homepage.** Struck price above the fold, second section literally titled
"Brand Deals". A 90-year-old premium brand competing on price on its own site. Baesafe
prices at ~2% off MRP and should compete on **bundles, subscription, and brand** instead
— which is also the only way to avoid a margin race against a multinational.

**Homepage that never explains the brand.** No story, no education, no point of view —
just a catalogue front door. This is the single biggest opening. Baesafe has a written
manifesto, a voice guide, "Queens Carry", and five content pillars. Durex has none of
that on-site.

**Seeded-looking reviews.** Repeated phrasings across different names, same dates.
Undermines the trust they exist to build. Launch verified-purchase-only.

**Redundant, badly-sequenced trust messaging.** A 100px grey trust strip, then the same
discreet-delivery message as an 891px banner 200px later. Say it once, well.

**Filters-behind-a-button on 217 products.** Not Baesafe's problem at 8 SKUs — but the
lesson is that navigation should match catalogue size. Baesafe needs **no filters and no
pagination**: one grid, whole range visible, quiz for guidance.

**No cross-sell, bundles or subscription** on a consumable with obvious replenishment.
This is where Baesafe's §4.4/§4.5 plan directly out-competes them.

**Discretion messaging absent from the PDP** — present on the homepage, missing at the
decision point. Carry it through PDP → cart → checkout.

## The strategic read

Durex India's site is a **well-built catalogue with no brand on it.** It is efficient at
transacting and says nothing about who Durex is or why you'd choose them beyond price
and heritage. Their own brand book positions them as "premium & global, clinical-adjacent,
speaks to individuals, aspirational and distant" — the site confirms all four, including
the distance.

Baesafe cannot beat them on catalogue breadth, price, or logistics. It can beat them on
**point of view**: an education hub, a female-forward stance, visible specs, real safety
information, and bundles/subscription. Everything Durex's site declines to do.
