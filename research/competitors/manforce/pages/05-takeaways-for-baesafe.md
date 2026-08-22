# Manforce → Baesafe: what to take, what to avoid

## The one-line read

**India's #1 condom brand by volume does not sell online from its own site.**
No cart, no prices, no checkout — "BUY NOW" is three retailer logos. It is a brand and
content property that hands every transaction, and every customer record, to Amazon,
Flipkart and Apollo 24|7.

That is exactly where Baesafe stands today. Manforce can afford it: they have national
retail distribution and 71.5 crore units of volume. Baesafe has neither, which is why the
owned storefront is not optional.

## Steal these

| Pattern | Where | Why |
|---|---|---|
| **Annotated feature diagrams** | PDP | Zig-zag rows: illustration + leader line + heading + copy. Best product education either competitor does. |
| **Hard published numbers** | PDP | "1572 spiral dots", "girth 53mm ±2mm". Concrete and checkable. Baesafe has equivalents in `brand/catalogue.json` — use them. |
| **Benefit-led category taxonomy** | `/products` | "Long Lasting", "Super Thin" is how people shop. Better than Durex's flat 217-item list. |
| **Two-tone tagline device** | `/products` | Black line + red emphasis word. Cheap typographic hook per category. |
| **Named content hub** | `/talk-sex` | "Your Pleasurepedia" / "Ask the Sexologist" — a destination, not a /blog. |
| **"Ask your own question" box** | `/talk-sex` | Anonymous, serves the too-embarrassed-to-ask problem, captures intent + email. |
| **Category filters on Q&A** | `/talk-sex` | Preventing STD/STI · Safe Sex · Pregnancy · Pleasure — real intent split. |
| **Content as the acquisition channel** | whole site | 3 of 4 nav items are content. They reached the same conclusion as `PLAN.md` §1.2 independently. |

## Avoid these

**Selling nothing from your own site.** The entire strategic error Baesafe is fixing.

**Zero customer voice.** No reviews, no ratings, no testimonials anywhere on the site.
Social proof is entirely "16 sold per second" — scale, not satisfaction.

**No discretion messaging at all.** No packaging, delivery or privacy reassurance. Durex
built a whole strong page on this (see their `05-discreet-delivery.md`); Manforce has
nothing. Baesafe should be closer to Durex here, and go further on billing.

**Authority without evidence.** "Ask the Sexologist" never names a sexologist. No bylines,
credentials, dates or citations. A low bar to clear.

**Scroll-animation with no fallback.** Large blank regions when triggers don't fire.
On a slow Indian mobile connection the homepage is substantially broken.

**An unmaintained site.** Footer reads © 2023 on a page citing Dec 2025 data.

**No variant/pack-size selector** — each pack is a separate page or absent entirely.

## The strategic opening — and it is large

Manforce's copy is addressed, without exception, to a man about a woman:

> "Tease **her** senses" · "ignite **her** senses" · "Make **her** High in your love" ·
> "#Make **her** feel like a **Queen**"

Female models are shot as the object of the frame. No couple is shown as co-deciding.
No woman is ever addressed as the buyer. Even the word *queen* is something **he** makes
**her** feel.

Set that against Baesafe's own brand book, which lists **"Bro-coded"** and **"Male gaze
only"** as things the brand must never be — and then names its female positioning
**"Queens Carry"**:

> **Manforce:** "#Make her feel like a queen." — *he acts, she receives*
> **Baesafe:** "Queens don't wait. Queens carry." — *she acts*

This is not a copywriting difference. It is the market position. The volume leader has
left the entire female and couple-decision audience unaddressed, and Baesafe's identity
system is already built to occupy it.

## Combined competitive picture

| | Durex India | Manforce | **Baesafe opportunity** |
|---|---|---|---|
| Sells online | ✅ Shopify | ❌ none | ✅ own storefront |
| Prices shown | ✅ discount-led | ❌ none | ✅ value-led, not discount-led |
| Product specs | ❌ none | ✅ good diagrams | ✅ specs + diagrams |
| Safety disclosure | ❌ none | ⚠️ ISO only | ✅ benzocaine + 5X tests |
| Reviews | ⚠️ looks seeded | ❌ none | ✅ verified-purchase only |
| Discretion | ✅ strong page | ❌ none | ✅ page + PDP + **billing** |
| Education hub | ❌ generic blog | ✅ named hub | ✅ 5 branded pillars |
| Bundles / subscription | ❌ none | ❌ none | ✅ kit, BYO box, subscribe |
| Female / couple framing | ⚠️ neutral, distant | ❌ male gaze | ✅ **Queens Carry** |

Neither competitor does more than half of what's specified in `PLAN.md`. The gaps are
consistent and they overlap — which is the strongest argument yet for building the site
as scoped rather than trimming it.
