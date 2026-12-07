# Baesafe — launch task tracker

Source: the pending-task list built from [ECOMMERCE-FAILURE-AUDIT-v2.md](ECOMMERCE-FAILURE-AUDIT-v2.md) (26 Nov 2026).
Every point and sub-point is listed. **To resume in a new session: "continue docs/LAUNCH-TASKS.md".**

Legend: ✅ done · 🔧 Claude, in progress / next · 👤 needs you (money, identity, legal, business decision or a value only you know) · ⏳ waiting on something else · ⏸ parked by you · 🟡 partly done · ➖ decided not to do / not possible (reason given)

## 1. Critical — before launch

| # | Task | Status | Notes |
|---|---|---|---|
| 1.1 | Track quantity on all variants | ✅ | Tracking ON for all 11 variants (location Raiput), oversell OFF. 2 Dec: **on hand set to 10,000 each (your instruction)**. BS-UT-P03 shows 9,999 available while test order #1001 holds 1. |
| 1.2 | Continue selling when out of stock → off, all variants | ✅ | 28 Nov: off on all 8 variants (checked in admin with 1.1). |
| 1.3 | Enter and verify real inventory quantities | ✅ | 3 Dec: you confirmed 10,000 per variant is the real count (all 11 SKUs, set in Shopify and the Inventory sheet). |
| 1.4 | Zero-stock variant shows unavailable on site | ✅ | 4 Dec: Bubblebae 10-pack set to 0 → Storefront availableForSale=false, baesafe.in shows "Pack of 10 · Sold out" and a disabled Sold out button within seconds (inventory webhook), and Shopify refuses a direct cart add (MERCHANDISE_OUT_OF_STOCK). Restored to 10,000. |
| 1.5 | Last unit bought from two sessions | ✅ | 4 Dec: stock 1, two separate carts both held it (Shopify does not reserve at cart). Customer A completed COD order #1004; Customer B then got "Out of stock — these items are no longer available", order blocked. #1004 cancelled + restocked (no customer email); stock back to 10,000. |
| 1.6 | Combo stock (all combos) | ✅ | Decided 2 Dec: each combo is its own SKU with its own stock (10,000), not deducted from single packs. |
| 1.14 | All condom combos, no repeats | ✅ | 2 Dec: added Extratime + Bubblebae (BS-COMBO-UTBB, ₹210 / MRP ₹234), Dark Desire + Bubblebae (BS-COMBO-DDBB, ₹179 / MRP ₹198), Trio Combo 3+3+3 (BS-COMBO-333, ₹299 / MRP ₹333), alongside the existing 3 + 3 Combo (Extratime + Dark Desire). ~10% off like the 3 + 3. In Shopify (tag bundle, 10,000 stock) and data/products.js; new box images in public/images/combo-*.webp. All 11 variants pass check:checkout. |
| 1.7 | Remove storefront password; test checkout incognito | ✅ | Live 26 Nov: maintenance off (276fc77) and Shopify Private mode off. Checkout from a fresh signed-out browser reaches Shopify checkout with COD offered. |
| 1.8 | Connect payment gateway (Razorpay / PayU) | ✅ | Razorpay KYC approved (account activated 29 Nov 2026, live mode). 30 Nov: "Cards, UPI, NB, Wallets by Razorpay" **activated** in Shopify → Settings → Payments (test mode off), alongside COD. Fees: Shopify 2% third-party fee + Razorpay processing fees. Next: 1.10 live test order + refund. |
| 1.9 | COD on, or remove COD claim from site | ✅ | Cash on Delivery activated 27 Nov (Shopify manual method) with checkout text: pay in cash on arrival, plain packaging; instructions: we may call/WhatsApp to confirm, keep exact amount ready, invoice emailed. Site COD claim stays. |
| 1.10 | Test order: payment, order, refund | ⏳ | Online payments blocked until Razorpay approves the checkout domain. **Plan (3 Dec, your call: wait):** (1) myshopify domain review finishes (24–48 h); (2) then add https://payments.baesafe.in in Razorpay → Websites & API keys (your OTP), another 24–48 h; (3) small UPI order + refund. COD works meanwhile. |
| 1.11 | Tax-inclusive pricing; GST/HSN | ✅ | "Include sales tax in product price" confirmed ON. HSN codes in (5 Dec): condoms 40141010, Honeymoon Kit 48239099. GSTIN 22AAOCB4360R1Z7 added 6 Dec: invoices now read "TAX INVOICE" with the GSTIN under the company details. Still for your CA: confirm condoms are taxable at the rate Shopify charges (not nil-rated) and that the invoice layout is acceptable. |
| 1.12 | Checkout total = displayed MRP | ✅ | 28 Nov test order: Ultrathin 3-pack ₹135 at checkout "including ₹20.60 in taxes", no GST added on top. Shipping fixed the same day (see 5.1: ₹49, free from ₹399). |
| 1.13 | Cancel test orders and restock | ✅ | 3 Dec: #1001, #1002, #1003 cancelled (no customer notification), restocked, archived. All 11 SKUs back to 10,000 available. |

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
| 2.9 | Hostinger deploy and restart behaviour | 🟡 👤 | Deploys restart the app cleanly (deploy log: "Restarting Node.js server"). Not known: whether Hostinger restarts it after a crash — ask Hostinger support; the uptime monitor (4.1) catches it either way. Recovery steps in docs/OPERATIONS.md. |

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
| 3.12 | Full script CSP with nonces | ➖ | Decided against for now: a nonce CSP forces every page to render per request, losing ISR and CDN caching on a 1-CPU host. Baseline headers (HSTS, frame-ancestors, nosniff, referrer, permissions) are in place, there is no user-generated content, and JSON-LD is escaped. Revisit if third-party scripts (analytics, chat) are added. |
| 3.13 | Blog dates in Asia/Kolkata | ✅ | dbca2f6 |

## 4. Monitoring and reliability

| # | Task | Status | Notes |
|---|---|---|---|
| 4.1 | Uptime monitor on /api/health | 👤 | /api/health returns 200 ({"ok":true,"shopify":"up"}). UptimeRobot: **you** sign in / create the free account, then Claude adds "Baesafe health" (5 min, email alert). |
| 4.2 | Phone/email alerts | 👤 | In the same monitor. |
| 4.3 | Monitor Shopify API failures and rate limits | ✅ | Log markers ([shopify] CONFIG / CATALOGUE_UNAVAILABLE / HEALTH_FAILED, 429s) and what to search in hPanel logs: docs/OPERATIONS.md → Monitoring. |
| 4.4 | Monitor server errors and deploy failures | ✅ | CI emails on failed builds; scheduled checkout check emails on failure; runtime errors logged as [server] REQUEST_ERROR. Documented in OPERATIONS.md. |
| 4.5 | Load and stress testing | 🟡 | Light load test done earlier: 30–80 req/s served with 0 errors, limited by the tester's connection; 50 concurrent carts in <0.8 s. Re-run after launch; a hard stress test on shared hosting risks throttling the live account, so not done. |
| 4.6 | Behaviour during Shopify downtime | ✅ | Tested 26 Nov on a production build with Shopify unreachable. Found and fixed: a webhook during an outage turned pages into 500s; now the last good catalogue is served (memory + .next/cache file). Health 503; Add to Cart "Try again"; unknown products 404. |
| 4.7 | Behaviour during payment gateway downtime | ⏳ | Unblocked by 1.8; test with 1.10 (if Razorpay fails, customer can still pick COD at checkout). |
| 4.8 | Last good cached pages served during outage | ✅ | Verified in the 4.6 test: home, shop and product pages stay 200 with last good prices. |

## 5. Shipping and fulfilment

| # | Task | Status | Notes |
|---|---|---|---|
| 5.1 | Shipping zones and rates | ✅ | 28 Nov: India "Standard delivery" ₹49, **free from ₹399**, 3–10 business days. Checked at checkout: ₹135 → ₹184; ₹405 → free. Bag shows "Add ₹X more for free delivery"; Shipping Policy has a Delivery charges section. Change in Shopify **and** lib/cartRules.js (SHIPPING_FEE, FREE_SHIPPING_MIN) together. |
| 5.2 | Shiprocket (or similar) | ⏸ 👤 | **Parked (29 Nov, your call: "later").** Chosen: Shiprocket (NimbusPost backup, Delhivery direct at 30+ orders/day). **You:** sign up + KYC at app.shiprocket.in, get written confirmation they ship condoms incl. COD and can hide product name on labels. Then Claude connects the Shopify channel (you approve the app), sets pickup address, 100 g package, label settings, tracking sync. **Rule: nothing ships until you process it** — auto courier assignment / auto-ship OFF; you click Ship Now (COD: confirm by call/WhatsApp first). |
| 5.3 | Manual shipping fallback process | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 5.4 | Order and shipping notification emails | ✅ | Tested 6 Dec with COD test order #1005 (₹148): confirmation "Order #1005 confirmed" and shipping "A shipment from order #1005 is on the way" both arrived from hello@baesafe.in; invoice "BS/2026-27/1005" arrived from the Gmail sender. Order was fulfilled with a dummy tracking number, so it stays in Shopify as a test order (tag or archive it). |
| 5.5 | Rename store "My Store" → Baesafe | ✅ | Done in Shopify admin. |
| 5.6 | Sender email | ✅ | 6 Dec: Shopify emails from **hello@baesafe.in** (verified, domain authentication propagating; replies forward to baesafeindia@gmail.com). Invoices stay on Gmail SMTP from baesafeindia@gmail.com (your call, 6 Dec). Option later: a sending service such as Brevo so invoices also come from hello@. |
| 5.7 | COD verification process | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 5.8 | COD remittance reconciliation | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 5.9 | Cancellation, refund, return procedures | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 5.10 | Returned / damaged product checks | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 5.11 | Prevent duplicate shipments | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 5.12 | POD / OTP delivery | 👤 | Courier setting. |
| 5.14 | Automatic invoice email (paid / COD) | ✅ | 3 Dec: live. Gmail SMTP (baesafeindia@gmail.com, App Password, 2-Step Verification on) set in Hostinger env; BCC copy to baesafeindia@gmail.com. Verified: test COD order #1003 → "Your Baesafe invoice BS/2026-27/1003" with PDF arrived; queued #1001 invoice sent on retry. Email now also shows delivery/discount lines. GST wording still waits on GSTIN/HSN (1.11). |
| 5.13 | Batch/lot numbers on fulfilled orders | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 5.15 | COD fraud controls | 👤 | Audit P1: no COD OTP or order-value cap yet; manual call/WhatsApp confirmation is the written process (OPERATIONS.md). Option: COD OTP app and hide COD above a cart value (payment-customization app, same as 8.3). |
| 5.16 | Practise the written procedures on the first real orders | ⏳ | COD confirmation, returns, reconciliation, duplicate-shipment check, data erasure (OPERATIONS.md). Count as done once used on real orders. |

## 6. Security, privacy, administration

| # | Task | Status | Notes |
|---|---|---|---|
| 6.1 | 2FA on Shopify, Hostinger, GitHub | 👤 | Your phone / authenticator. |
| 6.2 | Shopify staff permissions | 👤 | |
| 6.3 | Publish refund, shipping and terms policies in Shopify | ✅ | 5 Dec 2026: Refund, Shipping and Terms published in Shopify (Settings → Policies) with the /legal text; confirmed via Storefront API. Draft-review banner left out. Re-paste after the legal review (6.4) changes the text. |
| 6.4 | Legal review of /legal pages | 👤 | Lawyer. |
| 6.5 | Data retention and deletion process (Indian DPDP Act) | 🟡 ⚖️ | Draft retention and deletion process in docs/OPERATIONS.md → Customer data. Needs legal review (DPDP Act, 8-year record retention). |
| 6.6 | Shopify customer data erasure procedure | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |
| 6.7 | Confirm Shopify plan and billing | 👤 | |
| 6.8 | Hostinger auto-renew | 👤 | Billing. |
| 6.9 | Account recovery and support procedure | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |

## 7. Backups and recovery

| # | Task | Status | Notes |
|---|---|---|---|
| 7.1 | Monthly product CSV export | 🟡 👤 | Procedure in OPERATIONS.md (monthly). Set a calendar reminder. |
| 7.2 | Back up metaobjects, articles, content | ✅ | `npm run backup:content` saves products, content metaobjects and blog posts to backups/content-<date>/ (git-ignored). Ran 26 Nov: 5 products; no metaobjects or posts in Shopify yet. |
| 7.3 | Commit all outstanding code and docs | ✅ | Except .claude/ and the architecture PDF (intentional). |
| 7.4 | Test CSV restore into a dev store | 👤 | Needs a Shopify dev store (free partner account). |
| 7.5 | Disaster recovery procedure | ✅ | Procedure in docs/OPERATIONS.md (draft for the team). |


## 8. Checkout and customer accounts (added 30 Nov)

| # | Task | Status | Notes |
|---|---|---|---|
| 8.1 | Product images in Shopify (checkout, emails) | ✅ | 30 Nov: box packshots added to all 5 products; each 3/10-pack variant has its own image. Site pages still use their own images (data/products.js). |
| 8.2 | Checkout + sign-in page branding | ✅ | 30 Nov (Settings → Checkout → Customize): blue logo 160 px, cream #fff5dc header, cobalt #3b52c4 links/buttons, Archivo headings, Montserrat body. Applies to checkout, sign-in and order pages. |
| 8.3 | Payment option names: "Pay Online" + COD | 👤 | Want: Razorpay shown as "Pay Online (processed via Razorpay)"; COD unchanged. Shopify has no built-in rename for third-party gateways → needs a payment-customization app. Candidates: Juicy Hide&Sort (free, new Sep 2026, asks for customer data), Payfy (₹371/mo on live stores), Kip (free plan, not yet checked). **You:** approve the app install; Claude sets the rename rule and checks checkout. The grey "You'll be redirected to Razorpay Secure…" line may not change. |
| 8.4 | Sign in with Google | ✅ | 3 Dec: Google Cloud project "Baesafe Sign-in" (owner baesafeindia@gmail.com), External, **In production**; web client "Shopify customer accounts" with Shopify origins + callbacks; keys pasted into Shopify by you; Google turned ON. Sign-in page shows "Continue with Google" and opens Google's account chooser correctly. Branding: home baesafe.in, privacy /legal/privacy, terms /legal/terms, logo uploaded. 3 Dec: baesafe.in verified in Google Search Console (TXT record in Hostinger DNS, keep it); Google brand verification passed and published — Google's screen now says "to continue to Baesafe" with Baesafe's privacy/terms links. Square logo files: docs/brand/. |
| 8.5 | Sign in with Facebook | ➖ / 👤 | Optional; same setup as 8.4 via Meta developers. |
| 8.6 | Phone-number / password sign-in | ➖ | Not offered by Shopify customer accounts (email one-time code only). "Continue with Shop" is ON and covers Shop-app users. |
| 8.7 | account.baesafe.in for customer accounts | ➖ | Tried 30 Nov and reverted: Shopify made it the primary Online Store domain and only uses account.<domain> when the root domain is connected to Shopify (baesafe.in is on Hostinger). Accounts stay at shopify.com/79216083084/account; DNS records removed. |
| 8.8 | Keep "Sign in" link at checkout? | 👤 | Recommended keep (optional, faster repeat checkout, order tracking). To hide: Settings → Customer accounts → "Show sign-in links" off. |
| 8.9 | Customer account on baesafe.in (orders, tracking, help) | ✅ | 3 Dec: /account on the site. Sign in via Shopify (email code or Google) using the Customer Account API (Headless → Customer Account API, public client, callback https://baesafe.in/account/callback). Shows orders (status, items, total, track parcel, order details, get help), Help & support panel, profile link, sign out. Header user icon + footer "My orders" / "Help & support". 3 Dec: sign-in verified live ("Hi, Amritesh", email, help panel; "No orders yet" matches Shopify for that customer). Order card verified live with test COD order #1002 (status, COD, item, total, order details, get help). |

## Log

- 26 Nov 2026 — tracker created. Already done before it: Next.js security upgrade, Add to Cart guard, audit fixes (790b3e0), audit reports (d25cd77), inventory webhook, GoDaddy renewal + nameservers.

- 26 Nov 2026 (session 2) — dbca2f6 deployed (build 01a2145e started): cart drawer, ?pack=, tests, scheduled check. Branch protection on. Store renamed Baesafe. **Next:** 1.11 tick "Include sales tax in product price" (Settings → Taxes, currently unverified), 1.7 password page, 3.11 IP header, 3.12 CSP decision, 4.5/4.6 tests, SOP drafts (docs/OPERATIONS.md), 7.2 backup script, then 2.x once Hostinger creates the baesafe.in zone.

- 27 Nov 2026 — reviewed dbca2f6: fixed dead-cart lockout (Shopify returns "cart does not exist" with a new empty cart; Add to Cart failed until the cookie expired), badge reset, drawer focus trap/return, schedule URL (fbe22b0, deployed). baesafe.in live with SSL; webhooks moved and verified; HCDN behaviour recorded; tax-inclusive confirmed on; storefront password removed; 7/7 e2e pass against https://baesafe.in.

- 26 Nov 2026 (session 3) — site taken offline (proxy 503) and Shopify password back on, at your request. Agent-readiness (robots Content-Signal, canonicals, schema, llms.txt, Markdown, Link header, WebMCP, MCP server + card) built and deployed behind the maintenance page. docs/OPERATIONS.md written (SOPs, data, support, monitoring, backups, DR). Content backup script. Outage test found and fixed a 500-on-webhook gap (last good catalogue). CSP decision recorded.

- 27 Nov 2026 — audit v3 written (docs/ECOMMERCE-FAILURE-AUDIT-v3.md): open P1 75 → 52 → 27; only code-owned P1 left is traffic spikes (move videos off the server). 5 new P2 findings listed there.

- 27 Nov 2026 — automatic invoices: A4 pastel-pink PDF with blue logo, emailed on orders/paid (prepaid) or orders/create (COD), once per order; tested end to end locally (6 webhook cases) and live routes verified. Needs SMTP credentials to send.

- 28 Nov 2026 — Shipping rates live: ₹49, free from ₹399, 3–10 days. Bag badge now re-checks the real cart (was stale after checkout).
- 28 Nov 2026 — Shipping partner: Shiprocket chosen. Shopify rate renamed to "Standard delivery"; amount pending your decision.
- 28 Nov 2026 — Test run: stock 5/SKU, COD test order #1001 placed (TEST ORDER DO NOT SHIP, store email). Order created, stock committed. Found: default shipping rate ₹379 with Hindi name "मानक". Order left open; cancel + restock when done.
- 28 Nov 2026 — Code: maintenance switch also closes /api/mcp and /api/markdown; last-good catalogue written at build; MCP rate limit (60/min/IP); videos get a 7-day cache header so the CDN serves them (audit v3 addendum).
- 28 Nov 2026 — Razorpay installed and connected in Shopify; left inactive until Razorpay KYC completes (account in test mode).

- 27 Nov 2026 — COD activated in Shopify. Razorpay's Indian provider located ("Cards, UPI, NB, Wallets by Razorpay"); install + KYC left to you.

- 26 Nov 2026 — **baesafe.in is live.** Maintenance switch off, Shopify password off. All pages 200, 7/7 E2E on production, checkout shows COD. Hostinger agent-readiness scan: **100/100 (A)**; Markdown via CDN confirmed working. Still open before scaling up: stock tracking (P0), Razorpay onboarding (in progress), SMTP for invoices, GST/HSN, legal review.
- 30 Nov 2026 — Razorpay KYC approved (activated 29 Nov); Razorpay activated in Shopify alongside COD. **Next:** 1.10 live test order + refund.
- 30 Nov 2026 — Shopify product + variant images added (box packshots from /images) so checkout, emails and admin show products; site still uses its own images. Checkout + customer-account sign-in branded (blue logo, cream header, cobalt accents/buttons, Archivo/Montserrat). account.baesafe.in tried and reverted: Shopify made it the primary Online Store domain and only uses account.<domain> when the root domain is on Shopify, so accounts stay at shopify.com/79216083084/account. Pending: Google sign-in (needs your Google Cloud OAuth client), "Pay Online" rename (needs a payment-customization app).
- 30 Nov 2026 — Launch readiness audit written: docs/LAUNCH-AUDIT-2026-11-30.md (v3 P0: 2 of 4 closed; v3 P1: 6 fixed, 11 partial, 10 open; new: Shopify refund/shipping/terms policies unpublished, scheduled check runs health only, test stock + open #1001, no live prepaid test yet).
- 30 Nov 2026 — Google Doc "Baesafe Launch Checklist" made from this file (branded, tick-boxes): https://docs.google.com/document/d/1W2x0dsiLSsbMtAQHE4-MCTah-3hmcvvYMN6rlTHuM5g/edit . Tracker fixes: 1.2 done, 6.3 now refund/shipping/terms, added 5.15 COD fraud controls and 5.16 practise procedures.
- 2 Dec 2026 — Stock 10,000 on every variant (placeholder, your call). 3 new combos (pairs with Bubblebae + trio) in Shopify and on the site.
- 3 Dec 2026 — Sign in with Google live (Google Cloud project baesafe-sign-in under baesafeindia@gmail.com). Inventory sheet updated (11 SKUs × 10,000).
- 3 Dec 2026 — Google brand verified: consent screen shows "Baesafe" (not shopify.com). Search Console: baesafe.in domain property owned by baesafeindia@gmail.com. Note: while testing, a customer account login was completed once with amriteshsahu96@gmail.com (signed out afterwards).
- 3 Dec 2026 — Shopify theme (Horizon) now redirects every page to baesafe.in (checkout logo, account "Shop now", email links; product → /shop/<handle>, collections → /shop, policies → /legal/*), noindex. Bag shows subtotal before delivery (7ed01d1). Stock 10,000 confirmed real. Sender email: baesafeindia@gmail.com.
- 3 Dec 2026 — Test COD order #1002 (TEST ORDER DO NOT SHIP, amriteshsahu96@gmail.com, ₹184) placed from baesafe.in: Shopify confirmation email arrived; invoice email NOT sent (SMTP not set, invoice queued); order shows on baesafe.in/account. Cancel + restock #1001 and #1002 when done.
- 3 Dec 2026 — Invoices live via Gmail SMTP. Test COD order #1003 (₹283) → invoice email + PDF received; #1001 invoice sent on retry; #1002 still queued (goes with next order). Test orders to cancel/restock: #1001, #1002, #1003.
- 3 Dec 2026 — Test orders #1001–#1003 cancelled and restocked. Shopify emails still show sender store+79216083084@t.shopifyemail.com because Gmail can't be a Shopify sender; fix = baesafe.in mailbox (Hostinger free email) + Shopify sender domain authentication.
- 3 Dec 2026 — Decided (you): keep Shopify customer emails as they are (sender store+79216083084@t.shopifyemail.com, reply-to baesafeindia@gmail.com). Shopify cannot turn off or redirect order confirmation. New-order staff alerts already go to baesafeindia@gmail.com. hello@baesafe.in sender = optional later.
- 3 Dec 2026 — Razorpay blocked online payments (website mismatch). Shopify checkout domain ir4dxh-z0.myshopify.com submitted to Razorpay, under review 24–48 h. Any debited amount auto-refunds in 5–7 working days.
- 3 Dec 2026 — Checkout moved to **payments.baesafe.in** (CNAME → shops.myshopify.com + Shopify TXT in Hostinger DNS; now Shopify primary domain, SSL live). Store pages on it redirect to baesafe.in (theme redirect). Razorpay: myshopify domain under review; can't add payments.baesafe.in until that review ends — then add it (or test whether Razorpay accepts it as a subdomain of approved baesafe.in).
- 4 Dec 2026 — Razorpay asked for clarification on ir4dxh-z0.myshopify.com (it redirects to baesafe.in; they want products and no redirects). Replied explaining it is Shopify's checkout domain, storefront is approved baesafe.in, checkout now on payments.baesafe.in; asked them to approve both. Back under review, 24–48 h. If refused again: turn off the theme redirect during review.
- 4 Dec 2026 — Stock tests 1.4 (sold out) and 1.5 (last unit, two shoppers) passed on payments.baesafe.in checkout. Test order #1004 cancelled, stock restored.
- 5 Dec 2026 — Razorpay **approved** https://ir4dxh-z0.myshopify.com. Shopify primary domain switched back to ir4dxh-z0.myshopify.com so checkout runs on the approved domain (confirmed: new carts get a myshopify checkout URL). payments.baesafe.in stays connected and now redirects there. **Next:** 1.10 small UPI test payment + refund.

- 5 Dec 2026 — Refund, Shipping and Terms policies published in Shopify (6.3 done). Uptime monitor waiting on your UptimeRobot sign-in.
- 5 Dec 2026 — HSN codes added to invoices (40141010 condoms, 48239099 Honeymoon Kit). Email: baesafe.in MX moved from (unused) Hostinger mail to Forward Email, all addresses forward to baesafeindia@gmail.com; next, Shopify sender hello@baesafe.in.
- 6 Dec 2026 — Shopify sender is now **hello@baesafe.in** (verified; forwarded to baesafeindia@gmail.com by Forward Email). Shopify domain authentication: 6 CNAMEs added in Hostinger DNS, all matched, status "Propagating". Invoices still send from Gmail: personal Gmail can only "Send mail as" another address through that domain's own SMTP server, which Forward Email's free plan does not offer.
- 7 Dec 2026 — Added 20 / 30 / 60 packs to all three condoms (SKUs BS-UT/DD/BB-P20/P30/P60, ~10% off the per-box rate, MRP = full rate) and two mixed combos: Mix 30 (10+10+10, BS-COMBO-10X3, ₹916 / MRP ₹1,018) and Mix 60 (20+20+20, BS-COMBO-20X3, ₹1,832 / MRP ₹2,036). In Shopify (10,000 stock each, combos tagged bundle) and data/products.js; pack images from Drive in public/images. check:checkout passes for all 22 variants. **Missing renders:** Ultrathin 30 and 60, Dark Desire 60 (and a dedicated image for both mixed combos).
