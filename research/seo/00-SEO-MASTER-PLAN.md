# Baesafe — SEO master plan

Synthesis of six parallel research streams (`01`–`06` in this folder), 2 Aug 2026.
Read this first; the numbered files hold the evidence.

---

## The strategic picture in five sentences

1. **Organic is not a channel here — it is the channel.** Google Shopping largely
   disallows the category and ad formats are heavily restricted, so SEO + Instagram +
   owned lists is the entire acquisition surface.
2. **But the money keywords are unwinnable.** Amazon, 1mg, PharmEasy and Flipkart own
   "buy condoms online" and every comparison term. A zero-authority 3-month-old domain
   has no path there. **Abandon transactional SEO deliberately** and put the whole
   content budget into informational queries.
3. **This is YMYL health content**, held to Google's strictest E-E-A-T bar. Anonymous
   articles will not rank. This is the binding constraint on everything.
4. **The biggest single win isn't on baesafe.in at all — it's Amazon**, where the brand
   is currently invisible for its own name.
5. **The technical bar in this category is embarrassingly low.** A competent Next.js
   build beats every competitor on Core Web Vitals and structured data without heroics.

---

## P0 — do before or at launch

| # | Action | Why | Source |
|---|---|---|---|
| 1 | **Change the Instagram bio CTA** from "search Amazon for Baesafe Condoms" to a direct product link | "baesafe" on Amazon returns a *pepper spray brand*; the bio currently routes 85.7K followers to competitors. **Same-day, zero-cost, no dependency.** | 02, 05 |
| 2 | **Apply for Amazon Brand Registry** (free, needs trademark) + build a Storefront | Gives Amazon a canonical brand object to resolve the query against. Highest-ROI item in the plan. | 05 |
| 3 | **Fix Amazon backend keywords + title structure** | The brand-term failure is a disambiguation gap, not an algorithm mystery | 05 |
| 4 | **Age gate as a non-blocking overlay** on fully-rendered SSR HTML — never a redirect, never conditional server rendering | A badly-built gate can silently de-index the whole site. Verify with URL Inspection + UA-spoofed `curl` diff before launch. | 01, 06 |
| 5 | **Replace the `@import` Google Fonts** in `theme.css` with `next/font/google` | Render-blocking + third-party hop on a ~90% mobile, slow-connection base | 06 |
| 6 | **Spike `@opennextjs/cloudflare` on Next 16** and confirm ISR + `revalidatePath` | `next-on-pages` is deprecated; Next 16 middleware friction is an open issue. The PDP rendering strategy depends on this. | 06 |
| 7 | **Separate indexable URL per pack size** (3ct and 10ct), differentiated content | Different purchase intents; collapsing them throws away the long-tail surface a new domain needs | 04 |
| 8 | **Ship Product, Offer, BreadcrumbList, Organization, WebSite+SearchAction** JSON-LD, server-rendered | Table stakes; several competitors don't have it | 04 |
| 9 | **Do NOT ship AggregateRating/Review markup** | Google bars self-serving reviews; needs ~10+ genuine verified reviews per SKU first | 04 |
| 10 | **Recruit one credentialed medical reviewer** with a named, checkable byline | The entry ticket for YMYL health content. Not optional. | 03 |
| 11 | **Test Merchant Center** with real products in week 1 | Policy on condoms specifically could not be confirmed from public docs — restrictions name "adult merchandise"/sex toys, not condoms. **Test, don't assume.** | 04 |
| 12 | **Search Console + Bing Webmaster Tools** on day 1, sitemap submitted | Free, and the only measurement you'll have | 06 |

## P1 — first 90 days

- **Build `/learn` as a hub-and-spoke** on the five brand pillars, starting with the five
  crisis-tier briefs the entire category ignores: emergency contraception, condom
  failure, benzocaine safety, latex allergy, STI basics. (03)
- **Queens Carry hub** — see the strategic caveat below. (02, 03)
- **Hinglish content** — genuinely underserved, and native to the brand voice. (02)
- **Digital PR on real facts**: "India's 1st Candy Box Condoms", female-first positioning,
  free disposal bag (Sirona *sells* one separately). Pitch YourStory/Inc42/women's
  lifestyle. (05)
- **Core Web Vitals as a competitive weapon** — Durex mobile Best Practices scored
  **0/100** with CLS 0.19; Bold Care CLS **0.51** (Google's "poor" threshold is >0.25).
  A lean Next.js build wins here by default. (01)

## P2 — after authority exists

Comparison/commercial-investigation content, regional languages beyond Hindi, and
revisiting transactional terms only once domain authority is real.

---

## Four findings that changed the plan

**1. FAQPage schema is dead.** Google removed the expandable-FAQ SERP feature on
7 May 2026. `PLAN.md` §4.2 recommended it — now corrected. Keep FAQ *content* for users
and AI citations; stop budgeting it as SERP real estate.

**2. Nobody age-gates.** Durex and Bold Care were verified in-browser: full content,
instantly, no blocking modal, no verification cookie. This dissolves the §4.1 tension —
match the leaders with a non-blocking, cookie-remembered overlay that never delays first
paint or shows crawlers different HTML.

**3. There is no separate "AI strategy" to fund.** Google AI Mode and Perplexity draw
~89–93% of citations from pages already in the organic top 10. GEO is *downstream* of
ordinary SEO. Consequences: `llms.txt` is currently hype (Google says it doesn't use it),
and **allow all AI crawlers** — a zero-authority brand needs discovery far more than it
needs content protection.

**4. "Queens Carry" is a moat, not a traffic driver.** Two agents reached compatible but
differently-weighted conclusions, and the distinction matters for planning:

- The SERP for female-first sexual-health queries in India is genuinely **thin and
  uncontested** — 9 of 10 competitors are male-default. Real content gap. (03)
- But there is **no evidence of high search volume** behind it. (02)

So: build it for differentiation, defensibility and brand — **do not forecast traffic
from it**. Volume has to come from the broader informational bucket. Also flagged:
*"female condom" is a different product* and must not be targeted, or you send traffic
to something Baesafe doesn't sell.

---

## Two cautionary tales from the competitive set

**Bold Care — the #2 site by traffic — ships unedited placeholder text inside live
`FAQPage` JSON-LD** ("Use this text to answer questions…") and has *zero* structured data
on its homepage. Skore, by contrast, has the most complete schema in the set. Ship-and-
forget schema is worse than none.

**`bleuofficial.com` no longer resolves** — DNS is dead on apex and www, while Google
still serves its URLs. Commerce silently moved to `thesirona.com` with no redirect
possible, because DNS itself is gone. Direct evidence of how much equity a domain change
destroys — relevant if `baesafe.in` is ever migrated.

---

## Honest limits of this research

- **No paid SEO tools.** No Ahrefs/Semrush volume data. Every keyword judgement is
  SERP-composition-based and **directional, not measured** — a prioritisation hypothesis,
  not a forecast.
- **No field Core Web Vitals data** (CrUX), only lab Lighthouse runs.
- **Merchant Center policy for condoms is unconfirmed** — requires a real test.
- **Medical reviewer rates (~₹1,500–5,000/article) are a directional planning range**,
  not a quote.
- Manforce could not be re-rendered directly (TLS cert mismatch routing to `*.rediff.com`);
  its analysis leans on the earlier competitor teardown.

---

## The one-line version

Fix Amazon this week, build informational content behind a real medical reviewer, ship a
technically clean site that doesn't de-index itself with its own age gate — and stop
trying to rank for "buy condoms online".
