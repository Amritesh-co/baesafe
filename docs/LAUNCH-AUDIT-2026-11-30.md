# Baesafe — launch readiness audit (30 Nov 2026)

_Follow-up to [ECOMMERCE-FAILURE-AUDIT-v3.md](ECOMMERCE-FAILURE-AUDIT-v3.md) (27 Nov). It re-checks every open P0 and P1 item from v3 against the live store, covers what changed in the 3 days since, and lists the new findings. The 701-item checklist was not re-classified line by line. Items not mentioned here keep their v3 status. Task tracking: [LAUNCH-TASKS.md](LAUNCH-TASKS.md)._

## Verdict

**The site is live and taking orders. The store is not yet ready for promotion.**

baesafe.in is public: the maintenance page is off and the Shopify password is off. COD and Razorpay are both active. Shipping rates are set, stock tracking is on, and checkout is branded.

What still separates "live" from "ready to market":

- Real stock counts, replacing the test value of 5.
- One real prepaid purchase and refund.
- Refund and shipping policies published in Shopify.
- GST details on invoices, plus a working invoice email.
- A courier.
- Account security and uptime alerts.

The engineering side is effectively finished. **Every open P0 and nearly every open P1 belongs to the business, not the code.**

> The summary pasted on 30 Nov ("website intentionally offline", "connect Razorpay", "configure shipping rates", "write last-good catalogue at build", "rate-limit MCP", "check Markdown through the CDN") describes 27 Nov. All of those are now done. The current state is below.

## How this round was verified (30 Nov)

| Check | Result |
|---|---|
| Unit / fuzz tests (`npm test`) | 15/15 pass |
| E2E against production (`BASE_URL=https://baesafe.in`, desktop + mobile) | **14/14 pass** |
| Checkout check (`npm run check:checkout`) | All 8 variants and a mixed cart reach Shopify checkout at the right price. The 403 is Shopify's bot wall on the checkout page, as expected. No orders created. |
| Live pages | `/`, `/shop`, product, `/faqs`, `/legal/shipping`, robots, sitemap, llms.txt → 200 in 0.11–0.23 s. Unknown page → 404. |
| Security headers | HSTS, nosniff, X-Frame-Options SAMEORIGIN, frame-ancestors, referrer, permissions, upgrade-insecure-requests all present |
| SSL | Valid to 23 Feb 2027 (auto-renews) |
| `/api/health` | 200, Shopify "up" |
| Webhook with bad signature | 401 |
| `GET /api/mcp` | 405 |
| Markdown through the CDN (v3 open P2) | `Accept: text/markdown` on `/` and `/shop` returns `text/markdown`. **Closed.** |
| CDN caching of HTML | HIT on repeat requests (varies per edge) |
| Videos | `Cache-Control: public, max-age=604800, immutable`. The CDN still MISSes on .mp4, as recorded in the v3 addendum. |
| Shopify (Storefront API) | Primary domain is myshopify.com (correct for headless). All 8 variants are availableForSale. **Privacy policy published; refund, shipping and terms policies are not.** |
| Shopify admin (seen this session) | Tracking on for 8 variants with "continue selling" off; test stock 5 each. COD active. Razorpay active (KYC approved 29 Nov). Standard delivery ₹49, free from ₹399. Product and variant images set. Checkout and sign-in branded. |
| GitHub | CI green on every push. Scheduled "Checkout check" green, **but it only runs the health check** (see N2). |

## What changed since v3 (27 → 30 Nov)

| Area | Change |
|---|---|
| Launch | Maintenance switch off and Shopify password off. **The store is public.** |
| Code (`b59ad97`, `bea645c`, `ae039d3`) | Agent APIs close during maintenance. Last-good catalogue is written at build. MCP rate limit is 60/min/IP. Videos cached 7 days via `.htaccess`. Bag shows "Add ₹X more for free delivery". Bag badge re-checks the real cart after a Shopify checkout. Shipping policy has a "Delivery charges" section. |
| Inventory | Track quantity on for all 8 variants; "Continue selling when out of stock" off. **Test quantity 5 each.** |
| Payments | COD active (27 Nov). **Razorpay activated 30 Nov** after KYC approval (live mode). |
| Shipping | "Standard delivery" ₹49, free from ₹399, 3–10 business days. Checked at checkout: ₹135 → ₹184, ₹405 → free. Shiprocket chosen, then **parked** at your request. |
| Test order | COD order #1001 ("TEST ORDER DO NOT SHIP"). The order was created and stock moved 5 → 4 available, 1 committed. **Still open.** |
| Checkout | Product images added in Shopify, so checkout, emails and admin show the boxes. Checkout and sign-in branded: logo, cream header, cobalt buttons, Archivo and Montserrat. |
| Customer accounts | Shop sign-in on. Google and Facebook can be connected (needs your Google Cloud key). `account.baesafe.in` tried and **reverted**: it needs the root domain hosted on Shopify. |

## P0 items from v3 (4) — now 2 open

| v3 item | Now | Evidence / what's left |
|---|---|---|
| Overselling products | 🟡 **Partly fixed** | Tracking on and oversell off are verified in admin. Left: **real stock counts** (currently test value 5), and the zero-stock and last-unit tests. |
| Stock not deducted after order | ✅ **Fixed** | Test order #1001 moved BS-UT-P03 from 5 to 4 available, 1 committed. |
| Inconsistent inventory totals (combos) | 🟠 **Open** | BS-COMBOBOX and BS-COMBO-33 still have their own stock, separate from the single packs. **Your decision:** count pre-packed kits separately, or use Shopify Bundles. |
| Inventory never negative | ✅ **Fixed** | "Continue selling when out of stock" is off on every variant, so Shopify will not go below 0. |

## P1 items from v3 (27) — now 6 fixed, 11 partly fixed, 10 open

| v3 item | Now | Note |
|---|---|---|
| Negative inventory | ✅ | Oversell off. |
| Payment gateway unavailable | ✅ | COD + Razorpay both active. |
| Payment provider downtime | ✅ | If Razorpay is down, COD remains. |
| Flash sale oversubscription | ✅ | Tracking verified in admin. |
| Customer orders more than available stock | ✅ | Shopify enforces at checkout; tracking on. |
| Incorrect shipping fee | ✅ | Rates live and checked at checkout. |
| Payment initialization failure | 🟡 | Configured. **A real prepaid order and refund has not been done yet** (LAUNCH-TASKS 1.10). |
| Double booking of inventory | 🟡 | Tracking on. The last-unit, two-session test waits for real counts. |
| Concurrent inventory reservation | 🟡 | Same as above. |
| Out-of-stock items remaining in cart | 🟡 | Code handles warnings and tracking is on. The zero-stock test is not run yet. |
| Product becomes unavailable during checkout | 🟡 | Same test. |
| Inventory reservation failure | 🟡 | Combo decision pending. |
| Product unavailable after payment | 🟡 | Combo decision pending. |
| Payment provider account suspension | 🟡 | Razorpay KYC approved for the business. No second gateway; COD is the fallback. |
| Invoice generation failure | 🟡 | Invoice PDF + email built and live. **Needs SMTP credentials (yours) and GSTIN/HSN.** |
| Traffic spikes | 🟡 (now P2) | HTML and static files cached by the CDN; videos cached in browsers. Moving videos off the server stays optional. |
| Resource quota exhaustion | 🟡 | Unchanged; watch hPanel limit counters after campaigns. |
| Incorrect stock calculation (combos) | 🟠 | Your decision (see P0). |
| Fraudulent payment attempts (COD) | 🟠 | No COD OTP or value cap yet. Manual call/WhatsApp confirmation is the written process. |
| Invalid shipping address / serviceability | 🟠 | No pincode serviceability check until a courier (Shiprocket) is connected. |
| MFA bypass | 🟠 | 2FA on Shopify, Hostinger and GitHub not confirmed. |
| Account takeover | 🟠 | Same as above. Branch protection is done. |
| User data deletion and retention | 🟠 | Privacy policy published in Shopify. Legal review of /legal and the retention process still pending. |
| Server crash | 🟠 | Hostinger auto-restart not confirmed. |
| Auto-recovery failure | 🟠 | Same as above. |
| Missing alerts | 🟠 | No uptime monitor yet (free UptimeRobot / Better Stack on `/api/health`). |
| Vendor account suspension | 🟠 | Shopify plan/billing and Hostinger auto-renew not confirmed. |

## New findings (30 Nov)

| # | Finding | Risk | Detail | Fix |
|---|---|---|---|---|
| N1 | Refund, shipping and terms policies not published in Shopify | **P1** | The Storefront API returns `refundPolicy`, `shippingPolicy` and `termsOfService` as null; only Privacy is set. The site's /legal pages exist, but Shopify checkout's footer and order emails link only to what is set in Shopify. Gateways and consumer rules expect refund and shipping terms at checkout. | Shopify → Settings → Policies: paste the /legal text, ideally after legal review (LAUNCH-TASKS 6.3/6.4). Claude can paste the current drafts now if you prefer having something rather than nothing. |
| N2 | Scheduled checkout check is only a health check | P2 | The 6-hourly workflow runs, but `SHOPIFY_*` repo secrets are empty, so it only curls `/api/health`. The full 8-variant checkout check never runs in CI. | Add the 3 repo secrets (LAUNCH-TASKS 3.10). |
| N3 | Test data on the live store | **P1** | Stock is the test value of 5 per variant, and COD test order #1001 is open, holding 1 × BS-UT-P03. A real customer can only buy 5 of anything, and the open order would show up in Shiprocket once it's connected. | Enter real counts (1.1–1.3). Cancel and restock #1001 on your OK (1.13). |
| N4 | No real prepaid purchase yet | **P1** | Razorpay went live on 30 Nov without a live transaction. Problems such as wrong settlement account, webhook gaps or category holds only show up on a real payment. | Place one small UPI order, check Paid in Shopify and Razorpay, then refund (1.10). |
| N5 | Payment option label | P2 (UX) | Checkout shows "Razorpay Secure (UPI, Card, Int'l Card, Apple Pay)". You want "Pay Online". A rename needs a payment-customization app. | LAUNCH-TASKS 8.3. |
| N6 | Invoice email can't send yet | P1 (compliance) | Invoices are queued, but no SMTP mailbox is configured, so customers get Shopify's order email only (not a GST invoice). | Create the mailbox and set `SMTP_*` in Hostinger. Add GSTIN/HSN (5.14, 1.11). |

## Open items by owner

| Owner | Open now | Notes |
|---|---|---|
| **You (decisions, money, identity, legal)** | Real stock counts; combo stock model; live prepaid test + refund; GSTIN/HSN; SMTP mailbox; publish refund/shipping/terms policies; legal review; 2FA ×3; Shopify plan + Hostinger auto-renew; uptime monitor; Shiprocket (parked); Google sign-in key; approve "Pay Online" app | All are listed in LAUNCH-TASKS with exact steps. |
| **Claude (after your input)** | Load real stock; cancel/restock #1001; verify the live order and refund; zero-stock and last-unit tests; paste policies into Shopify; set up the rename rule; Shiprocket channel + labels; repo-secret check | Each is a short task once the input exists. |
| **Code** | Only low-impact P2s from v3: a rare two-tab cart race, a cart retry after a timeout that can double a line (visible and editable at checkout), CDN not caching video | Not worth doing before launch. |

## Recommended order (next 7 days)

1. **Stock:** fill the Inventory sheet and decide the combo model. Claude loads the counts and runs the zero-stock and last-unit tests.
2. **Live payment test:** one UPI order, verified, then refunded. Then cancel test order #1001.
3. **Policies:** publish refund, shipping and terms in Shopify (drafts now, lawyer-reviewed later).
4. **Invoices:** SMTP mailbox plus GSTIN/HSN, so every order gets a GST invoice.
5. **Safety net:** 2FA on Shopify, Hostinger and GitHub; uptime monitor with phone alerts; Shopify plan and Hostinger auto-renew confirmed.
6. **Courier:** Shiprocket sign-up, KYC and written category approval; until then, ship manually under the OPERATIONS.md process.
7. **Nice to have:** "Pay Online" label, Google sign-in, Sentry, CDN purge token.

Written procedures (COD verification, returns, reconciliation, duplicate-shipment prevention, data erasure) lower the risk on paper only. They become "done" once they have been practised on the first real orders.

## Scorecard

| Area | v3 (27 Nov) | Now (30 Nov) |
|---|---|---|
| Frontend engineering | Strong | Strong |
| Shopify integration | Good | Good — images, branding, all variants check out |
| Automated testing | Good | Good — 15/15 unit, 14/14 E2E on production |
| Security implementation | Good foundation | Good foundation — account 2FA still unconfirmed |
| Inventory | Not verified | **Configured, test counts only** |
| Payments | Not connected | **COD + Razorpay live; live test pending** |
| Shipping | Not configured | **Rates live; no courier integration (parked)** |
| Legal / compliance | Incomplete | Incomplete — policies, GST, legal review |
| Monitoring / recovery | Partial | Partial — no uptime alerts yet |
| Public launch | Offline | **Live; not ready for paid promotion** |
