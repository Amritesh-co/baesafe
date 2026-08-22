# Durex India — Homepage layout

`01-home-desktop.webp` (3376px tall) · `02-home-mobile.webp`

## Section stack, top to bottom

```
┌─ HEADER (87px, sticky) ──────────────────────────────────────┐
│ logo · 7 nav items w/ dropdowns · search field · acct · cart │
│ solid navy #1a2a7a-ish, white text, full-bleed               │
└──────────────────────────────────────────────────────────────┘
┌─ 1. HERO CAROUSEL (580px) ───────────────────────────────────┐
│ LEFT: eyebrow / product name / struck MRP + price / CTA pill │
│ RIGHT: cut-out model holding product, white bg               │
│ 3 slides, pill-shaped dot indicators centred below           │
└──────────────────────────────────────────────────────────────┘
┌─ 2. "BRAND DEALS" (802px) ───────────────────────────────────┐
│ red→purple gradient band, yellow display heading             │
│ Tab row: Condoms(10s) · Condoms(3s) · Lubes · Condoms(4s) ·  │
│          Massagers · Performa…  (horizontally scrollable)    │
│ 4-up product card grid beneath, tab-filtered                 │
└──────────────────────────────────────────────────────────────┘
┌─ 3. CATEGORY RAIL (203px) ───────────────────────────────────┐
│ 8 circular product thumbnails + labels, one row              │
│ Condoms·Lubricants·Massagers·Performance·Accessories·        │
│ Gifting·Games·All Products                                   │
└──────────────────────────────────────────────────────────────┘
┌─ 4. TRUST STRIP (100px) ─────────────────────────────────────┐
│ 4 icon+label: 90+ Years Durex Quality · Discreet Delivery ·  │
│ Free Express Shipping* · Best Price Online                   │
│ light grey band, low visual weight                           │
└──────────────────────────────────────────────────────────────┘
┌─ 5. FULL-BLEED BANNER CAROUSEL (891px) ──────────────────────┐
│ "100% DISCREET DELIVERY" — delivery person + plain box       │
│ huge type, blue gradient, arrows L/R + dots                  │
└──────────────────────────────────────────────────────────────┘
┌─ 6. FOOTER (705px) ──────────────────────────────────────────┐
│ 4 cols: Durex Offerings (accordions) · Useful links ·        │
│         Information · Get in Touch                            │
│ Named grievance officer + phone + email + hours + address    │
│ social row · copyright                                        │
└──────────────────────────────────────────────────────────────┘
```

## Product card anatomy (BRAND DEALS grid)

```
┌─────────────────────────┐
│ [MOST LOVED] ribbon ↖   │  diagonal ribbon, top-left
│                         │
│      pack shot          │  tinted bg matching pack colour
│                         │
│  ★ 4.5 & 1098 reviews   │  rating pill, overlaps image bottom edge
├─────────────────────────┤
│ Super Thin              │  coloured descriptor (varies per product)
│ Durex Air - 10 Condoms  │  product name
│ ₹299 (16% OFF) ₹356     │  price · % off · struck MRP
│ ┌─────────────────────┐ │
│ │    ADD TO CART      │ │  full-width navy pill
│ └─────────────────────┘ │
└─────────────────────────┘
```

Every card sells **discount**: price, percent-off badge, struck MRP. Discounts run
16–36%. Add-to-cart is on the card — no PDP visit required.

## Observations

**Discount-led, not brand-led.** Above the fold is a struck price and a SHOP NOW pill.
The second section is literally titled "Brand Deals". A 90-year-old global brand is
competing on price on its own site.

**Discreet delivery gets a full 891px banner** — bigger than the hero. In this category
that reassurance is the conversion lever, and they've sized it accordingly.
Baesafe's §4.1/§4.6 discretion work is validated by this.

**Trust strip is under-weighted** (100px, grey, easily missed) while the same message
gets a giant banner 200px later. Redundant and poorly sequenced.

**Category rail uses product photos as category icons** — visually noisy, eight nearly
identical foil-pack images. Weak differentiation between "Condoms" and "All Products".

**Homepage never explains the brand.** No story, no education, no point of view. It is
a catalogue front door. That is a real gap for a brand claiming premium positioning —
and the exact space Baesafe's voice and "Queens Carry" positioning can occupy.

**Mobile** collapses to single-column, hamburger nav, horizontally-scrolling tab row and
card carousels. Page gets very long; no sticky add-to-cart on home.
