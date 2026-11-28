# Baesafe — operations runbook

Day-to-day procedures for orders, shipping, refunds, customer data and recovery. Each one matches what the site promises customers in `/legal/*` (lib/legal.js); if a policy changes, change both.

**Status: draft for the team.** Items marked ⚖️ need legal review before they are relied on.

Where things live:
- Orders, customers, refunds, stock: **Shopify admin** (admin.shopify.com/store/ir4dxh-z0)
- Website code: **GitHub** Amritesh-co/baesafe (main auto-deploys to Hostinger)
- Hosting, domain DNS, SSL, logs: **Hostinger hPanel** → baesafe.in
- Domain registration: **GoDaddy** (renews yearly; turn on auto-renew)
- Site health: https://baesafe.in/api/health (200 = Shopify reachable)

---

## Daily (10 minutes)

1. **Shopify → Orders → filter "Unfulfilled", older than 1 day.** The policy promises dispatch within 1–2 business days. Anything older: ship today or message the customer.
2. **Filter "Payment pending"** (COD orders awaiting remittance, or failed prepaid). See COD reconciliation below.
3. **Duplicate check** (see "Preventing duplicate shipments").
4. **Support inbox** (baesafeindia@gmail.com) and Instagram DMs: answer everything from the last 24 h. Grievances must be acknowledged within **48 h**.
5. Glance at https://baesafe.in/api/health and the uptime monitor (once set up).

## Weekly

- COD remittance reconciliation (below).
- Shopify → Products → Inventory, sort by Available ascending: restock anything under a week of sales.
- Review refunds issued this week against the refund log.

## Monthly

- **Product export (backup):** Shopify → Products → Export → All products → CSV. Save to the shared drive as `products-YYYY-MM.csv`.
- **Content backup:** run `npm run backup:content` (see Backups). Save the output folder next to the CSV.
- Check GoDaddy (domain) and Hostinger (hosting) renewal dates and auto-renew.

---

## Invoices (automatic)

- **When:** prepaid orders get an invoice email when Shopify marks them paid (`orders/paid`); Cash on Delivery orders get one as soon as the order is created (`orders/create`), marked "payment due on delivery". One email per order, never repeated.
- **What:** A4 PDF on pastel pink with the blue logo: invoice number `BS/<financial year>/<order number>`, date, order, seller details, bill-to / ship-to, every item with SKU, quantity, unit price, discount and amount, subtotal, discount, shipping, tax, total and payment status. Figures are Shopify's own.
- **Copies:** every PDF and a send log are kept on the server in `~/baesafe-invoices/` (`pdf/`, `sent/`, `pending/`). Set `INVOICE_BCC` to also get each email.
- **Setup (once):** create a mailbox (e.g. orders@baesafe.in in Hostinger → Emails), then in Hostinger → baesafe.in → Node.js → Environment variables add `SMTP_HOST` (smtp.hostinger.com), `SMTP_PORT` (465), `SMTP_USER`, `SMTP_PASS`, `INVOICE_FROM` ("Baesafe <orders@baesafe.in>"), optionally `INVOICE_BCC`, and redeploy. Until then invoices are generated and saved, and the emails are queued; they go out with the next order after SMTP works.
- **Check it worked:** hPanel logs, search `[invoice]`: `SENT`, `SKIPPED` (already sent), `NOT_CONFIGURED`, `SEND_FAILED`, `NO_EMAIL`.
- **Preview locally:** `npm run invoice:preview` (add `--cod` for the COD version).
- **GST** ⚖️: the title reads "INVOICE"; it becomes "TAX INVOICE" once `company.gstin` is filled in (data/products.js). Ask your CA whether condoms are nil-rated (then a "bill of supply" applies and Shopify's 18% tax setting must change) and which HSN codes to print.

## Order to delivery

### Fulfilling an order (manual, until a shipping app is connected)

1. Open the order. Check the address has a 6-digit PIN code and a phone number.
2. Pick the items. **Record the batch/lot number** printed on each box (see Recall traceability).
3. Pack in the plain outer packaging. The label carries **no brand name, product name or contents** (policy promise).
4. Book the courier and get the AWB/tracking number.
5. In Shopify: **Fulfill items** → enter the carrier and tracking number → tick "Send shipment details to customer". This sends the tracking email the policy promises.

### Shipping fallback (when the shipping app or courier is down)

1. Keep fulfilling in Shopify as above, but book through a second courier (keep one alternative account active).
2. If no courier is available for more than 1 business day: email affected customers with a new dispatch date. Do not let an order pass the 1–2 day promise silently.
3. Log which orders went by the fallback courier in the order notes.

### Preventing duplicate shipments

- Ship only from the **Unfulfilled** list, and fulfil in Shopify **before** handing the parcel over, so the order leaves that list.
- Two orders from the same phone or address on the same day: check whether it's a double-tap order. Call or message before shipping both; if it's a duplicate, cancel one with a full refund.
- Never re-ship an order that already has a tracking number without a note explaining why (lost parcel, replacement).

### Recall traceability (batch/lot numbers)

Condoms are medical devices; a recall must be traceable to customers.
- When fulfilling, add an **order note**: `Batch: <lot number(s)>` (or use a metafield `custom.batch` once created).
- To find affected customers in a recall: Shopify → Orders → search the batch number → export.

### Proof of delivery / OTP

- Prefer couriers offering OTP-on-delivery or photo POD, especially for COD.
- For "not delivered" claims: get the courier's POD before refunding or reshipping.

---

## Cash on Delivery (if offered)

### Before shipping a COD order (verification)

1. Confirm by call or WhatsApp to the order's phone number: name, address and that they placed the order.
2. No answer after 2 attempts in 24 h → cancel the order (no charge; nothing was paid).
3. Keep COD to orders under the cap you set (Shopify payment customisation or a COD app). Over the cap → prepaid only.

### Remittance reconciliation (weekly)

1. Download the courier's COD remittance report.
2. For each remitted AWB, find the Shopify order → **Mark as paid**.
3. Orders delivered but not remitted after 14 days → raise with the courier.
4. Returned (RTO) COD parcels → cancel the order in Shopify, restock only if the outer seal is intact.

---

## Cancellations, returns and refunds ⚖️

Matches `/legal/refunds` and `/legal/shipping`.

### Cancellation before dispatch
- Shopify → order → **More actions → Cancel order** → tick **Refund** (prepaid) → reason. The policy says the refund is automatic, so always tick refund.
- COD: just cancel; nothing was paid.

### Cancellation after dispatch
- Can't be stopped. If the customer refuses delivery, it returns as RTO → refund minus shipping (policy), once the parcel is back.

### Damaged, leaking, tampered or wrong item
- Must be reported **within 24 h of delivery with photos and order ID** (policy).
1. Check the photos. Ask for more if unclear.
2. Approve → **replacement** (create a new order at ₹0 via Draft order, link it in notes) or **refund** (Shopify → Refund).
3. If damage happened in transit: file a claim with the courier with the photos.
4. Do **not** ask for intimate products back; hygiene rules mean they can't be resold.

### Kit accessories (candle, blindfold, wipes)
- Returnable unopened within 7 days if damaged or incorrect. Inspect on arrival before refunding; restock only if sealed and undamaged.

### Refunds
- Prepaid: refund in Shopify to the original method (5–10 business days to reach the customer).
- COD: pay by UPI/bank to the account the customer gives, **only after the courier has remitted that order's cash**. Then record it in Shopify as a manual refund with the UTR number in the note.
- Keep a refund log (sheet): date, order, amount, method, UTR, reason.
- Never refund more than was received (Shopify enforces this for prepaid; check COD by hand).

---

## Customer data ⚖️

Indian law: Digital Personal Data Protection Act 2023 (DPDP). Have counsel confirm.

### What we hold
- Website: only a cart ID cookie and an item-count cookie. No accounts, no personal data.
- Shopify: customer name, email, phone, addresses and order history.
- Courier and payment gateway: what they need to deliver and charge.
- Support email / Instagram: whatever customers send.

### Retention
- Order and invoice records: keep **8 years** (tax and accounting law). ⚖️
- Marketing consent: only if the customer opted in; remove on request.
- Support conversations: delete after 2 years unless tied to an open issue.

### Deletion / erasure request
1. Verify the requester owns the email or phone (reply from that address, or OTP via the phone).
2. Shopify → Customers → open the customer → **Erase personal data**. Shopify erases after 10 days, keeping order records required by law in anonymised form.
3. Delete their messages from the support inbox and DMs (keep anything needed for an open dispute).
4. Ask the courier and gateway only if they hold marketing data (usually not needed).
5. Reply within 7 days confirming what was deleted and what must legally be kept.

### Access / correction request
- Shopify → Customers → export that customer's data, or correct the address/email, and reply.

---

## Support and account recovery

### Customer support
- Channels: email baesafeindia@gmail.com, phone 7470699103 / 9131814127, Instagram @baesafe_.
- First reply within 24 h on working days; grievances acknowledged within 48 h (policy).
- Never ask a customer for a card number, OTP or UPI PIN.

### Staff account recovery
| Account | Recovery |
|---|---|
| Shopify (owner) | Owner email baesafeindia@gmail.com + 2-step verification. Keep backup codes in a password manager. |
| Hostinger | Account email + 2FA. Backup codes in the password manager. |
| GoDaddy | Account email + phone ending 99103 (SMS codes). |
| GitHub | Owner account + 2FA + recovery codes. |
| Gmail (baesafeindia@gmail.com) | Recovery phone and a second recovery email. This account resets everything above, so protect it first. |

Two people should be able to reach the password manager. If someone leaves: remove their Shopify staff account, rotate shared passwords, and rotate the Shopify Storefront token and webhook secret (see below).

---

## Monitoring and alerts

| Signal | Where | Alert |
|---|---|---|
| Site or Shopify down | Uptime monitor (UptimeRobot / Better Stack, free) on **https://baesafe.in/api/health**, every 5 min | Any non-200 for 2 checks → phone + email |
| Checkout broken | GitHub Actions "Checkout check" every 6 h (needs the 3 repo secrets) | GitHub emails the owner on failure |
| Build broken | GitHub Actions "CI" on every push | GitHub email; Hostinger deploy log in hPanel |
| Server errors | hPanel → baesafe.in → Node.js → Logs, search `[server] REQUEST_ERROR` | Check daily until an error tracker (Sentry) is added |
| Shopify problems | Same logs, search `[shopify]` | `CONFIG` = bad credentials after a deploy; `CATALOGUE_UNAVAILABLE` = Shopify unreachable (site serves the last good catalogue); `HEALTH_FAILED`; a 429/THROTTLED in a message = rate limiting |

What happens during a Shopify outage (tested 26 Nov 2026 against a production build with Shopify unreachable):
- Pages keep showing with the last prices Shopify returned (also after a webhook expires the cache).
- `/api/health` returns 503, so the uptime monitor alerts.
- Add to Cart shows "Try again"; checkout can't start until Shopify is back.
- A product never seen before (not yet cached) shows "not found" until Shopify is back.

## Backups

| What | How | When |
|---|---|---|
| Products, prices, stock | Shopify → Products → Export (CSV) | Monthly, and before any bulk edit |
| Banners, FAQs, reviews, videos, founders note, blog posts | `npm run backup:content` → `backups/content-<date>/` | Monthly |
| Website code | GitHub (every commit) | Always |
| Environment secrets | Password manager entry "Baesafe Hostinger env" | When changed |
| Orders and customers | Held by Shopify; export Orders CSV quarterly for accounts | Quarterly |

---

## Disaster recovery

### Website down (baesafe.in shows an error)
1. Check https://baesafe.in/api/health.
   - **503 `shopify: down`** → Shopify problem. Cached pages keep showing; carts may fail. Check status.shopify.com. Nothing to do on our side.
   - **No response** → hosting problem. hPanel → Websites → baesafe.in → check the Node.js app; restart it. Still down → redeploy (next step).
2. Redeploy: hPanel → Git/Deployments → deploy branch `main`. Or push any commit to main.
3. Bad deploy → in GitHub, revert the last commit on main (Hostinger redeploys).
4. Need to close the store temporarily: set `SITE_OFFLINE = true` in `lib/siteStatus.js`, push. Pages show "back soon" with HTTP 503 (search rankings are kept), and the agent endpoints (/api/mcp, /api/markdown) answer 503 too.

### Lost secrets / token leaked
1. Shopify admin → Settings → Apps → the headless storefront → regenerate the **Storefront private token**.
2. Shopify → Settings → Notifications → Webhooks → **Create new secret**.
3. Put both in Hostinger → baesafe.in → Node.js → Environment variables (all five: SHOPIFY_ENABLED, SHOPIFY_STORE_DOMAIN, SHOPIFY_API_VERSION, SHOPIFY_STOREFRONT_PRIVATE_TOKEN, SHOPIFY_WEBHOOK_SECRET), then redeploy.
4. Update the password manager and the GitHub Actions secrets used by the scheduled checkout check.

### Domain problems
- Expired: renew at GoDaddy (it locks DNS changes until renewed).
- Nameservers must stay `orbit.dns-parking.com` / `horizon.dns-parking.com` (Hostinger).

### Rebuild from nothing
1. New Hostinger Node.js site from GitHub main, Node 22, build `npm run build`.
2. Set the five environment variables.
3. Point the domain (nameservers above), wait for SSL.
4. In Shopify, point the 4 webhooks at https://<domain>/api/shopify/revalidate.
5. Run `npm run check:checkout` and the Playwright tests with `BASE_URL=https://<domain>`.
