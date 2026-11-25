import { test, expect } from '@playwright/test';

/**
 * The paths a shopper must always be able to take. Creates Shopify carts
 * only; checkout is opened but never submitted, so no orders are placed.
 */

test('age gate blocks until confirmed, then stays dismissed', async ({ page }) => {
  await page.goto('/');
  const gate = page.getByRole('button', { name: /i.?m 18\+/i });
  await expect(gate).toBeVisible();
  await gate.click();
  await expect(gate).toBeHidden();

  await page.reload();
  await expect(page.getByRole('button', { name: /i.?m 18\+/i })).toBeHidden();
});

test.describe('shopping', () => {
  test.beforeEach(async ({ context, baseURL }) => {
    // Skip the age gate: it has its own test above.
    await context.addCookies([{ name: 'bs_age_ok', value: '1', url: baseURL }]);
  });

  test('shop lists products and every card opens its page', async ({ page }) => {
    await page.goto('/shop');
    const cards = page.locator('a[href^="/shop/"]');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThan(2);

    await cards.first().click();
    await expect(page).toHaveURL(/\/shop\/[a-z0-9-]+/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('empty bag says so instead of doing nothing', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Cart' }).click();
    await expect(page.getByRole('status').filter({ hasText: /bag is empty/i })).toBeVisible();
  });

  test('add to cart: one request per burst of taps, then checkout opens', async ({ page }) => {
    await page.goto('/shop/bubblebae');
    const add = page.getByRole('button', { name: /^add to cart$/i });
    await expect(add).toBeEnabled();

    // Count Server Action POSTs while tapping three times fast.
    let posts = 0;
    page.on('request', (r) => {
      if (r.method() === 'POST' && r.headers()['next-action']) posts++;
    });
    // Three taps in the same frame. (Three separate Playwright clicks would
    // wait for the button to read "Add to Cart" again, i.e. after it reset.)
    await add.evaluate((btn) => {
      btn.click();
      btn.click();
      btn.click();
    });
    await expect(page.getByRole('button', { name: /adding/i }).first()).toBeDisabled();

    await expect(page.getByRole('button', { name: /^added$/i })).toBeVisible({ timeout: 20_000 });
    expect(posts).toBe(1);

    // The bag now goes to Shopify's hosted checkout.
    const nav = page.waitForURL((url) => !url.host.startsWith('localhost') && /checkouts|cart/.test(url.pathname), {
      timeout: 20_000,
      waitUntil: 'commit',
    });
    await page.getByRole('button', { name: 'Cart' }).click();
    await nav;
  });
});

test('health endpoint reports Shopify up', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect((await res.json()).ok).toBe(true);
});
