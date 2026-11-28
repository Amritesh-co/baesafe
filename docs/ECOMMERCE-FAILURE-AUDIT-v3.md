# E-commerce failure audit — Baesafe (v3)

_27 Nov 2026. Third pass over the same 701-item checklist. v1: [ECOMMERCE-FAILURE-AUDIT.md](ECOMMERCE-FAILURE-AUDIT.md) (12-agent audit). v2: [ECOMMERCE-FAILURE-AUDIT-v2.md](ECOMMERCE-FAILURE-AUDIT-v2.md) (after the first fixes). This version adds everything since v2, a review of the new code, and the current open list by owner._

## Current state in one paragraph

The storefront code covers every checklist item it can own; the open risk is now almost entirely **business setup in Shopify and operations**: stock tracking (the only P0 from the checklist), payment gateway, GST/HSN, shipping, legal review and account security. The store is **intentionally offline** (503 maintenance page) and Shopify is password-locked, at your request. All critical invariants hold except "inventory never negative", which needs stock tracking turned on.

## What changed since v2

| Commit / action | Change |
|---|---|
| `dbca2f6` | Cart drawer (+/−, remove, warnings), checkout spinner, `?pack=` URLs, blog timezone, fuzz/property tests in CI, scheduled checkout check |
| `fbe22b0` | Review fix: an expired or checked-out cart blocked Add to Cart for up to 10 days; drawer focus trap |
| `3f16d43`, `8243978` | robots.txt (Content-Signal), sitemap, canonicals, richer schema (ItemList/Product/Offer/FAQPage/BlogPosting, sameAs), llms.txt, Markdown on Accept, Link header, WebMCP tools, MCP server + server card |
| `5b83f57` | Maintenance switch; store taken offline |
| `1e9e603` | docs/OPERATIONS.md runbook; content backup script; outage fallback (last good catalogue) |
| GitHub | main protected; CI check required |
| Hostinger | baesafe.in live on Hostinger DNS with SSL (now behind maintenance) |
| Shopify | Store renamed Baesafe; 4 webhooks on baesafe.in; tax-inclusive pricing confirmed on; storefront password re-enabled |

## How this round was verified

- Unit/fuzz: 7/7 test groups. E2E: 14/14 locally (desktop + mobile), 7/7 against https://baesafe.in before it was taken offline.
- Outage test: production build with Shopify unreachable → found 500s after a webhook, fixed, retested (pages 200 with last good prices, health 503, unknown product 404).
- Live probes (27 Nov, site offline): maintenance 503 on all pages incl. www; /api/health 200; MCP GET 405, 70 KB body 413, unknown tool rejected; Markdown path spoof 404; webhooks 200/401; SSL valid to 23 Feb 2027.

## Trend

| Status | v1 | v2 | v3 |
|---|---|---|---|
| ✅ Shopify | 154 | 154 | 154 |
| ✅ Our code | 100 | 141 | 156 |
| 🟡 Partial | 110 | 87 | 83 |
| 🔴 Code gap | 44 | 27 | 16 |
| 🟠 Settings/process gap | 108 | 107 | 107 |
| ➖ N/A | 185 | 185 | 185 |

| Open | v1 | v2 | v3 |
|---|---|---|---|
| P0 | 4 | 4 | 4 |
| P1 | 75 | 52 | 27 |
| P2 | 183 | 165 | 175 |

This round: **15 fixed**, **22 improved**, **25 now covered by a written procedure** (risk lowered; becomes "done" once practised with real orders).

### Critical invariants (section 29)

| Invariant | Status |
|---|---|
| Inventory never negative | 🟠 Settings/process gap (P0) |
| Payment not charged twice | ✅ Shopify (P2) |
| One checkout not multiple orders | ✅ Shopify |
| Refunds not exceed captured | ✅ Shopify |
| Client-submitted prices never trusted | ✅ Our code (P2) |
| Coupon limits not exceeded | ✅ Shopify (P2) |
| User never accesses another user's orders | ✅ Shopify |
| Purchased product details historically accurate | ✅ Shopify |
| Wallet balance valid under concurrency | ➖ N/A |
| One order not duplicate shipments | 🟠 Settings/process gap (P2) |
| Every completed transaction recoverable | ✅ Shopify (P2) |

## New findings in this round

| Finding | Risk | Detail | Fix |
|---|---|---|---|
| Store intentionally offline | P0 (launch) | baesafe.in serves a 503 "back soon" page (proxy.js SITE_OFFLINE = true) and the Shopify storefront is password-protected, at your request. | At launch: SITE_OFFLINE = false + deploy; Shopify → Online Store → Preferences → Private mode off. |
| API reachable while the store is offline | P2 | /api/mcp and /api/markdown answer during maintenance (verified), exposing the public catalogue and prices while pages say "back soon". Webhooks and health need /api, these two do not. | If maintenance should hide everything, make the two routes return 503 when SITE_OFFLINE is true. |
| CDN may hide the Markdown version | P2 | The homepage HTML is cached by Hostinger's CDN by URL. If the CDN ignores Vary: Accept, an agent asking for text/markdown may get the cached HTML. | After launch: curl -H "Accept: text/markdown" https://baesafe.in/ and check the Content-Type; if HTML, bypass the CDN for that header or link agents to /llms.txt (already in the Link header). |
| No last-good catalogue right after a deploy | P2 | The outage fallback file is written on the first successful runtime fetch, not at build. In the window between a deploy and that first fetch, an outage plus a webhook would still give 500s. | Also write the file at build time (small change). |
| MCP endpoint has no rate limit | P2 | POST /api/mcp is public and unauthenticated (read-only, 64 KB body cap, served from the cached catalogue, so cheap). | Watch logs after launch; add a per-IP limit if abused. |
| Expired/checked-out cart blocked adding (found reviewing dbca2f6) | was P1 | Shopify returns "cart does not exist" with an unrelated empty cart; code kept the dead cookie. | **Fixed** in fbe22b0, E2E test added. |
| Webhook during Shopify outage → 500 pages (found by outage test) | was P1 | `expire: 0` forces a blocking refresh that fails during an outage. | **Fixed** in 1e9e603 (last good catalogue), retested. |

## Still open — P0 (4)

| § | Item | Owner | Status | Note | Fix |
|---|---|---|---|---|---|
| 2 | Overselling products | You (Shopify / ops / legal) | 🟠 Settings/process gap | Live Storefront query confirms every variant returns availableForSale=true/currentlyNotInStock=false and quantityAvailable is access-denied, so tracking cannot be verified from code; our only stock check is the cached flag (lib/shopify/cart.js:44), so Shopify checkout is the sole guard and only if tracking is on. | Shopify admin: enable Track quantity on all 8 variants, untick 'Continue selling when out of stock', enter real counts; then confirm by setting one test variant to 0 and checking availableForSale flips to false. |
| 2 | Stock not deducted after successful order | You (Shopify / ops / legal) | 🟠 Settings/process gap | Deduction happens entirely in Shopify on order creation and only for tracked variants; tracking status is unverifiable with our token (quantityAvailable denied), so this is a config verification, not code. | Turn on Track quantity, place one COD/test order once a gateway or manual payment is enabled, and confirm the variant count drops in Shopify admin. |
| 24 | Inconsistent inventory totals | You (Shopify / ops / legal) | 🟠 Settings/process gap | Confirmed (known fact): BS-COMBOBOX and BS-COMBO-33 have stock independent of the single packs, and Track quantity is unverified. Physical stock can be oversold. | Turn on Track quantity, turn off 'Continue selling when out of stock' on every variant, and link combos to their components with Shopify Bundles or set combo stock manually. |
| 29 | Inventory never negative | You (Shopify / ops / legal) | 🟠 Settings/process gap | Confirmed: enforcement depends on Shopify's Track quantity and oversell settings (unverified), combo stock is independent, and cart.js:44 checks cached availability only. | Verify Track quantity on and 'Continue selling' off for all variants, and link or reconcile combo stock with the singles. |

## Still open — P1 (27)

| § | Item | Owner | Status | Note | Fix |
|---|---|---|---|---|---|
| 1 | Double booking of inventory | You (Shopify / ops / legal) | 🟠 Settings/process gap | Shopify decrements stock at order creation and blocks oversell only if Track quantity is on and Continue selling is off. A read-only query shows all 8 variants with availableForSale=true and currentlyNotInStock=false, which is consistent with either tracked-in-stock or untracked, so it is still unverified. Combo SKUs (BS-COMBOBOX, BS-COMBO-33) do not decrement the single-pack stock. | In Shopify admin, turn on Track quantity and turn off Continue selling when out of stock for every variant. Either stock combos as separate physical kits, or use Shopify Bundles so components decrement. |
| 1 | Concurrent inventory reservation | You (Shopify / ops / legal) | 🟠 Settings/process gap | Our code reserves nothing, by design. Shopify does not reserve stock at cart; it checks and decrements at checkout completion, and only when inventory is tracked, which is unverified because the token lacks inventory scope. | Verify Track quantity is on and Continue selling is off for all variants in Shopify admin, then test-buy the last unit from two sessions. |
| 3 | Out-of-stock items remaining in cart | You (Shopify / ops / legal) | 🟠 Settings/process gap | Shopify checkout blocks or removes out-of-stock lines only when stock is tracked (unverified). Separately, CART_CREATE and CART_LINES_ADD (queries.js:82-99) do not request `warnings`, so Shopify's MERCHANDISE_OUT_OF_STOCK and NOT_ENOUGH_STOCK signals are dropped. That part is a small code gap. | Turn on Track quantity and deny overselling. Add `warnings { code message target }` to both mutations and map non-empty warnings to an error or 'Only N left' state in cart.js. |
| 4 | Product becomes unavailable during checkout | You (Shopify / ops / legal) | 🟠 Settings/process gap | Shopify's hosted checkout re-validates stock at completion, but only for tracked inventory with Continue selling off. That setting is unverified, since availableForSale and currentlyNotInStock cannot distinguish untracked from in-stock. | Enable Track quantity and deny overselling, then test by setting a variant to 0 while a checkout is open. |
| 4 | Inventory reservation failure | You (Shopify / ops / legal) | 🟠 Settings/process gap | Shopify does not reserve at cart or checkout start; it decrements at order creation if tracked. This depends on Track quantity (unverified), and combo SKUs are stocked independently of the single packs they contain. | Enable tracking and deny overselling. Reconcile combo stock with physical kits or use Shopify Bundles. |
| 4 | Payment initialization failure | You (Shopify / ops / legal) | 🟠 Settings/process gap | No payment gateway or COD is enabled yet, so Shopify checkout cannot complete an order. It is purely a Shopify Settings > Payments item and a launch blocker; our code never touches payment. | Activate Razorpay or PayU (or Shopify Payments if eligible) and/or a manual COD method, then place and refund one live test order. |
| 2 | Negative inventory | You (Shopify / ops / legal) | 🟠 Settings/process gap | Our code stores no inventory; negative counts only arise in Shopify when tracking is on with 'continue selling' enabled (or via manual/order edits), so it is the same root setting as overselling and a symptom rather than a separate P0. | Same settings as overselling (continue selling off); add a weekly check of Products > Inventory sorted by Available ascending. |
| 2 | Incorrect stock calculation | You (Shopify / ops / legal) | 🟠 Settings/process gap | Live data confirms honeymoon-kit (BS-COMBOBOX) and variety-combo (BS-COMBO-33) are single-variant products with their own SKUs, so selling a combo never decrements BS-*-P03 stock if combos are assembled from singles on demand. | Decide the business rule: either stock combos as pre-packed units with their own counts, or use Shopify Bundles so component inventory is decremented; no code change needed. |
| 5 | Payment gateway unavailable | You (Shopify / ops / legal) | 🟠 Settings/process gap | No gateway is connected yet (known fact), so checkout cannot take payment, and components/home/TrustStrip.jsx:15 already advertises 'Cash on Delivery'. Caveat on the evidence: Storefront paymentSettings.acceptedCardBrands/supportedDigitalWallets (re-verified: both []) mostly reflect Shopify Payments, so they do not prove anything about a third-party gateway or COD. This is a launch blocker, not a money-loss item. | Connect Razorpay/PayU/Cashfree and enable COD under Shopify Settings > Payments. Place one test-mode order per method, and remove or hide the COD ticker item until COD is actually live. |
| 5 | Fraudulent payment attempts | You (Shopify / ops / legal) | 🟡 Partial | For prepaid orders, Shopify fraud analysis plus gateway 3DS/UPI PIN cover this. The COD guardrails in the plan (phone OTP and a value cap, docs/PLAN.md:28) are not native to Shopify's manual COD method, and our code cannot touch checkout. | Before COD goes live, install a COD OTP-verification app and hide COD above a cart value using a payment customization app or Function. |
| 5 | Payment provider account suspension | You (Shopify / ops / legal) | 🟠 Settings/process gap | Indian gateways review sexual-wellness merchants by category, and the catalogue invites a 'toys' tag (lib/shopify/catalogue.js:27). Without written approval, a gateway can freeze settlements, and our code plays no part. | Get written category approval during gateway KYC, keep a second gateway ready, and keep COD as the fallback. |
| 8 | Flash sale oversubscription | You (Shopify / ops / legal) | 🟠 Settings/process gap | Shopify blocks overselling at checkout completion only if 'Track quantity' is on and 'Continue selling' is off. Both are the defaults for new products, and currentlyNotInStock=false on every variant (re-verified), but the token cannot read inventory to confirm tracking. No flash sales are planned, so P1 until verified, not P0. | Spend 5 minutes in admin confirming Track quantity is on and Continue selling is off for all 8 variants, combos included. Escalate to P0 if tracking is off. |
| 17 | Invalid shipping address | You (Shopify / ops / legal) | 🟡 Partial | Shopify checkout validates address fields and the format of Indian PIN codes, but nothing checks courier serviceability, which lib/legal.js:186 hints at ('may be subject to serviceability checks'). An unserviceable PIN code still produces a paid order. | Use a shipping app (Shiprocket) or pincode-serviceability app at checkout, or cancel and refund unserviceable orders under an SOP. |
| 17 | Incorrect shipping fee | You (Shopify / ops / legal) | 🟠 Settings/process gap | Rates live only in Settings > Shipping and delivery and have not been verified. The site shows no fee anywhere, and shippingPolicy is null (re-verified). | Set the India zone rates and any free-shipping threshold, and publish the shipping policy in Settings > Policies. |
| 26 | Product becomes unavailable after payment | You (Shopify / ops / legal) | 🟠 Settings/process gap | Oversell depends on the Track quantity and Continue selling settings, which cannot be read but are safe by default (currentlyNotInStock=false on every variant, re-verified). The combo SKUs keeping separate stock from the singles is a real but small-volume risk, so it means a refund rather than lost money: P1 until verified. | Verify inventory tracking on all variants, and model the combos as Shopify Bundles or count them as separately packed units. Escalate to P0 if tracking turns out to be off. |
| 26 | Customer orders more than available stock | You (Shopify / ops / legal) | 🟠 Settings/process gap | Shopify enforces stock at checkout completion whatever the cart quantity, so the unvalidated quantity in lib/shopify/cart.js:36,46 does not add oversell risk. What matters is the unverified Track quantity setting, and quantityRule.maximum is null (re-verified). | Verify Track quantity is on with Continue selling off. Optionally set a per-order maximum and clamp the quantity on the server. |
| 13 | MFA bypass | You (Shopify / ops / legal) | 🟠 Settings/process gap | Our site has no login, so MFA only matters on the Shopify admin, the Hostinger hPanel (which holds the env secrets) and the GitHub account that auto-deploys main (docs/DEPLOY-HOSTINGER.md:55). None of these can be checked from the repo. | Turn on 2-step authentication for the Shopify owner and every staff account. Turn on 2FA for Hostinger and for the GitHub account and organisation that owns the repo. |
| 13 | Account takeover | You (Shopify / ops / legal) | 🟠 Settings/process gap | Customer accounts are hosted by Shopify. The real takeover risk is the Shopify owner, Hostinger or GitHub account: a push to main auto-deploys (docs/DEPLOY-HOSTINGER.md:55), so a GitHub takeover can ship code that exfiltrates the Storefront token or changes the checkout link. This overlaps with the MFA item. | Enforce 2FA on all three accounts. Add GitHub branch protection on main (PR required, no force-push). Rotate the Storefront private token and webhook secret if any account is ever suspected compromised. |
| 23 | User data deletion and retention conflicts | You (Shopify / ops / legal) | 🟠 Settings/process gap | Retention/erasure procedure drafted (OPERATIONS.md → Customer data). Needs legal review (DPDP Act) and policies published in Shopify. | After counsel review, publish the privacy and refund policies in Shopify Settings > Policies so checkout links to them, and keep /legal consistent. Document retention (about 8 years for GST invoices) and handle erasure requests through Shopify's 'Erase personal data'. |
| 19 | Traffic spikes | Code | 🟡 Partial | ISR HTML is cheap to serve, but a single process on 1 CPU also serves on-demand sharp optimisation and 129 MB of MP4s in public/videos. Whether hcdn caches /_next/static, images or video is unverified, and influencer campaigns make spikes likely. | Confirm hcdn caching with response headers after the cutover. Move videos to Shopify Files through the home_video metaobjects, and set unoptimized or a Shopify loader for cdn.shopify.com images. |
| 21 | Server crash | You (Shopify / ops / legal) | 🟠 Settings/process gap | The repo has no supervisor, and Hostinger's restart behaviour for `next start` is unverified. There is no uptime monitor. | Confirm auto-restart with Hostinger support or hPanel, and add an external uptime monitor with phone or email alerts. |
| 21 | Auto-recovery failure | You (Shopify / ops / legal) | 🟠 Settings/process gap | Whether Hostinger restarts the process after a crash or LVE OOM kill is unknown. This duplicates 'Server crash'. | Confirm Hostinger's restart policy and add uptime alerts. |
| 21 | Resource quota exhaustion | You (Shopify / ops / legal) | 🟡 Partial | The on-host build (2 GB heap) may run in the same 3 GB LVE as the live process, risking an OOM kill during deploys. On-box sharp and video serving share the same quota. | Cap the runtime heap, offload images and videos, deploy off-peak, and watch hPanel limit-hit counters. |
| 22 | Missing alerts | You (Shopify / ops / legal) | 🟠 Settings/process gap | /api/health is live and returns 503 when Shopify is down; uptime monitor + alerts not yet set up (yours, free account). | Set up an uptime monitor on /api/health, error-tracker alerts on [shopify] errors, and a scheduled check:checkout run. |
| 25 | Payment provider downtime | You (Shopify / ops / legal) | 🟠 Settings/process gap | Payment runs on Shopify's hosted checkout, which we don't touch, but no gateway is connected yet. COD would be the only fallback. | In Shopify Settings, then Payments, connect Razorpay or PayU plus COD (Manual payment), and test with the gateway's test mode before launch. |
| 25 | Vendor account suspension | You (Shopify / ops / legal) | 🟠 Settings/process gap | Store renamed Baesafe. Shopify plan/billing status still unconfirmed (yours). | Confirm the paid Shopify plan and billing, finish store setup and policies, turn on Hostinger auto-renew, and add health alerts. |
| 12 | Invoice generation failure | You (Shopify / ops / legal) | 🟠 Settings/process gap | No code generates invoices, and Shopify's default order notifications are not GST tax invoices (no GSTIN or HSN). This is a compliance and ops gap. | Install a GST invoice app in Shopify and set the legal name, address, GSTIN and HSN codes. |

Open items by owner (all risks): You (Shopify / ops / legal): 188 · Code: 18. Code-owned P2s are low-impact (rare two-tab cart race, CDN lag, image/video offload, tests not yet worth adding).

## Fixed this round (15)

| § | Item | Was | How |
|---|---|---|---|
| 3 | Duplicate cart items | 🔴 Code gap P1 | Cart drawer (dbca2f6): lines with pack, price, quantity; +/− and remove via cartLinesUpdate/Remove; E2E tested. |
| 15 | Browser back-button issues | 🟡 Partial P2 | ?pack=N selects the pack on load and selecting a pack updates the URL (dbca2f6). |
| 7 | Product search indexing delay | 🔴 Code gap P2 | robots.txt (with Sitemap line) and sitemap.xml (25 URLs, live from the catalogue) published (3f16d43, 8243978). |
| 7 | SEO URL conflicts | 🔴 Code gap P2 | ?pack= now read by the page; canonical link on every page type (8243978). |
| 14 | Shopify-Storefront-Buyer-IP spoofing / server action rate limiting | 🔴 Code gap P2 | Hostinger CDN confirmed to send x-real-ip (27 Nov); buyerIp() reads it first; cf-connecting-ip not trusted. |
| 10 | Slow network | 🟡 Partial P2 | "Preparing checkout…" spinner on the drawer checkout button; bag shows loading state. |
| 10 | Rate limit exhaustion | 🟡 Partial P2 | Same as buyer-IP item: per-shopper throttling uses the CDN-set x-real-ip. |
| 21 | Backup failure | 🟡 Partial P2 | npm run backup:content (products, metaobjects, blog posts) + monthly Shopify CSV export procedure. |
| 9 | Incorrect timezone handling | 🔴 Code gap P2 | Blog dates formatted in Asia/Kolkata (dbca2f6). |
| 24 | Incorrect timezone conversion | 🔴 Code gap P2 | As above. |
| 24 | UTC/local time mismatch | 🔴 Code gap P2 | As above. |
| 27 | Backpressure failure | 🔴 Code gap P2 | Same as buyer-IP item. |
| 28 | Fault injection | 🔴 Code gap P2 | Fault-injection test 26 Nov: production build with Shopify unreachable. Found a 500-on-webhook gap and fixed it (last good catalogue). |
| 28 | Fuzz | 🔴 Code gap P2 | npm test: seeded fuzz/property tests (~15k inputs) for quantity validation, pack parsing, JSON-LD escaping, availability. Run in CI. |
| 28 | Recovery | 🔴 Code gap P2 | Recovery verified in the same test: pages serve last good data; Shopify returning restores live data on the next regeneration. |

## Improved this round (22)

| § | Item | Risk | Now |
|---|---|---|---|
| 1 | Stale reads | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |
| 3 | Duplicate cart creation | P2 → P2 | Unchanged: two tabs creating a first cart at once can orphan one (rare). The dead-cart fix (fbe22b0) means a stale cookie never blocks adding. |
| 3 | Stale product information | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |
| 4 | Tax calculation mismatch | P1 → P2 | "Include sales tax in product price" confirmed ON in Shopify (27 Nov), matching "MRP inclusive of all taxes". GSTIN and HSN codes still to add (yours). |
| 2 | Inventory synchronization delays | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |
| 20 | Stale cache | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |
| 20 | Cache invalidation failure | P2 → P2 | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). |
| 20 | CDN serving outdated content | P1 → P2 | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). |
| 5 | Incorrect tax-inclusive payment | P1 → P2 | As above: tax-inclusive pricing is on. |
| 6 | Order notification failure | P1 → P2 | Store renamed "My Store" → "Baesafe". Sender email and branded templates still to set (yours). |
| 8 | Tax and discount ordering errors | P1 → P2 | As above. |
| 10 | Breaking API changes | P2 → P2 | check-checkout committed and scheduled every 6 h in GitHub Actions; needs 3 repo secrets (yours) to run. |
| 19 | CDN cache invalidation failure | P1 → P2 | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). |
| 21 | Deployment failure | P2 → P2 | main is protected: CI "build" check required, no force-push/deletion. Hostinger still builds main on every push; CI catches failures but does not block that deploy. |
| 22 | Missing alerts | P1 → P1 | /api/health is live and returns 503 when Shopify is down; uptime monitor + alerts not yet set up (yours, free account). |
| 25 | Vendor account suspension | P1 → P1 | Store renamed Baesafe. Shopify plan/billing status still unconfirmed (yours). |
| 9 | Data inconsistency | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |
| 11 | Eventual consistency issues | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |
| 11 | Inconsistent distributed cache | P1 → P2 | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). |
| 12 | Email delivery failure | P1 → P2 | Store renamed Baesafe. Sender email on baesafe.in + SPF/DKIM still to set (yours). |
| 24 | Stale read replicas | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |
| 27 | Asynchronous communication consistency | P2 → P2 | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. |

## Now covered by a written procedure (25)

| § | Item | Risk | Note |
|---|---|---|---|
| 6 | Partial fulfilment | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Combo stock decision still yours (P0 inventory item). |
| 6 | Order stuck in processing | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Daily unfulfilled-orders check. |
| 6 | Order stuck in payment pending | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. COD remittance reconciliation, weekly. |
| 6 | Order stuck in shipment pending | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Manual fulfilment + fallback courier until a shipping app is connected. |
| 17 | Shipment creation failure | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Manual AWB booking; tracking entered on fulfilment. |
| 17 | Duplicate shipment creation | P2 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Ship only from Unfulfilled; fulfil before handover. |
| 17 | Lost shipment | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 17 | Damaged shipment | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 17 | Delivery failure | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 17 | Cash-on-delivery reconciliation failure | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 18 | Duplicate return request | P2 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 18 | Return after allowed period | P2 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 18 | Return of non-returnable product | P2 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 18 | Refund without successful payment | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. COD refunds only after remittance, logged with UTR. |
| 18 | Inventory not restored after return | P2 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 18 | Inventory restored before returned item inspection | P2 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. |
| 18 | Cancellation after dispatch | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Policy text still says cancellation refunds are "automatic"; SOP says always tick Refund. Reword at legal review. |
| 18 | Refund reconciliation failure | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Refund log with UTR. |
| 26 | Customer places multiple identical orders | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Same-phone same-day duplicate check before shipping. |
| 26 | Customer receives delivery but claims non-delivery | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Get courier POD before refunding. |
| 26 | Product is recalled after purchase | P1 → P2 | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Batch number recorded as an order note on fulfilment. |
| 23 | User data deletion and retention conflicts | P1 → P1 | Retention/erasure procedure drafted (OPERATIONS.md → Customer data). Needs legal review (DPDP Act) and policies published in Shopify. |
| 21 | Disaster recovery failure | P2 → P2 | Disaster recovery runbook in OPERATIONS.md (site down, bad deploy, leaked token, domain, rebuild from nothing). Not rehearsed. |
| 9 | Restore failure | P2 → P2 | Restore steps documented; content backup JSON + product CSV. CSV restore into a dev store not yet tested (yours). |
| 28 | Disaster recovery testing | P1 → P2 | DR runbook written; a full redeploy-from-GitHub rehearsal not yet done. |

## Full checklist (current status)

_Change column: what moved in v2 or v3._

### 1. Concurrency & Race Conditions

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Race conditions | 🟡 Partial | P2 |  | Confirmed. Within one tab, useCart.js:43 (inFlight ref) and Next's serial dispatch block double adds. Across two tabs with no bs_cart cookie, both run cartCreate (cart.js:57-59) and the last Set-Cookie (cart.js:65) wins, which orphans a 1-item cart. This needs near-simultaneous first adds in two tabs, so it is rare. | Accept it. Optionally, after a cartCreate, re-read the cookie and if another cart id has appeared, run cartLinesAdd on that cart instead. |
| TOCTOU | ✅ Our code | none | v2 fixed | Add/lines-add now read Shopify `warnings`, so a stale "in stock" flag can no longer report "Added" (lib/shopify/cart.js stockProblem). Final stock check stays with Shopify. | Done |
| Lost updates | ✅ Our code | none | v2 fixed | A real cartLinesAdd error now returns the error and keeps the cart; only a cart Shopify no longer knows (null cart, no errors) is replaced (lib/shopify/cart.js). | Done |
| Dirty reads | ➖ N/A | none |  | No database or transactions on our server. | None. |
| Non-repeatable reads | ➖ N/A | none |  | No database. Catalogue reads are cached snapshots. | None. |
| Phantom reads | ➖ N/A | none |  | No database queries with ranges or isolation levels. | None. |
| Write-write conflicts | ✅ Shopify | none |  | The only write is to cart lines, which Shopify applies atomically per mutation. Our server stores only the cart id cookie. | None. |
| Read-write conflicts | ➖ N/A | none |  | No shared mutable store on our server. | None. |
| Double spending | ✅ Shopify | none |  | Payment happens only on Shopify hosted checkout. Our code never touches money (cart.js:18-20). | None on our side. |
| Double booking of inventory | 🟠 Settings/process gap | P1 |  | Shopify decrements stock at order creation and blocks oversell only if Track quantity is on and Continue selling is off. A read-only query shows all 8 variants with availableForSale=true and currentlyNotInStock=false, which is consistent with either tracked-in-stock or untracked, so it is still unverified. Combo SKUs (BS-COMBOBOX, BS-COMBO-33) do not decrement the single-pack stock. | In Shopify admin, turn on Track quantity and turn off Continue selling when out of stock for every variant. Either stock combos as separate physical kits, or use Shopify Bundles so components decrement. |
| Concurrent cart updates | 🟡 Partial | P2 |  | Each Shopify cart mutation is atomic server-side, and per-tab serialization holds (useCart.js:43-44). The only gap is the cross-tab first-add cookie race (cart.js:57-65). | Same as Race conditions: accept it, or re-check the cookie after cartCreate. |
| Concurrent order creation | ✅ Shopify | none |  | Orders are created only by Shopify checkout. We have no order code. | None. |
| Concurrent coupon redemption | ✅ Shopify | none |  | Discount codes are applied and usage-limited inside Shopify checkout. The site has no coupon code. | Set usage limits on discounts in Shopify admin. |
| Concurrent refund requests | ✅ Shopify | none |  | Refunds happen only in Shopify admin. | None. |
| Concurrent inventory reservation | 🟠 Settings/process gap | P1 |  | Our code reserves nothing, by design. Shopify does not reserve stock at cart; it checks and decrements at checkout completion, and only when inventory is tracked, which is unverified because the token lacks inventory scope. | Verify Track quantity is on and Continue selling is off for all variants in Shopify admin, then test-buy the last unit from two sessions. |
| Concurrent product updates | ✅ Our code | none |  | Edits happen in Shopify admin. The webhook only calls revalidateTag (route.js:46), which is idempotent and safe to run concurrently. | None. |
| Concurrent user account updates | ➖ N/A | none |  | No user accounts on our site. | None. |
| Deadlocks | ➖ N/A | none |  | No locks and no database. | None. |
| Livelocks | ➖ N/A | none |  | No retry loops or locks in our code. | None. |
| Starvation | ➖ N/A | none |  | No scheduler, queue or lock fairness concerns. | None. |
| Lock contention | ➖ N/A | none |  | No locks. | None. |
| Lock escalation | ➖ N/A | none |  | No database. | None. |
| Optimistic locking conflicts | ➖ N/A | none |  | No versioned records. | None. |
| Pessimistic locking bottlenecks | ➖ N/A | none |  | No locks. | None. |
| Stale reads | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | Repoint the 4 webhooks to https://baesafe.in/api/shopify/revalidate. For products/* and inventory_levels/* use revalidateTag(tag, { expire: 0 }) so the next request is fresh. Confirm hcdn does not cache HTML longer than s-maxage, or purge it on deploy. |
| Non-atomic operations | 🟡 Partial | P2 |  | It is real but needs Shopify to take more than 8s (client.js:42) after it has already applied the mutation. The action then returns 'unavailable' (cart.js:73-75), the button shows 'Try again' (useCart.js:57), and a retry adds a second unit. Shopify shows the quantity at checkout, so it is visible rather than silent, but with no cart editor it cannot easily be undone. That makes it P2, not P1. | In the catch block of addToCart, if a cartId existed, run CART_QUERY and compare totalQuantity before returning 'unavailable'. The real fix is a cart editor (see Duplicate cart items). |
| Check-then-act vulnerabilities | ✅ Our code | none | v2 fixed | Pre-check is UX only and is now backed by Shopify cart warnings. | Done |
| Race conditions in distributed locks | ➖ N/A | none |  | No distributed locks. | None. |
| Duplicate processing by concurrent workers | ✅ Our code | none |  | No workers. A duplicate webhook delivery only repeats revalidateTag (route.js:46), which is idempotent. | None. |

### 2. Inventory Management Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Overselling products | 🟠 Settings/process gap | P0 |  | Live Storefront query confirms every variant returns availableForSale=true/currentlyNotInStock=false and quantityAvailable is access-denied, so tracking cannot be verified from code; our only stock check is the cached flag (lib/shopify/cart.js:44), so Shopify checkout is the sole guard and only if tracking is on. | Shopify admin: enable Track quantity on all 8 variants, untick 'Continue selling when out of stock', enter real counts; then confirm by setting one test variant to 0 and checking availableForSale flips to false. |
| Negative inventory | 🟠 Settings/process gap | P1 |  | Our code stores no inventory; negative counts only arise in Shopify when tracking is on with 'continue selling' enabled (or via manual/order edits), so it is the same root setting as overselling and a symptom rather than a separate P0. | Same settings as overselling (continue selling off); add a weekly check of Products > Inventory sorted by Available ascending. |
| Incorrect stock calculation | 🟠 Settings/process gap | P1 |  | Live data confirms honeymoon-kit (BS-COMBOBOX) and variety-combo (BS-COMBO-33) are single-variant products with their own SKUs, so selling a combo never decrements BS-*-P03 stock if combos are assembled from singles on demand. | Decide the business rule: either stock combos as pre-packed units with their own counts, or use Shopify Bundles so component inventory is decremented; no code change needed. |
| Inventory reservation failure | ✅ Shopify | none |  | Shopify checks and claims inventory at checkout completion. Our addToCart (lib/shopify/cart.js:36-77) reserves nothing, by design. | None |
| Reservation expiration failure | ✅ Shopify | none |  | No reservations exist in our code. Shopify's checkout handles holds. | None |
| Stock not released after failed payment | ✅ Shopify | P2 |  | With a gateway, Shopify creates the order and decrements stock only after payment succeeds. A planned COD order decrements stock at placement, so a refused or RTO COD order holds stock until it is cancelled. | Make it a process: cancel undelivered or RTO COD orders with 'Restock items' ticked. |
| Stock released twice | ✅ Shopify | none |  | Only Shopify admin restocks, and our code never writes inventory. | None |
| Stock deducted twice | ✅ Shopify | none |  | Shopify decrements once per order. We have no order or inventory writes. | None |
| Stock not deducted after successful order | 🟠 Settings/process gap | P0 |  | Deduction happens entirely in Shopify on order creation and only for tracked variants; tracking status is unverifiable with our token (quantityAvailable denied), so this is a config verification, not code. | Turn on Track quantity, place one COD/test order once a gateway or manual payment is enabled, and confirm the variant count drops in Shopify admin. |
| Concurrent purchase of last item | ✅ Shopify | P1 |  | Shopify checkout checks inventory at completion, so only one buyer gets the last unit. This depends on tracking being on with overselling off. | Confirm the tracking and overselling settings. |
| Inventory synchronization delays | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | For inventory_levels/* and products/* topics call revalidateTag(tag,{expire:0}) (documented for webhooks); separately confirm whether Amazon is FBA (separate stock) or self-ship and, if self-ship, allocate separate quantities. |
| Warehouse stock mismatch | 🟠 Settings/process gap | P2 |  | There is no WMS component in this architecture; physical-vs-Shopify reconciliation is purely a business process at current scale. | Monthly cycle count and Shopify inventory adjustment with a reason; use Shopify locations if stock is held in more than one place. |
| Stale inventory cache | ✅ Our code | none | v2 fixed | Cached availability is now double-checked by Shopify cart warnings on every add. | Done |
| Inventory database replication lag | ➖ N/A | none |  | We have no inventory database. Shopify is the single source. | None |
| Stock update failure during checkout | ✅ Shopify | none |  | Stock is updated inside Shopify's hosted checkout. | None |
| Inventory rollback failure | ✅ Shopify | none |  | Shopify owns checkout and order rollback. We have no rollback code. | None |
| Incorrect inventory restoration after cancellation | 🟠 Settings/process gap | P2 |  | Entirely a Shopify admin action; Shopify's cancel dialog pre-ticks 'Restock items' for unfulfilled orders, so the real exposure is COD RTO of already-fulfilled parcels, which needs a manual return-and-restock step. | SOP: for RTO parcels create a return in Shopify and restock only sealed units; for pre-ship cancellations leave Restock ticked. |
| Incorrect inventory restoration after returns | 🟠 Settings/process gap | P2 |  | Shopify returns make restock an explicit choice; for a hygiene product most returns should not be restocked, so this is a policy decision, not code. | Publish a no-returns-on-opened-packs policy in Shopify Policies and /legal/refunds; restock only sealed, intact units explicitly. |
| Partial stock allocation | ✅ Our code | none | v2 fixed | Cart warnings (MERCHANDISE_NOT_ENOUGH_STOCK) now handled: "Not enough stock". | Done |
| Multi-warehouse allocation failure | ➖ N/A | none |  | This appears to be a single Shopify location (not verifiable with this token). | Confirm a single location in Settings → Locations. |
| Warehouse selection failure | ➖ N/A | none |  | Single location. Shopify picks the fulfilment location. | None |
| Stock transfer inconsistency | ➖ N/A | none |  | No transfers between locations, assuming a single location. | None |
| Backorder handling failure | 🟠 Settings/process gap | P2 |  | Backorders exist only if 'continue selling when out of stock' is enabled, which is off by default once tracking is on; live data shows currentlyNotInStock=false everywhere, so no backorders occur today. | Keep 'continue selling' off; only if the business wants preorders, add currentlyNotInStock to CATALOGUE_QUERY and show a 'ships later' note on the PDP. |
| Pre-order stock miscalculation | ➖ N/A | none |  | No pre-order products or selling plans are used. | None |
| Inventory count mismatch | 🟠 Settings/process gap | P2 |  | Duplicate of warehouse mismatch plus combo overlap; no code component holds counts, so only a manual reconciliation process applies. | Same cycle-count SOP as warehouse mismatch, and resolve the combo stock model (Bundles app or pre-packed counts). |
| Concurrent admin stock modifications | ✅ Shopify | none |  | Shopify admin applies inventory adjustments as deltas and keeps a history. We never write stock. | None |
| Product marked in stock despite zero availability | ✅ Our code | none | v2 fixed | Sold-out badge on cards, sold-out packs in picker, disabled "Sold out" buy button. | Done |

### 3. Cart Management Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate cart items | ✅ Our code | none | v3 fixed | Cart drawer (dbca2f6): lines with pack, price, quantity; +/− and remove via cartLinesUpdate/Remove; E2E tested. | Done |
| Duplicate cart creation | 🟡 Partial | P2 | v3 improved | Unchanged: two tabs creating a first cart at once can orphan one (rare). The dead-cart fix (fbe22b0) means a stale cookie never blocks adding. | Accept it, or re-check the cookie after cartCreate. |
| Cart data loss | ✅ Our code | none | v2 fixed | Cart kept on real errors (see Lost updates). | Done |
| Cart not persisting after login | ➖ N/A | none |  | No login on our site. Cart is a guest cookie. | None. |
| Cart not persisting after logout | ➖ N/A | none |  | No accounts or logout. | None. |
| Guest cart merge failure | ➖ N/A | none |  | No accounts, so there is nothing to merge. | None. |
| Cart merge duplication | ➖ N/A | none |  | No cart merging. | None. |
| Cart merge quantity conflict | ➖ N/A | none |  | No cart merging. | None. |
| Concurrent cart modifications | ✅ Our code | P2 |  | Repeat taps are blocked by the inFlight ref plus disabled button (useCart.js:43-44, StickyBuyBar.jsx:132). Next serializes actions per tab, and Shopify mutations are atomic. Only the cross-tab cookie race remains. | See Lost updates. |
| Stale cart prices | ✅ Shopify | P2 |  | The client never sends a price (cart.js:46), and Shopify prices the cart and checkout live, so no shopper can be charged a stale price. The only residual is that the PDP price may lag up to 300s, and the first total shown is at checkout. That is a display concern covered under Stale product information. | Optional: show Shopify's cart.cost in a cart drawer before redirecting to checkout. |
| Stale product information | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | Repoint the webhooks to the production domain and use { expire: 0 } for catalogue topics. Keep data/products.js prices in sync with Shopify, or hide prices when falling back. |
| Out-of-stock items remaining in cart | 🟠 Settings/process gap | P1 |  | Shopify checkout blocks or removes out-of-stock lines only when stock is tracked (unverified). Separately, CART_CREATE and CART_LINES_ADD (queries.js:82-99) do not request `warnings`, so Shopify's MERCHANDISE_OUT_OF_STOCK and NOT_ENOUGH_STOCK signals are dropped. That part is a small code gap. | Turn on Track quantity and deny overselling. Add `warnings { code message target }` to both mutations and map non-empty warnings to an error or 'Only N left' state in cart.js. |
| Deleted products remaining in cart | ✅ Shopify | none |  | Shopify drops unpublished or deleted merchandise from the cart and checkout. getLiveSellable (catalogue.js:85-92) stops new adds. | None. |
| Invalid product quantities | ✅ Shopify | P2 |  | The UI never passes quantity (useCart.js:49-52), so it always defaults to 1 (cart.js:36). A hand-crafted server-action POST with a bad quantity is rejected by Shopify's GraphQL validation (Int! and must be at least 1), and the action then returns an error to that caller only. No other shopper or stock is affected. | Optional defence in depth: drop the quantity parameter from addToCart or clamp it with Number.isInteger(q) && q >= 1 && q <= 10. |
| Negative quantities | ✅ Shopify | P2 |  | There is no validation in cart.js:46, but the Storefront API rejects quantities below 1 (CartErrorCode LESS_THAN/INVALID). Only the caller's own cart is affected. | Add the server-side clamp anyway. |
| Extremely large quantities | ✅ Our code | none | v2 fixed | Server caps quantity to an integer 1–10 (MAX_QUANTITY, lib/shopify/cart.js). | Done |
| Cart expiration issues | ✅ Our code | none | v2 fixed | Bag button now says "Your bag is empty" for a missing/expired/empty cart (lib/useCart.js useCheckout, Header.jsx). | Done |
| Cart synchronization across devices | ➖ N/A | none |  | Guest-only carts by design, with no accounts to sync. | None. |
| Cart cache inconsistency | ✅ Our code | none |  | All cart calls use cache: 'no-store' (cart.js:33, client.js:41). | None. |
| Cart total calculation mismatch | ✅ Shopify | none |  | We never compute cart totals. Shopify computes cart.cost and the checkout totals. | None. |
| Currency conversion mismatch | ✅ Shopify | none |  | Read-only query: shop currency INR, presentment currencies [INR], available countries [IN] only. | Revisit if international Markets are enabled. |
| Coupon removal inconsistency | ✅ Shopify | none |  | Codes are entered and removed only in Shopify checkout. The site has no discount code. | None. |
| Cart update request replay | 🟡 Partial | P2 |  | This is the same mechanism as Non-atomic operations. A timeout after Shopify applied cartLinesAdd (client.js:42, cart.js:73-75), followed by a user retry, adds one more unit, and the Storefront API has no idempotency key. The trigger needs more than 8s of Shopify latency, and the effect is visible at checkout, so this is partial rather than a gap_code. | On a timeout with an existing cartId, re-read the cart before reporting failure. A cart editor lets the shopper fix it. |
| Cart session collision | ✅ Our code | none |  | Each browser gets its own Shopify cart id in an httpOnly cookie, set only on POST server-action responses that the CDN does not cache. | Make sure hcdn never caches responses that carry Set-Cookie. |
| Unauthorized cart access | ✅ Our code | none |  | The cart id includes Shopify's secret key and is stored httpOnly, sameSite=lax and secure in production (cart.js:65-71). The server resolves the variant from handle+sku (cart.js:39-46). Next checks server-action Origin. | None. |

### 4. Checkout Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate checkout requests | ✅ Shopify | none |  | getCheckoutUrl is a read (cart.js:80-92). A repeated click just navigates to the same Shopify checkout URL. | Optionally disable the header button while pending (Header.jsx:176-181). |
| Duplicate order creation | ✅ Shopify | none |  | Shopify checkout creates one order per checkout and converts the cart. A completed cart returns null, so getCheckoutUrl returns null (cart.js:88). | None. |
| Checkout timeout | ✅ Our code | none | v2 fixed | Checkout errors/timeouts now show "Checkout is busy, try again" instead of doing nothing. | Done |
| Checkout session expiration | ✅ Shopify | none |  | Checkout sessions live entirely on Shopify. | None. |
| Price changes during checkout | ✅ Shopify | none |  | Shopify prices lines from its live variant price. The client never sends prices (cart.js:46). | None. |
| Product becomes unavailable during checkout | 🟠 Settings/process gap | P1 |  | Shopify's hosted checkout re-validates stock at completion, but only for tracked inventory with Continue selling off. That setting is unverified, since availableForSale and currentlyNotInStock cannot distinguish untracked from in-stock. | Enable Track quantity and deny overselling, then test by setting a variant to 0 while a checkout is open. |
| Coupon expires during checkout | ✅ Shopify | none |  | Discount validity is re-evaluated by Shopify checkout. | None. |
| Shipping fee changes during checkout | ✅ Shopify | none |  | Shipping rates are computed only in Shopify checkout. | Configure shipping zones and rates in Shopify before launch. |
| Tax calculation mismatch | 🟠 Settings/process gap | P2 | v3 improved | "Include sales tax in product price" confirmed ON in Shopify (27 Nov), matching "MRP inclusive of all taxes". GSTIN and HSN codes still to add (yours). | Enable tax-inclusive pricing for India in Shopify, set the GST rate or HSN override for the products, then confirm one checkout total equals the PDP price. |
| Currency mismatch | ✅ Shopify | none |  | Verified INR-only store (shop, presentment and market currencies). format.js formats in INR. | None. |
| Invalid delivery address | ✅ Shopify | none |  | Shopify checkout validates addresses and PIN codes. We collect no address. | Add a pincode-serviceability or shipping app if needed. |
| Address changes during checkout | ✅ Shopify | none |  | Shopify recalculates shipping and tax on address change. | None. |
| Inventory reservation failure | 🟠 Settings/process gap | P1 |  | Shopify does not reserve at cart or checkout start; it decrements at order creation if tracked. This depends on Track quantity (unverified), and combo SKUs are stocked independently of the single packs they contain. | Enable tracking and deny overselling. Reconcile combo stock with physical kits or use Shopify Bundles. |
| Payment initialization failure | 🟠 Settings/process gap | P1 |  | No payment gateway or COD is enabled yet, so Shopify checkout cannot complete an order. It is purely a Shopify Settings > Payments item and a launch blocker; our code never touches payment. | Activate Razorpay or PayU (or Shopify Payments if eligible) and/or a manual COD method, then place and refund one live test order. |
| Checkout rollback failure | ✅ Shopify | none |  | Shopify owns order and payment atomicity. We hold no checkout state. | None. |
| Partial checkout completion | ✅ Shopify | none |  | Orders are completed atomically inside Shopify. | None. |
| User refreshes checkout page | ✅ Shopify | none |  | The Shopify checkout page is refresh-safe. | None. |
| User closes browser during checkout | ✅ Shopify | none |  | The cart persists in our cookie and Shopify keeps the checkout. Abandoned-checkout emails are a Shopify feature. | Turn on abandoned checkout emails in Shopify. |
| Network disconnect during checkout | ✅ Shopify | none |  | Handled by Shopify checkout and the gateway. | None. |
| Checkout replay attacks | ✅ Shopify | none |  | Checkout tokens and payment submission are protected by Shopify. | None. |
| Checkout from multiple devices | ✅ Shopify | none |  | Each device has its own guest cart. Any checkout session is handled by Shopify. | None. |
| Multiple active checkout sessions | ✅ Shopify | none |  | All tabs share one cart cookie and the same checkoutUrl. Shopify allows only one completion per cart. | None. |
| Cart modified during checkout | ✅ Shopify | none |  | Shopify checkout re-syncs from the cart and finalises what is shown at payment. | None. |
| Order created without valid cart | ✅ Shopify | none |  | Orders come only from Shopify checkout of a real cart. getCheckoutUrl returns null for an empty or missing cart (cart.js:88). | None. |
| Order created with outdated pricing | ✅ Shopify | none |  | Price is taken from Shopify at checkout. The server only sends merchandiseId and quantity (cart.js:46). | None. |

### 5. Payment System Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate payments | ✅ Shopify | none |  | Payment is taken only on Shopify hosted checkout (cart.js:18-20); one checkout token completes once. | None. |
| Double charging | ✅ Shopify | none |  | Our server never calls a payment API; Shopify/gateway own capture and dedupe. | None. |
| Payment timeout | ✅ Shopify | none |  | Timeouts handled inside Shopify checkout / gateway redirect flow. | None. |
| Payment gateway unavailable | 🟠 Settings/process gap | P1 |  | No gateway is connected yet (known fact), so checkout cannot take payment, and components/home/TrustStrip.jsx:15 already advertises 'Cash on Delivery'. Caveat on the evidence: Storefront paymentSettings.acceptedCardBrands/supportedDigitalWallets (re-verified: both []) mostly reflect Shopify Payments, so they do not prove anything about a third-party gateway or COD. This is a launch blocker, not a money-loss item. | Connect Razorpay/PayU/Cashfree and enable COD under Shopify Settings > Payments. Place one test-mode order per method, and remove or hide the COD ticker item until COD is actually live. |
| Payment gateway latency | ✅ Shopify | none |  | Latency only affects Shopify checkout; our server is not in the path. | None. |
| Payment succeeds but response is lost | ✅ Shopify | none |  | Gateway notifies Shopify server-to-server; Shopify creates the order and the thank-you/order-status page. | None. |
| Payment fails but customer is charged | ✅ Shopify | P2 |  | Failed UPI/card debits are auto-reversed by the gateway/bank per RBI TAT; no order is created. | Ops: know where to check failed-but-debited cases in the gateway dashboard for support tickets. |
| Payment succeeds but order remains pending | ✅ Shopify | P2 |  | Shopify offsite gateway apps mark orders paid on gateway confirmation; we store no order state. | Ops: review 'Payment pending' orders daily once the gateway is live. |
| Order succeeds but payment fails | ✅ Shopify | P2 |  | Prepaid orders are created only after payment; COD orders are intentionally 'payment pending' until collected. | Process: mark COD orders paid only on courier remittance. |
| Payment status inconsistency | ✅ Shopify | none |  | Single source of truth is Shopify; we do not mirror payment status. | None. |
| Duplicate payment webhooks | ✅ Shopify | none |  | Payment webhooks go gateway -> Shopify; our only webhook route is cache revalidation. | None. |
| Missing payment webhooks | ✅ Shopify | none |  | Gateway-to-Shopify reconciliation; our server receives no payment webhooks. | None. |
| Delayed payment webhooks | ✅ Shopify | none |  | Handled by Shopify/gateway integration. | None. |
| Out-of-order payment webhooks | ✅ Shopify | none |  | Handled by Shopify/gateway integration. | None. |
| Invalid webhook signatures | ✅ Our code | none |  | Our only webhook verifies HMAC-SHA256 with timingSafeEqual (app/api/shopify/revalidate/route.js:25-37); returns 503 if secret unset (line 23). Payment webhooks are Shopify's. | None. |
| Webhook replay attacks | ✅ Our code | none |  | app/api/shopify/revalidate/route.js:25-37 checks the HMAC against the raw body with timingSafeEqual. To replay a request, an attacker would first need a signed request captured from TLS traffic. Even then, a replay only calls revalidateTag(tag,'max') (route.js:46), which is stale-while-revalidate, so the worst case is extra background Storefront fetches. It has no effect on money or data. | No action needed. Optionally reject requests whose X-Shopify-Triggered-At is older than 5 minutes. |
| Payment reconciliation failure | 🟠 Settings/process gap | P2 |  | Prepaid orders carry the gateway transaction ID in the Shopify order, so matching them to the gateway payout report is routine. The real exposure is COD remittance, which is tracked separately under 'Cash-on-delivery reconciliation failure', so prepaid on its own is P2. | Each week, compare the gateway settlement report with the Shopify Orders export (filtered by gateway) and look into any order whose transaction is missing. |
| Partial payment failure | ✅ Shopify | none |  | Shopify checkout takes one payment (plus gift card, if used) atomically. | None. |
| Partial refund failure | ✅ Shopify | none |  | Refunds are issued from Shopify admin via the gateway API, with status recorded on the order. | None. |
| Double refunds | ✅ Shopify | none |  | Shopify limits refunds to the refundable amount on the order. | None. |
| Refund timeout | ✅ Shopify | none |  | Shopify shows refund pending or failed from the gateway response. | None. |
| Refund succeeds but database isn't updated | ✅ Shopify | none |  | We have no database; refund state lives only in Shopify. | None. |
| Payment captured after order cancellation | ✅ Shopify | P2 |  | Shopify's cancel flow can refund in the same step; capture mode is a gateway setting. | Use automatic capture and always pick 'Refund' when cancelling a prepaid order. |
| Payment authorization expiration | ✅ Shopify | none |  | Shopify's default payment capture method is automatic at checkout, and UPI and COD have no authorise/capture window, so an authorisation can only expire if someone switches to manual capture. | Keep Settings > Payments > Payment capture method on 'Automatically at checkout'. |
| Payment capture failure | ✅ Shopify | none |  | Capture is done by the Shopify/gateway integration. | None. |
| Payment reversal failure | ✅ Shopify | none |  | Reversals are done by the gateway, and Shopify reflects the result. | None. |
| Currency conversion errors | ✅ Shopify | none |  | Verified: enabledPresentmentCurrencies=['INR'], shipsToCountries=['IN']; no conversion happens. | None. |
| Decimal precision errors | 🟡 Partial | P2 |  | Shopify computes the charge exactly. Only our display rounds to whole rupees (lib/format.js:3-7, used at components/product/PriceBlock.jsx:68), so 149.50 would show as ₹150. Every live price is a whole rupee (re-verified: 135, 420, 99, 299, 319, 210). | Keep prices in whole rupees, or have price() use 2 decimal places when n % 1 !== 0. |
| Incorrect tax-inclusive payment | 🟠 Settings/process gap | P2 | v3 improved | As above: tax-inclusive pricing is on. | Turn on Settings > Taxes and duties > 'All prices include tax', register the GSTIN and HSN rates, and confirm the total equals the MRP with one test order. |
| Incorrect discount application | ✅ Shopify | none |  | Discounts are applied only at Shopify checkout; our cart has no discount mutation (lib/shopify/queries.js:82-100). | None. |
| Idempotency key collision | ➖ N/A | none |  | We make no payment API calls, so no idempotency keys exist. | None. |
| Idempotency key expiration | ➖ N/A | none |  | We make no payment API calls, so no idempotency keys exist. | None. |
| Duplicate payment retry | ✅ Shopify | none |  | Retries happen inside Shopify checkout, which completes once per checkout. | None. |
| Fraudulent payment attempts | 🟡 Partial | P1 |  | For prepaid orders, Shopify fraud analysis plus gateway 3DS/UPI PIN cover this. The COD guardrails in the plan (phone OTP and a value cap, docs/PLAN.md:28) are not native to Shopify's manual COD method, and our code cannot touch checkout. | Before COD goes live, install a COD OTP-verification app and hide COD above a cart value using a payment customization app or Function. |
| Chargebacks | 🟠 Settings/process gap | P2 |  | Disputes for third-party gateways in India are handled in the gateway dashboard, not by Shopify or our code. No owner or evidence process exists yet. | Name an owner to watch gateway dispute emails, and keep courier POD plus the Shopify order PDF as dispute evidence. |
| Disputed transactions | 🟠 Settings/process gap | P2 |  | Same mechanism as chargebacks: the dispute is raised in the gateway dashboard, and Shopify only stores the order record. | Use the same SOP as chargebacks: respond within the gateway deadline with POD and order details. |
| Payment provider account suspension | 🟠 Settings/process gap | P1 |  | Indian gateways review sexual-wellness merchants by category, and the catalogue invites a 'toys' tag (lib/shopify/catalogue.js:27). Without written approval, a gateway can freeze settlements, and our code plays no part. | Get written category approval during gateway KYC, keep a second gateway ready, and keep COD as the fallback. |

### 6. Order Management Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate order IDs | ✅ Shopify | none |  | Shopify assigns order IDs and numbers. | None. |
| Duplicate order creation | ✅ Shopify | none |  | One Shopify checkout produces one order; our server never creates orders. | None. |
| Incorrect order status transitions | ✅ Shopify | none |  | Shopify order state machine. | None. |
| Invalid state transitions | ✅ Shopify | none |  | Shopify enforces valid financial/fulfilment transitions. | None. |
| Order status synchronization failure | ➖ N/A | none |  | We do not mirror orders; there is no orders/* webhook or store on our side. | None. |
| Order created without payment | ✅ Shopify | P2 |  | Only COD orders are created unpaid, and that is by design. | Process: confirm COD orders (OTP/call) before dispatch. |
| Paid order not confirmed | ✅ Shopify | none |  | Shopify confirms on payment success and sends the order confirmation. | None. |
| Order lost during processing | ✅ Shopify | none |  | Orders exist only in Shopify; a Hostinger outage cannot lose one. | None. |
| Order cancellation race condition | ✅ Shopify | none |  | Cancellation is done in Shopify admin only; there is no customer self-cancel on our site. | None. |
| Cancellation after shipment | 🟠 Settings/process gap | P2 |  | lib/legal.js:169-171 covers cancellation before dispatch only. After dispatch, Shopify cannot recall a parcel, so this is a courier RTO process. | Add a policy clause (refuse delivery or RTO, refund minus shipping) and an SOP to request RTO through the courier. |
| Cancellation after delivery | 🟠 Settings/process gap | P2 |  | After delivery a cancellation is a return, governed by the hygiene policy (lib/legal.js:146-160) and handled manually. | Handle it as a return request under the existing policy, created in Shopify against the order. |
| Duplicate cancellation | ✅ Shopify | none |  | Shopify will not cancel an already-cancelled order. | None. |
| Partial order cancellation | ✅ Shopify | none |  | Shopify order editing and line-item refunds. | None. |
| Partial fulfilment | 🟡 Partial | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Combo stock decision still yours (P0 inventory item). | Model the combos as Shopify Bundles (component inventory), or count pre-packed combo boxes physically and keep their stock separate on purpose. |
| Partial refund | ✅ Shopify | none |  | Shopify refunds by line item or by amount. | None. |
| Order history inconsistency | ➖ N/A | none |  | No accounts or order history on our site; Shopify customer accounts only. | None. |
| Order deletion with existing references | ➖ N/A | none |  | We hold no order references; Shopify restricts deletion to archived or cancelled orders. | None. |
| Order update conflict | ✅ Shopify | none |  | Shopify admin order editing. | None. |
| Incorrect order total | ✅ Shopify | none |  | Client sends only handle+SKU; server resolves merchandiseId and Shopify prices it (lib/shopify/cart.js:39-46). | None. |
| Incorrect order item quantity | ✅ Our code | none | v2 fixed | Quantity validated server-side (integer 1–10). | Done |
| Incorrect order snapshot | ✅ Shopify | none |  | Shopify stores line-item title/price/SKU at purchase time. | None. |
| Order notification failure | 🟠 Settings/process gap | P2 | v3 improved | Store renamed "My Store" → "Baesafe". Sender email and branded templates still to set (yours). | Rename the store, set and authenticate the sender email domain, brand the notification templates, and add an SMS/WhatsApp app or reword the promise to email only. |
| Order stuck in processing | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Daily unfulfilled-orders check. | Do a daily check of Shopify's Unfulfilled orders view (save a filter for older than 1 day) until a shipping app is connected. |
| Order stuck in payment pending | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. COD remittance reconciliation, weekly. | Mark orders paid when the courier COD remittance arrives (shipping apps can automate this), and review pending orders older than 14 days every week. |
| Order stuck in shipment pending | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Manual fulfilment + fallback courier until a shipping app is connected. | Connect Shiprocket (or similar) to Shopify with order sync and automatic fulfilment and tracking write-back. |
| Duplicate order processing | ✅ Shopify | P2 |  | Shopify marks orders fulfilled; risk only arises once a shipping app syncs orders. | When adding a shipping app, confirm it de-duplicates by order ID. |
| Order recovery after server crash | ✅ Shopify | none |  | Our server holds no order state; the cart id is in an httpOnly cookie (cart.js:65-71) and the cart lives in Shopify. | None. |

### 7. Product Catalogue Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate product creation | 🟠 Settings/process gap | P2 |  | Shopify's Duplicate action creates a new handle (default Draft status, which the Storefront API does not return), so a duplicate only appears on the site if someone publishes it; getCatalogue then appends it (lib/shopify/catalogue.js:71-76) as designed. | Admin rule: keep duplicates in Draft or tag them `hidden` until ready. |
| Duplicate SKU | 🟡 Partial | P2 |  | Shopify does not enforce unique SKUs; mergeProduct's Map is last-wins (lib/shopify/catalogue.js:178-180) and addToCart uses find() first-match (lib/shopify/cart.js:40-42), but live SKUs are unique today and Shopify-only variants with blank SKUs fall back to the variant id (catalogue.js:253). | Keep SKUs unique in Shopify; optionally key Shopify-only variants by merchandiseId instead of sku. |
| Invalid product variants | ✅ Our code | P2 |  | mapVariant drops variants with no price, and fromShopify drops products with no variants (catalogue.js:245-262, 301-303). Variants past the first 50 are silently ignored (queries.js:47). | None needed at current catalogue size. |
| Product deletion with active orders | ✅ Shopify | none |  | Shopify orders keep line-item snapshots after a product is deleted. We store no orders. | Prefer archiving over deleting in Shopify. |
| Product deletion with active carts | ✅ Shopify | P2 |  | Shopify drops deleted merchandise from carts and checkout. Our PDP 404s once the catalogue revalidates, but Hero/Footer/Quiz links still point to the removed handle (components/home/Hero.jsx:15-17, Footer.jsx:26). | Build Hero, Footer and Quiz links from getCatalogue(). |
| Product price inconsistency | 🟡 Partial | P2 |  | Quiz imports getProduct/fromPrice from local data (components/quiz/QuizExperience.jsx:9) and shows local 'from' prices; checkout always charges Shopify's live price, so it is a display mismatch only. | Pass the live catalogue (getCatalogue) from app/quiz/page.js to QuizExperience as a prop and compute fromPrice from it. |
| Product information cache inconsistency | 🟡 Partial | P2 |  | Each ISR page regenerates independently on visit (prerender-manifest shows /shop and PDPs at 300s), so pages can disagree for up to one window; bounded and cosmetic since checkout is authoritative. | Accept the bounded window; switching the webhook to revalidateTag(tag,{expire:0}) removes the extra stale view. |
| Product image upload failure | ✅ Shopify | P2 |  | Uploads happen in Shopify admin. No live Shopify product currently has an image, so known products use local imagery and Shopify-only products would fall back to the brand hero. | Upload product images in Shopify for any Shopify-only product. |
| Product image processing failure | 🟡 Partial | P2 |  | next.config.mjs:8-12 routes cdn.shopify.com images through Next's optimizer on a 1-CPU host, which is CPU cost and a failure point with no fallback, though Shopify CDN can already resize. | Use a custom next/image loader that appends Shopify CDN `width=` params (or `unoptimized` for cdn.shopify.com), removing sharp work from the host. |
| Broken image URLs | ✅ Our code | none |  | mapImages falls back to brandImages.rangeHero when Shopify has none (catalogue.js:283-293). All local image paths resolve to files in public/. remotePatterns allows only cdn.shopify.com. | None |
| Missing product descriptions | ✅ Our code | none |  | splitCopy returns null hero/support for an empty description, and components skip null fields (catalogue.js:264-281). | None |
| Invalid product categories | 🔴 Code gap | P2 |  | Live query confirms honeymoon-kit and variety-combo have productType 'Condoms', and categoryKeys includes productType (lib/shopify/catalogue.js:216-218), so getCategoryItems adds both bundles to /category/condoms (catalogue.js:119-124) whose local list is products only (data/categories.js:33). | Set the bundles' productType to 'Kit' in Shopify (zero code), or match categories on tags only. |
| Category hierarchy inconsistency | ➖ N/A | none |  | The categories are a flat list hard-coded in data/categories.js, with no hierarchy. | None |
| Product search indexing delay | ✅ Our code | none | v3 fixed | robots.txt (with Sitemap line) and sitemap.xml (25 URLs, live from the catalogue) published (3f16d43, 8243978). | Done |
| Search results showing deleted products | ➖ N/A | none |  | No search feature exists. A removed product's PDP returns 404 after revalidation. | None |
| Search results missing available products | ➖ N/A | none |  | No search feature exists. /shop lists all live products. | None |
| Product filtering inconsistency | 🟡 Partial | P2 |  | Categories come from local lists plus tag/productType matches (lib/shopify/catalogue.js:116-126); Shopify collections are never queried though the webhook maps collections/* (route.js:18), so collection edits in admin have no effect. | Document in the admin guide that categories are tag-driven; optionally drop collections from CATALOGUE_TOPICS to avoid implying support. |
| Product sorting inconsistency | ✅ Our code | none |  | Local items keep their fixed order and Shopify-only items follow in Shopify's order, which is deterministic (catalogue.js:61-76). | None |
| Concurrent product edits | ✅ Shopify | none |  | Edits happen only in Shopify admin. The site is read-only. | None |
| Invalid product status | ✅ Our code | none |  | The Storefront API returns only published products. `hidden` tags are filtered out (catalogue.js:57, 204), and unknown handles 404 (app/shop/[handle]/page.js:269-270). | None |
| Product visibility inconsistency | 🔴 Code gap | P2 |  | Hero (components/home/Hero.jsx:8), Footer (components/layout/Footer.jsx:3, in the root layout, static on /about,/contact,/legal/*) and Quiz import local data, so a product unpublished in Shopify still links to a 404 PDP. | Feed Hero and Quiz from getCatalogue/withLiveData; make Footer an async server component using getLiveHandles or accept the footer list as static brand nav. |
| Incorrect product variant mapping | ✅ Our code | none | v2 fixed | New Shopify packs (unknown SKU) are appended; packs whose SKU left Shopify are hidden; if no SKU matches, local packs stay (lib/shopify/catalogue.js mergeProduct). | Done |
| Product import duplication | 🟠 Settings/process gap | P2 |  | A CSV import with new handles creates new products and the site lists every published one; this is an admin process issue. | Import with the existing Handle column (overwrite) and import as Draft, publishing only after review. |
| Bulk update partial failure | ✅ Shopify | none |  | Bulk edits happen in Shopify. Each products/update webhook revalidates the shared tag, and the 300s TTL is the backstop. | None |
| SEO URL conflicts | ✅ Our code | none | v3 fixed | ?pack= now read by the page; canonical link on every page type (8243978). | Done |

### 8. Coupon, Discount & Pricing Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Coupon applied multiple times | ✅ Shopify | none |  | Codes are entered and validated only in Shopify checkout. | None. |
| Single-use coupon redeemed concurrently | ✅ Shopify | none |  | Shopify enforces usage limits when the order completes. | None. |
| Coupon expiration race condition | ✅ Shopify | none |  | Shopify revalidates discounts when checkout completes. | None. |
| Invalid coupon validation | ✅ Shopify | none |  | Shopify discount engine. | None. |
| Coupon stacking abuse | ✅ Shopify | none |  | Shopify discounts do not combine by default: each discount's Combinations setting is off unless someone enables it. No promotions exist yet, and our code never applies discounts. | Leave Combinations off unless a stack is intended. |
| Discount calculation errors | ✅ Shopify | none |  | Shopify computes discounts. | None. |
| Percentage discount precision errors | ✅ Shopify | none |  | Shopify calculates the charge; our MRP-saving badge floors the percentage so it never overstates (lib/format.js:26-30). | None. |
| Fixed discount exceeding order value | ✅ Shopify | none |  | Shopify floors the total at zero. | None. |
| Minimum purchase amount bypass | ✅ Shopify | none |  | Shopify re-evaluates the minimum whenever checkout changes. | None. |
| Maximum discount limit bypass | 🟠 Settings/process gap | P2 |  | Native percentage discounts have no rupee cap, but nothing can be bypassed until a promotion that needs a cap exists. | Use fixed-amount codes, or add a minimum purchase requirement or a discount Function when a cap is needed. |
| User-specific coupon abuse | 🟠 Settings/process gap | P2 |  | 'Limit to one use per customer' keys on email or phone and is easy to dodge, but no promotions exist yet. | Use bulk-generated, single-use unique codes for targeted promos. |
| Coupon reuse after cancellation | ✅ Shopify | none |  | Shopify counts usage even after the order is cancelled. | None. |
| Coupon reuse after refund | ✅ Shopify | none |  | A refund does not restore discount usage in Shopify. | None. |
| Coupon quota exceeded | ✅ Shopify | none |  | Shopify total-usage limit. | None. |
| Coupon cache inconsistency | ➖ N/A | none |  | We neither fetch nor cache discounts. | None. |
| Price manipulation from frontend | ✅ Our code | none |  | Client sends handle+SKU only; server maps to merchandiseId; no price is ever sent (lib/shopify/cart.js:14-16,39-46). | None. |
| Negative product prices | ✅ Shopify | none |  | Shopify admin does not allow negative variant prices. | None. |
| Zero-price exploitation | 🟡 Partial | P2 |  | rupees() returns 0 for a ₹0 price (lib/shopify/catalogue.js:161-165,168), and addToCart has no price > 0 guard (lib/shopify/cart.js:43-44). Shopify then completes a ₹0 order with no payment. This only happens after an admin pricing mistake. | In addToCart, add `if (!(target.price > 0)) return { ok:false, reason:'not-found' }`, and get a second person to check price edits in admin. |
| Currency rounding errors | 🟡 Partial | P2 |  | Duplicate of the decimal-precision item. The store is INR only (re-verified: enabledPresentmentCurrencies [INR]), so the charge is exact and only the display rounds (lib/format.js:3-7). | Use the same fix as decimal precision: whole-rupee prices, or 2 decimal places when there are paise. |
| Tax and discount ordering errors | 🟠 Settings/process gap | P2 | v3 improved | As above. | Fix it together with the tax-inclusive item, and include a discounted line in the test order. |
| Flash sale oversubscription | 🟠 Settings/process gap | P1 |  | Shopify blocks overselling at checkout completion only if 'Track quantity' is on and 'Continue selling' is off. Both are the defaults for new products, and currentlyNotInStock=false on every variant (re-verified), but the token cannot read inventory to confirm tracking. No flash sales are planned, so P1 until verified, not P0. | Spend 5 minutes in admin confirming Track quantity is on and Continue selling is off for all 8 variants, combos included. Escalate to P0 if tracking is off. |
| Promotional price not expiring | 🟠 Settings/process gap | P2 |  | Compare-at sale prices have no end date in Shopify. Once reverted, the site picks the change up within 300 s (lib/shopify/config.js:31), or immediately through the products/update webhook. | Run sales as automatic discounts with end dates, and repoint the webhooks to the production domain. |
| Price changes between cart and checkout | 🟡 Partial | P2 |  | Checkout always charges the live Shopify price and shows it before payment. Only the PDP can be up to 300 s stale (lib/shopify/config.js:31), or longer if webhooks still target the preview URL. | After the domain switch, repoint all webhooks to https://baesafe.in/api/shopify/revalidate and check that SHOPIFY_WEBHOOK_SECRET is set in production. |

### 9. Database Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Database downtime | ✅ Our code | P1 |  | No database. Our system of record is the Shopify Storefront API. If it errors or returns 0 products, lib/shopify/catalogue.js:52-55,79-82 falls back to data/products.js, and content.js:77-80 falls back to local content. | Keep it. See the Graceful degradation item for the fact that the degraded page can be cached. |
| Database connection exhaustion | ➖ N/A | none |  | No database connections. Shopify is called over stateless HTTPS fetch (lib/shopify/client.js:37). | None |
| Connection pool exhaustion | ➖ N/A | none |  | No connection pool. Node's global fetch handles outbound HTTP keep-alive. | None |
| Connection leaks | ➖ N/A | none |  | No persistent connections. Every fetch has an 8s AbortSignal (client.js:42). | None |
| Slow queries | ✅ Our code | P2 |  | The Storefront equivalent of a slow query is bounded by an 8s timeout (client.js:42). Reads are ISR-cached for 300s/600s, so few requests hit Shopify. | None |
| Missing indexes | ➖ N/A | none |  | No database schema. Shopify owns its indexes. | None |
| Incorrect indexes | ➖ N/A | none |  | No database schema. | None |
| Full table scans | ✅ Our code | none |  | The whole catalogue is fetched once per cache window (100 per page, capped at 5 pages, catalogue.js:133-155). The in-memory find over 8 variants is trivial. | None |
| N+1 query problems | ✅ Our code | none |  | One paginated CATALOGUE_QUERY, memoised per request with React cache (catalogue.js:45). Product and category pages reuse it rather than fetching per item. | None |
| Transaction failure | ✅ Shopify | none |  | The only writes are Shopify cart mutations, each atomic on Shopify's side. A failed mutation returns userErrors or throws, and both are handled (cart.js:61-63,73-76). | None |
| Partial transaction commits | 🟡 Partial | P2 |  | Confirmed: client.js:42 aborts after 8s, cart.js:73-76 returns 'unavailable' and useCart.js:57 shows 'Try again', even though Shopify may already have committed the line. A retry merges into the same line with qty 2, which the shopper can see at checkout. | In the catch block, re-run CART_QUERY when a cart id exists and return ok if totalQuantity went up. Or tell the shopper to check the cart before retrying. |
| Deadlocks | ➖ N/A | none |  | No database locks on our side. | None |
| Long-running transactions | ➖ N/A | none |  | No transactions. Each Shopify call is capped at 8s. | None |
| Lock contention | ➖ N/A | none |  | No locks. Inventory locking happens inside Shopify checkout. | None |
| Database corruption | ➖ N/A | none |  | No database. The ISR cache can be rebuilt from Shopify by redeploying. | None |
| Data loss | 🟠 Settings/process gap | P2 |  | Shopify has no native restore for products, metaobjects or articles. The impact is small, though: 5 products and their rich copy, SKUs and prices are also in data/products.js, most metaobject types fall back to local data (content.js:14-20), and orders stay in Shopify. scripts/ is uncommitted (git status). | Do a periodic product CSV export plus a backup app (or Matrixify) for metaobjects and blog posts, and commit scripts/ and docs/. |
| Data inconsistency | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | Same root cause and fix as 'Eventual consistency issues'. |
| Foreign key violations | ➖ N/A | none |  | No relational schema. A cart references a variant id resolved server-side (cart.js:39-43). | None |
| Unique constraint violations | 🟠 Settings/process gap | P2 |  | Overstated. SKU lookups are scoped to one product: cart.js:39-41 resolves the handle first, and catalogue.js:178 builds the map per product. A duplicate SKU in another product has no effect; only two variants of the same product sharing a SKU would misresolve. | Team rule: give each pack size its own SKU. Optionally make check-checkout.mjs fail on a duplicate SKU within a product. |
| Null constraint violations | ✅ Our code | none |  | Missing Shopify fields are handled: a null price drops the variant (catalogue.js:246-247), compare-at falls back to price (:171,258), and a missing image falls back to the brand hero (:290). | None |
| Schema migration failure | ➖ N/A | none |  | No database schema or migrations. | None |
| Failed rollback migrations | ➖ N/A | none |  | No migrations. | None |
| Replication lag | ✅ Shopify | P2 |  | There are no replicas on our side. Shopify's internal replication is its own concern, and checkout uses Shopify's authoritative stock. | None |
| Primary database failure | ✅ Our code | P1 |  | No primary database. If Shopify is down, the local catalogue is shown (catalogue.js:79-82), Add to Cart returns 'Not available' (local items have no merchandiseId), and checkout is down with Shopify. | None in code. Rely on Shopify's SLA. |
| Replica failure | ➖ N/A | none |  | No replicas. | None |
| Failover inconsistency | ➖ N/A | none |  | No database failover. The site's only fallback is the local catalogue. | None |
| Backup corruption | ➖ N/A | none |  | No Shopify content backup exists, so there is nothing to corrupt. The real issue is the missing backup, covered under 'Data loss' and 'Incomplete backups'. | None separately. Once backups exist, verify one export opens and is complete. |
| Restore failure | 🟠 Settings/process gap | P2 | v3 documented | Restore steps documented; content backup JSON + product CSV. CSV restore into a dev store not yet tested (yours). | Write a one-page restore note (CSV import plus re-entering metaobjects) once a backup exists. |
| Disk exhaustion | 🟡 Partial | P2 |  | The evidence is misread. The 146MB is .next/cache/webpack (build cache) and the fetch cache is 36KB. The image optimiser disk cache is capped by default at 50% of free disk at startup (Next image docs, maximumDiskCacheSize), which is still large on a shared-hosting quota. | Set images.maximumDiskCacheSize (e.g. 200_000_000) in next.config.mjs, and delete .next/cache/webpack after the build on Hostinger. |
| Transaction log exhaustion | ➖ N/A | none |  | No database transaction log. | None |
| Incorrect isolation level | ➖ N/A | none |  | No database transactions. | None |
| Stale materialized views | ✅ Our code | none | v2 fixed | revalidateTag(tag, { expire: 0 }) as Next docs recommend for webhooks. | Done |
| Incorrect timezone handling | ✅ Our code | none | v3 fixed | Blog dates formatted in Asia/Kolkata (dbca2f6). | Done |
| Timestamp precision issues | ➖ N/A | none |  | We store no timestamps. Shopify's publishedAt is only displayed. | None |
| Decimal precision issues | 🔴 Code gap | P2 |  | Confirmed: price() at format.js:3-7,16-18 uses maximumFractionDigits 0, so ₹149.50 would display as ₹150. This is latent, since all live prices are whole rupees. | Use 0 digits when Number.isInteger(n), else 2, or a team rule of whole-rupee prices only. |

### 10. API & Network Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| API timeout | ✅ Our code | P2 |  | lib/shopify/client.js:42 sets AbortSignal.timeout(8000) on every Storefront call. Reads fall back to local data (catalogue.js:79), and the cart returns 'unavailable' (cart.js:73-75). | Fine as is. Optionally use a shorter timeout (about 5s) for cart mutations so the worst case with two sequential calls (lines-add, then create) stays under 10s. |
| API downtime | ✅ Our code | none | v2 fixed | At runtime a Shopify failure rethrows, so ISR keeps serving the last good page; local data only at build (lib/shopify/catalogue.js). Branded app/error.js for uncached pages. | Done |
| Network partition | ✅ Our code | none | v2 fixed | Same as API downtime. | Done |
| DNS resolution failure | 🟡 Partial | P2 |  | An outbound DNS failure throws inside fetch and takes the same fallback path (client.js:37, catalogue.js:79). The inbound cutover risk is a config issue and is tracked under 'DNS propagation issues'. | Finish the domain cutover and add an external uptime check on https://baesafe.in. |
| TLS certificate expiration | 🟡 Partial | P2 |  | Hostinger auto-issues and renews the site certificate (DEPLOY-HOSTINGER.md:75-76), and Shopify manages its own. The only gap is that nothing monitors expiry. | Enable an SSL-expiry alert in the uptime monitor. |
| Connection reset | ✅ Our code | P2 |  | fetch rejections are caught in getCatalogue (catalogue.js:79), getMetaobjects (content.js:77), addToCart (cart.js:73) and getCheckoutUrl (cart.js:89). | None beyond retrying reads once. |
| Connection refused | ✅ Our code | P2 |  | Handled the same way as a reset: caught and degraded (catalogue.js:79-82, cart.js:73-75). | None. |
| Slow network | ✅ Our code | none | v2 improved, v3 fixed | "Preparing checkout…" spinner on the drawer checkout button; bag shows loading state. | Done |
| Packet loss | ✅ Our code | P2 |  | It turns into a timeout or reset, which is bounded at 8s (client.js:42) and caught. | None. |
| Partial request transmission | ✅ Our code | none | v2 fixed | Checkout rejections are caught; stale-deploy errors reload the page. | Done |
| Partial response transmission | 🔴 Code gap | P2 |  | cart.js:52-55 can complete cartLinesAdd at Shopify while the 8s AbortSignal (client.js:42) fires. The catch returns 'unavailable' (cart.js:73-75), and a retry adds the line again. The impact is low because the quantity is visible and editable in Shopify checkout. | On an 'unavailable' result with an existing cart, re-query CART_QUERY and report success if the line is present, or tell the shopper to check the bag before retrying. |
| Duplicate API requests | ✅ Our code | none |  | lib/useCart.js:43-44 has a ref guard plus a disabled button. Next runs Server Actions one at a time per tab. | None. |
| Request retries causing duplication | ✅ Our code | P2 |  | Our code never retries a mutation automatically (client.js has no retry loop). A duplicate only happens if the shopper taps again after a lost response (see 'Partial response transmission'). | Keep mutations un-retried. Add retries only to reads. |
| Retry storms | ✅ Our code | none |  | There are no automatic retries in client.js. ISR revalidation is deduplicated per path by Next. Shopify webhook retries use Shopify's own backoff. | None. |
| Incorrect retry policies | 🟡 Partial | P2 |  | client.js:37-43 has no retry. Inside Server Actions, a stale fetch-cache entry is still served (patch-fetch.js background revalidate), which hides the problem. ISR regeneration fetches in the foreground, though, so one transient error caches the fallback page. | Rethrow on ISR read failure (see 'API downtime'). That fixes this better than adding retries on a single core. If retrying, retry queries only once and never retry mutations. |
| Missing timeout configuration | ✅ Our code | none |  | Every outbound call goes through shopifyFetch with an 8s timeout (client.js:42). The webhook route makes no outbound calls. | None. |
| Excessive timeout configuration | 🟡 Partial | P2 |  | A timeout on cartLinesAdd goes straight to the catch (cart.js:73), so cartCreate never runs. The 16s worst case happens only when lines-add returns slowly with a null cart (an expired cart) and cartCreate is also slow (cart.js:51-60). | Pass a shorter timeout, for example 5s, for cart mutations through a shopifyFetch timeout option. |
| Incorrect HTTP status codes | ✅ Our code | none | v2 fixed | Outage no longer caches 404s for Shopify-only products (rethrow keeps last good page). | Done |
| Malformed JSON | ✅ Our code | none |  | A res.json() throw in client.js:50 is caught by every caller. The webhook route only computes the HMAC over the raw text and never parses JSON (route.js:24-27). | None. |
| Oversized request payloads | ✅ Our code | none | v2 fixed | 1 MB cap on the webhook body (413). Verified live with a 2 MB request. | Done |
| Invalid content types | ✅ Our code | none |  | The webhook trusts only the HMAC over the raw body. The Server Action wire format is handled by Next. We don't expose any other API. | None. |
| API version incompatibility | 🟠 Settings/process gap | P2 |  | The version is pinned to 2026-07 (config.js:16, .env.example:15) and is supported until about mid-2027. Shopify then falls forward to the oldest supported version. This needs a process, not code. | Set a quarterly reminder to bump SHOPIFY_API_VERSION (and the webhook API version), then run npm run check:checkout. |
| Breaking API changes | 🟡 Partial | P2 | v2 improved, v3 improved | check-checkout committed and scheduled every 6 h in GitHub Actions; needs 3 repo secrets (yours) to run. | Commit scripts/check-checkout.mjs and run it after each deploy or on a schedule. |
| Request ordering issues | ✅ Our code | none |  | Server Actions run one at a time per tab. Cart state lives in Shopify, which applies each cartLinesAdd atomically. The webhook only marks caches stale, so the order webhooks arrive in doesn't matter. | None. |
| Rate limit exhaustion | ✅ Our code | none | v2 improved, v3 fixed | Same as buyer-IP item: per-shopper throttling uses the CDN-set x-real-ip. | Done |
| API gateway failure | ➖ N/A | none |  | There is no API gateway. The app calls Shopify directly. | None. |
| Load balancer failure | ➖ N/A | none |  | A single Hostinger Node process behind hcdn. We don't run a load balancer. | None. |
| CORS misconfiguration | ➖ N/A | none |  | The browser never calls a cross-origin API. Shopify calls are server-side and Server Actions are same-origin, with Next's Origin/Host check. | If hcdn rewrites the Host or x-forwarded-host header, set experimental serverActions.allowedOrigins to baesafe.in so Server Actions aren't rejected. |
| WebSocket disconnection | ➖ N/A | none |  | The site uses no WebSockets. | None. |
| Client-server state mismatch | ✅ Our code | none | v2 fixed | Empty/expired cart and errors now shown; stale action IDs reload (unstable_isUnrecognizedActionError). | Done |

### 11. Distributed Systems Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Distributed race conditions | 🔴 Code gap | P2 |  | Confirmed: two tabs with no bs_cart cookie both reach cartCreate (cart.js:57-60), and the last jar.set (cart.js:65-71) wins, orphaning one cart. This is rare and loses no money. | Accept it, or show a cart count so a dropped item is visible. |
| Split brain | ➖ N/A | none |  | No clustered stateful services and no leader. | None |
| Network partitions | ✅ Our code | P1 |  | If Hostinger cannot reach Shopify: 8s timeout (client.js:42), the catalogue falls back to local data (catalogue.js:79-82), and cart actions return 'unavailable' (cart.js:73-76). | None |
| Eventual consistency issues | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | Use revalidateTag(tag, { expire: 0 }), and set hcdn to bypass HTML (or send a short Cache-Control for HTML via next.config headers), or purge hcdn on webhook. |
| Strong consistency bottlenecks | ➖ N/A | none |  | We need no strong consistency. Shopify serialises inventory at checkout. | None |
| Cascading failures | 🟡 Partial | P2 |  | Overstated. The catalogue is 5 products with CATALOGUE_PAGE_SIZE 100 (queries.js:19), so fetchAllProducts makes 1 call, not 5. Awaiting a slow fetch is async I/O and does not hold the CPU core. The worst case is an 8s cache-miss render, then the fallback. | Optional: lower the timeout for cached reads to about 4s. No circuit breaker is needed at this scale. |
| Service discovery failure | ➖ N/A | none |  | A fixed Shopify domain from env (config.js:15). No service registry. | None |
| Service communication failure | 🟡 Partial | P2 |  | Confirmed: same ambiguous-timeout path (client.js:42, then cart.js:73-76, then useCart.js:57 'Try again'). All other Shopify calls fail safe to local data. | On a cart error, re-query the cart and compare totalQuantity before suggesting a retry. |
| Distributed deadlocks | ➖ N/A | none |  | No distributed locks. | None |
| Distributed lock expiration | ➖ N/A | none |  | No distributed locks. | None |
| Distributed lock ownership loss | ➖ N/A | none |  | No distributed locks. | None |
| Clock skew | ✅ Our code | none |  | No server logic depends on wall-clock agreement. Webhook auth is HMAC only (route.js:25-37), and cookie expiry is a relative maxAge. | None |
| Clock drift | ➖ N/A | none |  | No time-ordered logic. Only the footer year and blog dates are displayed. | None |
| Duplicate event processing | ✅ Our code | none |  | Shopify webhooks can arrive more than once. The handler only marks cache tags stale (route.js:46), which is idempotent, so a duplicate does no harm. | None |
| Lost events | ✅ Our code | P2 |  | Shopify retries failed webhook deliveries. Even if an event is lost, the time-based revalidate (300s catalogue, config.js:31; 600s content) self-heals. | Point webhooks at baesafe.in once the domain switches, and watch delivery failures in Shopify admin. |
| Out-of-order event delivery | ✅ Our code | none |  | The webhook payload is ignored and the handler only invalidates (route.js:39-46). The refetch always pulls current Shopify state, so order does not matter. | None |
| Message delivery delay | 🟠 Settings/process gap | P2 |  | Metaobject and article changes have no webhook subscription, so they wait out the 600s TTL. collections/* does not matter: the code never queries collections (no collection queries in lib/shopify). | Subscribe metaobjects/* (via the Admin API if admin lacks it) to /api/shopify/revalidate. Skip collections/*. |
| Message queue backlog | ➖ N/A | none |  | No message queue. | None |
| Poison messages | ✅ Our code | none |  | The webhook body is never parsed (route.js:25 reads text for HMAC only), so a malformed payload cannot crash the handler. | None |
| Dead-letter queue overflow | ➖ N/A | none |  | No queue or dead-letter queue. | None |
| Consumer failure | 🟠 Settings/process gap | P2 |  | The code is correct: it returns 503 when the secret is missing (route.js:23) and 401 on a bad HMAC. The risk is a missing secret on Hostinger, or the URL still pointing at the preview domain, causing failures and eventual removal of the subscription. The TTL still refreshes data. | Set SHOPIFY_WEBHOOK_SECRET on Hostinger, repoint the webhooks to baesafe.in, and send a test notification. |
| Producer failure | ✅ Shopify | none |  | Shopify produces the webhooks and retries them. Time-based revalidate covers any gap. | None |
| Event schema incompatibility | ✅ Our code | none |  | Only the x-shopify-topic header is used, and unknown topics bust both tags (route.js:40-44). | None |
| Event replay errors | 🟡 Partial | P2 |  | Confirmed: there is no X-Shopify-Webhook-Id dedupe or timestamp check (route.js:21-48). Replaying a captured signed payload only marks tags stale, which costs a few cached reads. | Optional: an in-memory set of recent webhook ids. Low priority. |
| Missing event acknowledgment | ✅ Our code | none |  | The handler returns 200 JSON synchronously after revalidateTag (route.js:47), well within Shopify's 5s limit. | None |
| Transactional consistency failure | ✅ Shopify | none |  | Cart, checkout, payment and order consistency are all inside Shopify. We perform no cross-system transaction. | None |
| Saga compensation failure | ➖ N/A | none |  | No sagas. | None |
| Outbox publishing failure | ➖ N/A | none |  | No outbox. We publish no events. | None |
| Inconsistent distributed cache | 🟠 Settings/process gap | P2 | v3 improved | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). | Confirm a single next start process in hPanel. Bypass hcdn for HTML/RSC or send short Cache-Control headers for pages. |
| Failure during leader election | ➖ N/A | none |  | No leader election. | None |

### 12. Message Queue & Background Jobs

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate job execution | ➖ N/A | none |  | No job system. ISR background revalidation is idempotent. | None |
| Lost background jobs | ✅ Our code | P2 |  | The only background work is ISR regeneration and webhook handling. If either is lost, the next request after the 300s/600s TTL regenerates. | None |
| Jobs stuck in queue | ➖ N/A | none |  | No queue. | None |
| Worker crash | ➖ N/A | none |  | No workers. If the Node process crashes, Hostinger restarts it, and in-flight cart actions fail with an error the user can retry. | None |
| Worker restart during execution | 🟡 Partial | P2 |  | There are no workers. Only a Node restart during a cart mutation matters, which is the same commit-but-reported-failed ambiguity as cart.js:73-76. | Covered by re-querying the cart on error. |
| Job timeout | ✅ Our code | none |  | ISR regeneration fetches are bounded by the 8s abort (client.js:42). | None |
| Job starvation | ➖ N/A | none |  | No job scheduler. | None |
| Incorrect retry count | ➖ N/A | none |  | We run no retries. Shopify owns webhook retries. | None |
| Infinite retry loop | ✅ Our code | none |  | No automatic retries anywhere. Catalogue pagination is capped at 5 pages (catalogue.js:133). | None |
| Failed job acknowledgment | ➖ N/A | none |  | No queue acknowledgements. The webhook acks with 200 (route.js:47). | None |
| Queue ordering inconsistency | ➖ N/A | none |  | No queue. | None |
| Queue backlog | ➖ N/A | none |  | No queue. | None |
| Dead-letter queue failures | ➖ N/A | none |  | No dead-letter queue. | None |
| Poison messages | ➖ N/A | none |  | No queue. Webhook bodies are not parsed. | None |
| Duplicate notification jobs | ✅ Shopify | none |  | Order and shipping notifications are sent by Shopify, once per event. We send none. | None |
| Invoice generation failure | 🟠 Settings/process gap | P1 |  | No code generates invoices, and Shopify's default order notifications are not GST tax invoices (no GSTIN or HSN). This is a compliance and ops gap. | Install a GST invoice app in Shopify and set the legal name, address, GSTIN and HSN codes. |
| Email delivery failure | 🟠 Settings/process gap | P2 | v3 improved | Store renamed Baesafe. Sender email on baesafe.in + SPF/DKIM still to set (yours). | Rename the store, set the sender email on baesafe.in, add Shopify's SPF/DKIM records, and send a test notification. |
| Scheduled job execution twice | ➖ N/A | none |  | No scheduled jobs. | None |
| Cron job overlap | ➖ N/A | none |  | No cron. | None |
| Delayed task execution | ✅ Our code | none | v2 fixed | First visitor after a webhook now gets fresh data. | Done |
| Job dependency failure | ➖ N/A | none |  | No chained jobs. | None |
| Partial job completion | ✅ Our code | none |  | A failed ISR regeneration throws inside shopifyFetch and falls back. Catalogue pagination is all-or-fallback (catalogue.js:147-149 throws on a bad page, then :79-82 falls back). | None |

### 13. Authentication & Authorization

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Password brute force | ✅ Shopify | none |  | No login on our site; any customer login happens on Shopify customer accounts (passwordless email OTP in new accounts), which Shopify rate-limits. | None in code. If classic password accounts are enabled, switch to new customer accounts. |
| Credential stuffing | ✅ Shopify | none |  | No credentials are accepted by our app; Shopify customer accounts handle auth and bot protection. | None. |
| Account enumeration | ✅ Shopify | none |  | No register/login/reset endpoints exist in app/; Shopify's OTP login flow does not reveal account existence. | None. |
| Weak password policies | ✅ Shopify | none |  | We store no passwords; Shopify new customer accounts are passwordless. | Prefer new (passwordless) customer accounts in Shopify settings. |
| Password reset token reuse | ✅ Shopify | none |  | No reset flow in our code; Shopify handles one-time codes. | None. |
| Expired token accepted | ➖ N/A | none |  | We issue no auth tokens; the only server secrets are the static Storefront token and webhook HMAC secret. | Rotate the Storefront private token and webhook secret if ever leaked. |
| JWT signature validation failure | ➖ N/A | none |  | No JWT anywhere in the codebase. | None. |
| JWT expiration handling failure | ➖ N/A | none |  | No JWT anywhere in the codebase. | None. |
| Refresh token theft | ➖ N/A | none |  | No refresh tokens; no user sessions on our site. | None. |
| Session fixation | ✅ Our code | none |  | The only session-like state is the bs_cart cookie, set by the server from Shopify's returned cart id (lib/shopify/cart.js:65-71). It is httpOnly, so a cross-site page cannot plant one, and the id carries Shopify's unguessable key. | None. |
| Session hijacking | 🟡 Partial | P2 |  | bs_cart is httpOnly, Secure in production and SameSite=Lax (lib/shopify/cart.js:65-71). Because it is Secure, an HTTP downgrade does not leak it. Missing HSTS (next.config.mjs:1-17 has no headers()) only allows SSL-strip content injection on a first plain-HTTP visit, and the worst case is an anonymous cart. | Add Strict-Transport-Security: max-age=31536000; includeSubDomains through headers() in next.config.mjs, and make sure Hostinger's 'Force HTTPS' is on for baesafe.in. |
| Session invalidation failure | ➖ N/A | none |  | No authenticated sessions exist on our site. | None. |
| Concurrent login inconsistencies | ➖ N/A | none |  | No login on our site. | None. |
| Logout not invalidating sessions | ➖ N/A | none |  | No login or logout on our site; Shopify customer accounts manage their own sessions. | None. |
| OAuth state validation failure | ➖ N/A | none |  | No OAuth flows in our code; the Headless channel token is static. | None. |
| OAuth redirect manipulation | ➖ N/A | none |  | No OAuth or redirect_uri handling in our code. | None. |
| Email verification bypass | ✅ Shopify | none |  | We collect no emails; Shopify verifies customer email by OTP. | None. |
| MFA bypass | 🟠 Settings/process gap | P1 |  | Our site has no login, so MFA only matters on the Shopify admin, the Hostinger hPanel (which holds the env secrets) and the GitHub account that auto-deploys main (docs/DEPLOY-HOSTINGER.md:55). None of these can be checked from the repo. | Turn on 2-step authentication for the Shopify owner and every staff account. Turn on 2FA for Hostinger and for the GitHub account and organisation that owns the repo. |
| Privilege escalation | ➖ N/A | none |  | Our app has no roles. The only privileged action, cache revalidation, needs a valid HMAC (app/api/shopify/revalidate/route.js:26-37). | None in code. |
| Broken role-based access control | 🟠 Settings/process gap | P2 |  | The code has no roles. The only RBAC is Shopify staff permissions, plus who has access to Hostinger and GitHub. The store is still at its defaults ('My Store'), and there is no evidence of multiple staff yet. | When adding staff, give each person their own Shopify account with least-privilege permissions, never share the owner login, and limit access to payments, payouts and apps. |
| Unauthorized admin access | ✅ Our code | none |  | Our site has no admin UI. The webhook refuses requests when unconfigured (route.js:23) and rejects bad HMACs (route.js:32-37). Shopify admin access itself is a config matter (see MFA item). | None in code. |
| Account takeover | 🟠 Settings/process gap | P1 |  | Customer accounts are hosted by Shopify. The real takeover risk is the Shopify owner, Hostinger or GitHub account: a push to main auto-deploys (docs/DEPLOY-HOSTINGER.md:55), so a GitHub takeover can ship code that exfiltrates the Storefront token or changes the checkout link. This overlaps with the MFA item. | Enforce 2FA on all three accounts. Add GitHub branch protection on main (PR required, no force-push). Rotate the Storefront private token and webhook secret if any account is ever suspected compromised. |
| User impersonation | ➖ N/A | none |  | No user identities on our site. The cart is anonymous and tied to an httpOnly cookie. | None. |
| Insecure account deletion | ✅ Shopify | none |  | We hold no accounts. Customer deletion and erasure is done in Shopify admin (customer privacy / erase personal data). | None in code. See section 23 retention item. |

### 14. Application Security

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| SQL injection | ➖ N/A | none |  | No SQL database. | None. |
| NoSQL injection | ➖ N/A | none |  | No NoSQL store. Storefront GraphQL queries are static strings, and user input (handle, cartId) goes only into GraphQL variables (lib/shopify/content.js:223-226, cart.js:53). | None. |
| XSS | 🟡 Partial | P2 | v2 improved | JSON-LD now escapes "<" (lib/format.js jsonLd). Remaining: blog contentHtml is rendered raw (trusted admin content). | Escape JSON-LD with JSON.stringify(x).replace(/</g, '<'). The original fix's replace(/</g,'<') does nothing. Add a CSP (see the headers item). Sanitising blog HTML is optional. |
| CSRF | ✅ Our code | none |  | Server Actions are POST-only, and Next 16 rejects any Server Action whose Origin host differs from host/x-forwarded-host (node_modules/next/dist/docs/01-app/02-guides/data-security.md:550). The cart cookie is SameSite=Lax (cart.js:68). The webhook is HMAC-authenticated. | After the baesafe.in switch, confirm the Hostinger CDN forwards the public Host, otherwise add serverActions.allowedOrigins. |
| SSRF | ✅ Our code | none |  | Server fetches go only to the env-configured Shopify endpoint (lib/shopify/client.js:29). next/image remotePatterns allows only https://cdn.shopify.com (next.config.mjs:9). | None. |
| IDOR | ✅ Our code | none |  | Cart id is read only from the httpOnly cookie, never from client arguments (cart.js:48, cart.js:83). Shopify cart GIDs include a secret key, and there are no order or user lookups on our site. | None. |
| Broken access control | ✅ Our code | none |  | Only two public server actions (addToCart, getCheckoutUrl) and one HMAC-protected route exist. Merchandise is resolved on the server from the catalogue (cart.js:39-46). | None. |
| Path traversal | ✅ Our code | none |  | Dynamic segments (legal slug, category slug, shop handle, blog handle) are looked up in in-memory lists or sent as GraphQL variables. There is no filesystem access with user input (no fs usage in app/lib). | None. |
| Remote code execution | ✅ Our code | P2 |  | No eval or new Function in our code. The main RCE surface is the React Server Components/Server Actions deserializer, which is on patched versions (next 16.4.6, react 19.2.8; npm audit reports 0). | Keep next and react on the latest patch and re-run npm audit before each deploy. |
| Command injection | ➖ N/A | none |  | No child_process, exec or spawn usage in app, lib, components or scripts. | None. |
| File upload vulnerabilities | ➖ N/A | none |  | No upload endpoints. Media is uploaded in Shopify admin. | None. |
| Malicious file uploads | ➖ N/A | none |  | No upload endpoints on our site. | None. |
| Directory listing exposure | ✅ Our code | none |  | next start serves only explicit files in public/ (images, logos, videos) with no directory index. Repo folders like Banners/, brand-videos/ and docs/ are not in public/. | None. |
| Sensitive information disclosure | ✅ Our code | none |  | poweredByHeader is false (next.config.mjs:16). The token is behind 'server-only' (lib/shopify/client.js:1). The addToCart catch returns only 'unavailable' (cart.js:73-75), and the webhook echoes only tag names (route.js:47). The userErrors message (cart.js:62) can expose at most public variant IDs or stock text. Missing headers are already tracked separately. | No action needed. Optionally map userErrors to fixed reason codes in cart.js:62 for cleaner client messages. |
| Insecure deserialization | ✅ Our code | P2 |  | Our code only JSON.parses Shopify responses (client.js:51). Server Action payload decoding is done by React and Next, which are patched. | Keep react and next patched. |
| Clickjacking | ✅ Our code | none | v2 fixed | X-Frame-Options: SAMEORIGIN and CSP frame-ancestors 'self' on every response (next.config.mjs). Verified live. | Done |
| Open redirect | ✅ Our code | none |  | The only programmatic redirect is to Shopify's checkoutUrl, fetched on the server for the cookie's cart (lib/useCart.js:77, cart.js:88). No redirect() or Location header takes request input. Hero hrefs come from Shopify metaobjects (content.js:96), and React 19 blocks javascript: URLs. | None. |
| HTTP request smuggling | ➖ N/A | none |  | There is no custom HTTP parsing or proxy in our code. Parsing is done by Hostinger's managed CDN and proxy and by Node 22's strict llhttp (package.json engines '>=22 <23'), so there is nothing to configure beyond normal patching. | Keep the Hostinger Node.js runtime on the latest 22.x patch and redeploy after Node security releases. |
| Header injection | ✅ Our code | none |  | Response headers are never built from user input, and outbound headers go through undici fetch (lib/shopify/client.js:37), which rejects CR/LF, so splitting is impossible. Forwarding a client-controlled IP is the separate Buyer-IP item and should not be counted twice. | None for header injection. Fix Buyer-IP trust under its own item. |
| Prototype pollution | ✅ Our code | none |  | No deep-merge of request input. addToCart destructures only handle, sku and quantity (cart.js:36), and handle and SKU are compared with === against catalogue entries (catalogue.js:88-89, cart.js:41). | None. |
| Mass assignment | ✅ Our code | none | v2 fixed | Quantity is validated; merchandiseId already resolved server-side. | Done |
| CORS exploitation | ✅ Our code | none |  | No Access-Control-Allow-Origin header is set anywhere, so browsers apply same-origin rules. The webhook is server-to-server. | None. |
| DNS rebinding | ➖ N/A | none |  | Production does not trust Host for authorisation, and there are no internal-only services or dev servers exposed. | None. |
| Server-side template injection | ➖ N/A | none |  | No server template engine; React JSX only. | None. |
| Dependency vulnerabilities | ✅ Our code | P2 |  | npm audit and npm audit --omit=dev both report 0 vulnerabilities, with next 16.4.6 (commit 52b5063 upgraded for advisories) and react 19.2.8. Version ranges use ^, so builds can pick up new minor versions. | Run npm audit in the deploy checklist. Commit package-lock.json and use npm ci on Hostinger if supported. |
| Secrets exposed in source code | ✅ Our code | none |  | git log --all -p shows no shpat/shpss/rzp/sk_live/PEM or 32-hex secrets outside commit hashes. .env.local was never committed and is ignored by .gitignore:4. .env.example has empty values. Untracked scripts/ and .claude/ contain no secrets. The token is read only in 'server-only' modules (lib/shopify/config.js:1, client.js:1) and is never NEXT_PUBLIC_. | None. Keep secrets only in Hostinger env vars. |
| Debug endpoints exposed | ✅ Our code | none |  | The only API route is /api/shopify/revalidate (POST, HMAC). No health, debug or preview routes. scripts/check-checkout.mjs is a CLI script and is not served. | None. |
| Sensitive data in logs | ✅ Our code | P2 |  | Logs contain Shopify error objects (status and GraphQL errors) only, with no tokens, cart ids, IPs or personal data (cart.js:74,90, content.js:78,216, catalogue.js:80). Minor issue: content.js:232 interpolates the URL-supplied blog handle, which allows log forging via %0A. | Log JSON.stringify(handle) or truncate it. Otherwise fine. |

### 14. Application Security (extra)

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Webhook HMAC: raw body and timing-safe compare | ✅ Our code | none |  | Raw body is read with request.text() before parsing (route.js:25). HMAC-SHA256 over the raw body is compared with a length check plus crypto.timingSafeEqual (route.js:26-37). The route refuses requests when the secret is missing (route.js:23). | None. |
| Webhook replay and oversized body | ✅ Our code | none | v2 fixed | Webhook rejects bodies over 1 MB before buffering (413). Replays remain harmless (idempotent revalidation). Verified live. | Done |
| Shopify-Storefront-Buyer-IP spoofing / server action rate limiting | ✅ Our code | none | v2 improved, v3 fixed | Hostinger CDN confirmed to send x-real-ip (27 Nov); buyerIp() reads it first; cf-connecting-ip not trusted. | Done |
| Security headers / CSP | 🔴 Code gap | P2 | v2 improved | Added HSTS, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors. Remaining: full script CSP (needs nonces). | Add one headers() block in next.config.mjs with HSTS, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, X-Frame-Options: DENY and frame-ancestors 'none'. Ship CSP as Content-Security-Policy-Report-Only first, allowing cdn.shopify.com for images and media, per node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md. |
| Age gate bypass | 🟡 Partial | P2 |  | The gate is client-only and renders null until mounted (components/layout/AgeGate.jsx:76), so the server HTML is readable without JS. bs_age_ok is a plain client-set cookie (AgeGate.jsx:19-22), and the 'Not yet' view still offers the enter button (AgeGate.jsx:136). This is self-attestation by design, which is normal for this category but gives no hard enforcement. | Accept it as self-declaration and record that decision in the legal pages. If counsel asks for more, add an 18+ confirmation at Shopify checkout (a checkout terms checkbox or order attribute) rather than hardening the client gate. |

### 15. Frontend & Browser Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Double-click submission | ✅ Our code | none |  | inFlight ref (useCart.js:43-44) plus disabled={pending} (StickyBuyBar.jsx:132). The header cart button is not disabled (Header.jsx:176-181), but it only reads the cart. | Optionally disable the header button while checkoutPending. |
| Multiple form submissions | ➖ N/A | none |  | The site has no <form> or onSubmit. Contact and quiz post nothing. | None. |
| Stale frontend state | 🟡 Partial | P2 |  | PDP price and availability come from the ISR catalogue, the hcdn cache and the router cache. Nothing re-fetches on the client (StickyBuyBar.jsx:16-20). Checkout uses live data, so the impact is cosmetic. | Acceptable once the webhooks hit production. Optionally fetch live variant availability on PDP mount. |
| Race conditions in frontend requests | ✅ Our code | none |  | Next dispatches server actions one at a time per tab. Each button's hook has its own inFlight guard (useCart.js:26,43). | None. |
| Out-of-order API responses | ✅ Our code | none |  | Actions are serialized, and the status timer is cleared on each update (useCart.js:31-37). | None. |
| Component rendering bugs | ✅ Our code | none | v2 fixed | VariantPicker marks sold-out packs; buy buttons disable with "Sold out"; page defaults to the first available pack (lib/availability.js). | Done |
| Hydration mismatch | ✅ Our code | none |  | Browser-only state is gated behind mount effects (AgeGate.jsx:31-34, 76). There is no Math.random or Date in client render. Footer's year is rendered on the server. | None. |
| Broken optimistic UI updates | ➖ N/A | none |  | No optimistic updates. 'Added' shows only after the server returns ok (useCart.js:53-54). | None. |
| UI and backend state mismatch | ✅ Our code | none | v2 fixed | Cart mutations request `warnings`; out-of-stock / not-enough-stock show as errors, not "Added". | Done |
| Browser refresh during payment | ✅ Shopify | none |  | Payment runs on Shopify hosted checkout, not on our pages. | None. |
| Browser back-button issues | ✅ Our code | none | v2 improved, v3 fixed | ?pack=N selects the pack on load and selecting a pack updates the URL (dbca2f6). | Done |
| Session expiration during checkout | ✅ Shopify | none |  | Our site has no sessions. The checkout session is Shopify's. | None. |
| Local storage corruption | ➖ N/A | none |  | localStorage and sessionStorage are not used anywhere. | None. |
| Cookie expiration | ✅ Our code | none | v2 fixed | Expired cart cookie now surfaces as "Your bag is empty". | Done |
| Third-party cookie restrictions | ✅ Our code | none |  | The cart cookie is first-party and httpOnly. The handoff to Shopify is via checkoutUrl, so no third-party cookies are needed. | None. |
| Cross-tab synchronization failure | ✅ Our code | P2 |  | All tabs share the cookie and one Shopify cart, and no cart state is held client-side. The only gap is the first-add cookie race (cart.js:57-71). | See Lost updates. |
| Memory leaks | ✅ Our code | none |  | Timers, listeners and observers are cleaned up (useCart.js:29, StickyBuyBar.jsx:180, Header.jsx:46, AgeGate.jsx:73). | None. |
| Infinite rendering loops | ✅ Our code | none |  | Effects that set state are guarded (Header.jsx:49-51) or run once. | None. |
| JavaScript execution failure | 🟡 Partial | P2 |  | Confirmed. Reveal sets initial='offscreen' {opacity:0} (components/ui/Reveal.jsx:14-21,36), which Motion writes into the SSR inline style, so with JS blocked or failed those sections stay invisible. Add to Cart and checkout also require JS. | Add a <noscript><style> rule that forces the reveal wrappers to opacity:1 and transform:none, or switch to a CSS-only reveal. |
| Browser compatibility issues | ✅ Our code | P2 |  | Next 16 and React 19 defaults with no custom polyfills. IntersectionObserver and AbortSignal.timeout are server-only or widely supported. Not tested on old Android WebViews. | Smoke-test on low-end Android Chrome and Samsung Internet. |
| Mobile viewport issues | ✅ Our code | none |  | Next adds the default viewport meta. The sticky buy bar reserves bottom padding (page.js:283, pb-28) and hides its label below sm. | None. |
| Offline mode inconsistency | ➖ N/A | none |  | No service worker or offline mode. An offline add is caught and shows Try again (useCart.js:59-61). | None. |
| Slow image loading | 🟡 Partial | P2 |  | next/image with webp and sharp 0.35.5 is installed. Gallery.jsx:50 marks the first image priority, which Next 16 has deprecated in favour of preload (image.md:294). On-demand sharp resizing on a 1-core plan makes first hits slow until the .next/cache/images and hcdn caches warm. | Pre-compress or resize the large local PNGs, rename priority to preload, warm the key images after each deploy, and rely on the hcdn cache. |
| Broken lazy loading | ✅ Our code | none |  | next/image lazy-loads by default and videos use preload=none (VideoShowcase.jsx:41). See the JS-failure item for the Reveal caveat. | None. |
| Accessibility failures | 🟡 Partial | P2 |  | Confirmed. The basics are in place (role=status aria-live at StickyBuyBar.jsx:138-140, aria-pressed in VariantPicker.jsx:18). The header cart button is a static aria-label='Cart' with no count and no empty-cart feedback (Header.jsx:176-184), and sold-out is never rendered or announced. | Use aria-label={`Cart, ${count} items`}, announce 'Your cart is empty' through a live region, and add a sold-out label to the variant buttons. |

### 16. Search & Recommendation Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Search indexing delay | ➖ N/A | none |  | There is no search index or engine. The header Search icon simply links to /shop (Header.jsx:173). | None |
| Stale search index | ➖ N/A | none |  | No search index exists. | None |
| Deleted products in search | ➖ N/A | none |  | No search feature exists. | None |
| Out-of-stock products in search | ➖ N/A | none |  | No search feature exists. | None |
| Incorrect search ranking | ➖ N/A | none |  | No search feature exists. | None |
| Search timeout | ➖ N/A | none |  | No search backend exists. | None |
| Search engine downtime | ➖ N/A | none |  | No search engine exists. | None |
| Search query injection | ➖ N/A | none |  | No search query is executed anywhere, so injection has no surface; the unused SearchAction in WebSite JSON-LD (app/layout.js:82-87) is an unrelated structured-data nit (Google retired the sitelinks search box anyway). | None for injection; optionally delete the SearchAction block from app/layout.js. |
| Special character handling | ➖ N/A | none |  | No search input exists. | None |
| Unicode search problems | ➖ N/A | none |  | No search input exists. | None |
| Typo handling failure | ➖ N/A | none |  | No search input exists. | None |
| Incorrect filters | 🔴 Code gap | P2 |  | Same defect as invalid categories: /category/condoms includes both bundles because productType 'Condoms' is a category key (lib/shopify/catalogue.js:216-218, 122-124). | Change the bundles' productType to 'Kit' in Shopify, or match on tags only. |
| Incorrect pagination | ✅ Our code | none |  | There is no UI pagination. The catalogue fetch follows cursors up to 5×100 and throws on a malformed page, falling back to local data (catalogue.js:133-155). | None |
| Duplicate search results | ✅ Our code | none |  | Listings de-duplicate by handle: local handles are skipped when appending (catalogue.js:71-72), and getCategoryItems excludes handles already present (catalogue.js:120-124). | None |
| Search cache inconsistency | ➖ N/A | none |  | No search cache exists. | None |
| Recommendation service failure | 🟡 Partial | P2 |  | The quiz is static client scoring and cannot fail as a service, but it recommends via local getProduct (components/quiz/QuizExperience.jsx:9, links /shop/<handle>) with no availability or removal check. | Pass the live catalogue to the quiz and skip handles that are missing or available===false. |
| Incorrect personalization | ➖ N/A | none |  | There are no user accounts or personalization. The Quiz is stateless. | None |
| Cold-start recommendation failure | ➖ N/A | none |  | Recommendations are rule-based weights, with no behavioural model. | None |

### 17. Shipping & Delivery Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Invalid shipping address | 🟡 Partial | P1 |  | Shopify checkout validates address fields and the format of Indian PIN codes, but nothing checks courier serviceability, which lib/legal.js:186 hints at ('may be subject to serviceability checks'). An unserviceable PIN code still produces a paid order. | Use a shipping app (Shiprocket) or pincode-serviceability app at checkout, or cancel and refund unserviceable orders under an SOP. |
| Incorrect shipping fee | 🟠 Settings/process gap | P1 |  | Rates live only in Settings > Shipping and delivery and have not been verified. The site shows no fee anywhere, and shippingPolicy is null (re-verified). | Set the India zone rates and any free-shipping threshold, and publish the shipping policy in Settings > Policies. |
| Shipping provider downtime | 🟠 Settings/process gap | P2 |  | No carrier is integrated yet (docs/PLAN.md:328), and an outage would only delay dispatch, not lose orders. | Use a multi-courier aggregator so a different courier can be picked when one is down. |
| Shipment creation failure | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Manual AWB booking; tracking entered on fulfilment. | Set up Shiprocket or similar, synced to Shopify fulfilments. |
| Duplicate shipment creation | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Ship only from Unfulfilled; fulfil before handover. | Create AWBs only through the app, from orders still unfulfilled. |
| Tracking number duplication | ➖ N/A | none |  | We never generate tracking numbers: AWBs are unique numbers issued by the courier, so the only possible duplication is a manual typo. | Let the shipping app write tracking numbers to Shopify instead of typing them. |
| Tracking updates delayed | 🟠 Settings/process gap | P2 |  | Shopify sends the shipping-confirmation email once a fulfilment with tracking exists, but the SMS promised at lib/legal.js:211 has no channel. | Add an SMS/WhatsApp notification app, or reword the policy to say email. |
| Tracking status inconsistency | 🟠 Settings/process gap | P2 |  | Status depends on a courier-to-Shopify sync that does not exist yet. | Use a shipping app that pushes delivery status to Shopify. |
| Lost shipment | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Write an SOP: open a courier claim after N days without a scan, then reship or refund in Shopify. |
| Damaged shipment | 🟡 Partial | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Write an SOP: verify the photos, then create a replacement order or refund in Shopify, and file a courier claim if it was damaged in transit. |
| Delivery failure | 🟡 Partial | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Turn on NDR handling and RTO flows in the shipping app, and mark RTO orders cancelled or refunded in Shopify. |
| Duplicate delivery confirmation | ✅ Shopify | none |  | Delivery status is set once on the Shopify fulfilment; our server is not involved. | None. |
| Incorrect delivery status | 🟠 Settings/process gap | P2 |  | Depends on the courier sync, which is not set up. | Use a shipping app with status sync to Shopify. |
| Delivery address changed after dispatch | 🟠 Settings/process gap | P2 |  | Shopify allows address edits only before fulfilment, and changing it after dispatch is a courier request. | Write an SOP: request the address change through the courier or app, otherwise RTO and reship. |
| Partial shipment | ✅ Shopify | none |  | Shopify supports multiple fulfilments per order. | None. |
| Multiple warehouse fulfilment failure | ➖ N/A | none |  | Single stock location; no multi-warehouse routing. | None. |
| Return shipment failure | 🟠 Settings/process gap | P2 |  | The hygiene policy keeps returns rare, and reverse pickup is not set up. | Arrange reverse pickup through the aggregator for approved returns. |
| Cash-on-delivery reconciliation failure | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Each week, match the courier COD remittance report to Shopify COD orders, mark them paid, and chase any gaps. |
| Incorrect delivery estimate | 🟡 Partial | P2 |  | Only static ranges appear (lib/legal.js:191-198). No estimate per PIN code is shown, but no wrong estimate is shown either. | Optional: show the courier's expected delivery date at checkout through the shipping app. |
| Delivery webhook duplication | ➖ N/A | none |  | No delivery webhooks reach our server; route.js only handles cache tags. | None. |

### 18. Returns, Refunds & Cancellation

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate return request | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Record each return in Shopify against the order so a second request is visible. |
| Return after allowed period | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Set Shopify return rules (return window) and publish the refund policy in Settings > Policies. |
| Return of non-returnable product | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Mark the condom and lube products as final sale in Shopify return rules. |
| Return without valid order | ✅ Shopify | none |  | Shopify returns are always created against an existing order. | None. |
| Return of already refunded item | ✅ Shopify | none |  | Shopify limits returnable and refundable quantities. | None. |
| Partial return calculation errors | ✅ Shopify | none |  | Shopify calculates line-level refunds, including discount allocation. | None. |
| Duplicate refund | ✅ Shopify | none |  | Shopify caps refunds at the refundable amount, for prepaid orders. | None. |
| Refund amount mismatch | ✅ Shopify | none |  | Shopify does not allow a refund above the captured amount. | None. |
| Refund without successful payment | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. COD refunds only after remittance, logged with UTR. | Refund COD only after the remittance is confirmed, and record it in Shopify as a manual refund noting the UTR. |
| Refund after chargeback | 🟠 Settings/process gap | P2 |  | Nothing checks the gateway for an open dispute before staff issue a refund, which can lead to paying out twice. | Add an SOP step: check the gateway dispute status before refunding. |
| Refund processing timeout | ✅ Shopify | none |  | The gateway processes the refund and Shopify shows its status; policy states 5-10 business days (lib/legal.js:164). | None. |
| Inventory not restored after return | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Write an SOP: restock only sealed, resaleable, non-intimate items. |
| Inventory restored before returned item inspection | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. | Leave 'Restock' unticked until the item has been inspected. |
| Cancellation after dispatch | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Policy text still says cancellation refunds are "automatic"; SOP says always tick Refund. Reword at legal review. | Reword it to 'refunded in full on cancellation', always cancel with refund, and add a clause for after dispatch (RTO, refund minus shipping). |
| Cancellation and payment race condition | ✅ Shopify | none |  | Shopify serialises payment capture and cancel/refund on the order. | None. |
| Cancellation and shipment race condition | 🟠 Settings/process gap | P2 |  | Fulfilment is manual, so a cancelled order could still be packed and shipped. | Check order status before packing. A shipping app should cancel the AWB when the Shopify order is cancelled. |
| Refund webhook not received | ✅ Shopify | none |  | Refund webhooks go gateway -> Shopify; our server has none. | None. |
| Return status inconsistency | 🟠 Settings/process gap | P2 |  | Returns live in email, not in Shopify returns. | Record every return in Shopify admin. |
| Refund reconciliation failure | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Refund log with UTR. | Keep a log of each COD refund (UTR) as a manual refund or order note in Shopify. |

### 19. Scalability & Performance Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Traffic spikes | 🟡 Partial | P1 |  | ISR HTML is cheap to serve, but a single process on 1 CPU also serves on-demand sharp optimisation and 129 MB of MP4s in public/videos. Whether hcdn caches /_next/static, images or video is unverified, and influencer campaigns make spikes likely. | Confirm hcdn caching with response headers after the cutover. Move videos to Shopify Files through the home_video metaobjects, and set unoptimized or a Shopify loader for cdn.shopify.com images. |
| Flash sale overload | 🟡 Partial | P2 |  | Checkout, inventory and payment are on Shopify. Our server only proxies cart mutations, and reads come from cache. | Before a planned sale, load-test Add to Cart against a development store, and make sure videos and images are offloaded. |
| Database overload | ➖ N/A | none |  | The architecture has no database. | None. |
| CPU exhaustion | 🟡 Partial | P2 |  | The sharp work behind next.config.mjs images.formats is cached on disk after the first request for each width, so CPU spikes are mostly transient after each deploy or cache clear. They contribute to 'Traffic spikes' rather than being sustained exhaustion. | Bypass the optimiser for cdn.shopify.com images, which Shopify already resizes and converts to webp/avif through URL parameters, and pre-size local images. |
| Memory exhaustion | 🟡 Partial | P2 |  | --max-old-space-size=2048 applies only to the build script (package.json). npm start has no heap cap, so V8's default, which is sized from the host's RAM, can exceed the 3 GB LVE limit, and the process is killed rather than garbage-collecting. | Change the start script to NODE_OPTIONS=--max-old-space-size=1536 next start. |
| Disk exhaustion | 🟡 Partial | P2 |  | .next/cache grows with ISR pages, fetch entries and optimised images. Random /blogs/<handle> requests add fetch-cache entries, not page entries, because the route is dynamic. | Watch disk and inode usage in hPanel, and validate blog handles against the cached post list (see 'Cache penetration'). |
| Thread pool exhaustion | 🟡 Partial | P2 |  | sharp's async operations queue on the 4-thread libuv pool, the same pool that dns.lookup and fs use. The claim that sharp uses its own threads is not accurate. So heavy concurrent optimisation can delay DNS for Shopify fetches, though this is only likely under spikes. | Offload image work from the server (see 'CPU exhaustion'). Optionally set UV_THREADPOOL_SIZE=8. |
| Connection pool exhaustion | ➖ N/A | none |  | There is no database connection pool. Outbound HTTP uses Node's undici global agent. | None. |
| Cache stampede | ✅ Our code | P2 |  | ISR serves stale while revalidating, and Next deduplicates regeneration per path. React cache() deduplicates getCatalogue within a render (catalogue.js:45). | None. |
| Cache avalanche | ✅ Our code | P2 |  | All catalogue pages share one 300s tag. Stale-while-revalidate keeps serving cached pages while they refresh, and the burst is only about 20 small Shopify reads. | None at this catalogue size. |
| Cache penetration | 🔴 Code gap | P2 |  | /blogs/[handle] has no generateStaticParams, so it is a dynamic route that renders on every request. Each unknown handle triggers a fresh Shopify call and stores a fetch-cache entry keyed by the handle (blogs/[handle]/page.js:36-38, content.js getBlogPost). | Look the handle up in the cached getBlogPosts() list and call notFound() before fetching. Add generateStaticParams from getBlogPosts, keeping dynamicParams true so new posts still work. |
| Hot keys in Redis | ➖ N/A | none |  | The architecture has no Redis. | None. |
| Uneven load distribution | ➖ N/A | none |  | There is a single instance, so there is nothing to distribute. | None. |
| Load balancer imbalance | ➖ N/A | none |  | There is no load balancer. | None. |
| Slow API responses | 🟡 Partial | P2 |  | Reads come from the ISR and fetch cache. Only cart mutations wait on a live Storefront call (cart.js:51-60), and the button shows a pending state meanwhile. | Use a shorter timeout for cart mutations (see 'Excessive timeout configuration'). |
| High database latency | ➖ N/A | none |  | The architecture has no database. | None. |
| Excessive garbage collection | ✅ Our code | none |  | Allocation per request is small (5 products, React cache). Nothing grows at module level. | None. |
| Memory leaks | ✅ Our code | P2 |  | There are no module-level Maps or arrays that grow, and lib/shopify/* uses only React cache() scoped to a request. Client timers are cleared on unmount (useCart.js:29). | Watch process memory in hPanel after launch. |
| Excessive object allocation | ✅ Our code | none |  | The catalogue is mapped once per render and deduplicated by cache(). | None. |
| Large payload processing | ✅ Our code | P2 |  | Queries are bounded: images(first:10), variants(first:50), metaobjects first:100, articles first:50. Note that Next's fetch cache won't store entries over 2 MB if the catalogue grows a lot. | None now. Watch for 'over 2MB' warnings in the logs. |
| Unbounded queries | ✅ Our code | none |  | catalogue.js:133 has a MAX_PAGES=5 hard stop, and the contentQueries.js first: arguments are bounded. | None. |
| Unbounded result sets | ✅ Our code | none |  | Results are capped at 500 products, 100 metaobjects per type and 50 articles. | None. |
| Excessive logging | ✅ Our code | P2 |  | There are only 9 console calls, all on error paths. During an outage, every render logs the full error object. | Optionally rate-limit the fallback logs. |
| Slow cold starts | 🟡 Partial | P2 |  | Most routes are prerendered (prerender-manifest). Blog post pages render on every request because the route is dynamic, and image optimisation runs cold after each deploy. | Make blog posts ISR with generateStaticParams, and request the key URLs once after each deploy. |
| Autoscaling delays | ➖ N/A | none |  | Fixed Hostinger shared plan with no autoscaling. | None. |
| Autoscaling oscillation | ➖ N/A | none |  | There is no autoscaling. | None. |
| CDN cache invalidation failure | 🟠 Settings/process gap | P2 | v3 improved | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). | After the cutover, check the hcdn cache headers on an HTML page. Either bypass hcdn for HTML or enable purge-on-deploy in hPanel. Optionally use {expire:0} for inventory topics. |
| Bandwidth exhaustion | 🟡 Partial | P2 |  | The 129 MB public/videos folder (files up to 16 MB) is served from origin. preload='none' and IntersectionObserver limit the waste (VideoShowcase.jsx:22,41), and the plan bandwidth is unmetered. | Serve videos from Shopify Files through the home_video metaobjects. |
| Noisy neighbor resource contention | 🟠 Settings/process gap | P2 |  | Shared LVE hosting is outside code control. | Watch hPanel resource graphs, and upgrade to a VPS if limits are hit. |

### 20. Caching Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Stale cache | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | Use revalidateTag(tag,{expire:0}) in the webhook route, which Next docs recommend for external webhook invalidation. |
| Cache invalidation failure | 🟠 Settings/process gap | P2 | v3 improved | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). | After cutover re-point webhooks to https://baesafe.in/api/shopify/revalidate, add collections/metaobjects/articles topics where available, ensure SHOPIFY_WEBHOOK_SECRET is set in Hostinger (else 503 at route.js:23), and send a test notification expecting 200. |
| Cache stampede | ✅ Our code | P2 |  | Next's response cache de-duplicates concurrent regenerations of the same ISR key within a process, and stale-while-revalidate means visitors never wait on Shopify. Every page reads the single shared catalogue fetch entry. | None |
| Cache avalanche | ✅ Our code | P2 |  | Page entries expire on their own visit-triggered schedule, and stale-while-revalidate serves stale content during refresh. A webhook staling all catalogue pages at once still triggers only lazy, per-visit revalidation. | None |
| Cache penetration | 🟡 Partial | P2 |  | app/blogs/[handle] has no generateStaticParams (no /blogs/* in prerender-manifest), so each unique random handle triggers a Storefront fetch and writes a cache entry (lib/shopify/content.js:222-234); /shop/<random> does no upstream call. | Add generateStaticParams for blogs from getBlogPosts, reject handles not matching /^[a-z0-9-]{1,100}$/ before fetching, and rely on hcdn rate limiting. |
| Cache poisoning | 🟡 Partial | P2 |  | No request-derived input feeds cached output, so classic poisoning does not apply; the real issue is that a Shopify error renders and ISR-caches the local fallback (lib/shopify/catalogue.js:79-82) for one 300s window, and blog errors cache [] (content.js:215-218). | On fetch error rethrow in page-level data paths so ISR keeps serving the last good page, keeping the local fallback only for build-time or first-ever render. |
| Cache key collisions | ✅ Our code | P2 |  | The fetch cache key includes URL, body and variables. Cart calls are no-store (cart.js:33), and React cache() is scoped to a request. A CDN in front must keep the _rsc query parameter in its cache key, or HTML and RSC payloads can collide. | Check that hcdn does not strip query strings, and that it honours Vary or _rsc. |
| Incorrect TTL | 🟡 Partial | P2 |  | prerender-manifest confirms /about, /contact, /legal/*, /discreet-shipping have revalidate=false, but the only catalogue data they embed is the local Footer list, which only changes on redeploy anyway; 300s/600s TTLs fit prices and content. | Accept, or move the Footer to live data; optionally set expireTime in next.config to shorten the 1-year stale-while-revalidate sent to the CDN. |
| Redis downtime | ➖ N/A | none |  | No Redis. The Next cache is local disk plus memory. | None |
| Redis memory exhaustion | ➖ N/A | none |  | No Redis. | None |
| Redis eviction issues | ➖ N/A | none |  | No Redis. | None |
| Hot key problem | ➖ N/A | none |  | There is no distributed cache. The single catalogue entry is read from local disk. | None |
| Cache/database inconsistency | ✅ Our code | none | v2 fixed | Shopify cart warnings now override the cached flag. | Done |
| Cache warming failure | 🟡 Partial | P2 |  | generateStaticParams prerenders live handles at build (app/shop/[handle]/page.js:21-24); a Shopify outage during a Hostinger build bakes local data into every page until its first 300s revalidation. | Run a Storefront health check (e.g. scripts/check-checkout.mjs) before triggering a deploy and redeploy if build logs show '[shopify] catalogue fetch failed'. |
| Distributed cache synchronization failure | 🟠 Settings/process gap | P2 |  | Verified tagsManifest is an in-process Map (node_modules/next/dist/server/lib/incremental-cache/tags-manifest.external.js), so with multiple or recycled Hostinger Node workers a webhook reaches one process; staleness is still bounded by the 300s/600s TTL. | Confirm Hostinger runs a single long-lived `next start` process; otherwise accept the TTL bound (no shared cache handler needed at this scale). |
| User-specific data leakage through shared cache | ✅ Our code | none |  | ISR pages read no cookies or headers. The cart id sits in an httpOnly cookie and is used only inside no-store Server Actions (cart.js:32-34, 47, 83). The AgeGate cookie is client-side only (AgeGate.jsx:13-21). | None |
| CDN serving outdated content | 🟠 Settings/process gap | P2 | v3 improved | Verified 27 Nov: Hostinger CDN caches HTML (x-hcdn-cache-status HIT) for s-maxage=300. Origin refreshes instantly on webhooks; shoppers may see a page up to 5 min old. Checkout always uses live Shopify price/stock. Instant purge needs a Hostinger API token (yours). | After cutover run curl -I on /shop and a PDP to inspect hcdn cache headers; configure hcdn to cache only /_next/static and images (bypass HTML/RSC), or set expireTime in next.config to cap stale-while-revalidate. |

### 21. Infrastructure & Deployment Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Server crash | 🟠 Settings/process gap | P1 |  | The repo has no supervisor, and Hostinger's restart behaviour for `next start` is unverified. There is no uptime monitor. | Confirm auto-restart with Hostinger support or hPanel, and add an external uptime monitor with phone or email alerts. |
| Container crash | ➖ N/A | none |  | No containers. Hostinger runs the managed Node process directly. | None. |
| Container restart loop | ➖ N/A | none |  | No containers. | None. |
| Docker image incompatibility | ➖ N/A | none |  | No Docker. Hostinger builds from Git with Node 22 (.nvmrc, engines >=22 <23). | None. |
| Deployment failure | 🟡 Partial | P2 | v2 improved, v3 improved | main is protected: CI "build" check required, no force-push/deletion. Hostinger still builds main on every push; CI catches failures but does not block that deploy. | Add a GitHub Action that runs npm run build on PRs, commit scripts/, and run check:checkout after each deploy. |
| Rolling deployment inconsistency | ✅ Our code | none | v2 fixed | Both cart hooks catch UnrecognizedActionError and reload the page. | Done |
| Blue-green deployment failure | ➖ N/A | none |  | Hostinger does a single in-place deploy, not blue-green. | None. |
| Database migration during deployment failure | ➖ N/A | none |  | There is no database or migrations. | None. |
| Environment variable misconfiguration | ✅ Our code | none | v2 fixed | instrumentation.js checks Shopify config and credentials at start-up and logs [shopify] CONFIG errors. | Done |
| Secret rotation failure | 🟠 Settings/process gap | P2 |  | Rotation needs a matching Hostinger env change and a redeploy. Staleness meanwhile is limited by the TTLs. | Document the order in the runbook: create the new token, update the env, redeploy, verify, then revoke the old token. |
| SSL certificate expiration | 🟡 Partial | P2 |  | Hostinger auto-renews the free SSL (DEPLOY-HOSTINGER.md:75-76), but nothing monitors expiry. | Add an expiry alert in the uptime monitor. |
| DNS propagation issues | 🟠 Settings/process gap | P2 |  | The webhooks still target the preview URL. If that URL stops resolving after the cutover, revalidation stops, but staleness is still limited to 300s or 600s by the ISR TTLs, so this is not P1. | After the cutover, point the webhooks at https://baesafe.in/api/shopify/revalidate, use 'Send test notification' and expect a 200, and set the Shopify primary domain. |
| Cloud provider outage | 🟠 Settings/process gap | P2 |  | A single Hostinger origin is a single point of failure. That is an accepted risk at this scale. | Accept the risk, or keep a minimal Shopify Online Store theme as a DNS fallback. |
| Availability zone failure | ➖ N/A | none |  | A single shared host with no multi-AZ setup. Covered by 'Cloud provider outage'. | None. |
| Region failure | ➖ N/A | none |  | Single region by design. Covered by 'Cloud provider outage'. | None. |
| Disk failure | ➖ N/A | none |  | The server holds no persistent business data, only cache and build output that can be rebuilt from Git. The availability side is already covered under 'Cloud provider outage'. | None beyond a redeploy from Git. |
| Storage corruption | 🟡 Partial | P2 |  | A corrupt .next/cache only affects cached renders, and a redeploy rebuilds it. | Add 'redeploy to clear cache' to the troubleshooting table in DEPLOY-HOSTINGER.md section 7. |
| Backup failure | ✅ Our code | none | v3 fixed | npm run backup:content (products, metaobjects, blog posts) + monthly Shopify CSV export procedure. | Done |
| Disaster recovery failure | 🟡 Partial | P2 | v3 documented | Disaster recovery runbook in OPERATIONS.md (site down, bad deploy, leaked token, domain, rebuild from nothing). Not rehearsed. | Store the env values in a password manager and do one test rebuild from scratch. |
| Health check misconfiguration | ✅ Our code | none | v2 fixed | GET /api/health makes an uncached Storefront call; 503 when Shopify is down. Verified live: {"ok":true}. | Done |
| Auto-recovery failure | 🟠 Settings/process gap | P1 |  | Whether Hostinger restarts the process after a crash or LVE OOM kill is unknown. This duplicates 'Server crash'. | Confirm Hostinger's restart policy and add uptime alerts. |
| Resource quota exhaustion | 🟡 Partial | P1 |  | The on-host build (2 GB heap) may run in the same 3 GB LVE as the live process, risking an OOM kill during deploys. On-box sharp and video serving share the same quota. | Cap the runtime heap, offload images and videos, deploy off-peak, and watch hPanel limit-hit counters. |
| Firewall misconfiguration | 🟠 Settings/process gap | P2 |  | It is unverified whether the WAF or hcdn blocks Shopify webhook POSTs, or changes Host or Origin enough to break Next's Server Action origin check. | After the domain switch, send a Shopify test webhook and run Add to Cart through the production domain. |
| Kubernetes scheduling failure | ➖ N/A | none |  | No Kubernetes. | None. |
| Container resource limits exceeded | ➖ N/A | none |  | No containers. The LVE limits are covered under 'Resource quota exhaustion'. | None. |

### 22. Monitoring, Logging & Observability

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Missing error logs | 🟡 Partial | P2 | v2 improved | onRequestError logs [server] REQUEST_ERROR with route and digest. Remaining: no external error tracker (Sentry) yet. | Add instrumentation.js onRequestError plus Sentry (free tier) or similar, and add app/global-error.js. |
| Incorrect log levels | ✅ Our code | P2 |  | Fallbacks log at error or warn (catalogue.js:53,80, content.js:78). This is reasonable for now. | None. |
| Sensitive data in logs | ✅ Our code | none |  | ShopifyError details only hold the status or GraphQL errors (client.js:46-52). No token, headers, cart ID or buyer IP is logged. | Keep it that way when adding a tracker: scrub cookies and headers. |
| Log ingestion failure | 🟠 Settings/process gap | P2 |  | Logs exist only as Hostinger stdout. | Use an error tracker for anything actionable. |
| Log storage exhaustion | 🟠 Settings/process gap | P2 |  | Hostinger's retention and rotation are unknown, and log volume is low. | Check log retention in hPanel. |
| Incorrect timestamps | 🟡 Partial | P2 |  | console.* adds no timestamps, so we depend on the platform adding them. | An error tracker timestamps events, or prefix the [shopify] logs with new Date().toISOString(). |
| Missing distributed trace IDs | ➖ N/A | none |  | There is one service with no internal hops to trace. | None. |
| Broken request correlation | 🟡 Partial | P2 |  | ShopifyError details only include the status (client.js:46-48). The x-request-id header is not captured. | Add requestId: res.headers.get('x-request-id') to the ShopifyError details. |
| Incorrect metrics | ➖ N/A | none |  | No metrics are collected. Sales metrics come from Shopify Analytics. | None. |
| Missing alerts | 🟠 Settings/process gap | P1 | v2 improved, v3 improved | /api/health is live and returns 503 when Shopify is down; uptime monitor + alerts not yet set up (yours, free account). | Set up an uptime monitor on /api/health, error-tracker alerts on [shopify] errors, and a scheduled check:checkout run. |
| False-positive alerts | ➖ N/A | none |  | There are no alerts yet. | None. |
| False-negative alerts | ✅ Our code | none | v2 fixed | /api/health returns 503 on Shopify failure; fallback paths log CATALOGUE_UNAVAILABLE / CONTENT_FALLBACK markers. | Done |
| Alert fatigue | ➖ N/A | none |  | There are no alerts yet. | Keep the initial alerts to a few: down, Shopify failing, checkout check failing. |
| Monitoring service downtime | ➖ N/A | none |  | No monitoring service is in use yet. | None. |
| Metrics cardinality explosion | ➖ N/A | none |  | No metrics pipeline. | None. |
| Health checks reporting false success | ✅ Our code | none | v2 fixed | Same as False-negative alerts. | Done |
| Silent background job failures | 🟡 Partial | P2 |  | There are no jobs. ISR regeneration errors are caught and only logged, and webhook failures are visible only in Shopify admin. | Alert in the error tracker on [shopify] logs, and check webhook delivery in Shopify admin weekly. |

### 23. User & Account Edge Cases

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate email registration | ✅ Shopify | none |  | No registration on our site. Shopify enforces unique customer email. | None. |
| Duplicate phone registration | ✅ Shopify | none |  | No registration on our site. Shopify enforces unique customer phone numbers. | None. |
| Email case-sensitivity issues | ✅ Shopify | none |  | We store no emails. Shopify normalises customer email case. | None. |
| Phone number format inconsistency | ✅ Shopify | P2 |  | Phone is collected only in Shopify checkout, which normalises to E.164 with a country selector. | For COD, make phone required in Shopify checkout settings so delivery partners can confirm orders. |
| User deletes account with active orders | ✅ Shopify | none |  | No accounts on our site. Shopify keeps orders when a customer is deleted or erased (orders are anonymised, not removed). | None. |
| User changes email during checkout | ✅ Shopify | none |  | Checkout is fully hosted by Shopify; the email entered there is stored on the order. | None. |
| User changes password during an active session | ➖ N/A | none |  | No passwords or sessions on our site. Shopify customer accounts are passwordless OTP. | None. |
| User loses access to registered email | 🟠 Settings/process gap | P2 |  | Customer accounts and OTP login are entirely Shopify's, and our code has no recovery path. Recovering access needs a manual support process, and none is documented. | Write a short support runbook: verify identity by order number plus phone or shipping details, then update the customer email in Shopify admin > Customers. |
| Multiple accounts with the same identity | ✅ Shopify | none |  | Shopify keeps one customer record per email or phone and merges guest orders by email. | None. |
| Guest checkout account collision | ✅ Shopify | none |  | Shopify links guest orders to the existing customer with the same email. Our cart is anonymous with no identity attached (cart.js). | None. |
| Address deletion with pending orders | ✅ Shopify | none |  | Shopify orders keep a snapshot of the shipping address, independent of the customer's saved address book. | None. |
| User data deletion and retention conflicts | 🟠 Settings/process gap | P1 | v3 documented | Retention/erasure procedure drafted (OPERATIONS.md → Customer data). Needs legal review (DPDP Act) and policies published in Shopify. | After counsel review, publish the privacy and refund policies in Shopify Settings > Policies so checkout links to them, and keep /legal consistent. Document retention (about 8 years for GST invoices) and handle erasure requests through Shopify's 'Erase personal data'. |
| Concurrent profile modifications | ➖ N/A | none |  | No profiles on our site; Shopify owns customer records. | None. |
| Account suspension during payment | ➖ N/A | none |  | We have no account suspension. Payment runs on Shopify checkout and its gateway (not yet connected). | None. |
| Account suspension during order fulfilment | 🟠 Settings/process gap | P2 |  | There are no customer suspensions in this system. The real risk is the payment gateway or Shopify suspending the merchant over the sexual-wellness category and freezing payouts, which is a business and KYC matter, not code. | Declare the sexual-wellness category honestly during gateway KYC and pick a gateway that allows it. Keep COD as a fallback and keep the Shopify plan and account in good standing. |

### 24. Data Integrity & Consistency

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Duplicate records | 🟠 Settings/process gap | P2 |  | Overstated. Lookups resolve the handle first (cart.js:39-41, catalogue.js:58 and 178 per product), so only a duplicate SKU within one product is harmful. Handles are unique in Shopify. | Team rule: unique SKU per variant. Optional check in check-checkout.mjs. |
| Orphaned records | 🟡 Partial | P2 |  | Confirmed: lost-response or two-tab cartCreate calls (cart.js:57-71) leave orphan Shopify carts that expire on their own and hold no stock or money. | Accept. |
| Missing foreign key relationships | ✅ Our code | none | v2 fixed | Local packs with no Shopify SKU are hidden instead of shown unbuyable. | Done |
| Incorrect aggregate calculations | ✅ Shopify | none |  | Cart and checkout totals are computed by Shopify. The site only calculates per-piece display price (format.js:21-24). | None |
| Inconsistent order totals | ✅ Shopify | none |  | Orders are created by Shopify checkout using Shopify prices. Only the merchandiseId is sent from our side (cart.js:46). | None |
| Inconsistent inventory totals | 🟠 Settings/process gap | P0 |  | Confirmed (known fact): BS-COMBOBOX and BS-COMBO-33 have stock independent of the single packs, and Track quantity is unverified. Physical stock can be oversold. | Turn on Track quantity, turn off 'Continue selling when out of stock' on every variant, and link combos to their components with Shopify Bundles or set combo stock manually. |
| Incorrect currency precision | 🔴 Code gap | P2 |  | Same as Decimal precision: format.js:6 rounds the display. Latent only, since all prices are whole INR. | Show paise when the amount is not whole. |
| Incorrect timezone conversion | ✅ Our code | none | v3 fixed | As above. | Done |
| UTC/local time mismatch | ✅ Our code | none | v3 fixed | As above. | Done |
| Data corruption | ➖ N/A | none |  | We store no business data. The ISR cache is disposable. | None |
| Partial data migration | 🟡 Partial | P2 |  | Confirmed: content getters fall back to local data when empty (content.js:14-20 and 89-99), so a half-migrated content type is invisible. | Have the smoke script list which content types come from local fallback. |
| Duplicate event application | ✅ Our code | none |  | Webhook handling is idempotent cache invalidation (route.js:46). | None |
| Stale read replicas | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | Same as Eventual consistency. |
| Missing audit records | ✅ Shopify | P2 |  | Admin changes and orders are recorded in Shopify's activity and order timelines. Our server keeps only console logs (cart.js:74, catalogue.js:80), which may rotate on Hostinger. | None needed for a storefront with no business data. |
| Inconsistent denormalized data | 🟡 Partial | P2 | v2 improved | Fallback data is now build-time only. | Keep data/products.js prices in sync. Optionally show a notice on fallback pages. |
| Incorrect data deletion | 🟡 Partial | P2 |  | Confirmed: a deleted or unpublished product 404s (catalogue.js:63-68) with no undo. Re-creating it with the same handle and SKUs relinks automatically, and the rich copy is in data/products.js. | Team rule: archive or tag 'hidden' (catalogue.js:204) instead of deleting. Keep a CSV export. |
| Incomplete backups | 🟠 Settings/process gap | P2 |  | Confirmed: there is no backup of metaobjects, articles or Shopify-only images, and scripts/ plus docs edits are uncommitted (git status). The impact is limited by local fallback data. | Monthly product CSV export plus a metaobject/blog export, and commit the working tree. |
| Failed data restoration | 🟠 Settings/process gap | P2 |  | No restore has ever been tested. The content volume is small. | Rehearse one CSV import into a dev store once. |
| Incorrect retention policies | 🟠 Settings/process gap | P2 |  | We store only a cart-id cookie. Retention of customer and order data is in Shopify, and Settings > Policies are unset. | Set the Shopify policies and state retention in the privacy policy (DPDP). |

### 25. Third-Party Integration Failures

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Payment provider downtime | 🟠 Settings/process gap | P1 |  | Payment runs on Shopify's hosted checkout, which we don't touch, but no gateway is connected yet. COD would be the only fallback. | In Shopify Settings, then Payments, connect Razorpay or PayU plus COD (Manual payment), and test with the gateway's test mode before launch. |
| Shipping provider downtime | 🟠 Settings/process gap | P2 |  | Fulfilment is entirely in Shopify admin, and no rates or shipping app are confirmed. | Set up shipping zones and rates, add a shipping app such as Shiprocket, and document a manual fallback. |
| Email provider downtime | ✅ Shopify | P2 |  | Order and shipping emails are sent by Shopify Notifications. The site itself sends no email (the contact page uses a mailto: link, contact/page.js:33). | Set the sender email and store name. The store is still named 'My Store', which shows up in customer emails. |
| SMS provider downtime | ➖ N/A | none |  | The site sends no SMS. Any SMS or WhatsApp notifications would be Shopify apps. | None. |
| OTP delivery failure | ✅ Shopify | P2 |  | There are no logins on our site. Customer-account and COD-verification OTPs, if enabled, are handled by Shopify or its apps. | If you add a COD OTP app, check that its fallback lets the order go through. |
| Cloud storage downtime | 🟡 Partial | P2 |  | Shopify Files media breaks when cdn.shopify.com fails. Next's on-disk image cache keeps serving images it has already optimised. | Accept the risk. |
| Image CDN failure | 🟡 Partial | P2 |  | There is no per-image fallback. Images already in the optimiser's cache keep serving while cdn.shopify.com is down. | Optionally add an onError fallback image in Gallery and ProductCard. |
| Analytics service downtime | ➖ N/A | none |  | No analytics scripts are integrated (the only inline scripts are JSON-LD in layout.js:93 and shop/page.js:33). | When you add analytics, load them with next/script afterInteractive so an outage can't block rendering. |
| Fraud detection service downtime | ✅ Shopify | P2 |  | Shopify fraud analysis plus the gateway's risk checks run on Shopify checkout, and our code isn't involved. | Review high-risk COD orders by hand at first. |
| External API rate limiting | 🟡 Partial | P2 |  | Reads are cached. A 429 or THROTTLED response on a cart call already maps to 'unavailable', which shows 'Try again' (cart.js:73-75). The Buyer-IP source is fragile (cart.js:22-29). | Fix the client-IP header source. |
| External API schema changes | 🟡 Partial | P2 |  | The version is pinned, and a shape guard at catalogue.js:147-149 throws on unexpected data. A missing compareAtPrice falls back to the selling price by design. | Bump the API version each quarter and run check:checkout on a schedule. |
| Third-party authentication failure | ✅ Our code | none | v2 fixed | Start-up credential check + health 503 + runtime rethrow; no more silent fallback. | Done |
| Invalid third-party credentials | ✅ Our code | none | v2 fixed | Credentials are tested at start-up (instrumentation.js). | Done |
| Third-party webhook duplication | ✅ Our code | none |  | The handler is idempotent: it only calls revalidateTag (route.js:40-46). Duplicate or replayed signed webhooks only cause one extra cache refresh. | None. |
| Third-party webhook delivery failure | 🟡 Partial | P2 |  | The ISR TTLs limit staleness. The webhooks target the preview URL, metaobject topics may be missing (DEPLOY-HOSTINGER.md:100-103), and 'max' serves stale content once (route.js:46). | Re-point the webhooks to the production domain, add the metaobject topics, and optionally use {expire:0} for inventory_levels and products topics. |
| External API timeout | ✅ Our code | P2 |  | An 8s AbortSignal timeout on every call (client.js:42), caught by every caller. | None, apart from the shorter cart timeout noted in section 10. |
| Vendor account suspension | 🟠 Settings/process gap | P1 | v3 improved | Store renamed Baesafe. Shopify plan/billing status still unconfirmed (yours). | Confirm the paid Shopify plan and billing, finish store setup and policies, turn on Hostinger auto-renew, and add health alerts. |
| Third-party service deprecation | 🟡 Partial | P2 |  | The pinned version will be sunset about 12 months after release, and nothing reads the deprecation header. | In client.js, log res.headers.get('x-shopify-api-deprecated-reason') when it is present, and bump the version each quarter. |

### 26. Business Logic & Unusual Edge Cases

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Product price changes after order placement | ✅ Shopify | none |  | Shopify orders snapshot line prices. | None. |
| Product gets discontinued during checkout | ✅ Shopify | none |  | Shopify checkout rejects unpublished or unavailable variants; the products/delete webhook busts our catalogue cache (route.js:18,40-46). | None. |
| Product becomes unavailable after payment | 🟠 Settings/process gap | P1 |  | Oversell depends on the Track quantity and Continue selling settings, which cannot be read but are safe by default (currentlyNotInStock=false on every variant, re-verified). The combo SKUs keeping separate stock from the singles is a real but small-volume risk, so it means a refund rather than lost money: P1 until verified. | Verify inventory tracking on all variants, and model the combos as Shopify Bundles or count them as separately packed units. Escalate to P0 if tracking turns out to be off. |
| Customer purchases multiple variants | ✅ Our code | none |  | Each variant resolves to its own merchandiseId and line (lib/shopify/cart.js:40-46); Shopify merges lines of the same variant. | None. |
| Customer orders more than available stock | 🟠 Settings/process gap | P1 |  | Shopify enforces stock at checkout completion whatever the cart quantity, so the unvalidated quantity in lib/shopify/cart.js:36,46 does not add oversell risk. What matters is the unverified Track quantity setting, and quantityRule.maximum is null (re-verified). | Verify Track quantity is on with Continue selling off. Optionally set a per-order maximum and clamp the quantity on the server. |
| Customer changes delivery address after dispatch | 🟠 Settings/process gap | P2 |  | Duplicate of the address-change item in section 17: a manual courier process. | Use the same SOP: request the change through the courier, otherwise RTO. |
| Customer places multiple identical orders | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Same-phone same-day duplicate check before shipping. | Use a COD-verification app, and review orders with the same phone number on the same day before dispatch. |
| Customer uses multiple accounts for a promotion | 🟠 Settings/process gap | P2 |  | There are no site accounts, Shopify's per-customer limits key on email or phone, and no promotions exist yet. | Use unique single-use codes for promotions. |
| Customer exploits referral rewards | ➖ N/A | none |  | No referral programme exists. | None. |
| Customer manipulates loyalty points | ➖ N/A | none |  | No loyalty programme exists. | None. |
| Customer returns a different product | 🟠 Settings/process gap | P2 |  | Inspection is manual with no SOP. | Check returned items against the order SKU and batch before refunding. |
| Customer returns a damaged product | 🟠 Settings/process gap | P2 |  | The policy requires photos within 24 h (lib/legal.js:152), but handling is manual. | Add an inspection step to the SOP before any refund. |
| Customer receives delivery but claims non-delivery | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Get courier POD before refunding. | Choose couriers with OTP delivery or POD, and get the POD before refunding. |
| Customer receives duplicate shipments | 🟠 Settings/process gap | P2 |  | With manual fulfilment, one order could ship twice. | Fulfil only through Shopify or the shipping app, which marks the order fulfilled. |
| Seller modifies a product during an active order | ✅ Shopify | none |  | Order line snapshots are unaffected by product edits. | None. |
| Admin accidentally deletes a product | 🟡 Partial | P2 |  | Orders keep their own snapshot of each product. A deleted product disappears from the site via the webhook, and getLiveSellable then returns not-found (lib/shopify/cart.js:43). If every product disappears, the site falls back to local data (lib/shopify/catalogue.js:52-55), which has no merchandiseId, so add-to-cart fails safely. Deleting in Shopify cannot be undone. | Archive or unpublish products instead of deleting them, and remove the delete permission from staff. |
| Admin changes inventory during checkout | ✅ Shopify | none |  | Shopify checks stock when checkout completes (if tracked). | None. |
| Admin changes a coupon during redemption | ✅ Shopify | none |  | Shopify revalidates the discount when checkout completes. | None. |
| Product is recalled after purchase | 🟠 Settings/process gap | P2 | v3 documented | Procedure written in docs/OPERATIONS.md (draft); not yet practised with real orders. Batch number recorded as an order note on fulfilment. | Record the batch or lot on each fulfilment (order note, metafield or shipping-app field) so a recall can be filtered in Shopify. |
| Order contains products from different sellers | ➖ N/A | none |  | Single-brand store, not a marketplace. | None. |
| Partial seller fulfilment | ➖ N/A | none |  | Single seller. | None. |
| Marketplace seller becomes inactive | ➖ N/A | none |  | Not a marketplace. | None. |
| Tax rules change during an active checkout | ✅ Shopify | none |  | Shopify recalculates tax at checkout. | None. |
| Holiday delivery restrictions | 🟡 Partial | P2 |  | The shipping policy mentions holidays (lib/legal.js:191), but nothing notifies customers during a holiday. | Show a temporary notice through the Shopify metaobject banner content during holidays. |
| International shipping restrictions | ✅ Shopify | none |  | Verified: shipsToCountries=['IN'], so checkout accepts only India. | None. |
| Currency conversion rate changes | ✅ Shopify | none |  | Verified INR only; no conversion. | None. |
| Duplicate loyalty points | ➖ N/A | none |  | No loyalty programme. | None. |
| Negative wallet balance | ➖ N/A | none |  | No wallet or store credit. | None. |
| Gift card double redemption | ➖ N/A | none |  | No gift cards sold; if enabled later, Shopify's gift card ledger handles redemption. | None. |
| Gift card balance inconsistency | ➖ N/A | none |  | No gift cards sold; balances would live in Shopify. | None. |

### 27. Advanced Distributed Architecture

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Monolith vs microservices boundary mistakes | ✅ Our code | none |  | A single Next.js monolith with commerce delegated to Shopify. The boundary is clean: the server holds no money or stock state. | None |
| Service coupling | ✅ Our code | P2 |  | Hard dependency on Shopify only for cart and checkout. Browsing degrades to local data (catalogue.js:79-82, content.js:77-80). | None |
| Circular service dependencies | ➖ N/A | none |  | Shopify calls us only through the cache webhook; we do not depend on it for reads. | None |
| Synchronous communication bottlenecks | 🟡 Partial | P2 |  | Cart actions are synchronous and bounded at 8s. The '5 sequential page fetches' claim is wrong: 5 products and page size 100 (queries.js:19) means 1 call. | Nothing needed. Optionally lower the read timeout. |
| Asynchronous communication consistency | 🟡 Partial | P2 | v2 improved, v3 improved | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate and verified (signed 200, bad signature 401). Remaining lag is the CDN, up to 5 min. | Same as Eventual consistency. |
| Saga orchestration failure | ➖ N/A | none |  | No sagas. Checkout is a single Shopify flow. | None |
| Saga choreography failure | ➖ N/A | none |  | No sagas. | None |
| Compensation transaction failure | ➖ N/A | none |  | No compensating transactions. Refunds and cancellations happen in Shopify admin. | None |
| Transactional outbox failure | ➖ N/A | none |  | No outbox. | None |
| CDC lag | ➖ N/A | none |  | No change data capture. Webhooks are the only change feed. | None |
| CQRS read/write inconsistency | ✅ Our code | none | v2 fixed | Writes (cart) now report Shopify stock warnings instead of trusting the cached read. | Done |
| Event sourcing replay failure | ➖ N/A | none |  | No event sourcing. | None |
| Event schema evolution | ✅ Our code | none |  | The webhook body is never parsed; only the topic header is used (route.js:39). | None |
| Distributed transaction failure | ➖ N/A | none |  | No distributed transactions. | None |
| Two-phase commit blocking | ➖ N/A | none |  | No two-phase commit. | None |
| Leader election failure | ➖ N/A | none |  | No leader election. | None |
| Consensus failure | ➖ N/A | none |  | No consensus protocol. | None |
| Quorum loss | ➖ N/A | none |  | No quorum system. | None |
| Consistent hashing imbalance | ➖ N/A | none |  | No consistent hashing. | None |
| Shard hot spotting | ➖ N/A | none |  | No shards. | None |
| Cross-shard transaction failure | ➖ N/A | none |  | No shards. | None |
| Shard rebalancing failure | ➖ N/A | none |  | No shards. | None |
| Data partitioning mistakes | ➖ N/A | none |  | No partitioned data store. | None |
| Service mesh failure | ➖ N/A | none |  | No service mesh. | None |
| Circuit breaker misconfiguration | 🟡 Partial | P2 |  | There is no breaker, only the 8s timeout (client.js:42). With 1 catalogue page per miss and ISR, the impact during a brown-out is limited to slow cache-miss renders. | Optional in-process failure counter. Low priority. |
| Bulkhead isolation failure | ➖ N/A | none |  | There is one async Node process. A slow Shopify fetch waits on I/O without blocking the event loop or holding the CPU, and no shared pool exists that renders could exhaust. | None. |
| Backpressure failure | ✅ Our code | none | v2 improved, v3 fixed | Same as buyer-IP item. | Done |
| Graceful degradation failure | ✅ Our code | none | v2 fixed | Outage degrades to the last good cached page; build still has local fallback. | Done |
| Failover and recovery inconsistency | ✅ Our code | P2 |  | Recovery is automatic within the 300s/600s TTL, because fallback renders inherit the fetch revalidate (patch-fetch.js:606-607); hcdn TTL may add delay. No shorter window is needed. | None beyond the CDN item. |

### 28. Testing strategies

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Unit | 🔴 Code gap | P2 |  | Confirmed: there are no test files and no jest, vitest or eslint in node_modules/.bin, and "lint": "next lint" (package.json) was removed in Next 16 (docs codemods.md:198-209). Shopify re-prices at checkout, so mapping bugs mostly hit the display. | Add Vitest for format.js and catalogue mapping, and migrate lint to the ESLint CLI with the codemod. |
| Integration | ✅ Our code | none | v2 fixed | check-checkout committed; now also tests cartLinesAdd. Passes: 8 SKUs + mixed cart + add-to-existing-cart. | Done |
| End-to-end | ✅ Our code | none | v2 fixed | Playwright smoke tests (desktop + mobile): age gate, shop, empty bag, burst taps, checkout handoff, health. 10/10 locally, 5/5 against the deployed preview. | Done |
| Load | 🔴 Code gap | P2 |  | Confirmed: no load tooling, and capacity on 1 core is unmeasured. | One k6 run against a staging URL before launch. |
| Stress | 🔴 Code gap | P2 |  | None exists. | Fold into the load test. |
| Spike | 🔴 Code gap | P2 |  | None exists. Influencer spikes are plausible, though mostly served from ISR or the CDN. | Spike test before campaigns. |
| Soak | 🔴 Code gap | P2 |  | None exists. The image disk cache is bounded by default (50% of free disk), so growth is monitored rather than unbounded. | Monitor in hPanel and set maximumDiskCacheSize. |
| Concurrency | ✅ Our code | none | v2 fixed | E2E test fires three taps in one frame and asserts exactly one Server Action request. | Done |
| Race condition | ✅ Our code | none | v2 fixed | Covered by the burst-tap E2E test. | Done |
| Chaos engineering | ➖ N/A | none |  | Not proportionate for a single-process storefront. Fault injection below covers the useful part. | None |
| Fault injection | ✅ Our code | none | v3 fixed | Fault-injection test 26 Nov: production build with Shopify unreachable. Found a 500-on-webhook gap and fixed it (last good catalogue). | Done |
| Security | 🔴 Code gap | P2 |  | No security tests exist. However, the code reviewed is correct: timing-safe HMAC with a length check (route.js:32-37) and server-side variant resolution (cart.js:39-43). The missing tests are a regression guard, not an exposure. | Two tests (bad HMAC returns 401, unknown SKU returns not-found), and npm audit before deploys. |
| Fuzz | ✅ Our code | none | v2 improved, v3 fixed | npm test: seeded fuzz/property tests (~15k inputs) for quantity validation, pack parsing, JSON-LD escaping, availability. Run in CI. | Done |
| Property-based | 🔴 Code gap | P2 |  | None. packCount (catalogue.js:225-243) is a good candidate. | Optional fast-check tests. |
| Mutation | ➖ N/A | none |  | There are no unit tests to mutate yet. | None until unit tests exist. |
| Recovery | ✅ Our code | none | v3 fixed | Recovery verified in the same test: pages serve last good data; Shopify returning restores live data on the next regeneration. | Done |
| Disaster recovery testing | 🟠 Settings/process gap | P2 | v3 documented | DR runbook written; a full redeploy-from-GitHub rehearsal not yet done. | Commit, then rehearse one Hostinger redeploy from GitHub and one CSV re-import. |

### 29. Critical invariants

| Item | Status | Risk | Change | Note | Fix |
|---|---|---|---|---|---|
| Inventory never negative | 🟠 Settings/process gap | P0 |  | Confirmed: enforcement depends on Shopify's Track quantity and oversell settings (unverified), combo stock is independent, and cart.js:44 checks cached availability only. | Verify Track quantity on and 'Continue selling' off for all variants, and link or reconcile combo stock with the singles. |
| Payment not charged twice | ✅ Shopify | P2 |  | Double-charge protection belongs to Shopify checkout and the gateway, and our code never touches payment (cart.js:18-20). A missing gateway is a launch blocker, not a double-charge risk. The residual risk is a gateway payment captured without an order. | When connecting Razorpay/PayU, enable auto-refund of payments without an order and place one test order. |
| One checkout not multiple orders | ✅ Shopify | none |  | getCheckoutUrl returns the cart's single Shopify checkoutUrl (cart.js:80-92). Shopify completes a cart's checkout once, and a completed cart stops accepting lines, so our code then creates a new cart (cart.js:57-60). | None |
| Refunds not exceed captured | ✅ Shopify | none |  | Refunds are issued in Shopify admin, which caps the refundable amount at the captured amount. We have no refund code. | None |
| Client-submitted prices never trusted | ✅ Our code | P2 |  | The client sends only handle and SKU. The server resolves merchandiseId from the catalogue (cart.js:39-46), and Shopify prices the cart. Quantity is accepted from the caller without validation (cart.js:36), but Shopify rejects invalid quantities. | Optional: clamp quantity to an integer from 1 to 10 in addToCart. |
| Coupon limits not exceeded | ✅ Shopify | P2 |  | Discounts exist only in Shopify checkout, which enforces usage limits atomically. The site has no coupon code. | When creating discounts, set 'Limit total uses' and 'one per customer'. |
| User never accesses another user's orders | ✅ Shopify | none |  | No accounts or order pages on our site. The cart id is held only in an httpOnly cookie and never taken from a parameter (cart.js:47-48,65-71). Orders and accounts live in Shopify customer accounts. | None |
| Purchased product details historically accurate | ✅ Shopify | none |  | Shopify order line items snapshot title, variant, SKU and price at purchase. Later edits on our site do not alter orders. | None |
| Wallet balance valid under concurrency | ➖ N/A | none |  | No wallet, store credit or loyalty in this architecture. | None |
| One order not duplicate shipments | 🟠 Settings/process gap | P2 |  | Shopify tracks fulfilled quantity per line, which prevents double fulfilment in admin. The remaining work is the not-yet-built shipping process (pre-launch). | Fulfil only through one shipping app synced to Shopify (e.g. Shiprocket). |
| Every completed transaction recoverable | ✅ Shopify | P2 |  | Orders and payments are stored durably by Shopify and the gateway, and our server holds no transaction state. Catalogue backup is a separate item, so only settlement reconciliation remains. | A weekly order export plus gateway settlement reconciliation. |


## Addendum — 28 Nov 2026 fixes

| Finding | Was | Fix |
|---|---|---|
| API reachable while the store is offline | P2 | The switch moved to `lib/siteStatus.js`. When `SITE_OFFLINE` is true, /api/mcp and /api/markdown answer 503 on baesafe.in; webhooks and /api/health stay up. |
| No last-good catalogue right after a deploy | P2 | `.next/cache/baesafe-last-catalogue.json` is now written during the build (temp file + rename), so a fresh deploy has an outage fallback straight away. |
| MCP endpoint has no rate limit | P2 | 60 calls a minute per IP (CDN `x-real-ip`), then 429 with Retry-After; logged as `[mcp] RATE_LIMITED`. Unit-tested and checked locally (60 × 200, then 429). |
| Traffic spikes / bandwidth (videos from origin) | P1 → P2 | Checked live 28 Nov: Hostinger's web server serves /public files directly (no Next.js headers on them), so videos never load the Node app. The next.config header could not apply, so `public/videos/.htaccess` now sets `Cache-Control: public, max-age=604800, immutable` (live; the .htaccess itself answers 403). Browsers now cache videos for 7 days. Hostinger's CDN still answers MISS for .mp4 even with the header (it appears not to cache video), so first views still come from the origin web server, on unmetered bandwidth. Moving videos to Shopify Files stays the option if traffic grows. |
