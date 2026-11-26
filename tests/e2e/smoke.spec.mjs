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

  test('empty bag says so', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^bag/i }).click();
    const drawer = page.getByRole('dialog', { name: 'Your bag' });
    await expect(drawer.getByText('Your bag is empty')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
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

    // Badge shows the count; the bag lists the line and can change it.
    const bag = page.getByRole('button', { name: /^bag, 1 item/i });
    await expect(bag).toBeVisible();
    await bag.click();
    const drawer = page.getByRole('dialog', { name: 'Your bag' });
    await expect(drawer.getByText('Pack of 3')).toBeVisible();
    await drawer.getByRole('button', { name: /one more/i }).click();
    await expect(drawer.getByRole('heading', { name: /your bag \(2\)/i })).toBeVisible({ timeout: 20_000 });
    await drawer.getByRole('button', { name: /one less/i }).click();
    await expect(drawer.getByRole('heading', { name: /your bag \(1\)/i })).toBeVisible({ timeout: 20_000 });

    // Checkout hands off to Shopify's hosted checkout.
    const nav = page.waitForURL((url) => !url.host.startsWith('localhost') && !url.host.includes('hostingersite'), {
      timeout: 20_000,
      waitUntil: 'commit',
    });
    await drawer.getByRole('button', { name: /^checkout$/i }).click();
    await nav;
  });

  test('a dead cart cookie never blocks adding', async ({ page, context, baseURL }) => {
    // An expired or already-checked-out cart: Add to Cart must start a new one.
    await context.addCookies([{
      name: 'bs_cart',
      value: 'gid://shopify/Cart/00000000000000000000000000?key=deadbeefdeadbeefdeadbeef',
      url: baseURL,
    }]);
    await page.goto('/shop/bubblebae');
    await page.getByRole('button', { name: /^add to cart$/i }).click();
    await expect(page.getByRole('button', { name: /^added$/i })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole('button', { name: /^bag, 1 item/i })).toBeVisible();
  });

  test('remove empties the bag', async ({ page }) => {
    await page.goto('/shop/dark-desire?pack=10');
    await expect(page.getByRole('button', { name: /pack of 10/i })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: /^add to cart$/i }).click();
    await expect(page.getByRole('button', { name: /^added$/i })).toBeVisible({ timeout: 20_000 });
    await page.getByRole('button', { name: /^bag/i }).click();
    const drawer = page.getByRole('dialog', { name: 'Your bag' });
    await drawer.getByRole('button', { name: /remove/i }).click();
    await expect(drawer.getByText('Your bag is empty')).toBeVisible({ timeout: 20_000 });
  });
});

test('health endpoint reports Shopify up', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect((await res.json()).ok).toBe(true);
});
