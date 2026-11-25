# Deploying Baesafe on Hostinger

A step-by-step runbook. You do not need to write code to follow it.

**How the site runs:** the website is a Next.js app hosted on Hostinger's
**Node.js Web App** hosting (Business / Unlimited plan, Node 22). Hostinger pulls
the code from GitHub, runs `npm run build`, then `npm start`. All products, prices,
stock, checkout and editable content (banners, FAQs, reviews, videos, blog posts)
live in **Shopify**. There is no separate database.

If Shopify is switched off or unreachable, the site still works: it falls back to
the copy and products bundled with the code.

---

## 1. One-time setup on Hostinger

1. Log in to Hostinger → **Websites** → **Add website** → **Node.js Web App**.
2. Choose **Import from GitHub** and connect the GitHub account that owns the
   Baesafe repository. Pick the repository and the `main` branch.
3. Build settings (Hostinger usually detects these; check them):

   | Setting | Value |
   |---|---|
   | Framework preset | Next.js |
   | Node version | 22.x |
   | Install command | `npm install` (or `npm ci`) |
   | Build command | `npm run build` |
   | Start command | `npm start` |
   | Output directory | leave default (`.next`) |

   `npm start` listens on the port Hostinger provides through the `PORT`
   environment variable. Do not hard-code a port.
4. Add the environment variables from section 2, then press **Deploy**.
5. Wait for the build to finish. If it fails, open the build log in Hostinger;
   the last red lines usually say what is wrong (most often a missing variable).

## 2. Environment variables

Set these in Hostinger → your website → **Node.js** → **Environment variables**.
Never paste the values into code, GitHub, chat or email.

| Name | What it is |
|---|---|
| `SHOPIFY_ENABLED` | `true` to use Shopify, `false` to run on the bundled local data |
| `SHOPIFY_STORE_DOMAIN` | The store's `something.myshopify.com` address |
| `SHOPIFY_API_VERSION` | Storefront API version, e.g. the one in `.env.example` |
| `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` | Private Storefront token (Shopify admin → Sales channels → Headless → your storefront). Server-only secret |
| `SHOPIFY_WEBHOOK_SECRET` | Webhook signing secret (Shopify admin → Settings → Notifications → Webhooks, shown at the bottom of the page) |

After changing any variable, **redeploy** (section 3) so the new value is used.

## 3. Redeploying

- **Automatic:** with GitHub connected, every push to `main` triggers a new build
  and deploy. Make sure "Auto deploy" is on in the Hostinger Node.js settings.
- **Manual:** Hostinger → your website → **Deployments** → **Redeploy**.
- **Content edits in Shopify do not need a redeploy.** Webhooks (section 5) tell
  the site to refresh; otherwise it refreshes on its own within the cache window.

## 4. Pointing your domain at Hostinger

If the domain is registered elsewhere (e.g. GoDaddy):

1. Hostinger → your website → **Domains** → connect your domain. Hostinger shows
   the records it needs.
2. **Option A — change nameservers (simplest):** at your registrar, replace the
   nameservers with the two Hostinger nameservers shown (e.g. `ns1.dns-parking.com`,
   `ns2.dns-parking.com`). Hostinger then manages all DNS. Recreate any existing
   email (MX) records in Hostinger's DNS editor first, or email will stop.
3. **Option B — keep your registrar's DNS:** add the records Hostinger shows,
   normally an `A` record for `@` pointing at the website's IP address and a
   `CNAME` for `www` pointing at the root domain. Delete any older `A`/`AAAA`
   records for `@` and `www` that point elsewhere.
4. DNS changes take from a few minutes to 24 hours. Hostinger issues the free SSL
   certificate automatically once the domain resolves; check **SSL** shows active.
5. Visit `https://<your-domain>` and confirm the site loads with the padlock.

## 5. Shopify webhooks (instant content refresh)

These tell the site that something changed in Shopify, so the update appears
straight away instead of after the cache expires.

Shopify admin → **Settings** → **Notifications** → **Webhooks** → **Create webhook**.
For each event below create one webhook with:

- **Format:** JSON
- **URL:** `https://<your-domain>/api/shopify/revalidate`
- **API version:** the same as `SHOPIFY_API_VERSION`

| Events |
|---|
| Product creation · Product update · Product deletion |
| Metaobject creation · Metaobject update · Metaobject deletion |

The signing secret shown at the bottom of the Webhooks page must match
`SHOPIFY_WEBHOOK_SECRET` in Hostinger. Use **Send test notification** to check: the
request should succeed (status 200). A 401 means the secret does not match.

Note: Shopify admin's Webhooks page may not list every metaobject event. If
"Metaobject …" events are missing there, they have to be created through the
Shopify app / Admin API instead; until then, content changes still appear after
the cache window.

## 6. Editing content in Shopify

Everything below is edited in Shopify admin. The website's design stays the same;
only the words, images and videos change. If an entry type is empty, the site
shows its built-in default content.

### Products and prices
Shopify admin → **Products**. Keep each product's **handle** and each variant's
**SKU** unchanged — the site matches on them. The **Compare-at price** is shown as
the MRP (struck-through price).

### Metaobjects
Shopify admin → **Content** → **Metaobjects**. Each type below is one kind of
content. Click the type, then **Add entry** or click an entry to edit it, and make
sure its status is **Active** (draft entries are not shown).

| Type | What it controls |
|---|---|
| `hero_banner` | The large banner slides at the top of the home page |
| `faq` | Questions and answers on the FAQ page |
| `review` | Customer review cards |
| `home_video` | Videos in the home-page video rows (influencer and brand videos) |
| `founders_note` | The founder's note section |

Tips:
- Upload images and videos in the entry's file field; Shopify hosts them.
- Keep images the same shape (aspect ratio) as the ones they replace so the
  layout does not shift.
- Order of entries in the list is the order shown on the site, where ordering
  applies.

### Blog posts
Shopify admin → **Content** → **Blog posts**, in the blog named **blogs**
(handle `blogs`). Write the post, add a featured image and excerpt, and set it to
**Visible**. It appears on the site's Blogs page.

## 7. If something goes wrong

| Symptom | Check |
|---|---|
| Build fails | Hostinger build log; a missing environment variable is the usual cause |
| Site shows old products/content | Webhook delivery in Shopify (Settings → Notifications → Webhooks); or redeploy |
| Site shows only default content | `SHOPIFY_ENABLED` is `true`; token and store domain are correct |
| Domain not loading | DNS records (section 4); wait for propagation; SSL status |
| Need an instant switch back to local data | Set `SHOPIFY_ENABLED=false` and redeploy |

## Checking that orders can go through

Run this after a deploy, a price change, or adding/removing products:

```bash
npm run check:checkout
```

It creates a Shopify cart for every product variant (and one with everything
at once), checks the cart total matches the price in INR, that each variant has
an MRP (compare-at price), and that the checkout link is live. It never creates
orders or takes payment, so it is safe against the live store. It exits with an
error if anything fails.

The website's job ends at Shopify's checkout. Payment gateways (Razorpay, PayU,
Cashfree, COD) are added in Shopify admin → Settings → Payments and need no
website changes. To test the payment step itself, use the gateway's test mode
(or Shopify's "(for testing) Bogus Gateway") and place an order on the site,
then confirm it appears under Orders.
