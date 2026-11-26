# Baesafe — launch task tracker

Source: the pending-task list built from [ECOMMERCE-FAILURE-AUDIT-v2.md](ECOMMERCE-FAILURE-AUDIT-v2.md) (26 Nov 2026).
Every point and sub-point is listed. **To resume in a new session: "continue docs/LAUNCH-TASKS.md".**

Legend: ✅ done · 🔧 Claude, in progress / next · 👤 needs you (money, identity, legal, business decision or a value only you know) · ⏳ waiting on something else · ➖ decided not to do (reason given)

## 1. Critical — before launch

| # | Task | Status | Notes |
|---|---|---|---|
| 1.1 | Track quantity on all 8 variants | 👤 | Needs the real stock count per SKU. Turning tracking on with 0 stock makes everything sold out. Send counts and Claude can set them in Shopify admin. |
| 1.2 | Continue selling when out of stock → off, all variants | 🔧 | Done together with 1.1. |
| 1.3 | Enter and verify real inventory quantities | 👤 | As 1.1. |
| 1.4 | Zero-stock variant shows unavailable on site | ⏳ | After 1.1. Site side is built (Sold out badge/button, commit 790b3e0). |
| 1.5 | Last unit bought from two sessions | ⏳ | After 1.1 and 1.8 (needs a payment method to complete checkout). |
| 1.6 | Combo stock (BS-COMBOBOX, BS-COMBO-33) | 👤 | Decide: pre-packed kits counted separately, or Shopify Bundles app deducting singles. |
| 1.7 | Remove storefront password; test checkout incognito | ✅ | Private mode turned off 27 Nov. Checkout verified in a fresh signed-out browser: lands on /checkouts, no password page. |
| 1.8 | Connect payment gateway (Razorpay / PayU) | 👤 | Signup, KYC, keys. Claude can guide in Chrome. |
| 1.9 | COD on, or remove COD claim from site | 👤 | Decide. If no COD, Claude removes the claim (components/home/TrustStrip.jsx). |
| 1.10 | Test order: payment, order, refund | 👤 | You place and refund it (payment). Claude verifies the order in Shopify. |
| 1.11 | Tax-inclusive pricing; GST/HSN | 🟡 👤 | "Include sales tax in product price" confirmed ON. Still needed from you: GSTIN and HSN codes. |
| 1.12 | Checkout total = displayed MRP | ⏳ | Needs a payment method (1.8) to reach the final total; tax-inclusive is on, so no GST should be added on top. |

## 2. Domain, deployment, infrastructure

| # | Task | Status | Notes |
|---|---|---|---|
| 2.1 | baesafe.in DNS on Hostinger | ✅ | Hostinger zone live (A + www CNAME to its CDN). |
| 2.2 | Propagation and SSL | ✅ | https://baesafe.in and www → 200; http → 301 https. Let's Encrypt cert, auto-renews (expires 23 Feb 2027). |
| 2.3 | Move 4 webhooks to https://baesafe.in/api/shopify/revalidate | ✅ | All 4 webhooks moved to https://baesafe.in/api/shopify/revalidate. |
| 2.4 | Verify webhooks on production | ✅ | Signed products/update and inventory_levels/update → 200; bad signature → 401. |
| 2.5 | Does HCDN cache HTML/RSC? | ✅ | Yes: HCDN caches HTML (x-hcdn-cache-status HIT), honouring s-maxage=300. |
| 2.6 | CDN: cache static/images, bypass HTML/RSC if needed | 🟡 👤 | Static assets/images cached. HTML can lag a Shopify edit by up to 5 min at the CDN (origin refreshes instantly; checkout always uses live price/stock). For instant purge: create a Hostinger API token, add it to the site env, and Claude wires the webhook to call the CDN purge. |
| 2.7 | Verify invalidation after product/stock update | ✅ | Origin invalidation verified; CDN within 5 min (see 2.6). |
| 2.8 | Protect GitHub main; require CI | ✅ | CI check `build` required; no force-push/deletion; admins can still push. |
| 2.9 | Hostinger deploy and restart behaviour | 🔧 | |

## 3. Storefront code

| # | Task | Status | Notes |
|---|---|---|---|
| 3.1 | Cart drawer: products, variants, quantities, prices | ✅ | dbca2f6 |
| 3.2 | Update quantity (CART_LINES_UPDATE) | ✅ | dbca2f6 |
| 3.3 | Remove item (CART_LINES_REMOVE) | ✅ | dbca2f6 |
| 3.4 | `warnings` on CART_CREATE / CART_LINES_ADD | ✅ | Commit 790b3e0. |
| 3.5 | Stock warnings in the cart | ✅ | dbca2f6 |
| 3.6 | Spinner while checkout is prepared | ✅ | dbca2f6 |
| 3.7 | `?pack=` URL state | ✅ | dbca2f6 |
| 3.8 | Fuzz / edge-case test suite | ✅ | `npm test`, in CI. |
| 3.9 | External error tracking (Sentry) | 👤 | Needs a Sentry account and DSN. Hook point ready (instrumentation.js onRequestError). |
| 3.10 | Scheduled checkout script | 👤 | Workflow added (every 6 h). Add repo secrets SHOPIFY_STORE_DOMAIN, SHOPIFY_API_VERSION, SHOPIFY_STOREFRONT_PRIVATE_TOKEN. |
| 3.11 | Verify client IP header from Hostinger CDN | ✅ | Hostinger CDN sends x-real-ip (and x-forwarded-for); buyerIp() reads x-real-ip first. |
| 3.12 | Full script CSP with nonces | 🔧 | Decide after review (nonces make every page dynamic, which removes ISR caching). |
| 3.13 | Blog dates in Asia/Kolkata | ✅ | dbca2f6 |

## 4. Monitoring and reliability

| # | Task | Status | Notes |
|---|---|---|---|
| 4.1 | Uptime monitor on /api/health | 👤 | Free UptimeRobot / Better Stack account. URL: https://baesafe.in/api/health (alert on non-200). |
| 4.2 | Phone/email alerts | 👤 | In the same monitor. |
| 4.3 | Monitor Shopify API failures and rate limits | 🔧 | Log markers in place; alert rules in the monitor/tracker. |
| 4.4 | Monitor server errors and deploy failures | 🔧 | CI emails on failure; runtime errors logged as [server] REQUEST_ERROR. |
| 4.5 | Load and stress testing | 🔧 | |
| 4.6 | Behaviour during Shopify downtime | 🔧 | |
| 4.7 | Behaviour during payment gateway downtime | ⏳ | After 1.8 (Shopify checkout shows other methods / error). |
| 4.8 | Last good cached pages served during outage | 🔧 | With 4.6. |

## 5. Shipping and fulfilment

| # | Task | Status | Notes |
|---|---|---|---|
| 5.1 | Shipping zones and rates | 👤 | Decide rates / free-shipping threshold; Claude can enter them. |
| 5.2 | Shiprocket (or similar) | 👤 | Account and KYC. |
| 5.3 | Manual shipping fallback process | 🔧 | Claude drafts SOP (docs/OPERATIONS.md). |
| 5.4 | Order and shipping notification emails | 🔧 / 👤 | After 5.5, 5.6. |
| 5.5 | Rename store "My Store" → Baesafe | ✅ | Done in Shopify admin. |
| 5.6 | Sender email | 👤 | Which address (e.g. hello@baesafe.in) and verify it. |
| 5.7 | COD verification process | 🔧 | SOP draft; app choice is yours. |
| 5.8 | COD remittance reconciliation | 🔧 | SOP draft. |
| 5.9 | Cancellation, refund, return procedures | 🔧 | SOP draft, matched to /legal pages. |
| 5.10 | Returned / damaged product checks | 🔧 | SOP draft. |
| 5.11 | Prevent duplicate shipments | 🔧 | SOP draft. |
| 5.12 | POD / OTP delivery | 👤 | Courier setting. |
| 5.13 | Batch/lot numbers on fulfilled orders | 🔧 | SOP draft (order note / metafield). |

## 6. Security, privacy, administration

| # | Task | Status | Notes |
|---|---|---|---|
| 6.1 | 2FA on Shopify, Hostinger, GitHub | 👤 | Your phone / authenticator. |
| 6.2 | Shopify staff permissions | 👤 | |
| 6.3 | Publish privacy and refund policies | 👤 | After 6.4. |
| 6.4 | Legal review of /legal pages | 👤 | Lawyer. |
| 6.5 | Data retention and deletion process (Indian DPDP Act) | 🔧 / 👤 | Claude drafts; legal reviews. |
| 6.6 | Shopify customer data erasure procedure | 🔧 | SOP draft. |
| 6.7 | Confirm Shopify plan and billing | 👤 | |
| 6.8 | Hostinger auto-renew | 👤 | Billing. |
| 6.9 | Account recovery and support procedure | 🔧 | SOP draft. |

## 7. Backups and recovery

| # | Task | Status | Notes |
|---|---|---|---|
| 7.1 | Monthly product CSV export | 🔧 / 👤 | SOP + calendar reminder. |
| 7.2 | Back up metaobjects, articles, content | 🔧 | Script to export via Storefront API. |
| 7.3 | Commit all outstanding code and docs | ✅ | Except .claude/ and the architecture PDF (intentional). |
| 7.4 | Test CSV restore into a dev store | 👤 | Needs a Shopify dev store (free partner account). |
| 7.5 | Disaster recovery procedure | 🔧 | In docs/OPERATIONS.md. |

## Log

- 26 Nov 2026 — tracker created. Already done before it: Next.js security upgrade, Add to Cart guard, audit fixes (790b3e0), audit reports (d25cd77), inventory webhook, GoDaddy renewal + nameservers.

- 26 Nov 2026 (session 2) — dbca2f6 deployed (build 01a2145e started): cart drawer, ?pack=, tests, scheduled check. Branch protection on. Store renamed Baesafe. **Next:** 1.11 tick "Include sales tax in product price" (Settings → Taxes, currently unverified), 1.7 password page, 3.11 IP header, 3.12 CSP decision, 4.5/4.6 tests, SOP drafts (docs/OPERATIONS.md), 7.2 backup script, then 2.x once Hostinger creates the baesafe.in zone.

- 27 Nov 2026 — reviewed dbca2f6: fixed dead-cart lockout (Shopify returns "cart does not exist" with a new empty cart; Add to Cart failed until the cookie expired), badge reset, drawer focus trap/return, schedule URL (fbe22b0, deployed). baesafe.in live with SSL; webhooks moved and verified; HCDN behaviour recorded; tax-inclusive confirmed on; storefront password removed; 7/7 e2e pass against https://baesafe.in.
